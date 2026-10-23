# IT Kingdom Bengaluru — Complete Hostinger & Production Deployment Guide

This guide walks you step-by-step through deploying your full-stack IT Kingdom platform (React 19 + Express.js + MongoDB Atlas + Transactional Email) to **Hostinger**.

---

## Architecture Overview

```
                      ┌───────────────────────────────────────┐
                      │    Domain: itkingdom.in / DNS A-Record │
                      └──────────────────┬────────────────────┘
                                         ▼
                      ┌───────────────────────────────────────┐
                      │          Hostinger Web Server         │
                      │  - Serves API routes on /api/*        │
                      │  - Serves React SPA (frontend/dist)   │
                      │  - Runs via server.js on Node 20/22   │
                      └──────────────┬────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
    ┌───────────────────────────┐         ┌─────────────────────────────┐
    │   MongoDB Atlas Cluster   │         │ Transactional Email Gateway │
    │  - Users & Bookings       │         │  - Resend / SendGrid / SMTP │
    │  - Leads & PC Quotes      │         │  - itkingdom.support.in@... │
    └───────────────────────────┘         └─────────────────────────────┘
```

---

## Prerequisites (Before Deploying)

1. **MongoDB Atlas Database URL**:
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free or shared cluster.
   - Click **Database Access** ➔ Add a database user (e.g. `itk_admin`) with a secure password.
   - Click **Network Access** ➔ Add IP Address ➔ Select **Allow Access From Anywhere** (`0.0.0.0/0`) or enter your Hostinger server IP.
   - Click **Connect** ➔ **Drivers (Node.js)** ➔ Copy the connection string:
     ```
     mongodb+srv://itk_admin:<password>@cluster0.xxxxx.mongodb.net/itkingdom?retryWrites=true&w=majority
     ```

2. **Your GitHub Repository**:
   - Push your code to your GitHub repository (e.g. `https://github.com/Tinexit/IT-Kingdom`).

---

## Method 1: Hostinger Cloud / Web Hosting with Node.js (hPanel GUI)

*Best if you have Hostinger Cloud Startup / Professional / Enterprise or Web Hosting with the Node.js feature enabled.*

### Step 1: Open Node.js in Hostinger hPanel
1. Log in to [Hostinger hPanel](https://hpanel.hostinger.com/).
2. Go to **Websites** ➔ Select your domain (`itkingdom.in`) ➔ Click **Manage**.
3. In the search bar on the left sidebar, type **Node.js** and click on it.

### Step 2: Configure the Node.js Application
Fill in the configuration fields:
- **Node.js Version**: Select **20.x** or **22.x** (LTS).
- **Application Mode**: **Production**.
- **Application Root**: `/` (or `public_html` depending on your directory structure).
- **Application Startup File**: `server.js`
- **Application URL**: `https://itkingdom.in`

### Step 3: Set Environment Variables
In the **Environment Variables** section in hPanel, add the following key-value pairs:

| Variable Name | Example / Recommended Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `3000` (or leave default assigned by Hostinger) |
| `MONGODB_URI` | `mongodb+srv://itk_admin:<password>@cluster0.xxxxx.mongodb.net/itkingdom?retryWrites=true&w=majority` |
| `JWT_SECRET` | Generate a 32+ character random secret string |
| `ADMIN_EMAILS` | `itkingdom.support.in@gmail.com` |
| `ADMIN_DEFAULT_PASSWORD` | `ITKingdom@2026` (or your chosen password) |
| `SENDER_EMAIL` | `itkingdom.support.in@gmail.com` |
| `ADMIN_EMAIL` | `itkingdom.support.in@gmail.com` |
| `VITE_SITE_URL` | `https://itkingdom.in` |

*(Optional email keys if using Resend or SMTP)*:
- `RESEND_API_KEY`: `re_xxxxxxxxx` (if using Resend)
- **OR** Hostinger Titan SMTP:
  - `SMTP_HOST`: `smtp.titan.email`
  - `SMTP_PORT`: `587`
  - `SMTP_USER`: `itkingdom.support.in@gmail.com` (or your Titan domain email)
  - `SMTP_PASS`: `YourEmailPassword`

### Step 4: Deploy and Build Code
1. Under **Git Repository**, connect your GitHub repository:
   - Repository URL: `https://github.com/Tinexit/IT-Kingdom`
   - Branch: `main`
2. Click **Pull / Deploy**.
3. Open the **Terminal / SSH** or **NPM Scripts** section in hPanel and run:
   ```bash
   npm install
   npm run build
   ```
4. Click **Restart Application**.
5. Test by visiting `https://itkingdom.in/api/health` — it will return:
   ```json
   {"status":"online","database":"connected (MongoDB Atlas)",...}
   ```

---

## Method 2: Hostinger VPS (Virtual Private Server with Ubuntu)

*Best for full control, automatic SSL certificates, background daemons, and zero execution time limits.*

### Step 1: Connect to your Hostinger VPS via SSH
```bash
ssh root@YOUR_SERVER_IP
```

### Step 2: Install Node.js 22, Git, and PM2
```bash
# Update packages
apt update && apt upgrade -y

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs git nginx

# Install PM2 process manager globally
npm install -g pm2
```

### Step 3: Clone Your Repository & Setup Environment
```bash
# Navigate to web directory
cd /var/www

# Clone repository
git clone https://github.com/Tinexit/IT-Kingdom.git it-kingdom
cd it-kingdom

# Create production .env file
nano .env
```

Paste your production `.env` configuration:
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://itk_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/itkingdom?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
ADMIN_EMAILS=itkingdom.support.in@gmail.com
ADMIN_DEFAULT_PASSWORD=ITKingdom@2026
SENDER_EMAIL=itkingdom.support.in@gmail.com
ADMIN_EMAIL=itkingdom.support.in@gmail.com
VITE_SITE_URL=https://itkingdom.in
```
Save with `Ctrl+O` ➔ `Enter` ➔ `Ctrl+X`.

### Step 4: Install Dependencies & Build Frontend
```bash
npm install
npm run build
```

### Step 5: Start the Server with PM2
```bash
# Start server with auto-restart
pm2 start server.js --name "it-kingdom"

# Enable PM2 to start automatically on server reboot
pm2 startup
pm2 save
```

### Step 6: Configure Nginx Reverse Proxy
Create an Nginx configuration file:
```bash
nano /etc/nginx/sites-available/itkingdom
```

Paste this configuration:
```nginx
server {
    listen 80;
    server_name itkingdom.in www.itkingdom.in;

    client_max_body_size 20M;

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

Enable the site and restart Nginx:
```bash
ln -s /etc/nginx/sites-available/itkingdom /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

### Step 7: Install Free Let's Encrypt SSL
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d itkingdom.in -d www.itkingdom.in
```

---

## Verifying the Deployment

1. **Frontend App**: Visit `https://itkingdom.in` — your React application with all motion effects, dark/light themes, and service catalogs should load immediately.
2. **API Health Check**: Visit `https://itkingdom.in/api/health` ➔ should return `{"status":"online","database":"connected (MongoDB Atlas)"}`.
3. **Repair Booking Flow**: Submit a test booking ➔ receive your `ITK-XXXXXX` token and check that it tracks live at `https://itkingdom.in/?track=ITK-XXXXXX`.
4. **Owner Portal**: Go to `https://itkingdom.in/admin` ➔ Sign in with:
   - Email: `itkingdom.support.in@gmail.com`
   - Password: `ITKingdom@2026`
   ➔ Verify live metrics, bookings, and unread notifications appear on the workbench.

---

## Ongoing Updates (When You Push Code Changes to GitHub)

Whenever you push new features or updates to GitHub:

### If using Hostinger hPanel:
1. In hPanel, click **Git** ➔ **Deploy**.
2. Run `npm run build`.
3. Click **Restart**.

### If using Hostinger VPS:
```bash
cd /var/www/it-kingdom
git pull origin main
npm install
npm run build
pm2 restart it-kingdom
```
