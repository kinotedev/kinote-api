# Railway Deployment Quick Start

Deploy Kinote API to Railway in 5 minutes!

## Prerequisites

- Railway account (free tier available)
- GitHub account
- Code pushed to GitHub repository

## Step 1: Push to GitHub

```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin https://github.com/yourusername/kinote.git
git push -u origin main
```

## Step 2: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Click "Start a New Project"
3. Select "Deploy from GitHub repo"
4. Choose your kinote repository
5. Railway will auto-detect NestJS and start building

## Step 3: Add MySQL Database

1. In your Railway project
2. Click "+ New"
3. Select "Database"
4. Choose "MySQL"
5. Railway provisions database automatically

## Step 4: Configure Environment Variables

In Railway dashboard, go to your app service → Variables:

### Required Variables

```env
# Database (Auto-provided by Railway MySQL)
DB_HOST=${{MySQL.MYSQL_HOST}}
DB_PORT=${{MySQL.MYSQL_PORT}}
DB_USER=${{MySQL.MYSQL_USER}}
DB_PASSWORD=${{MySQL.MYSQL_PASSWORD}}
DB_NAME=${{MySQL.MYSQL_DATABASE}}

# JWT (Generate your own)
JWT_SECRET=your-generated-64-char-secret
JWT_EXPIRATION=7d

# SMTP (Your Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM=your-email@gmail.com

# Application
NODE_ENV=production
APP_PORT=3000
APP_URL=${{RAILWAY_PUBLIC_DOMAIN}}
CORS_ORIGIN=*
```

**Note**: Railway auto-injects `${{MySQL.VARIABLE}}` references.

## Step 5: Generate Domain

1. In your app service settings
2. Click "Generate Domain"
3. Railway provides a public URL like `kinote-production.up.railway.app`

## Step 6: Run Migrations

Railway automatically runs migrations if you have a `build` script. But you can also run manually:

1. Go to your service
2. Click "Deploy" → "Deployments"
3. Click latest deployment → "View Logs"
4. Verify migrations ran successfully

Or use Railway CLI:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
railway link

# Run migrations
railway run npx prisma migrate deploy
```

## Step 7: Test API

Access your API:

```
https://your-app-name.up.railway.app/api/docs
```

## Environment Variables Reference

Railway provides these automatically when you add MySQL:

| Variable    | Railway Reference           |
| ----------- | --------------------------- |
| DB_HOST     | `${{MySQL.MYSQL_HOST}}`     |
| DB_PORT     | `${{MySQL.MYSQL_PORT}}`     |
| DB_USER     | `${{MySQL.MYSQL_USER}}`     |
| DB_PASSWORD | `${{MySQL.MYSQL_PASSWORD}}` |
| DB_NAME     | `${{MySQL.MYSQL_DATABASE}}` |

## Monitoring

### View Logs

```bash
railway logs
```

Or in dashboard: Service → Deployments → View Logs

### Check Metrics

Dashboard shows:

- CPU usage
- Memory usage
- Request count
- Deployment history

## Custom Domain

1. Go to service settings
2. Click "Custom Domains"
3. Add your domain (e.g., `api.yourdomain.com`)
4. Update DNS:
   ```
   Type: CNAME
   Name: api
   Value: your-app.up.railway.app
   ```

## Pricing

**Free Tier:**

- $5 credit/month
- Shared CPU
- 512MB RAM
- Perfect for testing

**Pro Plan:**

- $20/month
- More resources
- Priority support
- Custom domains included

## Troubleshooting

### Build Failed

**Check Logs:**

```bash
railway logs
```

**Common issues:**

- Missing `package.json` scripts
- Build errors
- Node version mismatch

**Fix**: Ensure `package.json` has:

```json
{
  "scripts": {
    "build": "nest build",
    "start:prod": "node dist/main"
  }
}
```

### Database Connection Failed

**Check Variables:**

1. Verify all `DB_*` variables set
2. Ensure using Railway references `${{MySQL.*}}`
3. Check MySQL service is running

### Migrations Not Running

**Manual Migration:**

```bash
railway run npx prisma migrate deploy
```

**Or add to start script:**

```json
{
  "scripts": {
    "start:prod": "npx prisma migrate deploy && node dist/main"
  }
}
```

## Best Practices

### 1. Use Environment Variables

```env
# Production values
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

### 2. Enable Health Checks

Add to `main.ts`:

```typescript
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
```

### 3. Set Up Alerts

Railway dashboard → Service → Settings → Notifications

### 4. Regular Backups

Railway auto-backups MySQL, but you can also:

```bash
railway run mysqldump > backup.sql
```

## Updating Your App

Railway auto-deploys on git push:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Railway will:

1. Detect changes
2. Build new image
3. Run migrations
4. Deploy seamlessly

## Railway CLI Commands

```bash
# Login
railway login

# Link project
railway link

# View logs
railway logs

# Run command
railway run <command>

# Open dashboard
railway open
```

## Next Steps

- [Full Deployment Guide](./DEPLOYMENT.md)
- [Setup Guide](../setup/SETUP.md)
- [API Documentation](../api/API_REFERENCE.md)

## Resources

- [Railway Docs](https://docs.railway.app)
- [Railway CLI](https://docs.railway.app/develop/cli)
- [NestJS on Railway](https://docs.railway.app/guides/nestjs)

---

**Need help?** Check [Railway Community](https://help.railway.app)
