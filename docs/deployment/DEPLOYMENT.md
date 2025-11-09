# Deployment Guide

Complete guide for deploying Kinote Authentication API to various platforms.

## Table of Contents

1. [Docker Deployment](#docker-deployment)
2. [Railway Deployment](#railway-deployment)
3. [VPS Deployment](#vps-deployment)
4. [Environment Variables](#environment-variables)
5. [Microservices Architecture](#microservices-architecture)

---

## Docker Deployment

### Local Development with Docker

**Ports Configuration** (to avoid conflicts with local setup):
- Local MySQL: Port `3306` (your existing setup)
- Docker MySQL: Port `3307` (no conflict!)
- Local NestJS: Port `3000` (when running `npm run start:dev`)
- Docker NestJS: Port `3001` (no conflict!)

### Option 1: Production Build

```bash
# Build and run with docker-compose
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop
docker-compose down
```

Access at: http://localhost:3001

### Option 2: Development with Hot Reload

```bash
# Run development mode
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f app

# Stop
docker-compose -f docker-compose.dev.yml down
```

Access at: http://localhost:3001

### Docker Commands

```bash
# Build image only
docker build -t kinote-api .

# Run migrations inside container
docker-compose exec app npx prisma migrate deploy

# Access database
docker-compose exec mysql mysql -u root -p kinote

# View application logs
docker-compose logs -f app

# Restart application
docker-compose restart app

# Remove everything including volumes
docker-compose down -v
```

---

## Railway Deployment

Railway provides free tier perfect for testing!

### Prerequisites

1. Create account at https://railway.app
2. Install Railway CLI (optional):
   ```bash
   npm install -g @railway/cli
   ```

### Deployment Steps

#### Step 1: Create New Project

1. Go to https://railway.app/new
2. Click "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect the Dockerfile

#### Step 2: Add MySQL Database

1. In your Railway project, click "New"
2. Select "Database" → "MySQL"
3. Railway will provision a MySQL database
4. Note the connection details

#### Step 3: Configure Environment Variables

In Railway dashboard, go to your service → Variables:

```env
# Database (Railway provides this automatically)
DATABASE_URL=${{MySQL.DATABASE_URL}}

# JWT Configuration (GENERATE NEW SECRET!)
JWT_SECRET=generate-new-64-char-secret-for-production
JWT_EXPIRATION=7d

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM=your-email@gmail.com

# Application URL (Railway provides this)
APP_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}

# Port (Railway provides this)
PORT=${{PORT}}

# Environment
NODE_ENV=production
```

#### Step 4: Generate New JWT Secret for Production

**IMPORTANT**: Never use development secrets in production!

```bash
# Generate new secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output and paste to `JWT_SECRET` in Railway.

#### Step 5: Run Database Migrations

Railway will automatically run migrations on deploy via the Dockerfile CMD.

Alternatively, use Railway CLI:
```bash
railway login
railway link
railway run npx prisma migrate deploy
```

#### Step 6: Deploy

1. Push to GitHub (Railway auto-deploys on push)
2. Or use Railway CLI:
   ```bash
   railway up
   ```

#### Step 7: Access Your API

Railway will provide a public URL like:
- `https://your-app.up.railway.app`
- API Docs: `https://your-app.up.railway.app/api/docs`

### Railway Configuration File

The `railway.json` file is already configured:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "Dockerfile"
  },
  "deploy": {
    "numReplicas": 1,
    "sleepApplication": false,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

### Railway Tips

- **Free Tier**: $5 credit/month, ~500 hours
- **Auto-Deploy**: Push to GitHub triggers deployment
- **Logs**: Available in Railway dashboard
- **Custom Domain**: Can add your own domain
- **Environment Per Branch**: Different envs for staging/production

---

## VPS Deployment

Deploy to your own VPS (Ubuntu/Debian).

### Prerequisites

- Ubuntu 20.04+ or Debian 11+
- Sudo access
- Domain name (optional)

### Step 1: Setup VPS

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose -y

# Logout and login again for docker group to take effect
```

### Step 2: Clone Repository

```bash
# Clone your repository
git clone https://github.com/yourusername/kinote.git
cd kinote

# Create .env file
cp .env.example .env
nano .env
```

### Step 3: Configure Environment

Edit `.env` file:

```env
DATABASE_URL="mysql://root:SecurePassword123!@mysql:3306/kinote"
JWT_SECRET="generate-new-64-char-secret"
JWT_EXPIRATION="7d"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-gmail-app-password"
SMTP_FROM="your-email@gmail.com"
APP_URL="https://yourdomain.com"
```

### Step 4: Deploy with Docker Compose

```bash
# Build and start services
docker-compose up -d

# Check logs
docker-compose logs -f

# Check status
docker-compose ps
```

### Step 5: Setup Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install nginx -y

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/kinote
```

Nginx configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/kinote /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 6: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal is configured automatically
```

### Step 7: Setup Firewall

```bash
# Allow HTTP, HTTPS, and SSH
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### VPS Maintenance

```bash
# Update application
git pull
docker-compose down
docker-compose build
docker-compose up -d

# View logs
docker-compose logs -f app

# Database backup
docker-compose exec mysql mysqldump -u root -p kinote > backup.sql

# Restart services
docker-compose restart
```

---

## Environment Variables

### Development vs Production

**Development** (.env):
```env
NODE_ENV=development
DATABASE_URL="mysql://root:root@localhost:3306/kinote"
JWT_SECRET="dev-secret-not-for-production"
APP_URL="http://localhost:3000"
```

**Production** (Railway/VPS):
```env
NODE_ENV=production
DATABASE_URL="mysql://user:strongpass@host:3306/kinote"
JWT_SECRET="strong-64-char-random-secret"
APP_URL="https://yourdomain.com"
```

### Security Checklist

- [ ] Generate new JWT_SECRET for production (64+ characters)
- [ ] Use strong database passwords
- [ ] Never commit .env files
- [ ] Use HTTPS in production
- [ ] Restrict CORS origins
- [ ] Enable rate limiting
- [ ] Setup database backups
- [ ] Configure logging and monitoring

---

## Microservices Architecture

### Future Migration to Microservices

Current structure is monolithic but ready for microservices:

```
kinote/
├── auth-service/          # Current: Authentication API
├── user-service/          # Future: User management
├── notification-service/  # Future: Email/SMS notifications
└── api-gateway/          # Future: API Gateway
```

### Docker Network for Microservices

```yaml
# docker-compose.microservices.yml
version: '3.8'

services:
  # MySQL for all services
  mysql:
    image: mysql:8.0
    networks:
      - microservices-network

  # Redis for caching/sessions
  redis:
    image: redis:alpine
    networks:
      - microservices-network

  # Authentication Service (current)
  auth-service:
    build: ./auth-service
    ports:
      - "3001:3000"
    networks:
      - microservices-network

  # API Gateway
  api-gateway:
    build: ./api-gateway
    ports:
      - "80:3000"
    depends_on:
      - auth-service
    networks:
      - microservices-network

networks:
  microservices-network:
    driver: bridge
```

### Microservices Communication

- **REST API**: Service-to-service HTTP calls
- **Message Queue**: RabbitMQ or Kafka for async
- **gRPC**: For high-performance communication
- **Service Discovery**: Consul or Eureka

---

## Monitoring & Logging

### Setup Logging

```typescript
// main.ts
import { Logger } from '@nestjs/common';

const logger = new Logger('Bootstrap');
logger.log(`Application running on ${port}`);
```

### Docker Logging

```bash
# View logs
docker-compose logs -f app

# Export logs
docker-compose logs app > app.log
```

### Production Monitoring

Recommended services:
- **Railway**: Built-in monitoring
- **Sentry**: Error tracking
- **DataDog**: APM and logs
- **New Relic**: Full-stack monitoring

---

## Troubleshooting

### Port Conflicts

If ports are already in use:

**Docker Compose**:
```yaml
ports:
  - "3002:3000"  # Change left number
```

**Local Dev**:
```bash
# Check what's using port
lsof -i :3000
kill -9 <PID>
```

### Database Connection Issues

```bash
# Check database is running
docker-compose ps mysql

# Check database logs
docker-compose logs mysql

# Connect to database
docker-compose exec mysql mysql -u root -p
```

### Railway Deployment Fails

1. Check build logs in Railway dashboard
2. Verify environment variables are set
3. Check DATABASE_URL is correct
4. Ensure migrations ran successfully

---

## Cost Estimation

### Railway (Testing)
- **Free Tier**: $5 credit/month
- **Pro Plan**: $20/month (more resources)

### VPS (Production)
- **DigitalOcean**: $6-12/month
- **Linode**: $5-10/month
- **AWS EC2**: $5-30/month
- **Google Cloud**: $5-20/month

### Recommendations
- **Testing**: Railway free tier
- **Small Production**: $5-10/month VPS
- **Scaling**: Load balancer + multiple VPS
- **Enterprise**: Kubernetes cluster

---

## Next Steps

1. Test locally with Docker
2. Deploy to Railway for testing
3. Setup production VPS when ready
4. Plan microservices migration
5. Setup monitoring and backups

## Support

- Railway Docs: https://docs.railway.app
- Docker Docs: https://docs.docker.com
- Questions: Check [docs/en/](./README.md)


