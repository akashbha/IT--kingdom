# Full-Stack Integration Plan: Express Backend, MongoDB Atlas, Admin Dashboard & Email System

Comprehensive architectural blueprint to transform the IT Kingdom Bengaluru platform into a production-grade full-stack web application with an Express.js backend, MongoDB Atlas data persistence, multi-role Admin Dashboard, transactional email service (Resend/SendGrid with SMTP fallback), and persistent in-app notifications, optimized for both AI Studio and Hostinger deployment.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural parameters have been confirmed based on your requirements and clarification answers:
> - **Backend Architecture**: Full-stack Express.js server in Node.js serving both `/api/*` REST endpoints and the compiled Vite frontend (`frontend/dist`) on a unified port (`PORT=3000` locally, customizable for Hostinger).
> - **Database Strategy**: MongoDB Atlas cloud connection via `MONGODB_URI` with Mongoose connection pooling, schema validations, compound indexing, and resilient offline/in-memory stubs when running without an active database connection.
> - **Transactional Email Driver**: Dual-driver email engine supporting Resend API and SendGrid API with Nodemailer SMTP fallback for customer booking confirmations and admin alerts to `itkingdom.support.in@gmail.com`.
> - **Google Sheets Sync**: Preserved as an optional background replication layer so customer data is never blocked or lost if Google Apps Script is unavailable.

---

## 1. Overview & Core Concept

- **What It Does**: Upgrades IT Kingdom from a client-side Vite application that connects directly to Google Apps Script into a full-stack, enterprise-grade IT hardware & repair service platform. The unified Node.js/Express backend handles customer submissions, validates inputs, stores records in MongoDB Atlas, dispatches transactional emails, emits persistent in-app notifications, and authenticates administrators securely.
- **Target Audience / Persona**:
  - **Bengaluru Customers & Enterprises**: Submitting chip-level laptop repairs, requesting custom PC build quotes, tracking hardware service tokens (`ITK-XXXXXX`), and scheduling diagnostic doorstep visits.
  - **IT Kingdom Administrators & Service Technicians**: Accessing the Owner Desk (`/admin`) to manage incoming bookings, update repair stages, review quotations, adjust pricing, publish blogs, manage inventory, and inspect audit logs.
- **Key Value**: Guarantees zero data loss, enterprise data security (credentials kept off client browsers), instant token tracking, real email alerts, and seamless deployment on Hostinger Node.js hosting.

---

## 2. Technical Architecture & Data Strategy

```
                               ┌─────────────────────────────────────────────────────────────┐
                               │                    CLIENT-SIDE (BROWSER)                    │
                               │                                                             │
                               │   Vite React 19 Frontend + Tailwind CSS + Motion Library   │
                               │                                                             │
                               │  ┌───────────────────────┐       ┌───────────────────────┐  │
                               │  │   Public Customer UI  │       │  Secure Admin Desk    │  │
                               │  │  - Repair Booking     │       │  - Overview & Metrics │  │
                               │  │  - Desktop PC Quote   │       │  - Bookings & Jobs    │  │
                               │  │  - Service Tracker    │       │  - Leads & Quotes     │  │
                               │  │  - Spares & Shop      │       │  - Notifications Bell │  │
                               │  └───────────┬───────────┘       └───────────┬───────────┘  │
                               └──────────────┼───────────────────────────────┼──────────────┘
                                              │ HTTP / JSON                   │ Bearer JWT
                                              ▼                               ▼
┌────────────────────────────────────────────────────────────────────────────────────────────┐
│                             FULL-STACK NODE.JS EXPRESS BACKEND                             │
│                                                                                            │
│   ┌────────────────────────────────────────────────────────────────────────────────────┐   │
│   │ Middleware Layer: CORS, Helmet, Rate Limiter, JSON Body Parser, Auth Middleware   │   │
│   └────────────────────────────────────────┬───────────────────────────────────────────┘   │
│                                            │                                               │
│   ┌─────────────────────────────┐          │          ┌────────────────────────────────┐   │
│   │     Public API Routes       │          │          │      Protected Admin APIs      │   │
│   │  POST /api/bookings         │          │          │  POST /api/admin/auth/login    │   │
│   │  GET  /api/bookings/track   │          │          │  GET  /api/admin/metrics       │   │
│   │  POST /api/desktop-quotes   │          │          │  GET  /api/admin/bookings      │   │
│   │  POST /api/leads            │          │          │  PATCH/api/admin/bookings/:id  │   │
│   │  GET  /api/products & posts │          │          │  GET/POST /api/notifications   │   │
│   │  POST /api/service-areas    │          │          │  PUT  /api/admin/settings      │   │
│   └──────────────┬──────────────┘          │          └───────────────┬────────────────┘   │
│                  │                         │                          │                    │
│                  ▼                         ▼                          ▼                    │
│   ┌────────────────────────────────────────────────────────────────────────────────────┐   │
│   │                 Service Layer: Notification Service, Email Queue, Sync              │   │
│   └──────────────┬─────────────────────────┬──────────────────────────┬────────────────┘   │
└──────────────────┼─────────────────────────┼──────────────────────────┼────────────────────┘
                   ▼                         ▼                          ▼
   ┌───────────────────────────────┐ ┌──────────────────┐ ┌──────────────────────────────────┐
   │     MONGODB ATLAS (PERSIST)   │ │  EMAIL DELIVERY  │ │    OPTIONAL GOOGLE SHEETS        │
   │  - Users & Admin Roles        │ │  - Resend API    │ │  - Background Replica via        │
   │  - Bookings & Token Index     │ │  - SendGrid API  │ │    Apps Script Webhook           │
   │  - Desktop Quotes & Specs     │ │  - SMTP Fallback │ │  - Zero blocking of user reqs    │
   │  - Leads & Inquiries          │ │  - itkingdom.    │ └──────────────────────────────────┘
   │  - Persistent Notifications   │ │    support.in@   │
   │  - Audit Logs & Site Settings │ │    gmail.com     │
   └───────────────────────────────┘ └──────────────────┘
```

---

## 3. Database Schema & MongoDB Models

We will implement clean, strictly typed Mongoose models in `server/models/`:

1. **`User`**:
   - `email` (string, lowercase, unique index)
   - `passwordHash` (string, bcrypt hashed)
   - `name` (string)
   - `role` (enum: `'superadmin' | 'admin' | 'technician'`)
   - `isActive` (boolean, default: true)
   - `lastLogin` (date)
   - `createdAt`, `updatedAt` (timestamps)

2. **`Booking` (Repair Ticket)**:
   - `tokenId` (string, unique indexed, e.g., `ITK-202610-1042`)
   - `customerName` (string)
   - `phone` (string, indexed)
   - `email` (string, optional)
   - `address` (string)
   - `deviceType` (string, e.g. Laptop, Desktop, MacBook, Server)
   - `brandModel` (string)
   - `issueDescription` (string)
   - `serviceType` (Doorstep Diagnostic vs. Workshop Drop-off)
   - `status` (enum: `'New' | 'Under Inspection' | 'Estimate Ready' | 'In Progress' | 'Repaired' | 'Delivered' | 'Cancelled'`)
   - `estimatedCost` (number, default: 0)
   - `finalCost` (number, default: 0)
   - `technicianNotes` (string)
   - `history` (array of status change objects with timestamp, updatedBy, and note)
   - `createdAt`, `updatedAt` (timestamps)

3. **`DesktopQuote`**:
   - `quoteId` (string, unique indexed, e.g., `PCQ-202610-0012`)
   - `customerName` (string)
   - `phone` (string, indexed)
   - `email` (string)
   - `companyName` (string, optional)
   - `location` (string)
   - `useCase` (string)
   - `budgetRange` (string)
   - `quantity` (number, default: 1)
   - `components` (CPU, Motherboard, RAM, SSD, HDD, GPU, PSU, Case, Cooler, Monitor, Peripherals, Networking, OS)
   - `specialRequirements` (string)
   - `status` (enum: `'New' | 'Under Review' | 'Quotation Sent' | 'Approved' | 'Closed'`)
   - `estimatedTotal` (number)
   - `createdAt`, `updatedAt` (timestamps)

4. **`Lead` (Contact & Inquiries)**:
   - `name` (string)
   - `phone` (string, indexed)
   - `email` (string)
   - `serviceCategory` (string)
   - `message` (string)
   - `source` (enum: `'contact_page' | 'corporate_b2b' | 'area_request'`)
   - `status` (enum: `'New' | 'Contacted' | 'Converted' | 'Closed'`)
   - `notes` (string)
   - `createdAt`, `updatedAt` (timestamps)

5. **`Notification`**:
   - `recipientRole` (enum: `'admin' | 'technician' | 'customer'`)
   - `recipientId` (string, optional)
   - `title` (string)
   - `message` (string)
   - `type` (enum: `'booking' | 'quote' | 'lead' | 'system' | 'status_change'`)
   - `link` (string, e.g., `/admin?tab=bookings&id=...`)
   - `isRead` (boolean, default: false, indexed)
   - `createdAt` (timestamp, indexed)

6. **`SiteSetting`**:
   - `key` (string, unique indexed)
   - `value` (mixed)
   - `updatedBy` (string)
   - `updatedAt` (timestamp)

7. **`AuditLog`**:
   - `actorEmail` (string)
   - `action` (string)
   - `entityType` (string)
   - `entityId` (string)
   - `details` (mixed)
   - `ipAddress` (string)
   - `createdAt` (timestamp, indexed)

---

## 4. Admin Dashboard Enhancement & Role Authorization

- **Authentication Flow**:
  - Secure API login route `/api/admin/auth/login` accepting both Google Identity tokens and administrative credentials.
  - JWT token issued with 12-hour expiration, stored securely and passed via `Authorization: Bearer <token>` header.
  - Automatic seeding of initial superadmin account matching `itkingdom.support.in@gmail.com` with a secure default setup.
  - Frontend authentication state in `AdminDashboard.tsx` checks valid session and provides graceful redirect / session expiration handling.
- **Admin Pages & Views**:
  - **Overview & Live Metrics**: Aggregated MongoDB stats (Total Bookings, Active Diagnostics, Unread Leads, Pending PC Quotes, 30-Day Conversion Rate).
  - **Bookings & Service Workbench**: Full CRUD, interactive status change workflow, diagnostic notes, customer token lookup, and status update notification triggers.
  - **Custom PC Quotations**: Component breakdown view, status tracking, PDF quotation download, and quote approval actions.
  - **Leads & Customer Inquiries**: Centralized inbox for all contact forms and doorstep requests with phone-call / WhatsApp action triggers.
  - **Notification Center**: Bell icon in header with live unread counter, filter by unread/all, mark as read, and direct navigation links.
  - **Audit Logs**: Immutable log of administrative operations for transparency and accountability.

---

## 5. Transactional Email System Architecture

- **Driver Architecture**: Pluggable email manager in `server/services/emailService.ts`:
  1. Priority 1: **Resend API** (if `RESEND_API_KEY` is provided)
  2. Priority 2: **SendGrid API** (if `SENDGRID_API_KEY` is provided)
  3. Priority 3: **SMTP Transport** (via Nodemailer using Hostinger Webmail or custom SMTP credentials)
  4. Fallback: **Safe Console Logger** (captures and logs emails without throwing runtime errors if keys are missing in dev mode)
- **Email Notification Workflows**:
  - `sendBookingConfirmation(booking)`: Sends customer booking confirmation with their `ITK-XXXXXX` track token and service summary.
  - `sendAdminBookingAlert(booking)`: Alerts `itkingdom.support.in@gmail.com` immediately when a customer books a repair.
  - `sendStatusUpdateEmail(booking, oldStatus, newStatus)`: Alerts customer when device enters *Estimate Ready*, *Repaired*, or *Dispatched*.
  - `sendDesktopQuoteAlert(quote)`: Alerts both customer (quote acknowledgment) and admin desk.

---

## 6. Frontend to Backend API Integration

1. **Unified API Client** (`frontend/src/services/apiClient.ts`):
   - Handles standard `/api/*` endpoints.
   - Attaches `Authorization: Bearer <token>` when logged in.
   - Provides graceful fallback to cached catalog / post data if network encounters issues.
2. **Interactive Form Connections**:
   - `RepairBookingModal.tsx`: Submits to `POST /api/bookings` -> receives token `ITK-XXXXXX` -> triggers customer & admin emails.
   - `DesktopQuoteScreen.tsx`: Submits specs to `POST /api/desktop-quotes` -> receives quote ID -> triggers admin email.
   - `ContactScreen.tsx`: Submits inquiries to `POST /api/leads`.
   - `TrackTokenModal.tsx`: Queries `GET /api/bookings/track/:tokenId` with live timeline stages.
   - `PaymentModal.tsx`: Communicates with `/api/payments/verify`.

---

## 7. Performance & Production Optimization

- **Fast Build & Serving**: Express static file caching for `frontend/dist` with `gzip`/`brotli` headers and HTML5 history fallback (`connect-history-api-fallback` or Express wildcard route).
- **Database Connection Pooling**: Mongoose connection configured with `maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`, and auto-reconnect listeners.
- **Debounced Search & Pagination**: Server-side pagination for bookings, leads, and quotes to avoid loading thousands of documents into memory.

---

## 8. Hostinger & Production Deployment Strategy

- **Single Command Startup**: Root `npm run dev` and `npm start` wired to start the Express server on port 3000 (or `process.env.PORT`).
- **Hostinger Node.js Application Setup**:
  - Application root: `/`
  - Application startup file: `server.js` (or `dist-server/index.js`)
  - Node version: 20 or 22
- **Environment Variables** (`.env.example`):
  - `PORT=3000`
  - `MONGODB_URI=mongodb+srv://...`
  - `JWT_SECRET=...`
  - `ADMIN_EMAIL=itkingdom.support.in@gmail.com`
  - `RESEND_API_KEY=` / `SENDGRID_API_KEY=`
  - `SMTP_HOST=`, `SMTP_PORT=`, `SMTP_USER=`, `SMTP_PASS=`
  - `VITE_SITE_URL=https://itkingdom.in`

---

## Verification & Testing Plan

1. **Backend & Database Connectivity**:
   - Verify Mongoose connects to MongoDB or falls back gracefully to in-memory mode if `MONGODB_URI` is not set yet.
   - Verify health check route `GET /api/health` returns `200 OK` with database status.
2. **API Endpoint Functionality**:
   - Test `POST /api/bookings` with payload, verify returned `ITK-XXXXXX` token.
   - Test `GET /api/bookings/track/:tokenId` to verify tracking lifecycle data.
   - Test `POST /api/leads` and `POST /api/desktop-quotes`.
   - Test `POST /api/admin/auth/login` and verify protected `/api/admin/*` routes reject unauthorized requests with `401 Unauthorized`.
3. **Email & Notification Verification**:
   - Verify notification creation in MongoDB upon booking submission.
   - Verify email service constructs HTML templates correctly.
4. **Build & Dev Server Check**:
   - Run `npm run build` to verify clean frontend compilation.
   - Test dev server response on port 3000.
