# 🎯 IT KINGDOM — SINGLE MASTER BUILD PROMPT
*(Copy and paste this entire prompt into your AI coding assistant or hand it to your development team as the authoritative single source of truth.)*

---

```markdown
# 🏛️ MASTER BUILD SPECIFICATION: IT KINGDOM PLATFORM
You are a Principal Full-Stack Engineer and Lead UI/UX Design Technologist. Your mission is to build, verify, and deliver the production-grade web application and backend for **IT Kingdom** — Bengaluru's premier IT hardware sales, repair, and corporate procurement platform.

Every design token, motion parameter, icon token, graphic guideline, security rule, and page architecture specified below must be followed rigorously.

---

## 🎨 PART 1 — SHARED DESIGN SYSTEM & VISUAL IDENTITY

### 1.1 Technology Stack (Fixed — Preserve All Layers)
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion (Framer Motion), Lucide React, React Router 7, React Helmet Async, Vite PWA.
- **Backend**: Node.js, Express 5, Google Sheets API v4 (database & audit logging), MemoryStore caching layer, Nodemailer SMTP, Zod validation, JWT (httpOnly, Secure, SameSite=Strict cookies), Razorpay Payment Gateway.

### 1.2 Colour Palette & Semantic Tokens
| Token | Name | Hex Code | Role & Usage |
| :--- | :--- | :--- | :--- |
| `primary` | Deep Slate Navy | `#1A2B3C` | Headers, primary navigation, hero backgrounds, primary buttons |
| `secondary` | Warm Graphite | `#3D4F5F` | Section backgrounds, card borders, subtle dividers |
| `accent` | Muted Brass | `#C49A4A` | CTAs, active pills, highlights, badge accents (**strictly ≤ 10% per screen**) |
| `surface` | Warm Off-White | `#F7F5F2` | Page background, cards, container surfaces |
| `text-primary` | Ink Black | `#11181E` | Headlines, high-emphasis text, body copy |
| `text-secondary` | Cool Grey | `#6B7A88` | Metadata, subheadlines, field labels, timestamps |
| `success` | Muted Forest Green | `#4A7C59` | Status pills, stock indicators ("In Stock"), checkmarks |
| `error` | Muted Terracotta Red| `#A63D40` | Error banners, access restricted icons, validation errors |

### 1.3 Typography Rules
- **Headings (H1–H4)**: `Playfair Display`, weights 600–700. Editorial, trustworthy, timeless.
- **Body & UI**: `Inter`, weights 400–500. Minimum 16px body, line-height 1.65.
- **Data & Numbers**: `IBM Plex Mono`. Exclusively for Token IDs (`ITK-202610-7503`), order numbers (`ORD-202610-001`), prices (`₹42,999`), and timestamps.
- **Inviolable Typographic Rule**: Never use Playfair Display for body or small labels. Never use Inter for main H1/H2 titles. The contrast between editorial serif headlines and precision sans body constitutes the core brand identity.

---

## 🎬 PART 2 — MOTION, ICONS & GRAPHICS SPECIFICATIONS

### 2.1 Motion Design Engine (Slow, Elegant, Intentional)
- **Physics**: Zero spring physics. Zero bounce. Zero scale transforms on cards (scale transitions feel cheap).
- **Timing & Easing**: Slow all motions by 30–40% compared to typical SaaS templates. Easing curve: `cubic-bezier(0.25, 0.1, 0.25, 1)` (Material standard ease-in-out). Standard duration: `0.6s` to `0.8s`.
- **Motion Vocabulary**: Fade-and-rise only (`opacity: 0, y: 24` → `opacity: 1, y: 0`).
- **Accessibility**: Wrap all animations with `prefers-reduced-motion` detection (drop transforms to 0px, retain soft opacity fades).

```typescript
// Standard Reusable Motion Configurations (Export from src/lib/motion.ts)
export const MOTION_EASE = [0.25, 0.1, 0.25, 1];

export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: MOTION_EASE }
};

export const staggerContainer = {
  initial: {},
  whileInView: {},
  viewport: { once: true, margin: "-80px" },
  transition: { staggerChildren: 0.1 }
};

export const staggerItem = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: MOTION_EASE }
};

export const heroSequence = {
  headline: { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0, ease: MOTION_EASE } },
  subheadline: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.15, ease: MOTION_EASE } },
  cta: { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.3, ease: MOTION_EASE } },
  image: { initial: { opacity: 0, scale: 0.98 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.9, delay: 0.45, ease: MOTION_EASE } }
};

export const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.35, ease: MOTION_EASE }
};

export const accordionMotion = {
  collapsed: { height: 0, opacity: 0 },
  expanded: { height: "auto", opacity: 1 },
  transition: { duration: 0.35, ease: MOTION_EASE }
};

export const checkmarkDraw = {
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: 1.0, ease: MOTION_EASE }
};
```

### 2.2 Iconography System (Lucide React)
- **Stroke Width**: Strictly `1.75` across all icons (gives an artisanal, refined editorial feel; never use default 2.0).
- **Size Tokens**:
  - `16px`: Inline metadata, chevron breadcrumbs, table status icons.
  - `20px`: Primary and secondary CTA buttons, input field affixes.
  - `24px`: Main navigation links, modal close buttons.
  - `32px`: Category teasers, benefit card headings.
  - `48px`: Feature & Service Cards (`<ServiceCard />`).
  - `64px`: Corporate pillar hero headers, 404 empty state hero icon.
- **Colour Rules**:
  - Brass (`#C49A4A`): Active navigation items, service card highlights, star ratings, primary accent badges.
  - Deep Navy (`#1A2B3C`): Default inactive icons on light backgrounds.
  - Cool Grey (`#6B7A88`): Secondary metadata, breadcrumb separators, muted information.
  - Off-White (`#F7F5F2`): Icons inverted inside dark navy bands and dark CTA buttons.
- **Standard Lucide Icon Map**:
  - Navigation: `Home`, `Wrench`, `ShoppingBag`, `Building2`, `BookOpen`, `Phone`, `Info`, `Search`, `Menu`, `X`.
  - Service Icons: `Laptop`, `Monitor`, `Printer`, `Camera`, `Wifi`, `HardDrive`, `Cpu`, `BatteryCharging`, `Keyboard`, `ShieldCheck`, `Headphones`.
  - Trust & Process: `ShieldCheck`, `Award`, `Truck`, `Receipt`, `Star`, `CheckCircle`, `Clock`, `PhoneCall`, `Search`.
  - Admin & Operations: `LayoutDashboard`, `CalendarCheck`, `Package`, `Users`, `FileText`, `ClipboardList`, `Boxes`, `RefreshCw`, `Settings`, `ShieldX`, `LogOut`, `ExternalLink`.

### 2.3 Graphics & Photography Guidelines
- **Real Workbench Photography**: Never use generic stock imagery (e.g., models in suits shaking hands). Use authentic, warm-lit photographs of technician hands repairing motherboards, micro-soldering, clean anti-static workbenches, calibrated diagnostic equipment.
- **Product Visuals**: High-resolution hardware silhouettes with soft contact shadows on clean, off-white backgrounds (`#F7F5F2`). Aspect ratio strictly 4:3.
- **Decorative Elements**:
  - Hairline dividers: 1px subtle brass (`#C49A4A` with opacity 0.25) or graphite (`#3D4F5F` with opacity 0.15) between sections.
  - Subtle noise texture overlay on dark navy bands (opacity 0.03) to prevent digital flatness.
  - Rounded corners: `rounded-xl` for cards, `rounded-md` for buttons, `rounded-full` for category and status pills.
- **Sticky Mobile Bottom Bar**: Present on all public pages (`375px` to `768px`). Fixed bottom, height `60px`, Deep Slate Navy background, brass text/icons: `[ 📞 Call 096352 44594 ]` and `[ 💬 WhatsApp ]`.

---

## 📐 PART 3 — ALL 22 PAGES SPECIFICATION

### 1️⃣ Homepage (`/`)
- **Purpose**: Instantly convert three distinct buyer intents (Service, Hardware Sales, Corporate IT) within a single scroll; establish 4.9★ credibility within 3 seconds.
- **Section 1 — Hero**: 100vh desktop / 85vh mobile.
  - Left (60%): H1 Playfair 56–72px desktop / 36px mobile: *"Bengaluru's Trusted Partner for IT Hardware & Repair."* Subheadline Inter 18–20px Cool Grey: *"Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof."*
  - CTAs: Primary *"Book a Repair"* (brass fill, navy text, `rounded-md`, `px-8 py-4`) → `/services`; Secondary *"Explore Hardware"* (navy outline, transparent) → `/shop`.
  - Right (40%): Authentic photograph of technician's hands repairing a motherboard on a clean ESD bench. `rounded-lg`, subtle drop shadow.
  - Trust Bar (attached directly below hero): Horizontal row with brass Lucide icons: `★ 4.9 Google Rating` · `Same-Day Service` · `1-Year Warranty` · `GST Invoicing`.
  - **Motion**: `heroSequence` (H1 delay 0s, subheadline 0.15s, CTAs 0.3s, image 0.45s). Trust bar fades in on scroll.
- **Section 2 — Three Intent Cards (Architectural Spine)**:
  - 3-column grid (stack on mobile). 320px min-height, Warm Off-White surface, 1px graphite border, `rounded-xl`. Hover lifts 4px (`translateY(-4px)` with deepened shadow).
  - *Service Card*: Lucide `Wrench` (brass 48px), Playfair H3 *"Something broken? We'll fix it."*, body *"Laptop, desktop, printer, CCTV, network. Same-day doorstep pickup."*, link *"View Repair Services →"* → `/services`.
  - *Sales Card*: Lucide `ShoppingBag` (brass 48px), H3 *"Need hardware? We'll supply it."*, body *"Laptops, printers, CCTV, networking, accessories. Genuine parts, GST invoice."*, link *"Browse Hardware Store →"* → `/shop`.
  - *Corporate Card*: Lucide `Building2` (brass 48px), H3 *"Running a business? We'll manage it."*, body *"Bulk procurement, AMC, on-site support, asset disposal."*, link *"Corporate Solutions →"* → `/corporate`.
  - **Motion**: `staggerContainer` with `staggerItem` child fade-ups (0.1s stagger).
- **Section 3 — Proof in Numbers**:
  - Full-width Deep Slate Navy band. 4 columns desktop / 2×2 mobile. Playfair Display 48px brass numerals + Inter 14px off-white labels:
    - `500+` Devices Repaired
    - `4.9` Average Google Rating
    - `13+` Verified Reviews
    - `Same-Day` Turnaround Guarantee
  - **Motion**: Numbers count up smoothly on scroll into view via Motion `useInView` + `animate` over 1200ms.
- **Section 4 — Why IT Kingdom**:
  - H2 Playfair: *"Why Bengaluru Trusts IT Kingdom."* 2×2 card grid.
  - Cards with brass Lucide icons (`Award`, `ShieldCheck`, `Truck`, `Receipt`), Playfair H4 titles, 2-line Inter descriptions:
    - *Genuine Parts & 1-Year Warranty*
    - *Certified Bench Technicians*
    - *Doorstep Pickup & Delivery*
    - *GST-Compliant Invoicing*
  - **Motion**: `fadeUp` on scroll.
- **Section 5 — Product Categories Preview**:
  - H2 Playfair: *"Browse Our Hardware."*
  - Desktop horizontal scroll with brass arrow buttons, 2-col grid on mobile.
  - 10 category tiles: square card, hardware silhouette image, category name in Inter caps: Laptops, Printers, CCTV, Networking, Desktops, Monitors, Storage, Accessories, Cables, Software. Link: *"Visit the Shop →"* → `/shop`.
- **Section 6 — Testimonials Carousel**:
  - H2 Playfair: *"What Our Customers Say."* 3-card desktop carousel, 1-card mobile.
  - Review cards: 5 gold stars (`Star` icon filled brass), 2–3 sentence review in Inter italic, customer name + *"Verified Google Review"* badge. Link: *"Read all reviews on Google →"*.
- **Section 7 — Blog & Diagnostic Guides Teaser**:
  - H2 Playfair: *"Repair Tips & Buying Guides."* 3 cards fetching from `/api/blog?limit=3` (with static fallback). Cover image, category pill, Playfair title, excerpt, *"Read More →"*.
- **Section 8 — Final Conversion Band**:
  - Full-width Deep Slate Navy band. Playfair H2: *"Ready to Get Started?"* Body: *"Call us, WhatsApp us, or book online. We'll take it from here."*
  - Buttons: `[ Call 096352 44594 ]` (tel:), `[ WhatsApp ]` (wa.me), `[ Book Online ]` → `/services`.
- **SEO & Backend**: `title="IT Kingdom Bengaluru | Laptop Repair, CCTV, IT Hardware Sales"`, canonical `/`, LocalBusiness + Organization JSON-LD with aggregateRating. Static first-paint rendering for 100/100 Lighthouse score.

---

### 2️⃣ Services Index Page (`/services`)
- **Purpose**: Showcase all repair and maintenance services, filter by device type, drive service booking inquiries.
- **Hero**: Compact (40vh). Breadcrumbs: `Home / Services`. H1 Playfair 48px: *"Professional IT Services in Bengaluru."* Sub: *"Laptop repair, desktop service, CCTV installation, network setup, and corporate AMC — delivered by certified technicians."* CTA: *"Book a Service"* (brass).
- **Filter Bar (Sticky on scroll)**:
  - Horizontal pill bar: `All` · `Laptop Repair` · `Desktop Repair` · `Printer Service` · `CCTV` · `Network` · `Data Recovery` · `Corporate AMC` · `On-Site Support`.
  - Active pill: Brass fill, navy text. Inactive pill: Navy outline, cool grey text. Mobile: horizontal scrollable with faded edge indicator.
- **Services Grid**:
  - 3 columns desktop, 2 tablet, 1 mobile.
  - Reusable `<ServiceCard />`:
    - Top: Brass Lucide icon (48px, stroke 1.75) + duration badge (*"Same Day"* or *"2–3 Days"*) in top-right.
    - Title: Playfair H3. Description: 2-line Inter body.
    - Footer: *"Learn More →"* brass link.
    - Card hover: 4px elevation lift, border highlights to muted brass.
  - 10 Core Services listed:
    1. Laptop Screen Repair
    2. Battery Replacement
    3. Keyboard & Trackpad Repair
    4. Motherboard Chip-Level Repair
    5. Data Recovery Services
    6. CCTV Camera Installation & AMC
    7. Network Setup & Structured Cabling
    8. Laser & Inkjet Printer Repair
    9. Corporate IT AMC
    10. On-Site Desktop & Server Support
- **Why Choose Us Strip**: 3 columns of trust badges (`Genuine Parts`, `Same-Day Doorstep`, `Certified Technicians`).
- **Bottom CTA**: *"Not sure what you need? We'll diagnose it free."* with `[ WhatsApp Us ]` and `[ Call Now ]` buttons.
- **Zero-Price Enforcement**: Strictly no prices displayed. All services state *"Contact us for an instant quote"*.
- **Motion**: Cards stagger fade-up on filter toggle (0.08s stagger). Filter pill active background animates layout using Motion `layoutId="activeFilter"`.

---

### 3️⃣ Individual Service Page Template (`/services/[slug]`)
*(Dynamic template instantiated for all slugs: `laptop-screen-repair`, `laptop-battery-replacement`, `cctv-installation`, `network-setup`, `printer-repair`, `data-recovery`, `corporate-amc`, etc.)*
- **Purpose**: Rank #1 for high-intent local queries (`[service] in Kengeri Bengaluru`) and convert with immediate phone/WhatsApp/booking actions.
- **Hero (50vh)**:
  - Breadcrumbs: `Home / Services / [Service Name]`.
  - H1 Playfair 48px: `"[Service Name] in Kengeri — Same-Day, Genuine Parts."`
  - Subheadline: Detailed value proposition with 100% genuine replacement components.
  - Dual CTAs: Primary `[ Book This Repair ]` (brass fill) + Secondary `[ Call 096352 44594 ]` (navy outline).
- **What We Fix (Bullet Grid)**:
  - 6–8 specific symptom bullets in 2 columns.
  - Each item paired with a brass Lucide `Check` or `CheckCircle` icon (e.g., *"Cracked LCD / LED panel"*, *"Flickering display or horizontal lines"*, *"Black screen with power LED on"*, *"Dim display backlight failure"*).
- **How It Works (3-Step Diagnostic Flow)**:
  - Step 1: Lucide `PhoneCall` (brass 32px) — *"Call or WhatsApp"*: Describe your issue; receive an instant free preliminary assessment.
  - Step 2: Lucide `Search` (brass 32px) — *"Free Diagnosis"*: Doorstep pickup or bench drop-off with full diagnostic report.
  - Step 3: Lucide `CheckCircle` (brass 32px) — *"Same-Day Repair & Delivery"*: Certified component replacement, rigorous QC testing, delivered to your door with warranty card.
- **Brands Serviced**:
  - Grayscale brand badges: HP, Dell, Lenovo, Acer, ASUS, Apple MacBook. On hover: transition smoothly to brand colour.
- **Service Locality Coverage**:
  - Target cluster: *"Kengeri · Nagarbhavi · RR Nagar · Ullal · Kumbalgodu · Chandra Layout · Rajarajeshwari Nagar"*.
- **Keyword-Rich Accordion FAQ (SEO Gold)**:
  - 6–8 collapsible accordion questions (40–80 words each). Structured FAQPage JSON-LD schema embedded.
  - Motion: Smooth height animation (`accordionMotion`).
- **Mid-Page & Bottom CTAs**: Deep Slate Navy banner with quick booking modal trigger.
- **Related Services**: 3 cards linking to related repair workflows.

---

### 4️⃣ Corporate & B2B Solutions Page (`/corporate`)
- **Purpose**: Speak directly to enterprise procurement managers, IT directors, schools, and hospitals to capture high-value contracts.
- **Hero (60vh)**:
  - H1 Playfair: *"IT Procurement & Support for Businesses — One Partner, Zero Downtime."*
  - Sub: *"Bulk hardware supply, annual maintenance contracts (AMC), and certified IT asset disposition for enterprises across Bengaluru."*
  - CTA: `[ Schedule a Corporate Consultation ]` (brass) → smooth scroll to consultation form.
- **Three Pillar Cards (Min-height 400px, Navy background, brass accents)**:
  - *Pillar 1 — Bulk Hardware Procurement*: Lucide `Boxes` (brass 48px). Enterprise pricing on commercial-grade laptops, desktops, network switches, and surveillance systems. 10+ units, GST input credit, pan-India logistics, dedicated key account manager.
  - *Pillar 2 — Annual Maintenance Contracts (AMC)*: Lucide `ShieldCheck` (brass 48px). Comprehensive & non-comprehensive contracts. Guaranteed 4-hour on-site response SLA, preventive monthly servicing, stand-by backup machines.
  - *Pillar 3 — IT Asset Management & E-Waste*: Lucide `RefreshCw` (brass 48px). End-of-life IT asset buyback, DoD-grade certified data sanitization/wiping, green e-waste disposal certificates.
- **Why Choose IT Kingdom for Business**: 2×3 benefit grid with Lucide icons: *GST-Compliant 18% Invoicing*, *Dedicated Account Manager*, *Pan-India Logistics*, *Certified Bench Engineers*, *Secure Data Handling*, *15+ Years Combined Experience*.
- **Case Study Spotlight**:
  - *"How IT Kingdom Deployed 40 Custom Workstations for a Bengaluru EdTech Campus in 5 Days."* — Authentic narrative with quantitative downtime savings and client quote.
- **B2B Consultation Form**:
  - Fields: Company Name, Contact Person, Corporate Email, Phone, Requirement Type (`Bulk Procurement`, `AMC Contract`, `Asset Management`, `Workstation Builds`), Fleet Size / Scope, Message.
  - Submission triggers `POST /api/leads` with `source: "corporate"`.
  - UI State: Button transforms from brass submit → spinner → green checkmark with message: *"Thank you. Our Corporate Account Executive will contact you within 2 business hours."*
- **Motion**: Pillar cards stagger fade-up on scroll.

---

### 5️⃣ Shop Landing Page (`/shop`)
- **Purpose**: Discover and filter genuine IT hardware, laptops, peripherals, and networking products.
- **Hero (50vh)**:
  - H1 Playfair: *"Genuine IT Hardware — Laptops, Printers, CCTV & Components."*
  - Sub: *"Brand new and certified refurbished hardware backed by a 1-year warranty, official GST invoicing, and express delivery."*
  - Trust Strip: `1-Year Warranty` · `GST Invoice Emailed Instantly` · `Pan-India Delivery` · `Secure Razorpay Checkout`.
  - Search Bar: Full-width rounded input with Lucide `Search` icon querying `/api/products?search=`.
- **10 Core Category Tiles Grid (5×2 desktop / 2×5 mobile)**:
  - Categories: Laptops, Printers, CCTV Cameras, Network Devices, Desktops, Monitors, Storage & SSDs, Accessories, Cables & Adapters, Software & Licenses.
  - Tiles: Off-white surface, 4:3 product silhouette graphic, Playfair category title, item count in Inter small text.
  - Hover: Graphic smoothly zooms 1.05×, border accentuates with brass glow.
- **Featured Products Carousel**:
  - Horizontal drag carousel (`drag="x"`, snap boundaries) featuring top hardware items.
  - Card components (`<ProductCard />`): Product image, condition badge (`New` / `Certified Refurbished`), title, 2-line specs, IBM Plex Mono price, `[ Add to Cart ]` (brass) + `[ Buy on WhatsApp ]` (navy outline).
- **Bulk Inquiry Banner**: Brass gradient strip: *"Purchasing 10+ devices for your office? Request custom corporate quotation."* → `/corporate`.

---

### 6️⃣ Shop Category Listing Page (`/shop/[category]`)
- **Purpose**: High-performance, filterable catalog for specific hardware categories (e.g., `/shop/laptops`).
- **Layout (Two-Column Desktop / Drawer Filter Mobile)**:
  - **Left Sidebar Filter (Sticky Desktop / Slide-out Drawer Mobile)**:
    - Multi-select filters: Brand (HP, Dell, Lenovo, Acer, Apple, Asus), Condition (`Brand New`, `Refurbished — Grade A`), Price Slider (displayed in IBM Plex Mono), Processor (`i3`, `i5`, `i7`, `Ryzen 5`, `Ryzen 7`), RAM (`8GB`, `16GB`, `32GB`).
    - Button: *"Clear All Filters"*.
  - **Right Product Grid**:
    - Sort Bar: Sort by `Newest`, `Price: Low to High`, `Price: High to Low`, `Best Selling`.
    - 3 columns desktop, 2 tablet, 1 mobile.
    - Each `<ProductCard />` renders crisp images, specifications pills, IBM Plex Mono price, strike-through MRP, stock indicator dot (`#4A7C59` green for In Stock).
    - Empty State: Illustrated Lucide `Package` graphic: *"No hardware matches your active filters. Clear filters to view full inventory."*
  - **Pagination**: High-performance "Load More" pagination (20 items per fetch).
- **Motion**: Grid re-fades on filter state update (0.3s). Sidebar collapse animates height cleanly.

---

### 7️⃣ Product Detail Page (`/shop/[category]/[product-slug]`)
- **Purpose**: Convert high-intent buyers with comprehensive specs, warranty assurances, and seamless checkout or WhatsApp buying.
- **Two-Column Hero (Desktop 55% : 45% Split)**:
  - **Left (55%) — Image Gallery**:
    - Primary showcase viewport (600×450px) with interactive zoom-on-hover (scale 1.5, custom lens cursor).
    - Condition badge pill on top-left: `"Brand New — Official Warranty"` or `"Refurbished — 1-Year IT Kingdom Warranty"`.
    - 4 thumbnail selector buttons below with active brass indicator ring. Click crossfades main image smoothly.
  - **Right (45%) — Purchase & Spec Panel (Sticky on scroll)**:
    - H1 Playfair Display: Full product name.
    - Spec summary bullets in Inter Cool Grey: e.g., `Intel Core i7 13th Gen` · `16GB DDR5 RAM` · `512GB NVMe SSD` · `15.6" FHD IPS`.
    - Pricing: Large IBM Plex Mono `₹42,999` with strike-through MRP and calculated savings pill.
    - Stock Badge: Green glowing pulse dot + *"In Stock — Same-Day Dispatch in Bengaluru"*.
    - Warranty Badge: Brass outline box with Lucide `Award` icon: *"1-Year Comprehensive Hardware Warranty Included"*.
    - Dual CTA Stack:
      1. Primary: `[ Add to Cart ]` (brass fill, full width, 48px height, Lucide `ShoppingBag`).
      2. Secondary: `[ Buy on WhatsApp ]` (navy outline, full width, opens wa.me with pre-filled message: *"Hi IT Kingdom, I want to purchase [Product Name] (SKU: [SKU])."*).
    - Corporate Bulk Link: *"Ordering 10+ units? Request bulk invoice quotation →"*.
- **Tabbed Information Matrix (Below the fold)**:
  - Tabs: `Detailed Description`, `Technical Specifications` (structured table), `What's in the Box`, `Verified Reviews`, `Shipping & Return Policy`.
- **Related Hardware**: 4 recommended cross-sell product cards from matching category.
- **SEO**: Complete `Product` JSON-LD schema with name, image, brand, sku, offers (price, currency, availability).

---

### 8️⃣ Cart & Checkout Page (`/checkout`)
- **Purpose**: Frictionless order completion, GST invoice capture, and secure Razorpay payment processing.
- **Layout (7:5 Split Desktop, Stacked Mobile)**:
  - **Left Column — Sequential Checkout Steps**:
    1. *Customer Details*: Full Name, Email, Phone Number.
    2. *Shipping Address*: Street Address, Apartment/Suite, City, State, Pincode, Landmark.
    3. *Business GST Details (Collapsible Toggle)*: Checkbox *"This is a business purchase (Claim 18% GST Input Credit)"*. Expands fields: `Company Legal Name` and `GSTIN`.
    4. *Payment Method Selection*: Pre-selected Razorpay Secure Gateway (UPI, Credit/Debit Cards, NetBanking, Wallets). Optional COD toggle for eligible Bengaluru pincodes.
  - **Right Column — Sticky Order Summary**:
    - List of cart items: thumbnail, title, quantity stepper (`+` / `-`), subtotal.
    - Promo Code Input with inline validation.
    - Financial Breakdown:
      - Subtotal: `IBM Plex Mono`
      - GST (18% included/calculated): `IBM Plex Mono`
      - Delivery: *"FREE"* (or ₹49 for sub-₹999 orders)
      - Grand Total: Extra-large IBM Plex Mono in brass.
    - Submit Button: `[ Proceed to Pay ₹XX,XXX ]` (brass fill, full-width).
- **Payment Verification Flow (Strict Server Verification)**:
  1. Frontend validates inputs with Zod.
  2. Frontend calls `POST /api/payment/create-order` with `{ amount, currency: "INR", notes: { name, email, phone, items } }`.
  3. Receives `{ orderId, amount, currency, keyId }`.
  4. Launches official Razorpay modal (theme: Deep Navy `#1A2B3C`).
  5. In `handler(response)`: Frontend calls `POST /api/payment/verify` sending `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
  6. **Server verifies HMAC-SHA256 signature using `crypto.timingSafeEqual`**. Only upon valid signature is the order committed to Google Sheets `Orders` tab and confirmed to client.
  7. On success, navigate to `/order-confirmation/:paymentId`.
- **Empty Cart State**: Centered illustration, Lucide `ShoppingBag` (64px, cool grey), *"Your cart is empty"*, CTA `[ Browse Hardware Store → ]`.

---

### 9️⃣ Order Confirmation Page (`/order-confirmation/[paymentId]`)
- **Purpose**: Confirm transaction, provide invoice download, establish post-purchase peace of mind.
- **Hero**:
  - Animated SVG Checkmark drawing in over 1.0s via Motion `pathLength` (brass stroke).
  - H1 Playfair: *"Order Confirmed."*
  - Sub: *"Thank you, [Customer Name]. Your order has been placed successfully."*
  - Order Reference: Large IBM Plex Mono `ORD-202610-XXXX`.
- **Order Summary Card**:
  - Items purchased breakdown, total amount paid, shipping address, estimated delivery timeline.
- **Action Buttons (3-Column Desktop)**:
  1. `[ 📄 Download Tax Invoice ]`: Direct link to `/api/orders/[paymentId]/invoice` (generates PDF via jsPDF).
  2. `[ 📦 Track Dispatch ]`: Shows live courier status or *"Dispatch preparation underway"*.
  3. `[ 💬 WhatsApp Support ]`: Direct link with order ID prefilled.
- **Cross-Sell Grid**: *"Recommended Accessories for Your Device"* (cables, bags, adapters).
- **SEO**: `noindex, nofollow`.

---

### 🔟 Blog & Diagnostic Guides Hub (`/blog`)
- **Purpose**: SEO authority powerhouse, organic repair query capture, AdSense monetization vehicle.
- **Hero**: H1 Playfair Display: *"Diagnostic Guides, Repair Tips & Hardware Advice."* Sub: *"Written by bench engineers for real-world computer and electronics troubleshooting."*
- **Category Filter Pills**: `All` · `Laptop Repair` · `Desktop Hardware` · `CCTV & Security` · `Networking` · `Buyer Guides`.
- **Featured Post Spotlight**:
  - Full-width hero card: 16:9 cover image on left, content on right.
  - Brass category pill, Playfair H2 title, 2-line summary excerpt, author avatar + name + publish date + read time, *"Read Full Guide →"*.
- **Article Grid (3-Column Desktop)**:
  - Cards: Cover image with soft zoom on hover, brass category pill, Playfair H3 title, excerpt, metadata footer.
- **Newsletter Subscription Strip**:
  - *"Receive one verified bench troubleshooting tip every Tuesday."* Email input + `[ Subscribe ]` → writes to `/api/leads` (`source: "newsletter"`).
- **SEO**: Full `Blog` schema with `blogPost` array markup.

---

### 1️⃣1️⃣ Blog Article Page Template (`/blog/[slug]`)
- **Purpose**: Rank for high-value long-tail hardware troubleshooting terms; convert readers into repair bookings.
- **Article Header**:
  - Breadcrumbs: `Home / Blog / [Category] / [Article Title]`.
  - Brass category pill.
  - H1 Playfair 48px: Article Title.
  - Metadata byline: Bench Technician name, publication date, read time.
  - Full-width 16:9 featured cover image with subtle rounded corners.
- **Reading Progress Bar**: Fixed 3px brass progress bar along the very top of the viewport tracking scroll depth.
- **Typography & Markdown Layout (Max-width 720px centered)**:
  - Parsed via `react-markdown` and `remark-gfm`.
  - H2: Playfair Display 32px (`mt-12 mb-4`).
  - H3: Playfair Display 24px (`mt-8 mb-3`).
  - Body: Inter 18px, line-height 1.75, Ink Black `#11181E`.
  - Blockquotes: 3px solid brass left border, Warm Off-White background, Inter italic.
  - Code/Commands: IBM Plex Mono in graphite container.
  - Images: Full width with italic Cool Grey captions below.
- **Mid-Article Contextual Service Callout**:
  - Dynamically injected after the 3rd H2 based on article category:
    *"Facing this exact issue on your device? Our Kengeri bench technicians can diagnose and repair it today."*
    `[ Book Doorstep Diagnostic → ]` (brass button).
- **AdSense Placement Zones (Strict Compliance)**:
  - Zone 1: After introductory paragraph.
  - Zone 2: Mid-article between major H2 sections.
  - Zone 3: Prior to conclusion section.
  - (Strict rule: No ad banners placed adjacent to action buttons or within 100px of CTAs).
- **Author Box**: Technician photo, title (*"Senior Bench Hardware Specialist at IT Kingdom"*), short biography.
- **Related Articles**: 3 cards from matching topic cluster.

---

### 1️⃣2️⃣ About Us Page (`/about`)
- **Purpose**: Solidify institutional trust, showcase local presence in Kengeri/Bengaluru, display technician credentials.
- **Hero (50vh)**: H1 Playfair: *"About IT Kingdom."* Sub: *"Bengaluru's trusted technology partner. We repair, supply, and support — all under one roof."*
- **Our Story (Two-Column Editorial)**:
  - Left: 350-word narrative covering IT Kingdom's origins, commitment to transparent component pricing, zero-markup diagnostics, and avoidance of unnecessary replacements.
  - Right: High-resolution photograph of the physical shop and clean technician workstation in Bengaluru.
- **Technician & Bench Credentials**:
  - 3–4 profile cards: photograph, technician name, specialty (*"Lead Chip-Level Engineer"*, *"CCTV & Surveillance Specialist"*), experience metrics.
- **Certifications & Authorized Work**:
  - Row of verification badges: *Certified Hardware Technicians*, *GST Registered Enterprise*, *Google 4.9★ Verified Business*.
- **Interactive Map & Service Radius**: Embedded interactive Google Map highlighting Kengeri flagship hub and surrounding delivery radii.
- **Bottom CTA**: *"Visit our bench or book a doorstep diagnostic."*

---

### 1️⃣3️⃣ Contact Us Page (`/contact`)
- **Purpose**: Direct multi-channel access (Visit, Call, WhatsApp, Email, Web Inquiry) with zero friction.
- **Hero**: H1 Playfair: *"Get in Touch."* Sub: *"Visit our service center or contact us online. Open Monday to Sunday, 10:00 AM – 9:30 PM."*
- **Two-Column Contact Grid**:
  - **Left — Direct Contact Form**:
    - Fields: Full Name, Email, Phone Number, Subject (`Hardware Repair`, `Product Inquiry`, `Corporate AMC`, `General Inquiry`), Message.
    - Anti-Spam: Hidden honeypot input (`name="website"`).
    - Submission: `POST /api/leads` (`source: "contact"`).
    - Success State: Smooth transition to checkmark: *"Thank you! Our support desk will reach out within 2 hours."* Dispatches dual Nodemailer alerts (to customer and shop desk).
  - **Right — Contact Info Cards**:
    - *Physical Address*: IT Kingdom, Kengeri, Bengaluru with `[ Open in Google Maps ↗ ]`.
    - *Phone Support*: Direct `tel:09635244594` link with Lucide `Phone`.
    - *WhatsApp Desk*: Click-to-chat with pre-filled message via Lucide `MessageCircle`.
    - *Email Desk*: `mailto:itkingdom.support.in@gmail.com`.
    - *Business Hours*: Lucide `Clock`: `Mon – Sun: 10:00 AM – 9:30 PM`.
- **Full-Width Interactive Map Embed**: Google Maps frame showing exact storefront location with custom brass marker pin.
- **Quick FAQ**: 4 expandable mini-questions answering turnaround times and pickup availability.

---

### 1️⃣4️⃣ Public Repair Status Tracking Page (`/track/[tokenId]`)
- **Purpose**: Allow customers to track device repair progression transparently using their unique token ID without phone calls.
- **Token Search Bar**:
  - Large input field: *"Enter your Service Token ID (e.g. ITK-202610-7503)"* with brass `[ Track Status ]` button.
  - Submits case-insensitively to `/api/bookings/track/:token`.
- **Repair Status Timeline Card**:
  - Visual vertical progress tracker with 6 stages:
    1. `Received` (Device logged at bench)
    2. `Diagnosed` (Component diagnosis complete)
    3. `In Repair` (Parts replacement & soldering underway)
    4. `Quality Check` (Stress test and burn-in verification)
    5. `Completed` (Ready for pickup/dispatch)
    6. `Delivered` (Handed over to customer)
  - Completed steps render solid brass circle with Lucide `CheckCircle`.
  - Active step pulses with a subtle brass ring animation.
  - Upcoming steps render muted grey dots.
  - Each step displays a timestamp and customer-safe status note.
- **Device Summary Card**:
  - Displays: Device Category, Brand/Model, Service Undertaken, Customer First Name.
  - **Zero-PII & Zero-Price Rule**: Strictly no pricing, no internal technician profit margins, no customer address or phone exposed on public tracking endpoints.
- **Help Action**: Direct WhatsApp link pre-filled with: *"Hi, I am tracking my repair token [tokenId]..."*

---

### 1️⃣5️⃣ Admin Authentication Portal (`/admin/login`)
- **Purpose**: Ironclad administrative gate restricted exclusively to allowlisted Google accounts (`itkingdom.support.in@gmail.com`).
- **Centered Security Card**:
  - IT Kingdom crest logo, H1 Playfair: *"Admin Portal"*, Sub: *"Authorized personnel access only."*
  - **Google Sign-In Button Only**: Standard Google Identity Services (GSI) button (theme: `outline`, size: `large`, width: 300).
  - On credential receipt: Client sends Google ID token to `POST /api/admin/auth/login`.
- **Strict Server Authentication Flow**:
  1. Server receives `{ googleCredential }`.
  2. Verifies ID token with Google's `OAuth2Client.verifyIdToken()`.
  3. Extracts verified `payload.email`.
  4. Checks email against `ADMIN_EMAILS` environment variable.
  5. **If unauthorized**: Responds with HTTP `403 Forbidden` (`{ success: false, error: "not_allowed" }`).
  6. **If authorized**: Generates cryptographically signed JWT stored in an `httpOnly, Secure, SameSite=Strict` cookie (`itk_token`, 8-hour expiry) and returns JSON token.
- **Visual Error State (Unauthorized Email)**:
  - If 403 returned: Card content transitions to Lucide `ShieldX` (brass/red), H2 Playfair: *"Access Restricted"*, body: *"The Google account [email] is not authorized to access IT Kingdom Admin. Please sign in with designated administrator credentials."* Button: `[ Try Different Account ]`.
- **Rate Limiting**: Strictly 10 attempts per 15 minutes.

---

### 1️⃣6️⃣ Admin Dashboard — Overview (`/admin/dashboard`)
- **Purpose**: Operational command center for shop owner and bench managers.
- **Persistent Left Navigation Sidebar (240px wide, Deep Slate Navy `#1A2B3C`)**:
  - Brand header with logo.
  - Navigation Links (Lucide icons with stroke 1.75):
    - `LayoutDashboard` Dashboard
    - `CalendarCheck` Bookings
    - `Package` Orders
    - `Users` Leads
    - `FileText` Custom Quotes
    - `ClipboardList` Bench Jobs
    - `Boxes` Products
    - `Wrench` Services
    - `BookOpen` Blog Posts
    - `RefreshCw` Cloud Sync
    - `Settings` Settings
  - Active Nav Indicator: Brass left border (3px) + brass typography.
  - Bottom: Current admin email badge + `[ Sign Out ]` button.
- **Top Bar**: Breadcrumbs, live notification bell with badge counter, WhatsApp desk shortcut, admin avatar.
- **KPI Metrics Row (4 Cards)**:
  - *Today's Bookings* (count)
  - *Active Bench Repairs* (count)
  - *New Store Orders* (count)
  - *Today's Revenue* (IBM Plex Mono `₹XX,XXX`)
  - Each card shows percentage trend versus previous 7-day average.
- **Split Operational Grid**:
  - Left (60%): Recent Bookings Table (Token, Customer, Device, Service, Status Pill, Date, Action Link).
  - Right (40%): Google Sheets Sync Health Card (Connected indicator dot, last sync timestamp in IBM Plex Mono, `[ Force Sync Now ]` button).
- **Recent Orders Table**: Orders with amount in IBM Plex Mono, Razorpay status pill, shipping state.
- **Quick Action Bar**: `[ + New Bench Job ]` · `[ + Add Product ]` · `[ Export CSV ]` · `[ Test SMTP Email ]`.

---

### 1️⃣7️⃣ Admin Bookings Management (`/admin/bookings` & `/admin/bookings/[tokenId]`)
- **List View**:
  - Comprehensive filter bar: Status filter dropdown (`All`, `Received`, `Diagnosed`, `In Repair`, `QC`, `Completed`, `Delivered`), Date Range selector, Search by Token or Customer Phone.
  - Table: Token ID (IBM Plex Mono), Customer Name, Phone, Device, Service, Status Pill, Created Date, Actions (`View / Edit`).
- **Detail View (`/admin/bookings/[tokenId]`)**:
  - Left Panel: Full customer profile, booking submission timestamp, reported faults, historical timeline log.
  - Right Action Panel:
    - Status Update Dropdown (changes stage from `Received` up to `Delivered`).
    - Internal Technician Notes (private bench notes — strictly omitted from customer view).
    - `[ Update Repair Status ]` button.
    - On submit: Dispatches `PATCH /api/bookings/admin/:tokenId`. Updates MemoryStore, updates Google Sheets `Bookings` row, and automatically triggers customer email alert via Nodemailer.

---

### 1️⃣8️⃣ Admin Orders & Razorpay Reconciliation (`/admin/orders` & `/admin/orders/[orderId]`)
- **List View**:
  - Filter by Payment Status (`Paid`, `Failed`, `Refunded`), Search by Order ID, Razorpay Payment ID, or customer email.
  - Table with IBM Plex Mono financial amounts and Razorpay status badges.
- **Detail View**:
  - Order Identifiers: Internal Order ID, Razorpay Order ID, Razorpay Payment ID (all in IBM Plex Mono).
  - Customer shipping address, contact info, itemized products table with GST breakdown.
  - Operational Actions:
    - `[ Download Tax Invoice PDF ]`
    - `[ Resend Confirmation Email ]`
    - `[ Issue Razorpay Refund ]` (calls Razorpay Refund API)
    - `[ Mark as Shipped ]` with Courier Tracking Number input
    - `[ Mark as Delivered ]`

---

### 1️⃣9️⃣ Admin Leads, Quotes & Bench Jobs (`/admin/leads`, `/admin/quotes`, `/admin/bench-jobs`)
- **Leads Hub (`/admin/leads`)**:
  - Inquiries from Contact Form, Corporate Inquiries, and Newsletter signups.
  - Table: Name, Phone, Email, Source Tag, Message snippet, Date, Actions.
  - Slide-Over Drawer: View full message, quick-dial or WhatsApp customer, mark inquiry as `Resolved`.
- **Custom Quotes Hub (`/admin/quotes`)**:
  - High-performance workstation and custom PC build requests.
  - Config summary: Target CPU, GPU, RAM, Storage, budget, intended use case (3D rendering, gaming, AI development).
  - Status pipeline: `New` → `Quoted` → `Won` → `Lost`.
- **Bench Jobs Hub (`/admin/bench-jobs`)**:
  - Walk-in repair tracking.
  - Modal: `[ + Log New Bench Job ]`: Customer Name, Phone, Device Type, Serial/Model, Issue Description, Assigned Technician, Priority Tier.

---

### 2️⃣0️⃣ Admin Catalog CRUD (`/admin/products`, `/admin/services`, `/admin/blog`)
- **Products Manager (`/admin/products`)**:
  - Product catalog table with image thumbnails, category, price (allowed for shop items), stock count, active toggle.
  - `[ Add New Product ]` full form: Name, Category, Price, MRP, Rich Text Description (TipTap editor), Image URLs, Technical Specs key-value table, Active Status.
- **Services Manager (`/admin/services`)**:
  - Service directory table with active visibility toggle.
  - **Zero-Price Enforcement**: No price input field exists on service forms. Service pricing is always custom quote.
- **Blog Manager (`/admin/blog`)**:
  - Article table with Draft/Published statuses.
  - Form: Title, Slug, Category, Featured Image URL, Excerpt, Full Markdown / TipTap Content, Publish Toggle.

---

### 2️⃣1️⃣ Legal Compliance Suite (`/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`, `/shipping-policy`)
- **Purpose**: 100% Google AdSense approval compliance, consumer protection, payment gateway legal requirements.
- **Layout**: Clean editorial layout. Playfair H1, last updated date in Inter small, sticky table of contents on desktop, markdown-rendered legal text with prominent H2/H3 anchors.
- **Mandatory AdSense Clauses in Privacy Policy**:
  - Comprehensive disclosure of collected personal information.
  - Disclosure of third-party cookies, Google Analytics, and Google AdSense interest-based advertising.
  - Explicit links to [AboutAds.info](https://www.aboutads.info) and [Google Partner Policies](https://policies.google.com/technologies/partner-sites).
  - Clear user data deletion request instructions via `itkingdom.support.in@gmail.com`.
  - Strict rule: Zero ads or cookie consent blockers on the privacy policy page itself.
- **Terms & Refund Policies**:
  - Terms: Governing jurisdiction (Bengaluru, Karnataka, India), 1-year hardware warranty parameters, payment terms.
  - Refunds: 7-day return window for defective hardware, non-refundable services, 5–7 business days refund turnaround via Razorpay.
  - Shipping: Same-day dispatch in Bengaluru for orders placed before 2:00 PM; 3–7 business days pan-India delivery; free delivery on orders above ₹999.

---

### 2️⃣2️⃣ Custom 404 Recovery Page (`*`)
- **Layout**:
  - Centered presentation on Warm Off-White surface.
  - Large display numeral: `404` in Playfair Display (120px, Muted Brass `#C49A4A`).
  - H1 Playfair: *"Page Not Found."*
  - Body Inter: *"The page or device record you are looking for has been relocated or does not exist."*
  - Dual Recovery CTAs: Primary `[ Return to Homepage ]` (brass) + Secondary `[ Browse Repair Services ]` (navy outline).
  - Quick-links grid to 4 top services + direct phone support line `096352 44594`.
- **Motion**: Elegant fade-in with soft scale (`0.95` → `1.0`).
- **SEO**: `noindex, nofollow` meta robots header.

---

## 🔒 PART 4 — CRITICAL BUSINESS & SECURITY RULES

1. **Zero-Price Policy for Services**:
   - Never render a fixed numeric currency price (`₹`) on any repair service card, service detail page, repair tracking page, or lead form. All services must display *"Contact us for a quote"* or *"Free Diagnosis & Estimate"*.
   - Only physical hardware products on `/shop`, `/checkout`, `/order-confirmation`, and `/admin/orders` are authorized to display prices.
2. **Google OAuth Admin Allowlist**:
   - Only email addresses listed in the comma-separated `ADMIN_EMAILS` environment variable (specifically `itkingdom.support.in@gmail.com`) may receive admin session tokens. Any other account must receive a clean `403 Forbidden` with the unauthorized UI card.
3. **Razorpay Cryptographic Signature Verification**:
   - Never trust client-side checkout completion. Every payment must be validated server-side by generating an HMAC-SHA256 signature using `RAZORPAY_KEY_SECRET` over `${razorpay_order_id}|${razorpay_payment_id}` and comparing it to `razorpay_signature` using `crypto.timingSafeEqual`.
4. **Google Sheets Write-Through Database**:
   - All bookings, corporate leads, contact inquiries, and verified orders must write synchronously to their respective tabs in the configured Google Sheet via Google Sheets API v4, while maintaining sub-millisecond public reads via memory caching.

---

## 🛠️ PART 5 — VERIFICATION & IMPLEMENTATION CHECKLIST

- [ ] **Motion Physics**: Ensure all page animations use `cubic-bezier(0.25, 0.1, 0.25, 1)` with durations between `0.6s` and `0.8s`. Verify no bouncy spring animations exist.
- [ ] **Icon Geometry**: Verify all Lucide icons are configured with `strokeWidth={1.75}` and conform to defined size tokens.
- [ ] **Imagery Quality**: Verify no generic stock photos are used. Ensure clean workbench photography and 4:3 product silhouettes.
- [ ] **Mobile Sticky Bar**: Confirm `[ 📞 Call Now ]` and `[ 💬 WhatsApp ]` sticky bar renders on all public screens under 768px.
- [ ] **Admin Security**: Test logging in with an unauthorized Google account to confirm immediate `403 Access Restricted` error state.
- [ ] **Razorpay End-to-End**: Test order creation, checkout modal display, signature verification, and PDF invoice generation.
- [ ] **Performance & SEO**: Verify all pages pass with Lighthouse Performance ≥ 90, Accessibility = 100, and SEO ≥ 90.
```
