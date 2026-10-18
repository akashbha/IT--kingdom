# 💻 IT Kingdom Bengaluru — IT Hardware & Repair Platform

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Supported-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

A full-stack, enterprise-grade IT hardware sales and chip-level laptop repair platform built for **IT Kingdom Bengaluru**. Features live repair tracking tokens, inventory procurement, doorstep booking workflows, and an administrative owner portal.

---

## ✨ Features

- 🛠️ **Chip-Level Repair Booking**: Interactive booking workflow with doorstep pickup/bench drop-off scheduling.
- 🔍 **Live Token Tracker**: Real-time status lookup (e.g. `ITK-BLR-84920`) for diagnostics, quotes, parts approval, and repairs.
- 🛒 **Hardware Store & Quotes**: Browse genuine IT components, laptops, and networking gear with a cart and quote request system.
- 🛡️ **Owner / Admin Portal**: Secure portal to manage repair tickets, update bench notes, manage product inventory, and publish tech blogs.
- 📱 **Progressive Web App (PWA)**: Installable on mobile and desktop devices with offline resiliency.
- ⚡ **Decoupled Monorepo Architecture**: Cleanly separated React frontend and Express backend, fully typed with TypeScript.

---

## 📁 Project Structure

```text
it-kingdom/
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS + PWA
│   ├── public/               # Manifest, logos, and static assets
│   ├── src/
│   │   ├── components/       # Modals, Navbar, Cart, Tracking, and Portal UI
│   │   ├── screens/          # Home, Services, Shop, Coverage, Blog, Contact
│   │   ├── services/         # Typed API clients & auth services
│   │   ├── hooks/            # PWA install & network status hooks
│   │   ├── App.tsx           # Main application view controller
│   │   └── main.tsx          # Client entrypoint
│   └── vite.config.ts        # Vite configuration & dev proxy
│
├── backend/                  # Node.js + Express + TypeScript REST API
│   ├── src/
│   │   ├── routes/           # REST endpoints (bookings, products, blogs, auth)
│   │   ├── data/             # Persistent JSON database layer
│   │   ├── types.ts          # Shared TypeScript models
│   │   └── server.ts         # Express server setup
│   └── data/db.json          # Local database file
│
├── run-local.bat             # One-click Windows batch launcher
├── run-local.ps1             # One-click PowerShell launcher
└── package.json              # Monorepo scripts orchestrator
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18.0.0 or higher recommended)
- **npm** (v9.0.0 or higher)
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/Tinexit/IT-Kingdom.git
cd IT-Kingdom
```

### 2. Install Dependencies

Install dependencies across the root, frontend, and backend with a single command:

```bash
npm run install:all
```

*(Alternatively, install inside each directory: `cd frontend && npm install` and `cd ../backend && npm install`)*

---

### 3. Environment Configuration

Copy the example environment files:

```bash
# Frontend
cp frontend/.env.example frontend/.env

# Backend
cp backend/.env.example backend/.env
```

Configure your port and API URL in `frontend/.env` and `backend/.env` as needed.

---

### 4. Run Development Server

#### Option A: Run Both (Recommended)
```bash
npm run dev
```
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

#### Option B: Windows One-Click
- Double-click `run-local.bat` or execute `.\run-local.ps1` in PowerShell.

#### Option C: Run Separately
```bash
# Terminal 1 (Backend)
cd backend
npm run dev

# Terminal 2 (Frontend)
cd frontend
npm run dev
```

---

## 📦 Building for Production

Build both the frontend and backend into their respective `dist/` folders:

```bash
npm run build
```

Or build individually:

```bash
npm run build:frontend   # Outputs to frontend/dist/
npm run build:backend    # Outputs to backend/dist/
```

To clean previous builds:
```bash
npm run clean
```

---

## 🔌 API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health and uptime |
| `GET` / `POST` | `/api/bookings` | List all tokens / Submit new repair ticket |
| `GET` / `PATCH` | `/api/bookings/:id` | Fetch ticket status / Update ticket workflow |
| `GET` / `POST` | `/api/products` | Retrieve catalog / Add hardware inventory |
| `GET` / `POST` | `/api/blogs` | View tech articles / Publish new blog post |
| `GET` | `/api/services` | Service repair categories and diagnostic rates |
| `GET` | `/api/coverage` | Service hubs and Bengaluru pincode dispatch SLAs |
| `POST` | `/api/orders` | Submit cart orders & procurement requests |
| `POST` | `/api/auth/login` | Administrator / Owner login |

---

## 🔒 Security & Admin Access

- Admin credentials and sensitive secrets should be configured in your `backend/.env` file.
- Never commit active production `.env` files or credentials into version control.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).