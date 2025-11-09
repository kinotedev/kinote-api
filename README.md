# Kinote Authentication API

Complete authentication API with email verification, password reset, and 2FA (TOTP & Email OTP). Built with NestJS, Prisma, and MySQL. Supports multiplatform access: Web, Desktop, and Mobile.

## 📚 Documentation

- **[Complete Documentation →](./docs/README.md)** - Full API documentation
- **[API Reference](./docs/api/API_REFERENCE.md)** - All endpoints & examples
- **[Setup Guide](./docs/setup/SETUP.md)** - Installation & configuration
- **[Deployment Guide](./docs/deployment/DEPLOYMENT.md)** - Docker, Railway, VPS
- **[Project Plans](./plans/README.md)** - Implementation plans
- **[Swagger API Docs](http://localhost:3000/api/docs)** - Interactive docs (when running)

### Quick Start

- **[Docker Quick Start](./docs/deployment/DOCKER_QUICKSTART.md)** - Get running in 5 minutes
- **[Railway Quick Start](./docs/deployment/RAILWAY_QUICKSTART.md)** - Deploy to cloud
- **[Environment Setup](./docs/setup/ENV_SETUP.md)** - Configure variables

## Features

- ✅ User Registration with Email Verification
- ✅ User Login with JWT Authentication
- ✅ Password Reset Flow
- ✅ Two-Factor Authentication (2FA)
  - TOTP (Google Authenticator, Authy, etc.)
  - Email OTP
- ✅ Protected Routes with JWT Guards
- ✅ Comprehensive API Documentation (Swagger)
- ✅ CORS Enabled for Multiplatform Access
- ✅ Input Validation with class-validator
- ✅ Database Migrations with Prisma

## Tech Stack

- **Framework**: NestJS
- **Database**: MySQL 8.0+
- **ORM**: Prisma
- **Authentication**: JWT, Passport
- **Email**: Nodemailer (Gmail SMTP)
- **2FA**: otplib, qrcode
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Gmail account with App Password (for email functionality)

## Installation

1. **Clone the repository**

   ```bash
   cd /home/claire/code/nest/project/kinote
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Edit the `.env` file with your actual values:

   ```env
   DATABASE_URL="mysql://root:root@127.0.0.1:3306/kinote"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   JWT_EXPIRATION="7d"
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="your-gmail-app-password"
   SMTP_FROM="your-email@gmail.com"
   APP_URL="http://localhost:3000"
   ```

   **Getting Gmail App Password:**
   1. Enable 2FA on your Google account
   2. Go to https://myaccount.google.com/apppasswords
   3. Generate a new app password for "Mail"
   4. Use this password in `SMTP_PASS`

4. **Run database migrations**

   ```bash
   npx prisma migrate dev
   ```

5. **Start the application**
   ```bash
   npm run start:dev
   ```

The API will be available at:

- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api/docs

## API Endpoints

### Public Endpoints (No Authentication Required)

#### 1. Register User

```
POST /auth/register
```

**Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe"
}
```

#### 2. Verify Email

```
POST /auth/verify-email
```

**Body:**

```json
{
  "token": "verification-token-from-email"
}
```

#### 3. Login

```
POST /auth/login
```

**Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (without 2FA):**

```json
{
  "accessToken": "jwt-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

**Response (with 2FA enabled):**

```json
{
  "requires2FA": true,
  "method": "totp" or "email",
  "tempToken": "temporary-token",
  "message": "Please enter your authenticator code"
}
```

#### 4. Verify 2FA

```
POST /auth/verify-2fa
```

**Body:**

```json
{
  "code": "123456",
  "tempToken": "temporary-token-from-login"
}
```

#### 5. Forgot Password

```
POST /auth/forgot-password
```

**Body:**

```json
{
  "email": "user@example.com"
}
```

#### 6. Reset Password

```
POST /auth/reset-password
```

**Body:**

```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!"
}
```

### Protected Endpoints (Requires JWT Authentication)

Add the JWT token to the `Authorization` header:

```
Authorization: Bearer your-jwt-token-here
```

#### 7. Get Current User Profile

```
GET /auth/me
```

#### 8. Generate TOTP Secret

```
POST /auth/2fa/generate-totp
```

**Response:**

```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCode": "data:image/png;base64,...",
  "message": "Scan this QR code with your authenticator app"
}
```

#### 9. Enable TOTP 2FA

```
POST /auth/2fa/enable-totp
```

**Body:**

```json
{
  "secret": "secret-from-generate-totp",
  "code": "123456"
}
```

#### 10. Enable Email 2FA

```
POST /auth/2fa/enable-email
```

#### 11. Disable 2FA

```
POST /auth/2fa/disable
```

**Body:**

```json
{
  "password": "CurrentPassword123!"
}
```

## Authentication Flow

### 1. Registration Flow

```
Register → Receive Email → Verify Email → Login
```

### 2. Login Flow (without 2FA)

```
Login → Receive JWT Token → Access Protected Routes
```

### 3. Login Flow (with 2FA)

```
Login → Receive Temp Token → Enter 2FA Code → Receive JWT Token → Access Protected Routes
```

### 4. Password Reset Flow

```
Forgot Password → Receive Email → Reset Password → Login
```

### 5. Enable TOTP 2FA Flow

```
Login → Generate TOTP Secret → Scan QR Code → Verify Code → 2FA Enabled
```

## Testing with Swagger

1. Open http://localhost:3000/api/docs
2. Test the authentication flow:
   - Register a new user
   - Check your email for verification link
   - Verify your email
   - Login to get JWT token
   - Click "Authorize" button at top right
   - Enter: `Bearer your-jwt-token`
   - Test protected endpoints

## Database Schema

```prisma
model User {
  id                      String    @id @default(uuid())
  email                   String    @unique
  password                String
  fullName                String?
  isEmailVerified         Boolean   @default(false)
  emailVerificationToken  String?
  emailVerificationExpiry DateTime?
  resetPasswordToken      String?
  resetPasswordExpiry     DateTime?
  twoFactorEnabled        Boolean   @default(false)
  twoFactorSecret         String?
  twoFactorMethod         String?   // 'totp' or 'email'
  createdAt               DateTime  @default(now())
  updatedAt               DateTime  @updatedAt

  @@map("users")
}
```

## Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token expiration
- ✅ Email verification required before login
- ✅ Password reset token expiration (1 hour)
- ✅ Email verification token expiration (24 hours)
- ✅ 2FA with TOTP (time-based one-time password)
- ✅ 2FA with Email OTP (expires in 10 minutes)
- ✅ Input validation on all endpoints
- ✅ CORS enabled for multiplatform access

## Multiplatform Support

This API is designed to work with:

- **Web Applications**: React, Vue, Angular, etc.
- **Desktop Applications**: Electron, Tauri, etc.
- **Mobile Applications**: React Native, Flutter, etc.

CORS is enabled by default. For production, configure the allowed origins in `src/main.ts`.

## Development Scripts

```bash
# Development
npm run start:dev

# Build
npm run build

# Production
npm run start:prod

# Run migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# Prisma Studio (Database GUI)
npx prisma studio

# Format code
npm run format

# Lint
npm run lint
```

## Environment Variables

| Variable       | Description                         | Example                        |
| -------------- | ----------------------------------- | ------------------------------ |
| DATABASE_URL   | MySQL connection string             | mysql://user:pass@host:port/db |
| JWT_SECRET     | Secret key for JWT signing          | random-secret-key              |
| JWT_EXPIRATION | JWT token expiration time           | 7d                             |
| SMTP_HOST      | SMTP server host                    | smtp.gmail.com                 |
| SMTP_PORT      | SMTP server port                    | 587                            |
| SMTP_USER      | Email account username              | your-email@gmail.com           |
| SMTP_PASS      | Email account password/app password | your-app-password              |
| SMTP_FROM      | From email address                  | your-email@gmail.com           |
| APP_URL        | Application URL                     | http://localhost:3000          |

## Production Deployment

1. Set strong `JWT_SECRET`
2. Configure proper CORS origins in `main.ts`
3. Use environment-specific `.env` files
4. Enable HTTPS
5. Set up proper database backups
6. Use a production-ready email service
7. Enable rate limiting
8. Add monitoring and logging

## Troubleshooting

### Email not sending

- Check Gmail App Password is correct
- Ensure 2FA is enabled on Google account
- Check SMTP settings in `.env`
- Allow less secure apps if needed

### Database connection error

- Ensure MySQL is running
- Check DATABASE_URL in `.env`
- Verify database exists: `mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS kinote;"`

### JWT token issues

- Check JWT_SECRET is set
- Verify token format: `Bearer <token>`
- Check token expiration

## License

UNLICENSED

## Support

For issues and questions, please check the Swagger documentation at http://localhost:3000/api/docs
