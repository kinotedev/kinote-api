import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('smtp.host'),
      port: this.configService.get<number>('smtp.port'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('smtp.user'),
        pass: this.configService.get<string>('smtp.pass'),
      },
    });
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    // Frontend URL untuk web/mobile/desktop
    // Untuk web: https://yourapp.com/auth/verify-email?token=xxx
    // Untuk mobile: yourapp://auth/verify-email?token=xxx
    // Untuk desktop: kinoteapp://auth/verify-email?token=xxx
    const frontendUrl =
      this.configService.get<string>('app.frontendUrl') ||
      this.configService.get<string>('app.url');
    const verificationPath = this.configService.get<string>('app.verificationPath') || '/verify-email';
    const verificationUrl = `${frontendUrl}${verificationPath}?token=${token}`;

    await this.transporter.sendMail({
      from: this.configService.get<string>('smtp.from'),
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Kinote!</h2>
          <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #4CAF50; color: white; padding: 14px 28px; 
                      text-decoration: none; border-radius: 4px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            This link will expire in 24 hours. If you didn't create an account, please ignore this email.
          </p>
        </div>
      `,
    });
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const frontendUrl =
      this.configService.get<string>('app.frontendUrl') ||
      this.configService.get<string>('app.url');
    const resetPath = this.configService.get<string>('app.resetPasswordPath') || '/reset-password';
    const resetUrl = `${frontendUrl}${resetPath}?token=${token}`;

    await this.transporter.sendMail({
      from: this.configService.get<string>('smtp.from'),
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>You requested to reset your password. Click the button below to proceed:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #2196F3; color: white; padding: 14px 28px; 
                      text-decoration: none; border-radius: 4px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.
          </p>
        </div>
      `,
    });
  }

  async send2FACode(email: string, code: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.get<string>('smtp.from'),
      to: email,
      subject: 'Your Two-Factor Authentication Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Two-Factor Authentication</h2>
          <p>Your verification code is:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; 
                        font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">
              ${code}
            </div>
          </div>
          <p style="color: #666;">This code will expire in 10 minutes.</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you didn't request this code, please ignore this email and ensure your account is secure.
          </p>
        </div>
      `,
    });
  }

  async send2FAEnabledNotification(
    email: string,
    method: string,
  ): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.get<string>('smtp.from'),
      to: email,
      subject: 'Two-Factor Authentication Enabled',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Two-Factor Authentication Enabled</h2>
          <p>Two-factor authentication (${method}) has been successfully enabled for your account.</p>
          <p>Your account is now more secure. You will need to provide a verification code when signing in.</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you didn't enable 2FA, please contact support immediately.
          </p>
        </div>
      `,
    });
  }

  async send2FADisabledNotification(email: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.get<string>('smtp.from'),
      to: email,
      subject: 'Two-Factor Authentication Disabled',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Two-Factor Authentication Disabled</h2>
          <p>Two-factor authentication has been disabled for your account.</p>
          <p style="color: #ff9800;">⚠️ Your account is now less secure without 2FA protection.</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you didn't disable 2FA, please secure your account immediately.
          </p>
        </div>
      `,
    });
  }
}
