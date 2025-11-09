# Docker Setup Guide - Kinote API

Complete guide untuk menjalankan Kinote API dengan Docker, termasuk solusi untuk semua masalah yang umum terjadi.

## 📋 Prerequisites

- Docker & Docker Compose installed
- Port 3001 (app) dan 3307 (MySQL) available
- Basic terminal knowledge

## 🚀 Quick Start

### 1. Clone & Setup Environment

```bash
cd /home/claire/code/nest/project/kinote

# Copy environment file (jika belum ada)
cp .env.example .env
```

### 2. Configure `.env`

```env
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=root
DB_NAME=kinote

# Application
APP_PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this

# SMTP Configuration (optional for development)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM=your-email@gmail.com

# Frontend URL (untuk email verification links)
FRONTEND_URL=http://localhost:3000
```

### 3. Start Docker Containers

#### Production Mode

```bash
# Build and start
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

#### Development Mode (dengan Hot Reload)

```bash
# Build and start
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop
docker-compose -f docker-compose.dev.yml down
```

## 🎯 Services & Ports

| Service | Container Name | Port Mapping | Status |
|---------|---------------|--------------|--------|
| API (Production) | kinote-app | 3001:3000 | Running |
| API (Development) | kinote-app-dev | 3001:3000, 9229:9229 | Running with hot-reload |
| MySQL (Production) | kinote-mysql | 3307:3306 | Healthy |
| MySQL (Development) | kinote-mysql-dev | 3307:3306 | Healthy |

### Database Connection

**Dari Host (laptop/komputer):**
```
Host: localhost
Port: 3307
User: root
Password: root
Database: kinote (production) / kinote_dev (development)
```

**Dari Dalam Docker:**
```
Host: mysql
Port: 3306
User: root
Password: root
```

## 🔧 Database Migrations

### Run Migrations (Production)

Migrations otomatis dijalankan saat container start. Tapi kalau mau manual:

```bash
docker-compose exec app npx prisma migrate deploy
```

### Run Migrations (Development)

```bash
docker-compose -f docker-compose.dev.yml exec app npx prisma migrate dev
```

### Create New Migration

```bash
docker-compose -f docker-compose.dev.yml exec app npx prisma migrate dev --name migration_name
```

## 🐛 Troubleshooting

### Problem 1: Table `users` does not exist

**Error:**
```
The table `users` does not exist in the current database.
```

**Solution:**
```bash
# Run migrations
docker-compose -f docker-compose.dev.yml exec app npx prisma migrate dev --name init
```

### Problem 2: Port 3306 already in use

**Error:**
```
failed to bind host port for 0.0.0.0:3306
```

**Solution:**
Port 3306 sudah dipakai oleh MySQL lokal. Pastikan di `.env` pakai port 3307:
```env
DB_PORT=3307
```

### Problem 3: Container keeps restarting

**Check logs:**
```bash
docker-compose -f docker-compose.dev.yml logs app --tail=50
```

**Common causes:**
1. **Missing DATABASE_URL** - Sudah dihandle di docker-compose.yml
2. **Wrong main file path** - Fixed: `dist/src/main.js`
3. **npm dependencies not installed** - Rebuild: `docker-compose build --no-cache`

### Problem 4: Node version mismatch

**Error:**
```
npm warn EBADENGINE Unsupported engine
```

**Solution:**
Dockerfile sudah updated ke Node 20:
```dockerfile
FROM node:20-alpine
```

### Problem 5: EBUSY: resource busy or locked

**Error (dev mode):**
```
EBUSY: resource busy or locked, rmdir '/app/dist'
```

**Solution:**
Sudah fixed dengan remove `/app/dist` volume dari docker-compose.dev.yml.

### Problem 6: MySQL container unhealthy

**Error:**
```
MYSQL_USER="root", MYSQL_USER and MYSQL_PASSWORD are for configuring a regular user
```

**Solution:**
Sudah fixed - tidak pakai `MYSQL_USER` untuk root user.

## 📊 Health Check

### Check Container Status

```bash
# Production
docker-compose ps

# Development
docker-compose -f docker-compose.dev.yml ps
```

### Test API Endpoint

```bash
# Test API info
curl http://localhost:3001/api

# Test Swagger docs
curl http://localhost:3001/api/docs

# Test register endpoint
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User"
  }'
```

### Access Database

```bash
# Production
docker-compose exec mysql mysql -uroot -proot kinote

# Development
docker-compose -f docker-compose.dev.yml exec mysql mysql -uroot -proot kinote_dev
```

## 🔄 Common Commands

### Rebuild Containers

```bash
# Production
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Development
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml build --no-cache
docker-compose -f docker-compose.dev.yml up -d
```

### View Logs

```bash
# All logs
docker-compose logs -f

# App only
docker-compose logs -f app

# MySQL only
docker-compose logs -f mysql

# Last 50 lines
docker-compose logs --tail=50 app
```

### Restart Services

```bash
# Restart all
docker-compose restart

# Restart app only
docker-compose restart app
```

### Clean Up

```bash
# Stop and remove containers (keep data)
docker-compose down

# Stop and remove everything including volumes
docker-compose down -v

# Remove all unused Docker resources
docker system prune -a
```

## 🎨 Development Workflow

1. **Start development containers:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Edit code** - Changes auto-reload (hot-reload enabled)

3. **View logs:**
   ```bash
   docker-compose -f docker-compose.dev.yml logs -f app
   ```

4. **Run migrations if schema changed:**
   ```bash
   docker-compose -f docker-compose.dev.yml exec app npx prisma migrate dev
   ```

5. **Access database:**
   ```bash
   docker-compose -f docker-compose.dev.yml exec mysql mysql -uroot -proot kinote_dev
   ```

## 🚢 Production Deployment

### Build for Production

```bash
docker-compose build
```

### Start Production Services

```bash
docker-compose up -d
```

### Monitor Production

```bash
# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Check resource usage
docker stats
```

## 🔐 Security Notes

1. **Change JWT_SECRET** in production:
   ```bash
   JWT_SECRET=$(openssl rand -hex 64)
   ```

2. **Use strong database password**

3. **Configure CORS properly:**
   ```env
   CORS_ORIGIN=https://yourdomain.com
   ```

4. **Enable HTTPS** dengan reverse proxy (nginx/traefik)

5. **Regular backups** untuk database

## 📚 Additional Resources

- [Troubleshooting Guide](./TROUBLESHOOTING.md)
- [API Reference](../api/API_REFERENCE.md)
- [Email Verification Guide](../integration/EMAIL_VERIFICATION.md)
- [Multiplatform Integration](../integration/MULTIPLATFORM_GUIDE.md)

## 🆘 Need Help?

Jika masih ada masalah:

1. Check logs: `docker-compose logs -f app`
2. Check database: `docker-compose exec mysql mysql -uroot -proot kinote`
3. Rebuild clean: `docker-compose down -v && docker-compose build --no-cache && docker-compose up -d`
4. Check port conflicts: `netstat -tlnp | grep :3306`

---

**Last Updated**: November 6, 2025



