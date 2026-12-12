# Restaurant QR Ordering & Basic POS

A frontend web application for restaurant QR code ordering, kitchen preparation tracking, cashier order approval, and table/session billing.

---

## Overview

- **Customer (`/menu/:tableId`)** — Mobile-first QR menu where guests browse categories, customize item preparation notes, and submit one or more orders during their dining session without creating an account.
- **Cashier (`/cashier`)** — Central operator dashboard to review, edit, approve, or reject incoming orders; cancel in-progress orders with a reason; mark ready orders as served after verbal waiter confirmation; generate combined session bills (with configurable tax and service charge); record cash payments; issue printable receipts; and close dining sessions.
- **Kitchen (`/kitchen`)** — Focused preparation board displaying cashier-approved orders (`Accepted` → `Preparing` → `Ready`).
- **Owner (`/owner`)** — Restaurant management dashboard for profile & settings, menu categories and items, table & QR code generation, staff list, order history, and basic daily reports.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Routing:** React Router (`react-router-dom`)
- **Icons & QR:** `lucide-react`, `qrcode.react`
- **State & Sync:** Initialized from predefined mock data (`src/data/seedData.ts`) and persisted in `localStorage` with cross-tab synchronization (`storage` events)

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` for the portal, or go directly to:
- `/owner` — Owner Dashboard
- `/cashier` — Cashier Dashboard
- `/kitchen` — Kitchen Display
- `/menu/table-05` — Customer QR Menu (for Table 05)

### Production Build

```bash
npm run build
```

---

## Documentation

All product requirements and planning documents are located in the [`docs/`](./docs) folder:

- [`docs/restaurant-qr-ordering-frontend-prd-v1.1.md`](./docs/restaurant-qr-ordering-frontend-prd-v1.1.md) — Current Frontend-Only PRD (Version 1.1, source of truth)
- [`docs/restaurant-qr-ordering-pos-prd.md`](./docs/restaurant-qr-ordering-pos-prd.md) — Original Full-Stack PRD (Version 1.0, reference)
- [`docs/implementation-phases.md`](./docs/implementation-phases.md) — Agreed technical decisions, route breakdown, and 6-phase implementation plan
