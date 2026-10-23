# 💻 IT Kingdom Bengaluru — IT Hardware & Repair Platform

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express%205-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-Google%20Sheets%20API%20v4-34A853?logo=googlesheets&logoColor=white)](https://developers.google.com/sheets/api)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Supported-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

A full-stack, enterprise-hardened IT hardware procurement and chip-level laptop repair platform built for **IT Kingdom**, based in Kengeri, Bengaluru, Karnataka. Features real-time repair tracking tokens, custom desktop workstation quotation builder, genuine spares & hardware catalog, and an administrative workbench.

---

## 📍 Single Source of Truth — Shop Details

- **Business Name**: IT Kingdom
- **Address**: Kengeri, Bengaluru, Karnataka 560060, India
- **Phone**: [+91 9620969619](tel:9620969619)
- **WhatsApp**: [+91 9620969619](https://wa.me/919620969619)
- **Email**: [itkingdom.support.in@gmail.com](mailto:itkingdom.support.in@gmail.com)
- **Hours**: Monday – Sunday, 10:00 AM – 9:30 PM (IST)
- **Primary Service Areas**:
  - Kengeri (560060)
  - Nagarabhavi (560072)
  - RR Nagar (560098)
  - Ullal (560056)
  - Kumbalgodu, Bidadi, Vijayanagar, and Bengaluru West

---

## 🛡️ Architecture & Hardened Security Policies

1. **Google Sheets API v4 as Sole Database**:
   - Zero MongoDB, Mongoose, or Firebase dependencies.
   - 10 auto-provisioned synchronized tabs: `Users`, `Bookings`, `DesktopQuotes`, `Leads`, `Notifications`, `AuditLogs`, `SiteSettings`, `Products`, `Services`, `Diagnostics`.
   - In-memory cache with write-through mirroring and exponential retry backoff.
   - Sheets credentials loaded strictly from environment variables.

2. **Strict Zero-Price Policy ("Contact Us for a Quote")**:
   - No prices, rates, totals, budgets, or currency symbols (`₹`, `Rs.`) exist across customer-facing forms, public trackers, admin metrics, or email templates.
   - Enforced by `npm run check:no-price` which runs in continuous integration and `npm run lint`.
   - Customer forms solicit technical requirements and use-case specifications rather than budgets.

3. **Enterprise Defense-in-Depth**:
   - **Authentication**: Admin access restricted strictly to `ADMIN_EMAILS` via secure bcrypt hash (`ADMIN_PASSWORD_HASH`) and Google Identity Services OAuth with httpOnly JWT cookies (`itk_token`). Fails fast on startup if keys are missing or weak.
   - **Protection**: `helmet` headers, strict CORS to `SITE_URL`, `express-rate-limit` on all endpoints with heightened thresholds on authentication and public forms.
   - **Validation & Anti-Spam**: Strict Zod schemas validating all payloads; honeypot fields silently reject spam bots.
   - **Public Tracker Privacy**: Returns status timelines only—zero PII, zero internal technician bench notes, and zero financial figures.

---

## 📁 Repository Structure

```text
IT--kingdom/
├── frontend/                   # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── public/                 # Static assets, sitemap.xml, robots.txt, manifests
│   └── src/
│       ├── components/         # Modals, Navbar, Floating WhatsApp, Footer, Admin UI
│       ├── screens/            # Home, Services, Shop, Corporate, Coverage, Track, Admin
│       ├── services/           # apiClient, sheetService (Google Sheets API client)
│       └── types/              # Strict TypeScript definitions
├── server/                     # Express 5 backend application
│   ├── routes/                 # booking, quote, lead, auth, sync, metrics, catalog routes
│   ├── services/               # sheetService, mutationService, emailService, sheetQueue
│   ├── middleware/             # validate (Zod schemas), auth (JWT & Google OAuth)
│   ├── app.js                  # Express application setup, security middleware, healthcheck
│   └── db.js                   # Google Sheets persistent database engine & memory cache
├── scripts/                    # check-no-price.mjs, hash-password.mjs, check-secrets.mjs
├── tests/                      # Validation, token generation, services, smoke, no-price tests
├── server.js                   # Production entrypoint (Express API + static frontend SPA)
├── DEPLOYMENT.md               # Production deployment guide (Hostinger & Vercel notes)
└── package.json                # Monorepo scripts and dependencies
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v20.x or v22.x LTS
- **npm** v9.x or higher
- **Google Cloud Service Account** with Google Sheets API v4 enabled

### 2. Environment Setup
```bash
# Clone the repository
git clone https://github.com/Tinexit/IT-Kingdom.git
cd IT-Kingdom

# Copy the environment template
cp .env.example .env
```

Generate your secure admin password hash:
```bash
npm run hash-password
# Follow prompt or pass password: node scripts/hash-password.mjs "MySecurePass123!"
```

Fill in your `.env` variables (never commit real values or service account keys).

### 3. Install Dependencies
```bash
npm run install:all
```

### 4. Running Verification Suite
```bash
# Verify zero price occurrences across the codebase
npm run check:no-price

# Run TypeScript typechecks and ESLint
npm run lint

# Run unit and end-to-end form smoke tests
npm test

# Build production bundle
npm run build
```

### 5. Running the Application
```bash
# Development (Vite dev server with API proxy)
npm run dev

# Production
npm start
```

---

## 🌐 Deployment Overview

- **Hostinger Cloud / VPS / Node.js**: Recommended for full-stack deployments where `server.js` hosts both the Express API and serves the compiled React SPA.
- **Vercel**: Vercel serves static frontend files by default; if deploying frontend to Vercel, the Express API must run on Hostinger/VPS/Node container with `SITE_URL` and CORS appropriately configured. See [DEPLOYMENT.md](file:///c:/Users/Rachateshwar/IT--kingdom/DEPLOYMENT.md) for full instructions.

---

## 📄 License
Private & Proprietary — IT Kingdom Bengaluru. All rights reserved.
