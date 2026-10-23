# IT Kingdom Bengaluru v2 — Complete Setup & Deployment Guide

This document details the complete end-to-end configuration for **IT Kingdom Bengaluru v2** (Hardware Sales + Chip-Level Diagnostics & Repair, Bengaluru West), covering Google Cloud APIs, Google Workspace Live Mirroring, MongoDB Atlas, Transactional Email, Razorpay Payment Gateway, and Production Deployment.

---

## 1. Architecture Overview

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Motion.
- **Backend**: Node.js 22 + Express 5 (Single production server `server.js` serving `/api/*` and compiled frontend `/dist`).
- **Database**: MongoDB Atlas with Mongoose connection pooling (`maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`) and automatic dev in-memory fallback.
- **Admin Auth**: Single-email restricted Google Identity Services OAuth (Strictly `itkingdom.support.in@gmail.com`) + secure bcrypt HMAC-SHA256 JWT fallback.
- **Google Sheets Live Mirror**: Reads stay on MongoDB / local store. Writes to database immediately write-through to Google Sheets (11 tabs) and Google Drive (`/ITKingdom/{Quotes,Invoices,Backups,Uploads}`).
- **Dual Email Notification**: Every event (booking, quote, lead, payment, bench job) notifies both the customer and the central owner inbox (`itkingdom.support.in@gmail.com`).

---

## 2. Google Cloud Platform & Google Sheets Setup

### 2.1 Target Google Spreadsheet & Permissions
- **Spreadsheet URL**: https://docs.google.com/spreadsheets/d/12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w/edit?gid=0
- **Spreadsheet ID**: `12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w`

#### Mandatory Sharing Steps:
1. Open the spreadsheet in Google Sheets.
2. Click the blue **Share** button in the top right.
3. In the "Add people and groups" input, enter your **Service Account Email** (e.g. `itk-sync-service@<project-id>.iam.gserviceaccount.com`).
4. Set role to **Editor** and uncheck "Notify people" (service accounts cannot receive notification invites).
5. Click **Share** / **Confirm**.
6. Repeat for your Google Drive folder (`/ITKingdom/`), giving the service account **Editor** access.

### 2.2 Google Cloud APIs to Enable
In [Google Cloud Console](https://console.cloud.google.com/), enable the following APIs under **APIs & Services > Library**:
- **Google Sheets API v4**
- **Google Drive API v3**
- **Google Identity Services**

### 2.3 Service Account Setup (Server-to-Server Autonomous Mirror)
1. Go to **IAM & Admin > Service Accounts**.
2. Click **Create Service Account** (Name: `itk-sync-service`).
3. Click into the created service account > **Keys > Add Key > Create new key > JSON**.
4. Open the downloaded JSON file and extract into your `.env`:
   ```bash
   GOOGLE_SHEET_ID=12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w
   GOOGLE_SERVICE_ACCOUNT_EMAIL=itk-sync-service@your-project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
   GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id
   ```

### 2.4 Google Sign-In Admin Restriction (Single Email Enforced)
Only `itkingdom.support.in@gmail.com` is permitted to log in to the admin console:
1. In **APIs & Services > Credentials**, create an **OAuth client ID** (Web application).
2. Add authorized JavaScript origins (`http://localhost:3000`, `https://itkingdom.in`).
3. Set the client ID in `.env`:
   ```bash
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```
4. Any attempt by any other email returns `403 Forbidden` (`not_allowed`) and is logged to `AuditLogs`.

---

## 3. Google Sheets 11-Tab Structure (Auto-Provisioned)

The server automatically provisions and verifies the following 11 tabs with Row 1 frozen headers upon first startup:

| Tab Name | Data Mirrored | Key Identifier |
| :--- | :--- | :--- |
| `Users` | Admin credentials, roles, and login history | `email` |
| `Bookings` | Customer repair bookings & doorstep pickups | `tokenId` (e.g. `ITK-202610-7503`) |
| `DesktopQuotes` | Custom assembled PC specifications, budgets, components | `quoteId` (e.g. `PCQ-202610-8492`) |
| `Leads` | Customer inquiries, corporate B2B leads, area requests | `_id` |
| `Notifications` | Administrative alerts and read markers | `_id` |
| `AuditLogs` | Immutable security log, admin logins, mutations | `_id` (append-only) |
| `SiteSettings` | Site configuration, phones, WhatsApp, addresses | `key` |
| `Products` | Hardware catalog (Laptops, Desktops, Spares) | `sku` |
| `Services` | Diagnostic & repair service catalog | `slug` |
| `Payments` | UPI & Razorpay transactions and receipts | `paymentId` |
| `SyncLog` | Telemetry log of all write-through operations | `key` |

> **Note**: Reads stay on MongoDB / local store. The Sheet is a live mirror.

---

## 4. Transactional Email Engine (Gmail SMTP / Resend / SendGrid)

### 4.1 Gmail App Password Setup (Recommended)
To send transactional emails from `itkingdom.support.in@gmail.com`:
1. Sign in to your Google Account at [myaccount.google.com](https://myaccount.google.com).
2. Go to **Security > How you sign in to Google**.
3. Ensure **2-Step Verification** is turned **ON**.
4. In the search bar at the top of Google Account, search for **App passwords** (or go to `https://myaccount.google.com/apppasswords`).
5. Enter an app name: `IT Kingdom Bengaluru`.
6. Click **Create**.
7. Google will display a 16-character password (e.g. `abcd efgh ijkl mnop`).
8. Paste into your `.env` without spaces:
   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=itkingdom.support.in@gmail.com
   SMTP_PASS=abcdefghijklmnop
   SENDER_EMAIL=itkingdom.support.in@gmail.com
   ADMIN_EMAIL=itkingdom.support.in@gmail.com
   ```

### 4.2 Dual-Recipient Rule
Every system event automatically dispatches TWO emails:
1. **Customer**: Confirmation, tracking link, status update, quote copy, or payment receipt.
2. **Owner**: Central notification to `itkingdom.support.in@gmail.com`.
If the customer email was omitted, the owner copy is still dispatched and `customer_email_missing` is logged to `AuditLogs`.

### 4.3 Email Test Verification Endpoint
An authenticated admin can test all email templates using:
```bash
curl -X POST http://localhost:3000/api/admin/email/test \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{"recipient": "itkingdom.support.in@gmail.com"}'
```

---

## 5. Live Repair Reference Tracker

- Public status endpoint: `GET /api/bookings/track/:tokenId` (and alias `GET /api/public/track/:tokenId`).
- Input is normalized with `token.trim().toUpperCase()`.
- Benchmark verification token: **`ITK-202610-7503`**.
- Accessible at: `http://localhost:3000/track/ITK-202610-7503` or via the header/homepage search bar.
- Automatic polling fallback: Refetches every 30 seconds while the browser tab is visible.

---

## 6. Optional Apps Script Webhook Mirror

If you want a secondary Apps Script webhook mirror:
1. In the Google Spreadsheet: **Extensions > Apps Script**.
2. Paste `docs/Code-v6.gs` and `docs/appsscript.json`.
3. Click **Deploy > New deployment > Web app**.
4. Set **Execute as**: `Me` and **Who has access**: `Anyone`.
5. Copy the Web App URL and set in `.env` as `VITE_SHEET_URL`.
The backend primarily writes via the Google Cloud Service Account; Apps Script serves as a secondary mirror.
