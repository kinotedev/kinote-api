# Setup Guide - Kinote Authentication API

Complete installation and configuration guide.

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Gmail account (for email functionality)

## Installation Steps

### 1. Install Node.js Dependencies

```bash
npm install
```

### 2. Generate JWT Secret

Use one of these methods to generate a secure JWT secret:

**Option 1: Using Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Option 2: Using OpenSSL**
```bash
openssl rand -hex 64
```

**Option 3: Online Generator**
Visit: https://www.grc.com/passwords.htm

Copy the generated secret for the next step.

### 3. Configure Environment Variables

Create or edit `.env` file in the project root:

```env
# Database Configuration (Individual Components)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=kinote

# Application Configuration
APP_PORT=3000
NODE_ENV=development
APP_URL="http://localhost:3000"

# CORS Configuration
CORS_ORIGIN="*"

# JWT Configuration
JWT_SECRET="paste-your-generated-secret-here"
JWT_EXPIRATION="7d"

# Email/SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-gmail-app-password"
SMTP_FROM="your-email@gmail.com"
```

**Important**: Database now uses individual components (`DB_HOST`, `DB_PORT`, etc.) instead of `DATABASE_URL`. The system automatically constructs the connection URL.

### 4. Get Gmail App Password

1. Go to your Google Account: https://myaccount.google.com/
2. Enable 2-Factor Authentication (if not already enabled)
3. Navigate to: https://myaccount.google.com/apppasswords
4. Select "Mail" and your device
5. Google will generate a 16-digit password
6. Copy this password and use it as `SMTP_PASS` in `.env` file

**Important**: Do NOT use your regular Gmail password. You MUST use an App Password!

### 5. Setup MySQL Database

**Install MySQL** (if not already installed):

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# macOS
brew install mysql

# Start MySQL service
sudo systemctl start mysql
sudo systemctl enable mysql
```

**Create Database**:

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE kinote;

# Exit
EXIT;
```

### 6. Run Database Migrations

```bash
npx prisma migrate dev
```

This will:
- Create the database tables
- Generate Prisma Client
- Apply all migrations

### 7. Start the Application

**Development Mode**:
```bash
npm run start:dev
```

**Production Mode**:
```bash
# Build first
npm run build

# Then start
npm run start:prod
```

**Using PM2 (Recommended for Production)**:
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start dist/main.js --name kinote-api

# Monitor
pm2 monit

# View logs
pm2 logs kinote-api

# Restart
pm2 restart kinote-api

# Stop
pm2 stop kinote-api
```

### 8. Verify Installation

Once the application is running, open:
- API: http://localhost:3000
- Swagger Documentation: http://localhost:3000/api/docs

## Database Tools

### Prisma Studio

GUI tool to view and edit database:

```bash
npx prisma studio
```

Opens at: http://localhost:5555

### MySQL Workbench

Download and install from: https://www.mysql.com/products/workbench/

## Configuration Options

### JWT Configuration

- `JWT_SECRET`: Secret key for signing tokens (min 64 characters recommended)
- `JWT_EXPIRATION`: Token expiration time
  - Examples: `'1h'`, `'7d'`, `'30d'`, `86400` (seconds)

### SMTP Configuration

Supported SMTP providers:
- Gmail (smtp.gmail.com:587)
- Outlook (smtp-mail.outlook.com:587)
- SendGrid (smtp.sendgrid.net:587)
- AWS SES (region-specific)

### Database Configuration

Connection string format:
```
mysql://USER:PASSWORD@HOST:PORT/DATABASE
```

Example with options:
```
mysql://root:root@127.0.0.1:3306/kinote?connection_limit=5
```

## Security Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random value (64+ characters)
- [ ] Update database credentials from default (root/root)
- [ ] Configure SMTP with proper credentials
- [ ] Verify `.env` file is in `.gitignore`
- [ ] Configure CORS origins in `src/main.ts`
- [ ] Enable HTTPS in production
- [ ] Set up database backups
- [ ] Configure rate limiting
- [ ] Set up monitoring and logging
- [ ] Use environment-specific `.env` files

## Troubleshooting

### Error: Cannot connect to MySQL

```bash
# Check if MySQL is running
sudo systemctl status mysql

# Start MySQL
sudo systemctl start mysql

# Check MySQL logs
sudo journalctl -u mysql
```

### Error: Database 'kinote' does not exist

```bash
mysql -u root -p -e "CREATE DATABASE kinote;"
```

### Error: Email not sending

- Verify SMTP credentials in `.env`
- Ensure Gmail App Password is correct
- Check 2FA is enabled on Google account
- Test SMTP connection:
  ```bash
  telnet smtp.gmail.com 587
  ```

### Error: Port 3000 already in use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Error: Prisma Client not generated

```bash
npx prisma generate
```

## Environment-Specific Configuration

### Development

`.env.development`:
```env
NODE_ENV=development
DATABASE_URL="mysql://root:root@localhost:3306/kinote_dev"
JWT_SECRET="dev-secret-key"
APP_URL="http://localhost:3000"
```

### Production

`.env.production`:
```env
NODE_ENV=production
DATABASE_URL="mysql://user:pass@production-host:3306/kinote"
JWT_SECRET="strong-production-secret"
APP_URL="https://api.yourdomain.com"
```

### Testing

`.env.test`:
```env
NODE_ENV=test
DATABASE_URL="mysql://root:root@localhost:3306/kinote_test"
JWT_SECRET="test-secret-key"
APP_URL="http://localhost:3001"
```

## Next Steps

After successful installation:
1. Read [API_REFERENCE.md](./API_REFERENCE.md) for endpoint details
2. Read [TESTING_GUIDE.md](./TESTING_GUIDE.md) for testing instructions
3. Configure production environment
4. Set up monitoring and logging
5. Configure backup strategy

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)


