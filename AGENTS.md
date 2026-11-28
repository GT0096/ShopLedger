# ShopLedger

## Stack
- Node.js application using Express 4 and body-parser 1; `server.js` serves `public/` and mounts API routers.
- Persistent application data is stored as JSON in `data/db.json` through `lib/store.js`.
- `package.json` defines `node server.js` as the start command. Its `test` script is a placeholder that exits with an error.

## Module map
- `routes/customers.js` - customer list and Khata settlement endpoints.
- `routes/orders.js` - order listing, lookup, placement, and cancellation endpoints.
- `routes/products.js` - product catalogue and active coupon endpoints.
- `routes/reports.js` - dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` - coupon lookup, validation, discount calculation, and active coupon listing.
- `lib/dates.js` - current date, date-key normalization, and fiscal-year helpers.
- `lib/inventory.js` - product lookup, stock checks and changes, sellable stock, and inventory summary.
- `lib/invoice.js` - invoice figure calculation and printable HTML rendering.
- `lib/ledger.js` - customer balances, Khata charges and reversals, and settlements.
- `lib/orders.js` - order creation, lookup, cancellation, and filtered listing.
- `lib/pricing.js` - subtotal, coupon discount, and checkout total/tax calculation.
- `lib/reports.js` - dashboard summary and stored-order versus invoice reconciliation.
- `lib/store.js` - JSON database read/write and bounded audit-log append.
- `lib/tax.js` - item GST rate/slab resolution and CGST/SGST split.

## Commands
- Start the app: `node server.js`
- Run Node's test discovery: `node --test` (no test suite is declared in `package.json` currently).

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
