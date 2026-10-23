# IT Kingdom Bengaluru — Setup & Configuration Guide

This guide details the complete configuration process for **IT Kingdom Bengaluru** (Hardware Procurement + Chip-Level Diagnostics & Repair, Bengaluru West), covering Google Cloud Sheets API v4, secure admin authentication, transactional email dispatching, and environment variables.

---

## 1. System Architecture

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS.
- **Backend**: Node.js 22 + Express 5 (Unified server `server.js` serving `/api/*` and compiled frontend `/dist`).
- **Database**: **Google Sheets API v4** as the sole database. Zero MongoDB, Mongoose, or Firebase dependencies. All reads are served from an in-memory write-through cache with background retry queues.
- **Security & Defense**:
  - Helmet security headers and strict CORS locked to `SITE_URL`.
  - Rate limiting on API routes with heightened restrictions on login (10 per 15 min) and customer forms (15 per 15 min).
  - Admin authentication via Google Identity Services OAuth or bcrypt `ADMIN_PASSWORD_HASH` with httpOnly JWT cookies (`itk_token`).
  - Zod validation on every route; honeypot spam protection.
- **Strict No-Price Policy**:
  - No prices, rates, totals, budgets, or currency indicators (`₹`, `Rs.`) exist across customer forms, email templates, public trackers, or admin screens. All quotes are delivered via direct customer communication.

---

## 2. Google Cloud Platform & Google Sheets Setup

### 2.1 Create Your Google Sheet
1. Create a new Google Spreadsheet in Google Drive.
2. Note the **Spreadsheet ID** from the URL:
   `https://docs.google.com/spreadsheets/d/<GOOGLE_SHEET_ID>/edit`
3. The server will auto-provision the required 10 tabs and headers on first boot:
   - `Users`
   - `Bookings`
   - `DesktopQuotes`
   - `Leads`
   - `Notifications`
   - `AuditLogs`
   - `SiteSettings`
   - `Products`
   - `Services`
   - `Diagnostics`

### 2.2 Service Account Credentials
1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select your Google Cloud project.
3. Enable the **Google Sheets API v4** under **APIs & Services > Library**.
4. Go to **IAM & Admin > Service Accounts** and create a service account (e.g. `itk-sheet-db@<project-id>.iam.gserviceaccount.com`).
5. Click **Keys > Add Key > Create new key > JSON**.
6. Share your Google Spreadsheet with the service account email, giving it **Editor** permissions.
7. Set the credentials in your `.env` file using either:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` (recommended for production containers), OR
   - `GOOGLE_APPLICATION_CREDENTIALS` pointing to the JSON file path.

---

## 3. Administrator Authentication & Password Hashing

### 3.1 Generate Admin Password Hash
Admin passwords are never stored in plain text and no default passwords exist in the codebase. Generate a bcrypt hash using the included CLI utility:

```bash
npm run hash-password
```
Enter your password when prompted, or pass it directly:
```bash
node scripts/hash-password.mjs "YourSecurePasswordHere!"
```
Copy the generated hash into your `.env` file under `ADMIN_PASSWORD_HASH`.

### 3.2 Google Sign-In Admin Restriction
Admin access is restricted to emails configured in `ADMIN_EMAILS` (e.g., `itkingdom.support.in@gmail.com`):
1. In Google Cloud Console under **APIs & Services > Credentials**, create an **OAuth 2.0 Client ID** (Web application).
2. Set Authorized JavaScript origins to your domain (e.g., `https://itkingdom.in` and `http://localhost:3000`).
3. Set `VITE_GOOGLE_CLIENT_ID` in `.env`.

---

## 4. Transactional Email Setup (Nodemailer SMTP)

Every customer booking, quote request, lead inquiry, and status update dispatches dual notifications:
- **Customer**: Branded confirmation with reference token, issue summary, tracking link, and shop contact information (no prices).
- **Shop Desk (`SHOP_NOTIFY_EMAILS`)**: Operational alert with customer details, one-click WhatsApp/Call links, and admin links.

### Gmail App Password Setup (Recommended):
1. Sign in to your Google Account at [myaccount.google.com](https://myaccount.google.com).
2. Under **Security**, ensure **2-Step Verification** is active.
3. Search for **App passwords** (or visit `https://myaccount.google.com/apppasswords`).
4. Generate a new app password for `IT Kingdom`.
5. Populate `.env`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=itkingdom.support.in@gmail.com
   SMTP_PASS=your_16_char_app_password
   SENDER_EMAIL=itkingdom.support.in@gmail.com
   SHOP_NOTIFY_EMAILS=itkingdom.support.in@gmail.com
   ```

---

## 5. Environment Variables Checklist

| Variable | Description |
| :--- | :--- |
| `PORT` | Backend port (default `3000`) |
| `NODE_ENV` | Environment mode (`development` or `production`) |
| `SITE_URL` | Canonical domain URL for CORS (e.g., `https://itkingdom.in`) |
| `GOOGLE_SHEET_ID` | Target Google Spreadsheet ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account client email |
| `GOOGLE_PRIVATE_KEY` | Service account private key (RSA PEM) |
| `GOOGLE_APPLICATION_CREDENTIALS` | Alternative path to JSON credentials file |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID for admin login |
| `JWT_SECRET` | 64+ char random string for signing admin session tokens |
| `ADMIN_EMAILS` | Comma-separated admin emails allowed to log in |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash generated via `npm run hash-password` |
| `SMTP_HOST` | Outbound SMTP server hostname |
| `SMTP_PORT` | Outbound SMTP port (`465` for SSL, `587` for TLS) |
| `SMTP_USER` | SMTP username/email |
| `SMTP_PASS` | SMTP password or App Password |
| `SENDER_EMAIL` | From address for outbound customer notifications |
| `SHOP_NOTIFY_EMAILS` | Shop desk destination email for incoming alerts |

---

## 6. Verification and Testing

Execute the comprehensive quality check:
```bash
# Verify no prices exist anywhere in code, templates, or UI
npm run check:no-price

# Lint and TypeScript validation
npm run lint

# Run unit tests and form smoke tests
npm test
```
