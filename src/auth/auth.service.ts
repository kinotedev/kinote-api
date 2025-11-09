import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { authenticator } from 'otplib';
import { toDataURL } from 'qrcode';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private tempTokenStore = new Map<
    string,
    { userId: string; expiresAt: number }
  >();
  private emailOtpStore = new Map<
    string,
    { code: string; expiresAt: number }
  >();

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);

    if (existingUser) {
      // If user exists but NOT verified, resend verification email
      if (!existingUser.isEmailVerified) {
        return await this.resendVerificationEmail(registerDto.email);
      }

      // If user exists and verified, return error
      throw new BadRequestException('Email already registered. Please login.');
    }

    // Create new user
    const user = await this.usersService.create({
      email: registerDto.email,
      password: registerDto.password,
      fullName: registerDto.fullName,
    });

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24); // 24 hours

    await this.usersService.setEmailVerificationToken(
      user.id,
      verificationToken,
      expiry,
    );

    // Send verification email (non-blocking in development)
    try {
      await this.mailService.sendVerificationEmail(
        user.email,
        verificationToken,
      );
    } catch (error) {
      console.warn('⚠️  Failed to send verification email:', error.message);
      console.log(
        `📧 Verification token for ${user.email}: ${verificationToken}`,
      );
    }

    return {
      message:
        'Registration successful. Please check your email to verify your account.',
      userId: user.id,
    };
  }

  async resendVerificationEmail(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email already verified. Please login.');
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24); // 24 hours

    await this.usersService.setEmailVerificationToken(
      user.id,
      verificationToken,
      expiry,
    );

    // Send verification email (non-blocking in development)
    try {
      await this.mailService.sendVerificationEmail(
        user.email,
        verificationToken,
      );
    } catch (error) {
      console.warn('⚠️  Failed to send verification email:', error.message);
      console.log(
        `📧 Verification token for ${user.email}: ${verificationToken}`,
      );
    }

    return {
      message:
        'Verification email sent. Please check your email to verify your account.',
      email: user.email,
    };
  }

  async verifyEmail(token: string) {
    const user = await this.usersService.verifyEmail(token);
    return {
      message: 'Email verified successfully',
      email: user.email,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Please verify your email first');
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      // Generate temporary token for 2FA
      const tempToken = crypto.randomBytes(32).toString('hex');
      this.tempTokenStore.set(tempToken, {
        userId: user.id,
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      });

      // If email-based 2FA, send OTP
      if (user.twoFactorMethod === 'email') {
        const code = this.generateOTP();
        this.emailOtpStore.set(user.id, {
          code,
          expiresAt: Date.now() + 10 * 60 * 1000,
        });

        // Send 2FA code (non-blocking in development)
        try {
          await this.mailService.send2FACode(user.email, code);
        } catch (error) {
          console.warn('⚠️  Failed to send 2FA code:', error.message);
          console.log(`🔐 2FA code for ${user.email}: ${code}`);
        }
      }

      return {
        requires2FA: true,
        method: user.twoFactorMethod,
        tempToken,
        message:
          user.twoFactorMethod === 'email'
            ? 'Verification code sent to your email'
            : 'Please enter your authenticator code',
      };
    }

    // No 2FA, return access token
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }

  async verify2FA(code: string, tempToken: string) {
    const tempData = this.tempTokenStore.get(tempToken);

    if (!tempData || tempData.expiresAt < Date.now()) {
      throw new UnauthorizedException('Invalid or expired temporary token');
    }

    const user = await this.usersService.findById(tempData.userId);

    if (!user || !user.twoFactorEnabled) {
      throw new UnauthorizedException('2FA not enabled');
    }

    let isValid = false;

    if (user.twoFactorMethod === 'totp') {
      // Verify TOTP code
      if (user.twoFactorSecret) {
        isValid = authenticator.verify({
          token: code,
          secret: user.twoFactorSecret,
        });
      }
    } else if (user.twoFactorMethod === 'email') {
      // Verify email OTP
      const otpData = this.emailOtpStore.get(user.id);
      if (otpData && otpData.code === code && otpData.expiresAt > Date.now()) {
        isValid = true;
        this.emailOtpStore.delete(user.id);
      }
    }

    if (!isValid) {
      throw new UnauthorizedException('Invalid verification code');
    }

    // Clear temp token
    this.tempTokenStore.delete(tempToken);

    // Generate access token
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      // Don't reveal if email exists
      return {
        message: 'If the email exists, a password reset link has been sent',
      };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1); // 1 hour

    await this.usersService.setResetPasswordToken(user.id, resetToken, expiry);

    // Send password reset email (non-blocking in development)
    try {
      await this.mailService.sendPasswordResetEmail(user.email, resetToken);
    } catch (error) {
      console.warn('⚠️  Failed to send password reset email:', error.message);
      console.log(`🔑 Reset token for ${user.email}: ${resetToken}`);
    }

    return {
      message: 'If the email exists, a password reset link has been sent',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.usersService.resetPassword(token, newPassword);

    return {
      message: 'Password reset successful',
      email: user.email,
    };
  }

  async generateTotpSecret(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const secret = authenticator.generateSecret();
    const appName = 'Kinote';
    const otpauth = authenticator.keyuri(user.email, appName, secret);

    // Generate QR code
    const qrCode = await toDataURL(otpauth);

    return {
      secret,
      qrCode,
      message: 'Scan this QR code with your authenticator app',
    };
  }

  async enableTotp(userId: string, secret: string, code: string) {
    const isValid = authenticator.verify({ token: code, secret });

    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    const user = await this.usersService.enable2FA(userId, 'totp', secret);

    // Send 2FA enabled notification (non-blocking)
    try {
      await this.mailService.send2FAEnabledNotification(
        user.email,
        'TOTP Authenticator',
      );
    } catch (error) {
      console.warn('⚠️  Failed to send 2FA notification:', error.message);
    }

    return {
      message: 'TOTP 2FA enabled successfully',
    };
  }

  async enableEmail2FA(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersService.enable2FA(userId, 'email', undefined);

    // Send 2FA enabled notification (non-blocking)
    try {
      await this.mailService.send2FAEnabledNotification(
        user.email,
        'Email OTP',
      );
    } catch (error) {
      console.warn('⚠️  Failed to send 2FA notification:', error.message);
    }

    return {
      message: 'Email-based 2FA enabled successfully',
    };
  }

  async disable2FA(userId: string, password: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    await this.usersService.disable2FA(userId);

    await this.mailService.send2FADisabledNotification(user.email);

    return {
      message: '2FA disabled successfully',
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isEmailVerified: user.isEmailVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      twoFactorMethod: user.twoFactorMethod,
      createdAt: user.createdAt,
    };
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
