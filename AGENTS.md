# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express point-of-sale and Khata ledger app. `server.js` serves the static browser app from `public/` and mounts the API. `routes/` contains the products, orders, customers, and reports endpoints. Business logic lives in `lib/` (inventory, orders, pricing, tax, coupons, ledger, invoices, reports, dates, and JSON storage). `config.js` holds shop, tax, coupon, and inventory settings; `data/db.json` is the application data file. Browser assets are in `public/index.html`, `public/js/`, and `public/css/`; `docs/architecture.svg` documents the architecture. No test directory is present.

## Build, Test, and Development Commands

- `npm start` runs the app with `node server.js` on the configured port (default `3000`).
- `npm test` is currently a placeholder that exits with “no test specified”; it does not run tests.

Dependencies are declared in `package.json` (`express` and `body-parser`). Install them using the package manager and lockfile policy adopted by the team; no lockfile is currently present. Do not assume a build or lint command exists.

## Coding Style & Naming Conventions

The existing code uses CommonJS (`require`/`module.exports`), semicolons, single-quoted strings, and two-space indentation. Keep route files named for their resource (for example, `routes/orders.js`) and helper modules in lower camel case (for example, `lib/inventory.js`). Exported helper functions use descriptive verbs such as `check`, `reserve`, and `computeTotals`. Match surrounding style and keep HTTP handling in `routes/` while placing reusable business rules in `lib/`.

## Testing Guidelines

There is no test framework, test folder, or coverage requirement configured. For changes, manually exercise the affected flow locally and report the steps and outcomes. If adding tests, first agree on a framework and naming convention with the team; do not treat the current `npm test` placeholder as validation.

## Commit & Pull Request Guidelines

Git metadata is not available in this checkout, so repository-specific commit conventions could not be verified. Use concise imperative commit subjects (for example, `Validate order quantities`). Pull requests should describe user-visible behavior and data changes, link relevant work, list verification performed, and include screenshots for browser UI changes.

## Security & Data Handling

`data/db.json` is directly read and rewritten by the app. Avoid committing real customer or business records. Do not expose secrets in source; `config.js` currently contains an admin key, so coordinate secret handling before deployment or configuration changes. Back up the JSON data before any manual edits.

# Additional Rules
