# IT Kingdom Bengaluru — Production Deployment Guide

This guide details the deployment of the hardened IT Kingdom platform (React 19 + Express 5 + Google Sheets Primary Database + Nodemailer Transactional Email).

---

## 🏗️ Architecture Overview

```text
                      ┌────────────────────────────────────────┐
                      │    Domain: itkingdom.in / DNS A-Record  │
                      └───────────────────┬────────────────────┘
                                          ▼
                      ┌────────────────────────────────────────┐
                      │          Hostinger / VPS Node Server   │
                      │  - Serves API routes on /api/*         │
                      │  - Serves React SPA (frontend/dist)    │
                      │  - Runs via server.js on Node 20/22    │
                      └───────┬────────────────────────┬───────┘
                              │                        │
                              ▼                        ▼
            ┌───────────────────────────┐   ┌─────────────────────────────┐
            │   Google Sheets Database  │   │ Transactional Email Gateway │
            │  - Sole persistent store  │   │  - Nodemailer SMTP          │
            │  - 10 Verified Data Tabs  │   │  - Dual customer/shop alerts│
            │  - In-Memory Cache Read   │   └─────────────────────────────┘
            │  - Live Write-Through     │
            └───────────────────────────┘
```

> **Database Architecture**: Google Sheets API v4 serves as the single persistent database across 10 synchronized tabs (`Users`, `Bookings`, `DesktopQuotes`, `Leads`, `Notifications`, `AuditLogs`, `SiteSettings`, `Products`, `Services`, `Diagnostics`). All reads are delivered sub-millisecond from memory, while mutations write-through to Sheets with exponential backoff and background retry queues.

---

## ⚠️ Important Hosting Considerations: Hostinger vs. Vercel

- **Hostinger (Recommended Full-Stack Host)**:
  Hostinger Cloud / Web Hosting with Node.js support or Hostinger VPS runs the unified `server.js` process. In this configuration, Express handles all `/api/*` requests, rate limiting, and email dispatching, while also serving the compiled React static files from `frontend/dist`.
- **Vercel (Frontend Only)**:
  Vercel is primarily a static site and serverless host. Deploying this repository directly to Vercel will build and serve only the frontend application (`/frontend`). Because Express is a stateful HTTP server holding in-memory write caches and live rate limiters, **the Express backend must be hosted on Hostinger, a VPS, or a Node.js container service (Railway, Render, DigitalOcean)**, with the frontend `VITE_SITE_URL` pointing to the backend API origin.

---

## 📋 Pre-Deployment Quality Checks

Before deploying to production, run the automated verification suite:

```bash
# 1. Enforce strict zero-price policy
npm run check:no-price

# 2. Verify TypeScript strict type-checking and linting
npm run lint

# 3. Run validation, token generation, services, and smoke tests
npm test

# 4. Compile frontend production bundle
npm run build
```

All 4 commands must pass with zero errors.

---

## 🚀 Option 1: Hostinger Cloud / Web Hosting with Node.js (hPanel)

### Step 1: Configure Node.js Application in hPanel
1. Log in to [Hostinger hPanel](https://hpanel.hostinger.com/).
2. Select your website (`itkingdom.in`) ➔ Click **Manage**.
3. In the sidebar, select **Node.js**.
4. Configure application settings:
   - **Node.js Version**: Select **20.x** or **22.x** (LTS).
   - **Application Mode**: **Production**.
   - **Application Root**: `/` (or `public_html`).
   - **Application Startup File**: `server.js`.
   - **Application URL**: `https://itkingdom.in`.

### Step 2: Set Environment Variables in hPanel
Add the following environment variables in hPanel (do not hardcode real credentials in git):

| Variable | Value / Instructions |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `3000` (or leave Hostinger default) |
| `SITE_URL` | `https://itkingdom.in` |
| `GOOGLE_SHEET_ID` | Your Google Spreadsheet ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email |
| `GOOGLE_PRIVATE_KEY` | Private key string formatted with `\n` |
| `JWT_SECRET` | 64+ char random string for session tokens |
| `ADMIN_EMAILS` | `itkingdom.support.in@gmail.com` |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash generated via `npm run hash-password` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `SMTP_HOST` | `smtp.gmail.com` (or `smtp.titan.email`) |
| `SMTP_PORT` | `465` (SSL) |
| `SMTP_USER` | `itkingdom.support.in@gmail.com` |
| `SMTP_PASS` | 16-character App Password |
| `SENDER_EMAIL` | `itkingdom.support.in@gmail.com` |
| `SHOP_NOTIFY_EMAILS` | `itkingdom.support.in@gmail.com` |

> [!IMPORTANT]
> The server will refuse to start in production if `JWT_SECRET` or `ADMIN_PASSWORD_HASH` is missing or uses weak default values.

### Step 3: Deploy via Git
1. In hPanel under **Git Repository**, connect your repository branch:
   - Repository URL: `https://github.com/Tinexit/IT-Kingdom.git`
   - Branch: `feature/finish-app` (or `main` after pull request merge)
2. Deploy the repository.
3. In hPanel SSH/terminal or console:
   ```bash
   npm run install:all
   npm run build
   ```
4. Click **Restart Application** in the Node.js dashboard.

---

## 🚀 Option 2: Hostinger VPS / Ubuntu Linux (PM2 + Nginx)

For full control, high performance, and automatic SSL:

### Step 1: Server Setup
```bash
# Update Ubuntu packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx

# Install PM2 process manager
sudo npm install -g pm2
```

### Step 2: Clone and Build
```bash
# Create application directory
sudo mkdir -p /var/www/itkingdom
sudo chown -R $USER:$USER /var/www/itkingdom
cd /var/www/itkingdom

# Clone repo and checkout branch
git clone https://github.com/Tinexit/IT-Kingdom.git .
git checkout feature/finish-app

# Install dependencies and build frontend
npm run install:all
npm run build
```

### Step 3: Configure Environment
Create `/var/www/itkingdom/.env` and restrict permissions:
```bash
chmod 600 /var/www/itkingdom/.env
```
Populate `.env` with all variables from `.env.example`.

### Step 4: Start Process with PM2
```bash
# Start backend
pm2 start server.js --name "itkingdom-api" --time

# Save PM2 process list and configure auto-start on reboot
pm2 save
pm2 startup
```

### Step 5: Configure Nginx Reverse Proxy
Create `/etc/nginx/sites-available/itkingdom.in`:
```nginx
server {
    server_name itkingdom.in www.itkingdom.in;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site and install SSL certificate via Certbot:
```bash
sudo ln -s /etc/nginx/sites-available/itkingdom.in /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Install free Let's Encrypt SSL
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d itkingdom.in -d www.itkingdom.in
```

---

## 🔍 Post-Deployment Verification

1. **Health Check**:
   ```bash
   curl -I https://itkingdom.in/api/health
   # Should return HTTP 200 with status: "healthy" and db: "Google Sheets API v4"
   ```
2. **Track Reference Token**:
   Navigate to `https://itkingdom.in/track/ITK-202610-7503` to verify the public tracking interface displays status timeline without leaking prices or PII.
3. **Admin Dashboard Login**:
   Visit `https://itkingdom.in/admin` and sign in with authorized Google credentials or password hash. Verify overview metrics display live request volumes with zero revenue fields.
