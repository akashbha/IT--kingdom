# IT Kingdom Bengaluru — Complete Hostinger & Production Deployment Guide

This guide walks you step-by-step through deploying your full-stack IT Kingdom platform (React 19 + Express.js + Google Sheets Primary Database + Transactional Email) to **Hostinger** (via **Hostinger hPanel Node.js Application** or **Hostinger VPS**).

---

## 🏗️ Architecture Overview

```text
                      ┌───────────────────────────────────────┐
                      │    Domain: itkingdom.in / DNS A-Record │
                      └──────────────────┬────────────────────┘
                                         ▼
                      ┌───────────────────────────────────────┐
                      │          Hostinger Web Server         │
                      │  - Serves API routes on /api/*        │
                      │  - Serves React SPA (frontend/dist)   │
                      │  - Runs via server.js on Node 20/22   │
                      └───────┬───────────────────────┬───────┘
                              │                       │
                              ▼                       ▼
            ┌───────────────────────────┐   ┌─────────────────────────────┐
            │   Google Sheets Database  │   │ Transactional Email Gateway │
            │  - Spreadsheet ID:        │   │  - Resend / SendGrid / SMTP │
            │    12zqFF4LJR0op1NE...    │   │  - itkingdom.support.in@... │
            │  - 11 Verified Data Tabs  │   └─────────────────────────────┘
            │  - In-Memory Cache Read   │
            │  - Live Write-Through     │
            └───────────────────────────┘
```

> **Database Note**: In accordance with system specifications, **MongoDB has been completely eliminated**. The primary persistent database is **Google Sheets API v4**, backed by an intelligent in-memory store for zero-latency instant reads and reliable background write-through mirroring across all 11 tabs (`Users`, `Bookings`, `DesktopQuotes`, `Leads`, `Notifications`, `AuditLogs`, `SiteSettings`, `Products`, `Services`, `Payments`, `Diagnostics`).

---

## 📋 Prerequisites (Before Deploying)

1. **Google Sheets Service Account Credentials**:
   - Google Spreadsheet ID: `12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w`
   - Your service account JSON file (`service-account.json`) containing:
     - `client_email` (e.g. `it-kingdom-sheet-service@...iam.gserviceaccount.com`)
     - `private_key` (Google Cloud RSA key)
   - Ensure the Google Sheet is shared with your service account email with **Editor** permissions.

2. **Your GitHub Repository**:
   - Repository URL: `https://github.com/Tinexit/IT-Kingdom`
   - Push your latest verified code to `main`.

---

## 🚀 Method 1: Hostinger Cloud / Web Hosting with Node.js (hPanel GUI)

*Recommended for Hostinger Cloud Startup / Professional / Enterprise or Web Hosting with the Node.js selector.*

### Step 1: Open Node.js in Hostinger hPanel
1. Log in to [Hostinger hPanel](https://hpanel.hostinger.com/).
2. Navigate to **Websites** ➔ Select your domain (`itkingdom.in`) ➔ Click **Manage**.
3. In the search bar on the left sidebar, type **Node.js** and click on it.

### Step 2: Configure the Node.js Application
Fill in the configuration fields:
- **Node.js Version**: Select **20.x** or **22.x** (LTS).
- **Application Mode**: **Production**.
- **Application Root**: `/` (or `public_html` depending on your domain directory setup).
- **Application Startup File**: `server.js`
- **Application URL**: `https://itkingdom.in`

### Step 3: Set Environment Variables
In the **Environment Variables** section in hPanel, add the following key-value pairs:

| Variable Name | Value / Description |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `3000` (or leave default assigned by Hostinger) |
| `GOOGLE_SHEET_ID` | `12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w` |
| `GOOGLE_APPLICATION_CREDENTIALS` | `./service-account.json` |
| `JWT_SECRET` | Generate a 32+ character random secret string |
| `ADMIN_EMAILS` | `itkingdom.support.in@gmail.com` |
| `ADMIN_DEFAULT_PASSWORD` | `ITKingdom@2026` (or your chosen admin password) |
| `SENDER_EMAIL` | `itkingdom.support.in@gmail.com` |
| `ADMIN_EMAIL` | `itkingdom.support.in@gmail.com` |
| `VITE_SITE_URL` | `https://itkingdom.in` |

*(Optional email keys if using Hostinger Titan SMTP or Gmail SMTP)*:
- `SMTP_HOST`: `smtp.titan.email` (or `smtp.gmail.com`)
- `SMTP_PORT`: `465` (SSL) or `587` (TLS)
- `SMTP_USER`: `itkingdom.support.in@gmail.com` (or your Titan domain email)
- `SMTP_PASS`: Your App Password or Titan mailbox password

### Step 4: Upload `service-account.json`
1. In hPanel, open **File Manager**.
2. Navigate to your application root directory (where `server.js` is located).
3. Upload your `service-account.json` file.
4. Verify that permissions are set to `600` or `640` (restricted to server process).

### Step 5: Connect GitHub & Build
1. In hPanel under **Git Repository**, connect your GitHub repo:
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
   {
     "status": "online",
     "database": "connected (Google Sheets Primary DB)",
     "sheetSync": true,
     "spreadsheetId": "12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w"
   }
   ```

---

## 💻 Method 2: Hostinger VPS (Virtual Private Server with Ubuntu)

*Recommended for full control, automatic Let's Encrypt SSL certificates, background daemons, and zero execution time limits.*

### Step 1: Connect to your Hostinger VPS via SSH
```bash
ssh root@YOUR_SERVER_IP
```

### Step 2: Install Node.js 22 LTS, Git, and PM2
```bash
# Update Ubuntu package lists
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
GOOGLE_SHEET_ID=12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w
GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
JWT_SECRET=your_super_secret_jwt_key_here
ADMIN_EMAILS=itkingdom.support.in@gmail.com
ADMIN_DEFAULT_PASSWORD=ITKingdom@2026
SENDER_EMAIL=itkingdom.support.in@gmail.com
ADMIN_EMAIL=itkingdom.support.in@gmail.com
VITE_SITE_URL=https://itkingdom.in
```
Save with `Ctrl+O` ➔ `Enter` ➔ `Ctrl+X`.

### Step 4: Upload `service-account.json`
Upload your Google Cloud service account JSON file to `/var/www/it-kingdom/service-account.json` using SCP:
```bash
scp service-account.json root@YOUR_SERVER_IP:/var/www/it-kingdom/service-account.json
chmod 600 /var/www/it-kingdom/service-account.json
```

### Step 5: Install Dependencies & Build Frontend
```bash
npm install
npm run build
```

### Step 6: Start the Server with PM2
```bash
# Start server with auto-restart
pm2 start server.js --name "it-kingdom"

# Enable PM2 to start automatically on server reboot
pm2 startup
pm2 save
```

### Step 7: Configure Nginx Reverse Proxy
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

### Step 8: Install Free Let's Encrypt SSL
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d itkingdom.in -d www.itkingdom.in
```

---

## 🔍 Verifying the Deployment

1. **Frontend App**: Visit `https://itkingdom.in` — your React application with all motion effects, dark/light themes, service catalogs, and live quotation builder loads immediately.
2. **API Health Check**: Visit `https://itkingdom.in/api/health` ➔ returns:
   ```json
   {
     "status": "online",
     "database": "connected (Google Sheets Primary DB)",
     "sheetSync": true,
     "spreadsheetId": "12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w"
   }
   ```
3. **Repair Booking Flow**: Submit a test booking ➔ receive your `ITK-XXXXXX` token and check that it tracks live at `https://itkingdom.in/?track=ITK-XXXXXX` and appears immediately in the Google Sheet `Bookings` tab.
4. **Desktop Quotation Flow**: Visit `/assembled-desktop-quote` ➔ submit a custom build specification ➔ receive your `PCQ-XXXXXX` token and verify row appears in `DesktopQuotes` tab.
5. **Owner Portal**: Go to `https://itkingdom.in/admin` ➔ Sign in with:
   - Email: `itkingdom.support.in@gmail.com`
   - Password: `ITKingdom@2026`
   ➔ Verify live metrics, bookings, quotes, leads, and unread notifications appear on the workbench.

---

## 🔄 Ongoing Updates (When You Push Code Changes to GitHub)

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
