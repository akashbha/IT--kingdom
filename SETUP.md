# IT Kingdom Bengaluru v2 — Complete Setup & Deployment Guide

This document details the complete end-to-end configuration for **IT Kingdom Bengaluru v2** (Hardware Sales + Chip-Level Diagnostics & Repair, Bengaluru West), covering Google Cloud APIs, Google Workspace Live Mirroring, MongoDB Atlas, Transactional Email, Razorpay Payment Gateway, and Hostinger Deployment.

---

## 1. Architecture Overview

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion.
- **Backend**: Node.js 22 + Express 5 (Single production server `server.js` serving `/api/*` and compiled frontend `/dist`).
- **Database**: MongoDB Atlas with Mongoose connection pooling (`maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`) and automatic dev in-memory fallback.
- **Admin Auth**: Dual-mode authentication (Google Identity Services OAuth for shop admins + secure bcrypt HMAC-SHA256 JWT fallback).
- **Google Mirror**: Primary writes to MongoDB Atlas immediately write-through to Google Sheets (10 tabs) and Google Drive (`/ITKingdom/{Quotes,Invoices,Backups,Uploads}`).
- **Dual Email Notification**: Every event (booking, quote, lead, payment) notifies both the customer and the central owner inbox (`itkingdom.support.in@gmail.com`).

---

## 2. Google Cloud Platform & AI Studio Setup

### 2.1 Enable Required Google APIs
1. Navigate to the [Google Cloud Console](https://console.cloud.google.com/).
2. Select your project (e.g., `gen-lang-client-0548258478` or your custom production project).
3. Open **APIs & Services > Library** and enable:
   - **Google Sheets API v4**
   - **Google Drive API v3**
   - **Gmail API**
   - **Google Identity Services (Google Sign-In)**

### 2.2 Configure OAuth 2.0 Web Client ID (Admin Login)
1. Go to **APIs & Services > Credentials**.
2. Click **Create Credentials > OAuth client ID**.
3. Application Type: **Web application**.
4. Name: `IT Kingdom Bengaluru Admin Console`.
5. **Authorized JavaScript origins**:
   - `http://localhost:3000` (Local Development)
   - `https://itkingdom.in` (Production Domain)
   - `https://www.itkingdom.in`
   - Your Hostinger IP / subdomains (e.g. `https://srv*.hostinger.com`)
6. Copy the generated Client ID (e.g., `645058859914-r1nbuclop92qh0pqs98nmrv4a43uq0bq.apps.googleusercontent.com`).
7. Set this value in your environment as `VITE_GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_ID`.

### 2.3 Scopes Requested
- `https://www.googleapis.com/auth/spreadsheets` (Read & write mirror sheets)
- `https://www.googleapis.com/auth/drive.file` (Upload quotes, invoices, and diagnostics)
- `https://www.googleapis.com/auth/gmail.send` (Send transaction and status receipts)
- `openid`, `email`, `profile` (Admin authentication)

### 2.4 Service Account Setup (Server-to-Server Sync)
For autonomous, headless background sync:
1. Go to **IAM & Admin > Service Accounts**.
2. Click **Create Service Account**:
   - Name: `itk-sync-service`
   - ID: `itk-sync-service@<project-id>.iam.gserviceaccount.com`
3. Click **Keys > Add Key > Create new key > JSON**. Download the key file securely.
4. Extract the following values into your server `.env`:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL=itk-sync-service@<project-id>.iam.gserviceaccount.com`
   - `GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgI...\n-----END PRIVATE KEY-----\n"`
5. **Crucial Step**: Create your Google Spreadsheet ("IT Kingdom Bengaluru — Master Database") and Google Drive folder ("ITKingdom"). Click **Share** on both, and add `itk-sync-service@<project-id>.iam.gserviceaccount.com` as **Editor**.

---

## 3. Google Sheets 10-Tab Structure

The sync engine automatically provisions and verifies the following 10 tabs upon first sync:

| Tab Name | Data Mirrored | Key Identifier |
| :--- | :--- | :--- |
| `Bookings` | Customer repair bookings & doorstep pickups | Token (e.g. `ITK-202610-0012`) |
| `Leads` | General inquiries, corporate leads, callbacks | Lead ID |
| `DesktopQuotes` | Assembled PC specs, budgets, components, BOM | Quote Ref (e.g. `PCQ-2310-8472`) |
| `RepairJobs` | Bench diagnostics, technician stages, notes | Job ID / Token |
| `Products` | Hardware catalog (Laptops, Desktops, Spares) | Product SKU |
| `Services` | Diagnostic & repair service catalog | Service Slug |
| `BlogPosts` | Technical guides & diagnostic writeups | Post Slug |
| `Settings` | Site config (Phone, WhatsApp, Addresses, Hours) | Setting Key |
| `Payments` | Razorpay & UPI transactions, receipts | Payment ID (e.g. `PAY-1810-...`) |
| `AuditLogs` | Immutable security trail, admin logins, mutations | Log ID |

---

## 4. MongoDB Atlas Database Setup

1. Create a free M0 or production M10+ cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a Database User (e.g. `itk_admin`) with `readWriteAnyDatabase` privileges.
3. Under **Network Access**, add:
   - `0.0.0.0/0` (or your specific Hostinger VPS static IP).
4. Get your connection string:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/itkingdom?retryWrites=true&w=majority
   ```
5. Place this in your backend `.env` file. If MongoDB is offline, the backend gracefully falls back to memory store without crashing.

---

## 5. Dual Transactional Email Engine

Every system event automatically emails:
1. **The customer** (booking confirmation, quote copy, payment receipt).
2. **The owner** (`itkingdom.support.in@gmail.com`).

Supported providers:
- **Resend** (Recommended): `RESEND_API_KEY=re_...`
- **SendGrid**: `SENDGRID_API_KEY=SG....`
- **Nodemailer SMTP**:
  ```
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=itkingdom.support.in@gmail.com
  SMTP_PASS=your-16-digit-app-password
  EMAIL_FROM=IT Kingdom Bengaluru <itkingdom.support.in@gmail.com>
  ```

---

## 6. Payment Gateway Configuration (Razorpay & UPI)

1. Sign in to your [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Under **Settings > API Keys**, generate Test and Live Key pairs.
3. Set in `.env`:
   ```
   RAZORPAY_KEY_ID=rzp_live_...
   RAZORPAY_KEY_SECRET=...
   RAZORPAY_WEBHOOK_SECRET=...
   ```
4. **Fallback UPI QR**:
   If Razorpay keys are not yet configured, the system automatically presents the verified instant UPI QR code for `9620969619@okbizaxis` and "Pay at pickup" on all payable routes (`/pay/:refType/:refId`).

---

## 7. Key Rotation Procedures

- **JWT Secret**:
  Update `JWT_SECRET` in `.env`. Existing sessions will invalidate after 12h, requiring re-login.
- **Service Account Key**:
  In Google Cloud Console, click **IAM > Service Accounts > Add Key**, test with the new key in `.env`, and delete the previous key.
- **Razorpay Secrets**:
  Use the `/admin` **Payment Gateway** workbench to test and validate credentials with zero downtime.

---

## 8. Deployment on Hostinger

### Option A: Hostinger VPS / Cloud Server (Recommended)
1. SSH into Hostinger VPS:
   ```bash
   ssh root@<your-vps-ip>
   ```
2. Clone repository & install dependencies:
   ```bash
   git clone https://github.com/<your-account>/itkingdom-bengaluru.git
   cd itkingdom-bengaluru
   npm install
   ```
3. Create `.env` file with your credentials:
   ```bash
   cp .env.example .env
   nano .env
   ```
4. Build the frontend bundle:
   ```bash
   npm run build
   ```
5. Run under PM2 process manager:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "itkingdom-app"
   pm2 save
   pm2 startup
   ```
6. Configure Nginx reverse proxy with SSL (Let's Encrypt Certbot).

### Option B: Hostinger hPanel Node.js Application
1. In hPanel, go to **Websites > Node.js Application**.
2. Select Node version **20.x or 22.x**.
3. Application Root: `/`
4. Application Startup File: `server.js`
5. Click **Run NPM Install** and **Build Assets**.
6. Set Environment Variables in the hPanel Environment section.
7. Restart the Node.js application.
