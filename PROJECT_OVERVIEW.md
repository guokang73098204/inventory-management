# Project Overview

This document is a deeper companion to the [README](./README.md). It explains
**what the application does**, **how it is put together**, and **why** the code
looks the way it does. It is aimed at a developer picking the project up for the
first time.

---

## 1. Purpose

Inventory Management is a small demo of a warehouse / retail back-office tool.
Three concerns are modelled:

- **Products** — the catalogue of things that can be stocked and bought
  (id, name, unit price).
- **Stock** — how many of each product are currently on hand, with a serial
  number and created / modified dates per stock record.
- **Purchases** — a log of purchase transactions, each tied to a product and an
  invoice, that draw down stock.

The primary user journey implemented today is:

> Look at **Stock** → go to **Purchase** → click **New Purchase** → fill in the
> form (the form stops you buying more than is in stock) → **Save** → land back
> on the **Purchase** list with the new record, and **Stock** reduced.

**Dashboard** and **Sale** are routed but intentionally empty — they are the
obvious next features.

---

## 2. Architecture at a glance

```
┌──────────────────────────────────────────────┐
│                    App                       │
│  app.ts  ──  top-bar (nav)  +  <router-outlet>│
└──────────────────────────────────────────────┘
                     │ routes
     ┌───────────────┼───────────────┬───────────────┐
     ▼               ▼               ▼               ▼
 Dashboard        Sale            Stock          Purchase ──► New Purchase
 (stub)          (stub)            │                 │              │
                                  ▼                 ▼              ▼
                        ┌───────────────────────────────────────────────┐
                        │              Signal-based services            │
                        │  ProductService   StockService   PurchaseService
                        └───────────────────────────────────────────────┘
```

- **No NgModules.** Every component is `standalone` and lists its own `imports`.
- **No store library.** Each service is a `providedIn: 'root'` singleton that
  owns one `signal(...)`. Components read the signal directly and derive view
  models with `computed(...)`.
- **Bootstrapping** is in `main.ts` → `app.config.ts`, which provides the router
  (`provideRouter(routes)`), the global error listeners, and the Material
  native date adapter (`provideNativeDateAdapter()`), needed by the datepicker
  on the New Purchase form.

---

## 3. Domain model (`src/app/models`)

```ts
interface ProductModel {
  productId: string;
  productName: string;
  unitPrice: number;
}

interface PurchaseModel {
  invoiceNo: string;
  supplier: string;
  productId: string;
  purchaseDate: string;   // ISO string from the datepicker
  quantity: number;
  totalAmount: number;
}

interface StockModel {
  serialNumber: string;
  productId: string;
  createdDate: string;
  modifiedDate: string;
  quantity: number;       // units on hand
}
```

Products are keyed by `productId`; both stock and purchases reference a product
by that id. The screens join on it at render time (see §5).

---

## 4. Services — the state layer (`src/app/services`)

### `ProductService`
Holds `products = signal<ProductModel[]>([...])` seeded with 5 Apple products.
Read-only in the current app; there is no "add product" screen.

### `StockService`
Holds `stocks = signal<StockModel[]>([...])` seeded with one record per product.

```ts
updateQuantity(productId: string, purchasedQuantity: number) {
  // rebuilds the array, subtracting purchasedQuantity from the matching product
  this.stocks.set(
    this.stocks().map(s => ({
      ...s,
      quantity: s.productId === productId ? s.quantity - purchasedQuantity : s.quantity,
    }))
  );
}
```

### `PurchaseService`
Holds `purchases = signal<PurchaseModel[]>([])` — starts empty.

```ts
addPurchase(purchase: PurchaseModel) {
  this.purchases.update(p => [...p, purchase]);
}
```

All three follow the same pattern: **a signal + small mutators, immutable
updates.** Because they are root-provided singletons, any component that injects
them sees the same live state.

---

## 5. Screens

### Top bar (`top-bar/`)
Static `<nav>` with `routerLink` / `routerLinkActive="active"` for Dashboard,
Sale, Purchase, Stock.

### Stock (`stock/`)
- Injects `StockService` + `ProductService`.
- `productMap = computed(() => Map<productId, productName>)`.
- `stockViews = computed(() => stocks().map(s => ({ ...s, productName })))`.
- Renders an Angular Material `mat-table` with columns
  `serialNumber | productName | createdDate | modifiedDate | quantity`.

### Purchase (`purchase/`)
- Same `productMap` join pattern, producing `purchaseViews`.
- Renders one `mat-card` per purchase (product name, invoice no., supplier,
  date via `date` pipe, quantity, total via `currency` pipe).
- "New Purchase" button routes to `/new-purchase`.

### New Purchase (`new-purchase/`) — the only stateful screen
Reactive form built with `FormBuilder.nonNullable.group`:

| Control | Validators |
| --- | --- |
| `invoiceNo` | required |
| `supplier` | required |
| `purchaseDate` | required |
| `productId` | required |
| `quantity` | required |
| `totalAmount` | required |

Two derived maps: `productPriceMap` (`productId → unitPrice`) and
`stockQuantityMap` (`productId → quantity on hand`).

Constructor wires two subscriptions:

- `productId.valueChanges` → `productChange()`: resets `quantity` to 0, then
  `commonChange()`.
- `quantity.valueChanges` → `commonChange()`.

`commonChange()` runs:

1. **`recalculateQuantityLeft()`** — clamps `quantity` to `0 … stockOnHand`.
   If the user exceeds stock it snaps back and pops a `MatSnackBar`
   ("Only N units available in stock"). Sets `quantityLeft = stockOnHand − quantity`.
2. **`recalculateTotal()`** — `totalAmount = unitPrice × quantity`.

`addPurchase()` (Save button):

```ts
const values = this.form.getRawValue();
this.purchaseService.addPurchase(values);
this.stockService.updateQuantity(values.productId, values.quantity);
this.router.navigate(['/purchase']);
```

> Note: the form's `(ngSubmit)` is bound to an empty `onNewPurchase()`; saving is
> driven by a `(click)` on the Save link instead.

---

## 6. Conventions

- **File naming:** Angular 22 style — `stock.ts`, `stock.html`, `stock.scss`,
  `stock.spec.ts` (no `.component` infix). Class names are the bare noun
  (`Stock`, `Purchase`, `NewPurchase`).
- **DI:** `inject(X)` in field initialisers, not constructor params.
- **State:** signals everywhere; `computed()` for view models so templates stay
  declarative.
- **Styling:** per-component `.scss`; Angular Material theme.
- **Formatting:** Prettier (`.prettierrc`), 100-char print width, single quotes.

---

## 7. Testing

Each component and service has a `.spec.ts` generated by the CLI. The runner is
**Vitest** (`ng test`), configured via `@angular/build`. Coverage is currently
scaffold-level (creation tests); no behavioural tests for the purchase flow yet.

---

## 8. Suggested roadmap

1. **Persistence** — introduce an HTTP layer or `localStorage` so data survives
   reloads.
2. **Sale flow** — mirror New Purchase but increasing revenue / decreasing stock
   differently, and build the Sale list.
3. **Dashboard** — KPIs: total stock value, low-stock alerts, recent purchases.
4. **Product management** — CRUD for the catalogue.
5. **Restock flow** — a transaction type that *adds* to stock.
6. **Validation polish** — surface form errors in the template; disable Save
   until valid.
7. **Tests** — cover the clamp / snackbar / total-recalculation logic and the
   stock decrement on save.
8. **Cleanup** — remove the unused `Service` import from `@angular/core` in
   `product.ts` and `stock.ts`.
