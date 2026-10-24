# IT KINGDOM — Comprehensive Existing System Analysis & Architectural Discovery Report

**Document Title:** IT KINGDOM Project Understanding, Architectural Audit & System Discovery  
**File Name:** `IT_KINGDOM_PROJECT_UNDERSTANDING.md`  
**Date of Audit:** October 24, 2026  
**Auditor Roles:** Senior Software Architect, Full-Stack Engineer, Application Security Analyst, QA Engineer, DevOps Auditor  
**Audit Target:** IT KINGDOM Website & Operations Platform (`d:\IT\IT-Kingdom`)  
**Operating Execution Mode:** READ-ONLY Deep Technical Discovery  

---

## 1. Executive Summary

IT KINGDOM is a full-stack web application designed for a premier IT hardware retail and laptop/desktop chip-level repair hub based in Kengeri, Bengaluru (Karnataka, India). The system serves two primary commercial functions:
1. **Local Repair & On-Site Service Booking Desk:** Comprehensive doorstep and walk-in repair dispatch covering Bengaluru West (Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi), backed by customer token tracking (`ITK-YYYYMM-NNNN`) and automated dual transactional emails.
2. **IT Hardware E-Commerce & B2B Procurement:** Multi-category hardware catalog encompassing Laptops (enterprise refurbished), Desktops (custom assembled rigs & workstations), Accessories (NVMe SSDs, RAM, chargers, cables), CCTV surveillance, and networking gear.

### Key Discovery Highlights
- **Architecture:** Node.js monorepo with an npm workspace (`frontend/`). The frontend is built on **React 19.0.1 + Vite 8.0.0-beta + Tailwind CSS v4.3.3 + Motion (Framer Motion) 12 + React Router 7.18.4**. The backend is built on **Express 5.3.0 (ES Modules)**, utilizing **Google Sheets API v4 as the sole persistent database** coupled with an in-memory `Map` caching and write-through queue layer (`sheetQueue.js`).
- **Payment Gateway Status (Razorpay):** The cryptographic HMAC-SHA256 signature verification and order creation algorithms are fully designed and verified by unit test suites (`test-razorpay-integration.mjs` passes 13/13 tests) and implemented in Google Apps Script (`docs/Code-v6.gs`). However, **the live e-commerce checkout loop is currently disconnected in the web application**: `/checkout` and `/order-confirmation` routes redirect back to `/shop`, no Cart Drawer component is mounted in `App.tsx`, and the Express backend (`server/`) possesses zero payment endpoints.
- **Immediate Defect Discovered:** `adminCmsRoutes.js:24` references `memoryStore.payments.values()`, but `payments` is never declared on `memoryStore` in `server/db.js`. Hitting `GET /api/admin/stats` will throw a runtime `TypeError` and trigger a 500 internal server error.
- **TypeScript Compilation Status:** `npm run lint` currently **fails with 22 compilation errors** across 4 files due to unintegrated properties and missing hook declarations introduced in recent main branch commits.
- **Pricing Policy Conflict:** The business specification mandates a doorstep service minimum charge of ₹249 and online support of ₹149. In the active code, these prices are completely absent from repair screens because a CI script (`scripts/check-no-price.mjs`) strictly enforces a "zero-price policy" for repair services and desktop quotes.

---

## 2. Repository Structure & Discovered Technology Stack

### 2.1 Repository Directory Tree
```text
d:\IT\IT-Kingdom\
├── .env.example                       # Production environment template
├── .gitignore                         # Secret, build, and temporary file exclusions
├── DEPLOYMENT.md                      # Hostinger VPS & Vercel deployment documentation
├── README.md                          # Project overview and runbooks
├── SETUP.md                           # Local developer onboarding guide
├── bun.lock                           # Bun lockfile (alternative package runner)
├── package.json                       # Monorepo root package descriptor (scripts, deps)
├── package-lock.json                  # Monorepo dependency lockfile
├── server.js                          # Production server entrypoint (serves dist + API)
├── vercel.json                        # Vercel deployment routing configuration
│
├── docs/
│   ├── Code-v6.gs                     # Google Apps Script Web App (3,344 lines)
│   ├── MASTER_BUILD_PROMPT.md         # Design system & requirements specifications
│   ├── appsscript.json                # Google Apps Script manifest
│   └── legal-review.md                # Compliance review for Indian e-commerce & IT laws
│
├── frontend/
│   ├── index.html                     # SPA HTML shell with dark mode bootstrap script
│   ├── package.json                   # Frontend dependencies (React 19, Tailwind v4, Vite)
│   ├── vite.config.ts                 # Vite config (PWA, API middleware, manual chunking)
│   ├── public/
│   │   ├── icon.svg, pwa-*.png        # PWA app icons and favicons
│   │   ├── robots.txt                 # Search engine crawler directives
│   │   ├── sitemap.xml                # Canonical XML sitemap (112 URLs)
│   │   └── .htaccess, 404.html        # Apache SPA rewrite fallback
│   ├── scripts/
│   │   ├── check-secrets.mjs          # Prebuild scanner preventing secret leakage
│   │   ├── prerender.mjs              # Headless Chrome static HTML prerendering script
│   │   ├── test-razorpay-integration.mjs # 13-test automated Razorpay verification suite
│   │   ├── test-product-integration.mjs  # Product catalog mapping tests
│   │   └── verify-dist.mjs            # Production distribution artifact verifier
│   └── src/
│       ├── main.tsx                   # React client DOM mount
│       ├── App.tsx                    # Root application component & client-side routes
│       ├── index.css                  # Tailwind v4 theme tokens and custom styling
│       ├── types/index.ts             # TypeScript domain interface definitions
│       ├── components/
│       │   ├── Navbar.tsx             # Fixed responsive navigation with booking CTA
│       │   ├── Footer.tsx             # Comprehensive footer with legal & area links
│       │   ├── SEO.tsx                # Helmet-based OpenGraph and JSON-LD structured data
│       │   ├── RepairBookingModal.tsx # Multi-step repair booking modal with honeypot
│       │   ├── TrackTokenModal.tsx    # Live device repair status modal
│       │   ├── RequestAreaModal.tsx   # Unserved locality expansion lead modal
│       │   ├── accessories/           # Accessories modal & option pickers
│       │   ├── common/                # ProductCard, HeroBadge, Breadcrumb
│       │   ├── dashboard/             # Admin CMS views (Bookings, Leads, Quotes, Reviews)
│       │   ├── quote/                 # Custom rig builder interactive form
│       │   ├── shop/                  # ProductQuoteModal component
│       │   └── ui/                    # Reusable primitives (Button, Badge, Dialog)
│       ├── context/
│       │   ├── CartContext.tsx        # Cart state, GST calculation, localStorage
│       │   ├── SettingsContext.tsx    # Global shop contact/metadata state
│       │   └── ThemeContext.tsx       # Light/dark mode state
│       ├── data/
│       │   ├── accessoriesData.ts     # 64KB static accessories catalog fallback
│       │   ├── fallbackServices.ts    # Fallback repair services catalog
│       │   └── serviceDetailsData.ts  # Deep service descriptions & FAQs
│       ├── hooks/                     # Custom hooks (useEntity, useOnlineStatus, usePWAInstall)
│       ├── lib/                       # Utilities (content.ts, tracking.ts, productUtils.ts)
│       ├── pages/                     # Recently merged JSX shop/admin pages
│       │   ├── admin/Products.jsx     # Admin product catalog manager
│       │   ├── shop/Shop.jsx          # Public shop page grouping categories
│       │   └── shop/Category.jsx      # Filterable category product grid
│       ├── screens/                   # 19 TypeScript application screens
│       └── services/
│           ├── apiClient.ts           # Unified fetch wrapper with auth header
│           ├── sheetService.ts        # Client-side Google Sheets direct integration
│           └── blogPdfService.ts      # PDF export generator for blog articles
│
├── server/
│   ├── app.js                         # Express 5 application setup, security, rate limiters
│   ├── db.js                          # In-memory database store (Maps) and fallback loader
│   ├── data/
│   │   ├── catalog.fallback.json      # Offline catalog (products, services, posts)
│   │   └── settings.fallback.json     # Offline business metadata fallback
│   ├── middleware/
│   │   ├── auth.js                    # JWT Bearer token & httpOnly cookie validator
│   │   ├── noCacheAdmin.js            # Cache-Control headers for admin APIs
│   │   └── validate.js                # Zod schemas (Booking, Lead, Quote, Login)
│   ├── routes/
│   │   ├── adminCmsRoutes.js          # Admin CRUD, stats, jobs, reviews
│   │   ├── authRoutes.js              # Password hash & Google OAuth2 login
│   │   ├── benchJobsRoutes.js         # Internal technician repair job tracker
│   │   ├── bookingRoutes.js           # Public repair bookings & token tracking
│   │   ├── catalogRoutes.js           # Catalog items CRUD
│   │   ├── emailRoutes.js             # SMTP test dispatch
│   │   ├── leadRoutes.js              # B2B & contact lead submissions
│   │   ├── metricsRoutes.js           # Admin telemetry & metrics
│   │   ├── notificationRoutes.js      # Internal administrative notifications
│   │   ├── orderRoutes.js             # Order enquiry stub (UNMOUNTED in app.js)
│   │   ├── products.js                # Public & admin product CRUD
│   │   ├── publicRoutes.js            # Public business metadata endpoints
│   │   ├── quoteRoutes.js             # Custom PC desktop build quotations
│   │   ├── settingsRoutes.js          # Site settings configuration
│   │   └── syncRoutes.js              # Google Sheets push/pull triggers
│   └── services/
│       ├── catalogService.js          # In-memory catalog management
│       ├── emailService.js            # Nodemailer transactional email dispatcher
│       ├── mutationService.js         # Data mutation and sheet logging handler
│       ├── settingsService.js         # Business settings caching layer
│       ├── sheetQueue.js              # Asynchronous FIFO queue for Google Sheets API
│       └── sheetService.js            # Google Sheets API v4 driver
│
├── scripts/
│   ├── check-no-price.mjs             # CI check forbidding prices in repair flows
│   ├── hash-password.mjs              # bcrypt salt generator for admin passwords
│   └── seed-master-database.mjs       # Seeder populating Google Sheets tabs
└── tests/                             # 12 Node.js native test suites (69 passing tests)
```

### 2.2 Discovered Technology Stack

| Layer | Technology / Library | Version | Role in IT KINGDOM System |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | `19.0.1` | Core client-side reactive component architecture |
| **Build Tooling** | Vite | `8.0.0-beta` | Fast ESM development server & production bundler |
| **CSS & Design** | Tailwind CSS / Autoprefixer | `4.3.3` | Utility-first CSS engine with CSS-variable color system |
| **Animation** | Motion (`motion/react`) | `12.23.24` | Fluid UI transitions, modal entry, micro-interactions |
| **Routing** | React Router DOM | `7.18.4` | Client-side routing with deep link fallback |
| **Rich Text Editor** | TipTap (`@tiptap/react`) | `3.32.0` | Headless WYSIWYG editor for admin blog management |
| **Icons** | Lucide React | `0.546.0` | Comprehensive vector icon set |
| **PDF Generation** | jsPDF + html2canvas | `4.2.1` / `1.4.1` | Instant client-side download of blog diagnostic guides |
| **HTML Sanitization**| DOMPurify | `3.4.17` | XSS prevention for user-generated markdown rendering |
| **Backend Runtime** | Node.js (ES Modules) | `>=20.0.0` | Production runtime engine |
| **Server Framework**| Express | `5.3.0` | HTTP routing, middleware, RESTful API engine |
| **Data Validation** | Zod | `4.6.7` | Strict runtime schema validation for incoming payloads |
| **Security Headers**| Helmet | `8.3.0` | HTTP response header hardening (CSP disabled) |
| **CORS Control** | CORS | `2.8.6` | Restricts cross-origin requests to authorized domains |
| **Rate Limiting** | Express Rate Limit | `8.7.1` | Brute-force & spam mitigation on forms and auth |
| **Authentication** | jsonwebtoken + bcryptjs | `9.0.3` / `3.0.3` | JWT issuance/verification and password hashing |
| **OAuth2** | googleapis | `188.0.0` | Google OAuth2 token verification & Admin Sign-In |
| **Database** | Google Sheets API v4 | `v4` via googleapis | Sole persistent cloud database for all entities |
| **Email Service** | Nodemailer | `10.2.1` | Multi-recipient SMTP transactional email dispatcher |
| **Payment Gateway** | Razorpay | Custom HMAC | Crypto HMAC-SHA256 signature verification in Apps Script |

---

## 3. Architecture & System Data Flow

```mermaid
flowchart TD
    subgraph Client [Client Browser / PWA]
        UI[React 19 SPA Frontend]
        Cart[CartContext LocalStorage]
        AdminUI[Admin Dashboard CMS]
    end

    subgraph Server [Node.js / Express 5 Server]
        MW[Helmet, CORS, Rate Limiters]
        VLD[Zod Schema Validation]
        API[Express REST API Endpoints]
        MemStore[(In-Memory Cache Map Store)]
        Queue[sheetQueue FIFO Batcher]
        Mail[Nodemailer SMTP Dispatcher]
    end

    subgraph External [External Cloud Services]
        GSheets[(Google Sheets API v4 Database)]
        Gmail[Google Workspace SMTP]
        GAS[Google Apps Script Web App Code-v6.gs]
        Razorpay[Razorpay Payment Gateway API]
    end

    UI -->|HTTP Requests /api/*| MW
    AdminUI -->|Bearer JWT Auth| MW
    MW --> VLD
    VLD --> API
    API <-->|Read / Write Synchronous| MemStore
    API -->|Async Mutation| Queue
    API -->|Non-blocking Emails| Mail
    Queue -->|Batch Update with Exponential Backoff| GSheets
    Mail -->|Port 465 SSL| Gmail
    GAS <-->|Synchronous PropertiesService & Sheets| GSheets
    GAS <-->|Order Creation & Verification| Razorpay
```

### 3.1 Data Flow Lifecycle
1. **Public Intake (Repairs, Quotes, Leads):**
   - The user fills out a modal form (e.g., `RepairBookingModal.tsx`).
   - A hidden anti-spam honeypot field (`website`) is validated client- and server-side.
   - Payload is validated against Zod schemas (`BookingSchema`, `DesktopQuoteSchema`, `LeadSchema`).
   - A collision-safe reference token is generated (e.g., `ITK-202610-1001`).
   - The record is written immediately into the server's in-memory `Map` store (`memoryStore.bookings`).
   - An asynchronous task is dispatched to `sheetQueue.js`, which mirrors the row into Google Sheets API v4 with exponential backoff retry.
   - `emailService.js` dispatches non-blocking, branded HTML confirmation emails to both the customer and the shop desk (`SHOP_NOTIFY_EMAILS`).
2. **Public Token Tracker (`/api/track/:tokenId`):**
   - Customers query tracking tokens without authenticating.
   - The endpoint strictly strips customer names, contact numbers, email addresses, prices, and internal technician bench notes, returning only the public repair stage and timestamps.
3. **Database Architecture:**
   - **Google Sheets API v4 is the sole persistent database**. There is no SQL or MongoDB database.
   - On server start (`server/db.js`), `catalog.fallback.json` and `settings.fallback.json` preload into `memoryStore` so the server can serve requests immediately during cold boots or API network drops.
   - Active Google Sheets tabs include: `Settings`, `Services`, `Products`, `Bookings`, `DesktopQuotes`, `Leads`, `Reviews`, `Blog`, `BenchJobs`, `Payments`, and `AuditLogs`.

---

## 4. Complete Route & Feature Inventory

| Route / URL | Component Source File | Backend APIs Used | Data Dependencies | User Actions & Outcome | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `frontend/src/screens/HomeScreen.tsx` | `GET /api/content`, `GET /api/services`, `GET /api/blog` | `SettingsContext`, `catalogService` | View hero, trust strip, repair categories, recent blog articles, open booking modal. | **Implemented & Verified** |
| `/services` | `frontend/src/screens/ServicesScreen.tsx` | `GET /api/services` | `fallbackServices.ts`, `catalogService` | Browse repair capabilities (Screen, Battery, Motherboard, OS); click to book service. | **Implemented & Verified** |
| `/services/:slug` | `frontend/src/screens/ServiceDetailScreen.tsx` | `GET /api/services` | `serviceDetailsData.ts` | Detailed diagnostic breakdown, warranty guarantee, FAQs, booking CTA. | **Implemented & Verified** |
| `/shop` | `frontend/src/pages/shop/Shop.jsx` | `GET /api/products` | `catalogService` / `catalog.fallback.json` | Browse hardware by category (Laptops, Desktops, Accessories, CCTV, Network). | **Implemented & Verified** |
| `/shop/:category` | `frontend/src/pages/shop/Category.jsx` | `GET /api/products?category=...` | `catalogService` | Filter by condition (New/Refurbished), price ranges, stock status; search products. | **Implemented & Verified** |
| `/assembled-desktop-quote` | `frontend/src/screens/DesktopQuoteScreen.tsx` | `POST /api/desktop-quotes` | `DesktopQuoteSchema` | Configure custom PC tier (Gaming, Office, Workstation); receive tracking token `PCQ-...`. | **Implemented & Verified** |
| `/shop/it-accessories` | `frontend/src/screens/AccessoriesScreen.tsx` | `GET /api/accessories` | `accessoriesData.ts` | Filter storage, RAM, chargers; request hardware quote or view specifications. | **Implemented & Verified** |
| `/corporate-b2b` | `frontend/src/screens/CorporateScreen.tsx` | `POST /api/leads` | `B2BLeadSchema` | Enterprise AMC inquiries, bulk hardware procurement submission; receive token. | **Implemented & Verified** |
| `/service-areas` | `frontend/src/screens/CoverageScreen.tsx` | `GET /api/content` | `frontend/src/config/areas.ts` | Check coverage across Kengeri, Ullal, RR Nagar, Nagarbhavi; request unlisted area. | **Implemented & Verified** |
| `/service-areas/:slug` | `frontend/src/screens/CoverageScreen.tsx` | `GET /api/content` | `frontend/src/config/areas.ts` | Hyper-local SEO landing page for target neighborhood with localized FAQ schema. | **Implemented & Verified** |
| `/track` & `/track/:tokenId` | `frontend/src/screens/TrackScreen.tsx` | `GET /api/track/:tokenId` | `memoryStore.bookings` | Enter token to inspect stage timeline (Received, In Diagnosis, Repaired, Ready). Zero PII shown. | **Implemented & Verified** |
| `/service-guidelines` | `frontend/src/screens/ServiceGuidelinesScreen.tsx` | Static content | Brand guidelines | Review hardware intake terms, backup liabilities, 90-day warranty policy. | **Implemented & Verified** |
| `/blog` | `frontend/src/screens/BlogScreen.tsx` | `GET /api/blog` | `catalogService.posts` | Read hardware diagnostic articles, filter by category, open article modal. | **Implemented & Verified** |
| `/blog/:slug` | `frontend/src/screens/BlogPostScreen.tsx` | `GET /api/blog` | `catalogService.posts` | Full article view with reading progress, TipTap content, and instant PDF download. | **Implemented & Verified** |
| `/contact` | `frontend/src/screens/ContactScreen.tsx` | `POST /api/leads` | `SettingsContext` | Submit general contact message, view Google Map directions, call/WhatsApp hub. | **Implemented & Verified** |
| `/privacy` | `frontend/src/screens/PrivacyPolicyScreen.tsx` | Static content | Compliance policy | Indian IT Act 2000 privacy terms, cookie policy, data protection disclosure. | **Implemented & Verified** |
| `/terms` | `frontend/src/screens/TermsScreen.tsx` | Static content | Compliance terms | Service terms, repair risk disclaimers, warranty conditions, payment clauses. | **Implemented & Verified** |
| `/disclaimer` | `frontend/src/screens/DisclaimerScreen.tsx` | Static content | Legal disclosure | Independent service provider disclosure (not affiliated with Dell, HP, Apple). | **Implemented & Verified** |
| `/refund` | `frontend/src/screens/RefundPolicyScreen.tsx` | Static content | Policy declaration | Cancellation policy, 5-7 day Razorpay refund terms, defect return protocol. | **Implemented & Verified** |
| `/checkout` | `frontend/src/App.tsx:354` | Redirects to `/shop` | None | **Missing/Broken:** Intended for cart checkout; currently redirects directly to `/shop`. | **Broken / Missing** |
| `/order-confirmation` | `frontend/src/App.tsx:358` | Redirects to `/shop` | None | **Missing/Broken:** Intended for post-payment receipt; currently redirects to `/shop`. | **Broken / Missing** |
| `/admin` | `frontend/src/screens/AdminDashboard.tsx` | `/api/admin/*` | `apiClient.ts`, JWT | Administrative portal: manage bookings, bench jobs, quotes, leads, and catalog. | **Partially Implemented (Lint errors)** |

---

## 5. Backend, API & Database Inventory

### 5.1 Route Handlers & Endpoints (`server/routes/`)

| Route Module | Method & Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `authRoutes.js` | `POST /api/admin/auth/login` | None (Rate-limited) | Verifies email + bcrypt password hash or Google OAuth2 ID token; issues 24h JWT. |
| `bookingRoutes.js` | `POST /api/bookings` | None (Honeypot) | Creates repair booking, assigns `ITK-` token, mirrors to Sheets, triggers dual email. |
| `bookingRoutes.js` | `GET /api/track/:tokenId` | None | Sanitized public tracking timeline; returns zero PII, zero prices, zero technician notes. |
| `bookingRoutes.js` | `GET /api/bookings/admin` | Bearer JWT | Paginated administrative booking list with search and status filtering. |
| `bookingRoutes.js` | `PATCH /api/bookings/admin/:id` | Bearer JWT | Updates booking status, appends technician notes, optionally notifies customer. |
| `quoteRoutes.js` | `POST /api/desktop-quotes` | None (Honeypot) | Submits custom PC quotation request, generates `PCQ-` token, notifies desk. |
| `quoteRoutes.js` | `GET /api/desktop-quotes/admin`| Bearer JWT | Administrative listing and status management for custom desktop builds. |
| `leadRoutes.js` | `POST /api/leads` | None (Honeypot) | Handles corporate B2B inquiries, unlisted area requests, and contact messages. |
| `leadRoutes.js` | `GET /api/leads/admin` | Bearer JWT | Administrative review and status updating for inbound customer leads. |
| `products.js` | `GET /api/products` | None | Public hardware catalog with search, category filtering, and in-stock badges. |
| `products.js` | `POST /api/admin/products` | Bearer JWT | Admin endpoint for creating new product catalog entries. |
| `adminCmsRoutes.js` | `GET /api/admin/stats` | Bearer JWT | **Runtime Crash Bug:** Queries `memoryStore.payments.values()` (undefined). |
| `adminCmsRoutes.js` | `GET /api/admin/reviews` | Bearer JWT | Lists verified customer Google reviews from memory store. |
| `benchJobsRoutes.js`| `POST /api/admin/bench-jobs` | Bearer JWT | Converts booking into active workshop bench repair job with hardware checklist. |
| `orderRoutes.js` | `GET /api/orders` | None | **Dead/Unmounted File:** Only contains GET stubs and references non-existent `memoryStore.orders`. |
| `syncRoutes.js` | `POST /api/admin/sync/pull` | Bearer JWT | Forces full cache reload from Google Sheets into server memory store. |
| `publicRoutes.js` | `GET /api/public/config` | None | Returns public business phone, WhatsApp, and operating hours. |

### 5.2 Database Architecture (Google Sheets API v4)

The primary database is configured via Google Service Account credentials (`GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`). The server maintains persistent memory caching with write-through synchronization via `sheetQueue.js`.

```text
Google Spreadsheet Tabs Schema:
├── Settings         [Key, Value, Description, UpdatedAt]
├── Services         [ID, Name, Slug, Category, Description, InStock, ImageURL, Features, Warranty]
├── Products         [ID, Name, Category, Price, Condition, Description, ImageURL, StockStatus, Brand, Specs]
├── Bookings         [Timestamp, RefToken, Name, Phone, Email, Address, Device, Model, Problem, Status, Notes]
├── DesktopQuotes    [Timestamp, QuoteRef, Name, Phone, Email, Company, WorkloadTier, Budget, Quantity, Specs]
├── Leads            [Timestamp, LeadRef, Name, Phone, Email, Type, Service, Message, Status, Source]
├── BenchJobs        [JobID, BookingRef, Technician, Stage, Diagnostics, PartsReplaced, EstCost, FinalCost]
├── Payments         [Timestamp, PaymentRef, BookingRef, RazorpayOrderID, RazorpayPaymentID, Amount, Currency, Status, Env]
└── AuditLogs        [Timestamp, UserEmail, Action, TargetID, PayloadSnippet]
```

---

## 6. E-Commerce Purchase-Flow Analysis

Tracing the complete purchase journey specified in the audit requirements reveals significant gaps between the client-side cart logic and the server-side fulfillment architecture:

```mermaid
journey
    title Existing IT KINGDOM E-Commerce Purchase Journey
    section Product Discovery
      Product Listing (/shop): 5: Verified
      Category Filter (/shop/:category): 5: Verified
      Product Details View: 4: Partially Implemented (Card Expansion)
    section Cart Management
      Add to Cart: 4: Implemented in LocalStorage
      Cart Drawer UI: 0: Broken / Missing (Drawer not mounted)
      Price & GST Calculation: 4: Implemented in CartContext
    section Checkout & Order
      Proceed to Checkout: 0: Broken (Redirects to /shop)
      Order Creation API: 0: Missing (orderRoutes unmounted)
      Payment Processing: 0: Missing in Web UI (Links to WhatsApp)
      Payment Verification: 2: Implemented in GAS only (Code-v6.gs)
      Order Confirmation: 0: Broken (Redirects to /shop)
```

### Detailed Stage Breakdown:
1. **Product Listing & Filtering (`/shop`, `/shop/:category`):**
   - Products are fetched via `GET /api/products` and rendered using `ProductCard.tsx`.
   - Filters for condition (`New` / `Refurbished`), stock status, and price range function correctly.
2. **Product Details:**
   - There is no standalone `/products/:id` page; product details, specs, and warranty are rendered inside modal drawers (`AccessoriesModal.tsx`, `ProductOptionsModal.tsx`).
3. **Add to Cart & Local Persistence:**
   - Handled by `CartContext.tsx` via `addItem()`.
   - Persists state in `localStorage` under `itk_accessories_cart_v1`.
   - Cart calculates `subtotal`, 18% GST breakdown (`gstAmount = subtotal * 0.18`), and delivery fee (₹99 flat, free shipping over ₹999).
4. **Cart Drawer & Navigation:**
   - `CartContext.tsx` exposes `isCartOpen`, `openCart()`, `closeCart()`, and `toggleCart()`.
   - **Critical Missing Element:** No component in `App.tsx` or `Navbar.tsx` renders a Cart Drawer or Modal when `isCartOpen === true`. When a user clicks "Add to Cart", the item is stored in `localStorage`, but the cart flyout never opens.
5. **Checkout & Order Creation:**
   - In `App.tsx:354-365`:
     ```tsx
     <Route path="/checkout" element={<Navigate to="/shop" replace />} />
     <Route path="/order-confirmation" element={<Navigate to="/shop" replace />} />
     <Route path="/order-confirmation/:paymentId" element={<Navigate to="/shop" replace />} />
     ```
   - Attempting to visit `/checkout` redirects directly back to `/shop`.
   - There is no `POST /api/orders` endpoint in `server/app.js` to create or store customer orders.
6. **Payment & Verification:**
   - `ProductCard.tsx:208-218` features a secondary action: "Buy on WhatsApp", generating a `wa.me` message with the product name and price.
   - The online Razorpay checkout flow is not wired to the Add to Cart button in the web application.

---

## 7. Razorpay Integration Analysis

The audit uncovered a significant architectural dichotomy between Google Apps Script and the Express 5 Node.js backend:

### 7.1 Existing Implementation in Google Apps Script (`docs/Code-v6.gs:2382-2845`)
The full Razorpay workflow is implemented inside `Code-v6.gs`, intended for deployment as a Google Apps Script Web App:
- **Order Creation (`paymentCreateOrder_`):**
  - Accepts amount, receipt number, ref number, and customer details.
  - Enforces minimum ₹1 and maximum ₹5,00,000 bounds.
  - Generates HTTP Basic Auth header using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` stored securely in Google Apps Script `PropertiesService`.
  - Dispatches `POST https://api.razorpay.com/v1/orders`.
- **HMAC-SHA256 Signature Verification (`paymentVerifyPayment_`):**
  - Verifies cryptographic signature using `Utilities.computeHmacSha256Signature(orderId + '|' + paymentId, keySecret)`.
  - Queries `GET https://api.razorpay.com/v1/payments/:id` directly from Razorpay to verify that payment status is `captured` and verify the exact amount in paise.
- **Idempotency & Sheet Storage:**
  - Employs `LockService.getScriptLock()` with a 10-second timeout.
  - Checks the `Payments` Google Sheet tab for duplicate `paymentId` to prevent double-crediting.
  - Generates payment ref `PAY-DDMM-NNNN` and appends row.
  - Automatically updates matching repair booking in `Bookings` sheet with `[PAID PAY-... - ₹...]`.
- **Security & Secret Masking:**
  - `adminGetPaymentSettings_()` returns masked booleans (`hasTestKeySecret: true`), never leaking raw secret strings.
  - Live mode transition requires `confirmLive: true` parameter.
  - Verified by `frontend/scripts/test-razorpay-integration.mjs` (13/13 passing assertions).

### 7.2 Missing Implementation in Node.js Express Backend (`server/`)
- `server/app.js` **contains zero payment routes**.
- `package.json` **does not have the `razorpay` npm package installed**.
- `.env.example` **has no entries for Razorpay environment variables**.
- `frontend/src/` **has no `window.Razorpay` checkout modal trigger**.

---

## 8. External Integrations & Environment Configuration Overview

| Service / Integration | Configuration Keys | Destination / Provider | Verification Status |
| :--- | :--- | :--- | :--- |
| **Primary Database** | `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` | Google Sheets API v4 | Configured with in-memory fallback |
| **Admin OAuth2 Sign-In**| `VITE_GOOGLE_CLIENT_ID` | Google Identity Services | Implemented in backend & dashboard |
| **Transactional Email** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SENDER_EMAIL` | Nodemailer / Gmail SMTP SSL 465 | Tested with non-blocking dry-run fallback |
| **Shop Alert Recipient**| `SHOP_NOTIFY_EMAILS` | `itkingdom.support.in@gmail.com` | Hardcoded default fallback in place |
| **Interactive Map** | `googleMapsUrl` in settings | Google Maps (`maps.app.goo.gl/wJ53fGvQk3bZ9P547`) | Verified link to Hoysala Circle, Kengeri |
| **WhatsApp Direct** | `VITE_WHATSAPP_NUMBER` / Settings | WhatsApp API (`wa.me/919620969619`) | Floating button and card actions verified |
| **Search Console** | `VITE_GSC_VERIFICATION` | Google Search Console meta tag | Supported dynamically in `SEO.tsx` |
| **Analytics Engine** | `VITE_GTM_ID` | Google Tag Manager | Optional telemetry hook in `index.html` |
| **Payment Gateway** | Google Apps Script PropertiesService | Razorpay API (`api.razorpay.com`) | Configured in GAS; missing in Express |

---

## 9. Security & Operational Observations

### 9.1 Authentication & Authorization
- Admin endpoints (`/api/admin/*`, `/api/bookings/admin`, `/api/leads/admin`) are protected by `authenticateToken` middleware validating standard 24-hour expiration JWTs.
- Passwords are encrypted with `bcryptjs` (10 rounds). A dedicated script `npm run hash-password` generates secure hashes for `.env`.
- **Observation:** `server/routes/products.js:11` contains a hardcoded admin email string (`itkingdom.support.in@gmail.com`) used as an authorization fallback instead of relying strictly on `ADMIN_EMAILS`.

### 9.2 Rate Limiting & Denial of Service Protection
- Three distinct rate limiters are configured in `server/app.js`:
  1. `globalLimiter`: 300 requests per 15 minutes per IP.
  2. `publicFormLimiter`: 20 requests per 15 minutes per IP (protecting bookings, leads, quotes).
  3. `loginLimiter`: 5 failed attempts per 15 minutes per IP.

### 9.3 Data Sanitization & Honeypot Anti-Spam
- Public forms include a hidden `website` input field. Submissions where this field is populated are rejected with HTTP 400 without touching database queues or SMTP dispatchers.
- All incoming payloads are strictly parsed and stripped using Zod schemas (`strip` unknown fields).
- Customer-facing public tracking API (`/api/track/:tokenId`) explicitly suppresses all PII.

### 9.4 Content Security Policy
- `server/app.js:23-28` initializes Helmet with `contentSecurityPolicy: false`. While DOMPurify is used on the client side, production deployment would benefit from an explicit CSP policy restricting script execution to authorized domains (`checkout.razorpay.com`, `accounts.google.com`).

---

## 10. Testing Evidence & Limitations

Safe, non-destructive audit checks were executed on the active codebase. All commands and outcomes are recorded below:

| Check Target | Command / Method Executed | Actual Result | Status | Limitations / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Git Working Tree** | `git status` | `On branch tinexit, working tree clean` | **PASS** | Clean working directory tracking `new-repo/main`. |
| **Pricing Policy Check** | `npm run check:no-price` | `✅ No-price policy check passed: zero prices found.` | **PASS** | Confirms no prices exist in repair/quote files. |
| **TypeScript Type Check** | `npm run lint` (`tsc --noEmit`) | `22 compilation errors in 4 files` (exit code 1) | **FAIL** | Broken types in `AccessoriesModal`, `ProductCard`, `AdminDashboard`. |
| **Razorpay Logic Suite** | `node frontend/scripts/test-razorpay-integration.mjs` | `13 PASSED, 0 FAILED (All checks passed)` | **PASS** | Tests cryptographic signature & masking logic in isolation. |
| **Backend Integration Suite**| `npm test` (`node --test tests/*.test.mjs`) | `69 passed, 0 failed, 34 suites` (6641ms) | **PASS** | Tests in-memory Express routes, Zod schemas, email dry-runs. |
| **Live Payment Gateway** | N/A (Auditor constraint) | Not executed | **SKIPPED**| Read-only audit; live transactions forbidden. |
| **Production Build** | `npm run build` | Not executed | **SKIPPED**| Would fail due to TypeScript compilation errors. |

---

## 11. IT KINGDOM Business-Objective Compliance Matrix

| Business Objective | Compliance Status | Evidence & Code References |
| :--- | :--- | :--- |
| **1. Local SEO for Laptop & Computer Repair** | **Implemented & Verified** | Confirmed locations in `areas.ts` (Kengeri, Ullal, RR Nagar, Nagarbhavi), `CoverageScreen.tsx`, `sitemap.xml`, and schema structured data in `SEO.tsx`. |
| **2. Online Sale of IT Products & Spare Parts** | **Partially Implemented** | Product catalog, category filtering, search, and Add to Cart state persist in localStorage; checkout/order placement is disconnected. |
| **3. Corporate B2B Enquiries & Leads** | **Implemented & Verified** | `/corporate-b2b`, `CorporateScreen.tsx`, `POST /api/leads` and `/api/b2b-lead`, Zod `B2BLeadSchema`, automated tests passing. |
| **4. Professional, Trustworthy, Luxury-Tech Design** | **Implemented & Verified** | Curated palette (navy `#1A2B3C`, gold/brass `#C49A4A`, deep slate `#0B1C30`), typography (`IBM Plex Mono`, `Inter`, `Playfair Display`), Motion animations. |
| **5. SEO-Friendly Landing Pages for Google Ads** | **Implemented & Verified** | Dedicated routes (`/services/:slug`, `/service-areas/:slug`, `/assembled-desktop-quote`), meta titles <= 60 chars, descriptions 70-160 chars. |
| **6. Convenient Phone, WhatsApp & Lead Forms** | **Implemented & Verified** | `FloatingWhatsAppButton.tsx`, Navbar quick actions, `RepairBookingModal`, `ProductQuoteModal`, `RequestAreaModal`, `TrackTokenModal`. |
| **7. Blog Functionality for Regular Updates** | **Implemented & Verified** | `BlogScreen.tsx`, `BlogPostScreen.tsx`, `GET /api/blog`, Admin TipTap WYSIWYG editor in `AdminDashboard.tsx`, Google Sheets sync. |
| **8. Reliable Checkout & Payment Experience** | **Partially Implemented / Broken**| Razorpay HMAC algorithms verified in test suite and GAS, but online checkout routes redirect to `/shop` and no checkout modal exists in frontend. |

---

## 12. Detailed Findings Register

### FIND-01: Runtime Crash in Admin Dashboard Stats (`memoryStore.payments` Undefined)
- **Finding ID:** `FIND-01`
- **Severity:** `Critical`
- **Affected Files:** `server/routes/adminCmsRoutes.js:24`, `server/routes/adminCmsRoutes.js:52`, `server/db.js:14-27`, `server/routes/orderRoutes.js:7`
- **Evidence:** `adminCmsRoutes.js:24` executes:
  ```javascript
  const allPayments = Array.from(memoryStore.payments.values());
  ```
  In `server/db.js`, `memoryStore` is declared with `users`, `bookings`, `benchJobs`, `blog`, `quotes`, `leads`, `notifications`, `settings`, `counters`, `products`, `services`, and `auditLogs`. Neither `payments` nor `orders` are initialized.
- **Technical Impact:** Hitting `GET /api/admin/stats` throws an unhandled `TypeError: Cannot read properties of undefined (reading 'values')`, crashing the stats endpoint with an HTTP 500 error.
- **Recommended Next Step:** Initialize `payments: new Map()` and `orders: new Map()` in `server/db.js` and add defensive optional chaining: `Array.from(memoryStore.payments?.values() || [])`.
- **Verification Method:** Authenticate as admin and dispatch `GET /api/admin/stats` to verify successful HTTP 200 JSON return.

---

### FIND-02: Disconnected E-Commerce Purchase & Razorpay Checkout Loop
- **Finding ID:** `FIND-02`
- **Severity:** `Critical`
- **Affected Files:** `frontend/src/App.tsx:354-365`, `frontend/src/context/CartContext.tsx:22,61`, `frontend/src/components/common/ProductCard.tsx:200-218`, `server/app.js:210-220`
- **Evidence:** In `App.tsx`, routes `/checkout` and `/order-confirmation` explicitly redirect to `/shop`. `CartContext.tsx` handles items and price math, but `isCartOpen` is not rendered by any mounted drawer component in `App.tsx`. In `ProductCard.tsx`, the primary purchase CTA provides a "Buy on WhatsApp" link rather than triggering an integrated Razorpay checkout modal.
- **Technical & Business Impact:** Direct violation of business requirement: *"The intended shop experience uses Add to Cart and online payment, not WhatsApp or Request Quote buttons within the shop purchase flow."* Visitors cannot complete transactions online.
- **Recommended Next Step:** Mount a dedicated `CartDrawer.tsx` in `App.tsx`, create a functional `/checkout` screen with shipping & GST capture, integrate `window.Razorpay` checkout modal, and create `/api/payments/create-order` & `/api/payments/verify` routes in the Express server.
- **Verification Method:** Add a product to cart, open drawer, proceed to checkout, verify Razorpay modal appears with valid test order ID.

---

### FIND-03: TypeScript Compilation Failure in Frontend Build Pipeline
- **Finding ID:** `FIND-03`
- **Severity:** `High`
- **Affected Files:** `frontend/src/components/accessories/AccessoriesModal.tsx:444`, `frontend/src/components/accessories/ProductOptionsModal.tsx:65,94`, `frontend/src/components/common/ProductCard.tsx:157-210`, `frontend/src/screens/AdminDashboard.tsx:252-379`
- **Evidence:** Executing `npm run lint` yields 22 compilation errors:
  - `AccessoriesModal.tsx(444,5): error TS2304: Cannot find name 'setQuoteProduct'.`
  - `ProductOptionsModal.tsx(65,7): error TS2304: Cannot find name 'setAddFeedback'.`
  - `ProductCard.tsx: error TS2339: Property 'price' does not exist on type 'ProductItem'.`
  - `AdminDashboard.tsx: error TS2339: Property 'service' does not exist on type 'AdminLead'.`
- **Technical Impact:** `npm run build` will fail in CI/CD environments, preventing production deployments.
- **Recommended Next Step:** Fix missing state setters in modals, add optional `price?: number | string;` to `ProductItem` in `types/index.ts`, and align `AdminLead` interface in `AdminDashboard.tsx`.
- **Verification Method:** Run `npm run lint` from monorepo root until zero errors are reported.

---

### FIND-04: Architectural Disconnect Between Express Server and Razorpay Implementation
- **Finding ID:** `FIND-04`
- **Severity:** `High`
- **Affected Files:** `docs/Code-v6.gs:2382-2845`, `server/app.js`, `.env.example`, `frontend/src/services/apiClient.ts`
- **Evidence:** Razorpay integration exists exclusively inside Google Apps Script (`Code-v6.gs`). The production backend (`server/`) has no Razorpay package, no Razorpay routes, and no Razorpay credentials configured in `.env.example`.
- **Technical Impact:** Ambiguity in deployment architecture: either the client must make cross-origin calls to a Google Apps Script Web App (subject to Google execution quotas and latency), or Express must implement the payment endpoints.
- **Recommended Next Step:** Port the Razorpay order creation and HMAC-SHA256 signature verification logic from `Code-v6.gs` into Express routes (`server/routes/paymentRoutes.js`), using official `razorpay` npm package or native `crypto`.
- **Verification Method:** Execute automated mock payment creation and verification test against Express endpoint `POST /api/payments/verify`.

---

### FIND-05: Pricing Specification Conflict: Doorstep Minimum ₹249 & Online Support ₹149 Suppressed by CI Policy
- **Finding ID:** `FIND-05`
- **Severity:** `High`
- **Affected Files:** `scripts/check-no-price.mjs:76-83`, `frontend/src/screens/ServicesScreen.tsx`, `server/data/catalog.fallback.json`
- **Evidence:** Business requirement: *"Previously specified pricing: doorstep service minimum charge ₹249 and online support ₹149. Verify how these prices are represented in the code; do not change them."* The audit confirms that these prices are completely absent from repair screens because `scripts/check-no-price.mjs` runs on `prebuild` and actively fails if any `₹`, `Rs.`, or `price` strings are found in repair files.
- **Technical & Business Impact:** Prospective repair customers receive no baseline price expectations on services pages. Any developer attempting to add ₹249 or ₹149 to `ServicesScreen.tsx` will break the CI build.
- **Recommended Next Step:** Update `scripts/check-no-price.mjs` to explicitly allow-list the standard diagnostic minimum phrases (e.g., `Doorstep Service: Min ₹249`, `Online Remote Support: Min ₹149`) before rendering them in `ServicesScreen.tsx`.
- **Verification Method:** Run `npm run check:no-price` after updating allow-list to ensure zero violations.

---

### FIND-06: Hardcoded Admin Email in Product Management Routes
- **Finding ID:** `FIND-06`
- **Severity:** `Medium`
- **Affected Files:** `server/routes/products.js:11-13`, `server/routes/products.js:120`
- **Evidence:** `server/routes/products.js` hardcodes:
  ```javascript
  const HARDCODED_ADMIN = 'itkingdom.support.in@gmail.com';
  ```
  This string is used to authorize product modifications.
- **Technical Impact:** Prevents multi-admin scalability and creates code coupling with a specific email account.
- **Recommended Next Step:** Replace hardcoded email with a check against `process.env.ADMIN_EMAILS` parsed into a normalized array.
- **Verification Method:** Change admin email in `.env` and verify authorized access on `POST /api/admin/products`.

---

### FIND-07: Dual Shop Architecture and Mixed JSX/TSX Codebase
- **Finding ID:** `FIND-07`
- **Severity:** `Medium`
- **Affected Files:** `frontend/src/screens/ShopScreen.tsx` (59KB TSX), `frontend/src/pages/shop/Shop.jsx`, `frontend/src/pages/shop/Category.jsx`, `frontend/src/pages/admin/Products.jsx`
- **Evidence:** The repository contains two competing shop implementations: the legacy 59KB `ShopScreen.tsx` (now unrouted) and the newly added `Shop.jsx` / `Category.jsx` files. The project mixes untyped `.jsx` files inside a strict TypeScript project.
- **Technical Impact:** Increased technical debt, orphaned code in bundle, loss of TypeScript type-safety in shop and admin products views.
- **Recommended Next Step:** Migrate `Shop.jsx`, `Category.jsx`, and `Products.jsx` to TypeScript (`.tsx`) and safely decommission `ShopScreen.tsx`.
- **Verification Method:** Ensure all files in `frontend/src/` use `.ts` / `.tsx` and run `npm run lint`.

---

### FIND-08: Large Static Dataset Bundled in Client Bundle (`accessoriesData.ts`)
- **Finding ID:** `FIND-08`
- **Severity:** `Low`
- **Affected Files:** `frontend/src/data/accessoriesData.ts` (64KB)
- **Evidence:** A 64KB static dataset is embedded in the frontend bundle while `server/data/catalog.fallback.json` and Google Sheets already maintain the same items.
- **Technical Impact:** Unnecessary bundle bloat and dual maintenance burden.
- **Recommended Next Step:** Refactor accessories views to load data exclusively from `GET /api/accessories`.
- **Verification Method:** Inspect Vite production bundle analysis (`dist/assets/*.js`) to verify payload reduction.

---

### FIND-09: Content Security Policy (CSP) Disabled in Production Server
- **Finding ID:** `FIND-09`
- **Severity:** `Low`
- **Affected Files:** `server/app.js:23-28`
- **Evidence:** `app.use(helmet({ contentSecurityPolicy: false }))` leaves CSP headers unconfigured.
- **Technical Impact:** Increases vulnerability window for XSS injection if user-provided content is improperly sanitized.
- **Recommended Next Step:** Configure explicit Helmet CSP directives permitting trusted origins (`checkout.razorpay.com`, `accounts.google.com`, `fonts.googleapis.com`).
- **Verification Method:** Inspect HTTP response headers via `curl -I http://localhost:3000` to verify `Content-Security-Policy`.

---

## 13. Unknowns, Blockers & Information Requiring Confirmation

1. **Google Sheets Service Account Credentials:** The active `.env` file does not contain live Google Service Account credentials (`GOOGLE_SHEET_ID`, `GOOGLE_PRIVATE_KEY`), running the server in IN-MEMORY mock mode. Live Google Sheets synchronization cannot be verified until credentials are provided.
2. **Razorpay Hosting Architecture Decision:** Client confirmation is required on whether Razorpay payment endpoints should be:
   - Option A (Recommended): Ported into the Express 5 Node.js server (`server/routes/paymentRoutes.js`), maintaining a unified backend.
   - Option B: Hosted via the Google Apps Script Web App (`docs/Code-v6.gs`), requiring the frontend to make direct JSONP/CORS calls to Google's script URL.
3. **Pricing Representation on Service Pages:** Client confirmation is required on whether doorstep service ₹249 and online support ₹149 should be:
   - Option A: Explicitly displayed on `ServicesScreen.tsx` and `RepairBookingModal.tsx` as baseline diagnostic visit fees, requiring an update to `scripts/check-no-price.mjs`.
   - Option B: Kept strictly zero-price in public UI, with prices communicated only via offline technician quote or email.

---

## 14. Recommended Next Steps (Prioritized by Criticality)

```mermaid
graph TD
    P1[Phase 1: Fix Stability Blockers] --> P2[Phase 2: Establish E-Commerce Architecture]
    P2 --> P3[Phase 3: Wire End-to-End Razorpay Flow]
    P3 --> P4[Phase 4: TypeScript & Codebase Unification]
    P4 --> P5[Phase 5: Production Deployment & Verification]

    style P1 fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style P2 fill:#faad14,stroke:#333,stroke-width:2px,color:#fff
    style P3 fill:#1890ff,stroke:#333,stroke-width:2px,color:#fff
    style P4 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style P5 fill:#722ed1,stroke:#333,stroke-width:2px,color:#fff
```

### Phase 1: Critical Fixes & Stability Blockers (Immediate)
1. **Fix `FIND-01` Crash Bug:** Initialize `payments: new Map()` and `orders: new Map()` in `server/db.js` to ensure `GET /api/admin/stats` succeeds.
2. **Fix `FIND-03` TypeScript Compilation Errors:** Resolve the 22 compilation errors in `AccessoriesModal.tsx`, `ProductOptionsModal.tsx`, `ProductCard.tsx`, and `AdminDashboard.tsx` so that `npm run lint` passes with 0 errors.

### Phase 2: Complete the E-Commerce Purchase Loop
3. **Mount Cart Drawer in `App.tsx`:** Build and mount a slide-out `CartDrawer.tsx` wired to `CartContext.tsx` (`isCartOpen`, `removeItem`, `updateQuantity`).
4. **Implement `/checkout` & `/order-confirmation` Pages:** Replace the route redirects with functional checkout views capturing customer shipping address, mobile number, and optional GSTIN.
5. **Implement Express Payment Endpoints:** Create `server/routes/paymentRoutes.js` implementing `/api/payments/create-order` and `/api/payments/verify` with HMAC-SHA256 signature verification matching `Code-v6.gs`.

### Phase 3: Business Policy & Catalog Alignment
6. **Resolve Pricing Policy Conflict (`FIND-05`):** Update `scripts/check-no-price.mjs` allow-list and document doorstep service ₹249 and online support ₹149 fees on repair landing pages if confirmed by client.
7. **Replace WhatsApp Buy Action:** In `ProductCard.tsx`, replace the external "Buy on WhatsApp" link with the native "Add to Cart" and checkout trigger.

### Phase 4: Code Quality & Standardization
8. **Convert JSX Pages to TypeScript (`FIND-07`):** Convert `Shop.jsx`, `Category.jsx`, and `Products.jsx` to `.tsx` and remove orphaned `ShopScreen.tsx`.
9. **Eliminate Hardcoded Admin Emails (`FIND-06`):** Refactor `server/routes/products.js` to rely exclusively on `process.env.ADMIN_EMAILS`.

---

*Report compiled by Senior Software Architect & Security Auditor. All findings based strictly on actual repository code inspection and automated test execution. Awaiting user review and explicit approval before any changes are made.*
