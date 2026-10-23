# 💻 IT Kingdom Bengaluru — IT Hardware & Repair Platform

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-Google%20Sheets%20API%20v4-34A853?logo=googlesheets&logoColor=white)](https://developers.google.com/sheets/api)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Supported-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

A full-stack, enterprise-grade IT hardware sales and chip-level laptop repair platform built for **IT Kingdom**, based in Kengeri, Bengaluru, Karnataka. Features real-time repair tracking tokens, custom desktop quotation builder, genuine spares & hardware catalog, and an administrative owner workbench.

---

## 📍 Business Information

- **Business Name**: IT Kingdom
- **Address**: 4, 12th Cross, Kengeri Ring Road, near Hoysala Circle, Bengaluru, Karnataka 560060, India
- **Phone**: [+91 9620969619](tel:9620969619)
- **WhatsApp**: [+91 9620969619](https://wa.me/919620969619)
- **Service Coverage Areas**: Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnanabharathi, Kumbalgodu, Bidadi (Bengaluru West & nearby hubs).

---

## ✨ Key Features

- 🛠️ **Chip-Level Laptop Repair**: Doorstep pickup & bench drop-off booking workflow with dynamic reference token generation (`ITK-`).
- 🔍 **Live Token Tracker**: Instant status lookup for diagnostics, quotes, parts approval, and repairs.
- 🖥️ **Custom Desktop Quotation Builder (`/assembled-desktop-quote`)**: Step-by-step interactive configurator (Processor, GPU, Motherboard, RAM, Storage, Case/Cooler) generating atomic reference codes (`PCQ-`).
- 🛒 **Hardware Shop & Enquiries**: Curated catalog covering:
  - Assembled Desktop
  - Refurbished
  - IT Accessories
  - Branded Laptop/Desktop
- 📊 **Google Sheets Primary Database**: Completely persistent database powered by Google Sheets API v4 across 11 synchronized tabs (`Users`, `Bookings`, `DesktopQuotes`, `Leads`, `Notifications`, `AuditLogs`, `SiteSettings`, `Products`, `Services`, `Payments`, `Diagnostics`), backed by an in-memory cache for sub-millisecond query performance.
- 🛡️ **Owner / Admin Console (`/admin`)**: Strict allowlist security restricting administrative control to `itkingdom.support.in@gmail.com`. Manage repair tickets, review quotations, handle leads, and inspect audit logs.
- 📱 **Progressive Web App (PWA)**: Full offline resiliency and mobile install capability.

---

## 📁 Repository Structure

```text
IT--kingdom/
├── frontend/                   # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── public/                 # Static assets, manifests, icons
│   └── src/
│       ├── components/         # Navbar, TrackingModal, BookingModal, Admin UI
│       ├── data/               # Fallback services and catalog data
│       ├── screens/            # HomeScreen, ShopScreen, ServicesScreen, AdminDashboard, etc.
│       └── services/           # API clients & auth adapters
├── server/                     # Express.js backend application
│   ├── routes/                 # Booking, Quote, Lead, Auth, Product routes
│   ├── services/               # sheetService (Google Sheets), mutationService, emailService
│   ├── data/                   # Fallback catalog & settings JSON files
│   ├── app.js                  # Express API configuration & middleware
│   └── db.js                   # Google Sheets persistent database engine & memory store
├── server.js                   # Unified production entrypoint (Express API + static React SPA)
├── DEPLOYMENT.md               # Detailed Hostinger (hPanel Node.js & VPS) deployment guide
└── package.json                # Root package configuration
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** (v20.x or v22.x LTS recommended)
- **npm** (v9.x or higher)
- **Google Cloud Service Account** (`service-account.json` with Google Sheets API v4 enabled)

### 2. Setup Environment
```bash
# Clone the repository
git clone https://github.com/Tinexit/IT-Kingdom.git
cd IT-Kingdom

# Copy example environment variables
cp .env.example .env
```

Ensure your `.env` contains:
```env
PORT=3000
GOOGLE_SHEET_ID=12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w
GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAILS=itkingdom.support.in@gmail.com
ADMIN_DEFAULT_PASSWORD=ITKingdom@2026
```

### 3. Install Dependencies
```bash
npm run install:all
```

### 4. Build & Run
```bash
# Build frontend
npm run build

# Start unified production server
npm start
```
Server runs on `http://localhost:3000` with API at `http://localhost:3000/api`.

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, Google Sheets sync status, spreadsheet ID |
| `GET` / `POST` | `/api/bookings` | List all bookings / Submit new repair ticket |
| `GET` / `PATCH` | `/api/bookings/:id` | Fetch booking by token / Update repair workflow |
| `POST` | `/api/desktop-quotes` | Submit custom desktop quote specification |
| `POST` | `/api/leads` | Submit general or product enquiry |
| `GET` | `/api/products` | Fetch catalog categories and hardware products |
| `GET` | `/api/services` | Fetch service categories and repair workflows |
| `POST` | `/api/auth/login` | Administrator authentication (email/password) |
| `POST` | `/api/auth/google` | Google OAuth2 token verification (restricted to allowlist) |

---

## 🌐 Production Deployment (Hostinger)

See [DEPLOYMENT.md](file:///c:/Users/Rachateshwar/IT--kingdom/DEPLOYMENT.md) for full instructions covering:
1. **Hostinger hPanel Node.js Application**: Deploying via GitHub Git deployment, setting environment variables, building with `npm run build`, and running `server.js`.
2. **Hostinger VPS**: Ubuntu LTS setup with Nginx reverse proxy, PM2 process management, and free Let's Encrypt SSL.

---

## 🔒 Security & Admin Access

- Only authorized emails listed in `ADMIN_EMAILS` (`itkingdom.support.in@gmail.com`) can access `/admin`.
- Sensitive service account credentials (`service-account.json`) and `.env` files are strictly excluded from version control via `.gitignore`.

---

## 📄 License

This project is proprietary to **IT Kingdom Bengaluru**. All rights reserved.
