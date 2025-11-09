# Kinote API Documentation

Complete documentation for Kinote Authentication API - A production-ready NestJS authentication service with email verification, password reset, and 2FA support.

## 📚 Table of Contents

- [Quick Start](#quick-start)
- [Documentation Structure](#documentation-structure)
- [Key Features](#key-features)
- [Getting Started](#getting-started)

## 🚀 Quick Start

Get up and running in 5 minutes:

1. **Clone and install:**
   ```bash
   cd kinote
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Run with Docker:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

4. **Access:**
   - API: http://localhost:3001/api
   - Swagger Docs: http://localhost:3001/api/docs

📖 **[Full Docker Setup Guide →](./deployment/DOCKER_GUIDE.md)**

## 📂 Documentation Structure

```
docs/
├── api/
│   └── API_REFERENCE.md          # Complete API endpoint reference
├── deployment/
│   ├── DOCKER_GUIDE.md            # Docker setup and troubleshooting
│   ├── DEPLOYMENT.md              # Production deployment strategies
│   └── RAILWAY_QUICKSTART.md      # Deploy to Railway
├── integration/
│   └── EMAIL_VERIFICATION.md      # Email verification implementation guide
└── setup/
    └── SETUP.md                   # Development setup & environment config
```

## ✨ Key Features

- ✅ **User Authentication**
  - Email/Password registration and login
  - JWT token-based authentication
  - Secure password hashing with bcrypt

- ✅ **Email Verification**
  - Automated email sending
  - Token-based verification
  - Resend verification option

- ✅ **Password Management**
  - Forgot password flow
  - Secure password reset
  - Token expiration (1 hour)

- ✅ **Two-Factor Authentication (2FA)**
  - TOTP (Google Authenticator, Authy)
  - Email OTP
  - Enable/disable with password confirmation

- ✅ **API Documentation**
  - Interactive Swagger/OpenAPI docs
  - Complete endpoint reference
  - Request/response examples

- ✅ **Production Ready**
  - Docker & Docker Compose support
  - MySQL database with Prisma ORM
  - CORS enabled for multiplatform access
  - Comprehensive error handling
  - Input validation

## 🏁 Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- MySQL 8.0+ (or use Docker)

### Choose Your Path

#### 🐳 Docker (Recommended)

Perfect for quick setup and consistent environment:

**[→ Docker Setup Guide](./deployment/DOCKER_GUIDE.md)**

#### 💻 Local Development

For development without Docker:

**[→ Local Setup Guide](./setup/SETUP.md)**

#### ☁️ Cloud Deployment

Deploy to production:

**[→ Deployment Guide](./deployment/DEPLOYMENT.md)**  
**[→ Railway Quickstart](./deployment/RAILWAY_QUICKSTART.md)**

## 📖 Documentation Guides

### Core Guides

| Guide | Description |
|-------|-------------|
| **[API Reference](./api/API_REFERENCE.md)** | Complete API endpoint documentation with examples |
| **[Docker Guide](./deployment/DOCKER_GUIDE.md)** | Docker setup, troubleshooting, and commands |
| **[Email Verification](./integration/EMAIL_VERIFICATION.md)** | Implementation guide for email verification flow |
| **[Setup Guide](./setup/SETUP.md)** | Development setup and environment configuration |

### Deployment Guides

| Guide | Description |
|-------|-------------|
| **[Deployment Guide](./deployment/DEPLOYMENT.md)** | Production deployment strategies |
| **[Railway Quickstart](./deployment/RAILWAY_QUICKSTART.md)** | Deploy to Railway in minutes |

### Development Guides

| Guide | Description |
|-------|-------------|
| **[Setup Guide](./setup/SETUP.md)** | Local development setup and environment configuration |

## 🔧 Common Tasks

### Development

```bash
# Start development server with hot reload
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Run migrations
docker-compose -f docker-compose.dev.yml exec app npx prisma migrate dev

# Access database
docker-compose -f docker-compose.dev.yml exec mysql mysql -uroot -proot kinote_dev
```

### Testing API

```bash
# Test register endpoint
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User"
  }'

# Test login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Production

```bash
# Build for production
docker-compose build

# Start production containers
docker-compose up -d

# View status
docker-compose ps

# View logs
docker-compose logs -f
```

## 🌐 Multiplatform Integration

This API is designed to work seamlessly with:

- **Web Applications** (React, Vue, Angular, Next.js)
- **Mobile Applications** (React Native, Flutter, Native iOS/Android)
- **Desktop Applications** (Electron, Tauri)

**Key Feature:** Email verification links always open in web browser, making it universal across all platforms.

**[→ Email Verification Guide](./integration/EMAIL_VERIFICATION.md)**

## 🔐 Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT token authentication with expiration
- ✅ Email verification required before login
- ✅ Password reset with 1-hour expiration
- ✅ Email verification with 24-hour expiration
- ✅ 2FA with TOTP and Email OTP
- ✅ Input validation on all endpoints
- ✅ CORS configuration for production
- ✅ Non-root Docker user for security

## 📊 Architecture

```
┌─────────────────┐
│   Frontend      │  (Web/Mobile/Desktop)
│   Application   │
└────────┬────────┘
         │
         │ HTTP/REST API
         │
┌────────▼────────┐
│   NestJS API    │  Port 3001
│   (Docker)      │
└────────┬────────┘
         │
         │ Prisma ORM
         │
┌────────▼────────┐
│   MySQL 8.0     │  Port 3307
│   (Docker)      │
└─────────────────┘
```

## 🛠 Tech Stack

- **Framework:** NestJS 10+
- **Language:** TypeScript
- **Database:** MySQL 8.0+
- **ORM:** Prisma
- **Authentication:** JWT, Passport
- **Email:** Nodemailer (SMTP)
- **2FA:** otplib, qrcode
- **Validation:** class-validator
- **Documentation:** Swagger/OpenAPI
- **Container:** Docker & Docker Compose

## 📝 Environment Variables

Key configuration (see [SETUP.md](./setup/SETUP.md) for full reference):

```env
# Database
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=root
DB_NAME=kinote

# Application
APP_PORT=3001
FRONTEND_URL=http://localhost:3000

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d

# SMTP (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
```

## 🐛 Troubleshooting

Common issues and solutions:

| Issue | Solution |
|-------|----------|
| Port already in use | Change ports in `.env` (DB_PORT, APP_PORT) |
| Table does not exist | Run migrations: `npx prisma migrate dev` |
| Container keeps restarting | Check logs: `docker-compose logs app` |
| Email not sending | Verify SMTP settings and Gmail app password |

**[→ Full Troubleshooting Guide](./deployment/DOCKER_GUIDE.md#troubleshooting)**

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

## 📄 License

UNLICENSED

## 🆘 Support

- **Documentation:** You're reading it!
- **API Docs:** http://localhost:3001/api/docs
- **Issues:** Check the troubleshooting section

---

**Project:** Kinote Authentication API  
**Version:** 1.0.0  
**Last Updated:** November 6, 2025
