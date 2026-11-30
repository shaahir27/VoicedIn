# Backend Rules (`backend/`)

- **Module structure:** Keep domain logic organized under `src/modules/<domain>/` (`routes`, `controller`, `service`, and co-located or `tests/` specs) and cross-cutting utilities under `src/shared/`.
- **Layer boundaries:**
  - `*.routes.js` wires middleware (`authenticate`, `demoAware`, `godmodeAuth`, rate limiters) to controller handlers.
  - `*.controller.js` handles HTTP req/res framing only — **never** import `pool` or write SQL in controllers or routes.
  - `*.service.js` owns business rules, validation, and parameterized SQL (`$1, $2`). Multi-table writes (`signup`, `createInvoice`, `updateInvoice`, `markAsPaid`, `markAsUnpaid`, `approvePremiumPaymentRequest`) must wrap mutations in a transaction (`BEGIN` / `COMMIT` / `ROLLBACK` + `client.release()`).
- **Shared primitives:**
  - Buffer & PDF helpers live in `src/shared/pdfUtils.js` and `src/shared/browserLauncher.js`.
  - Invoice template theme metadata lives once in `src/shared/templateThemes.js`.
  - Operational errors (`ValidationError`, `UnauthorizedError`, `NotFoundError`, `AppError`) flow through `next(err)` to `middleware/errorHandler.js`.
- **Testing:** Run `npm test` inside `backend/` (uses Vitest + Supertest). Never depend on live Supabase or production `.env` inside unit/integration tests.
