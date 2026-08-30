# Inventory Management

A single-page **inventory, purchasing, and stock-tracking** application built with
**Angular 22** (standalone components, signals) and **Angular Material**.

The app lets a user browse current stock levels, record purchases against that
stock, and see purchase history. All data is held in memory using Angular
signals — there is no backend yet — which makes the project a compact reference
for modern Angular patterns: standalone components, the `inject()` function,
`signal()` / `computed()` state, and reactive forms.

---

## Features

| Area | Status | Description |
| --- | --- | --- |
| **Stock** | ✅ Working | Material table of every stock item with serial number, product name, created / modified dates and quantity on hand. |
| **Purchase list** | ✅ Working | Card view of all recorded purchases (product, invoice no., supplier, date, quantity, total). |
| **New purchase** | ✅ Working | Reactive form to record a purchase. Validates against available stock, auto-calculates the total from unit price × quantity, shows "quantity left", and decrements stock on save. |
| **Dashboard** | 🚧 Placeholder | Route and component scaffolded; content not yet built. |
| **Sale** | 🚧 Placeholder | Route and component scaffolded; content not yet built. |

---

## Tech stack

- **Angular 22** — standalone components, `provideRouter`, signals
- **Angular Material 22** + CDK — cards, table, form fields, datepicker, select, snackbar, buttons
- **RxJS 7** — form `valueChanges` subscriptions
- **TypeScript 6**
- **Vitest 4** — unit test runner
- **Prettier 3** — formatting

---

## Project structure

```
src/app/
├── app.ts / app.html / app.config.ts / app.routes.ts   App shell, router + Material date adapter providers
│
├── models/                    Plain TypeScript interfaces (the domain model)
│   ├── product.model.ts       ProductModel   — productId, productName, unitPrice
│   ├── purchase.model.ts      PurchaseModel  — invoiceNo, supplier, productId, purchaseDate, quantity, totalAmount
│   └── stock.model.ts         StockModel     — serialNumber, productId, createdDate, modifiedDate, quantity
│
├── services/                  Singleton state stores (providedIn: 'root'), each wrapping a signal
│   ├── product.ts             ProductService — seeded list of 5 products (read-only)
│   ├── stock.ts               StockService   — seeded stock; updateQuantity() decrements on purchase
│   └── purchase.ts            PurchaseService — starts empty; addPurchase() appends
│
├── top-bar/                   Navigation bar (Dashboard / Sale / Purchase / Stock)
├── dashboard/                 Placeholder route
├── sale/                      Placeholder route
├── stock/                     Stock table; joins stock → product name via a computed Map
├── purchase/                  Purchase cards; joins purchase → product name via a computed Map
└── new-purchase/              Reactive form; the only screen that mutates state
```

### How state flows

1. `ProductService` and `StockService` expose seeded signals; `PurchaseService`
   starts with an empty `purchases` signal.
2. **New Purchase** form (`new-purchase.ts`):
   - On product change it resets quantity and recomputes limits.
   - On quantity change it clamps the value to `0 … stockOnHand` (showing a
     snackbar when the cap is hit), updates `quantityLeft`, and recomputes
     `totalAmount = unitPrice × quantity`.
   - **Save** calls `PurchaseService.addPurchase()` then
     `StockService.updateQuantity()` and navigates to `/purchase`.
3. **Stock** and **Purchase** screens read those signals and use `computed()` to
   look up product names, so they update automatically.

---

## Getting started

### Prerequisites

- Node.js 20+ (or the version required by Angular 22)
- npm 11+

### Install

```bash
npm install
```

### Run the dev server

```bash
npm start          # or: ng serve
```

Open `http://localhost:4200/`. The app reloads on source changes.
The root path redirects to `/dashboard`.

### Build

```bash
npm run build      # output in dist/
```

### Test

```bash
npm test           # Vitest via ng test
```

---

## Routes

| Path | Component | Notes |
| --- | --- | --- |
| `/` | — | Redirects to `/dashboard` |
| `/dashboard` | `Dashboard` | Placeholder |
| `/sale` | `Sale` | Placeholder |
| `/purchase` | `Purchase` | Purchase history cards + "New Purchase" button |
| `/new-purchase` | `NewPurchase` | Purchase entry form |
| `/stock` | `Stock` | Stock table |

---

## Known limitations / next steps

- **No persistence** — all data lives in memory and resets on reload.
- **Dashboard and Sale** screens are stubs.
- The "New Purchase" flow decreases stock; there is no counterpart that
  increases it, and no edit/delete for purchases.
- `Service` is imported from `@angular/core` in a couple of files but unused —
  harmless, worth cleaning up.
- No auth, no API layer, no e2e tests configured.

See [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) for a deeper walkthrough of the
architecture and design decisions.
