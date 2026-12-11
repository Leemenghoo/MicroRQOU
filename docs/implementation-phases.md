# Frontend Implementation Phases & Architecture Plan

**Project:** Restaurant QR Ordering & Basic POS (Frontend-Only MVP v1.1)  
**Source of Truth:** [restaurant-qr-ordering-frontend-prd-v1.1.md](./restaurant-qr-ordering-frontend-prd-v1.1.md)

---

## 1. Agreed Technical & Product Decisions

- **Frontend Stack:** React + Vite + Tailwind CSS + React Router (`react-router-dom`) + `lucide-react` + `qrcode.react`
- **Routing (Direct Access, No Auth in v1.1):**
  - `/` — Portal / restaurant entry page with direct links to each interface
  - `/owner/*` — Restaurant Owner Dashboard
  - `/cashier/*` — Cashier Dashboard
  - `/kitchen` — Kitchen Display Dashboard
  - `/menu/:tableId` — Mobile-first Customer QR Menu
- **Data & State Synchronization:**
  - Seeded with predefined initial mock data for **Demo Restaurant** (editable profile).
  - Persisted in `localStorage` and synchronized across open browser tabs via the `storage` event listener.
  - UI styled as a normal restaurant management system (no demo role switcher bar, no reset demo button).
- **Clarified Business Rules:**
  - **Pending Order Edits:** Cashier can edit item quantities or remove items and approve immediately. Edited orders display an `"Edited by Cashier"` badge.
  - **Order Cancellation:** Cashier can cancel `Accepted`, `Preparing`, and `Ready` orders (cannot cancel `Served` orders). A cancellation reason and the cancelling staff member's name must be recorded.
  - **Tax & Service Charge:** Both tax and service charge are configurable in Restaurant Settings (enable/disable + percentage), along with a toggle for whether the service charge is taxable. When service charge is taxable, tax is calculated on `Subtotal + Service Charge`.

---

## 2. Implementation Phases

### Phase 1 — Project & Store Foundation
- Initialize Vite + React + Tailwind CSS + React Router project structure.
- Define core data models:
  - `RestaurantSettings` (profile, logo, currency, tax %, service charge %, `isServiceChargeTaxable`)
  - `Category` & `MenuItem`
  - `Table` (`Available` / `Occupied`)
  - `DiningSession` (`Active` / `Closed`)
  - `Order` (`Pending Approval`, `Accepted`, `Preparing`, `Ready`, `Served`, `Rejected`, `Cancelled`)
  - `Payment` & `Receipt`
- Build `localStorage` state store with initial **Demo Restaurant** seed data and cross-tab `storage` synchronization.
- Build shared UI primitives (status badges, modals, confirmation dialogs, currency/tax calculation utilities).

### Phase 2 — Owner Dashboard (`/owner`)
- Owner sidebar layout and overview summary cards (daily orders, completed sessions, recorded revenue).
- **Restaurant Settings & Profile:** Name, logo preview, address, contact, description, currency, tax %, service charge %, taxable service charge toggle.
- **Categories & Menu Items:** Add, edit, reorder, activate/deactivate categories; add, edit, set price/image, and toggle item availability.
- **Tables & QR Codes:** Create/edit/deactivate tables (preventing deactivation of occupied tables), generate QR codes encoding `/menu/:tableId`, preview/download/print QR codes.
- **Staff Management:** Visual staff list and add/edit staff form (Owner, Cashier, Kitchen).
- **Order History & Reports:** Basic daily order/revenue summaries and historical session/order views.

### Phase 3 — Customer Mobile Ordering (`/menu/:tableId`)
- Mobile-first layout displaying restaurant branding, logo, and table number.
- Category tabs and available/unavailable menu item display.
- Item detail modal for selecting quantity and adding optional preparation instructions.
- Cart drawer/view to review items, adjust quantities, remove items, view subtotal, and submit orders.
- Order submission creates a `Pending Approval` order under the table's active dining session (automatically starting a session if the table is `Available`).
- Support submitting multiple orders in the same active dining session and viewing live order statuses.
- Strictly exclude bill-request buttons, waiter-call buttons, online payments, and customer login.

### Phase 4 — Cashier Dashboard (`/cashier`)
- **Overview:** Summary cards for pending orders, preparing orders, ready for delivery, occupied tables, and tables with payment due.
- **Incoming Orders:** Review pending orders, approve, reject (with reason), or edit quantities/remove items and approve immediately (showing `"Edited by Cashier"` badge).
- **Active Tables & Sessions:** View table states, session start time, all session orders, and combined totals.
- **Order Cancellation:** Cancel `Accepted`, `Preparing`, or `Ready` orders with a required cancellation reason and recorded staff member.
- **Ready for Delivery:** Mark `Ready` orders as `Served` after verbal confirmation from the waiter.
- **Bills, Payment & Receipts:** Generate combined session bill (subtotal, service charge, tax, final total), record cash payment, calculate change due, display/print receipt.
- **Close Dining Session:** Enforce validation blocking closure if unpaid or if any order is still `Pending Approval`, `Accepted`, `Preparing`, or `Ready`. On close, mark session `Closed` and table `Available`.

### Phase 5 — Kitchen Dashboard (`/kitchen`)
- Focused kitchen screen displaying only cashier-approved orders (`Accepted`, `Preparing`, `Ready`).
- Large, readable order cards showing order reference, table number, time accepted, items, quantities, and preparation instructions.
- Status action buttons: `Accepted` → `Preparing` → `Ready`.
- Exclude all payment, receipt, and table-closing controls.

### Phase 6 — End-to-End Integration & Verification
- Verify cross-tab synchronization across `/owner`, `/menu/table-05`, `/cashier`, and `/kitchen`.
- Walk through the complete Section 14 End-to-End Demo Scenario (multiple orders in one session, cashier edit/approval, kitchen prep, verbal waiter delivery + cashier `Served`, combined bill with tax/service charge, cash payment + change, receipt, session close, and history).
- Verify responsive layouts on mobile, tablet, and desktop.
