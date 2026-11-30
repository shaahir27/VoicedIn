# Frontend Rules (`frontend/`)

- **Structure:**
  - `src/app/` & `src/App.jsx` — routing with `React.lazy` + `Suspense` for page chunks.
  - `src/features/<domain>/` — domain-specific hooks, form state, validation, and sub-components (keep route pages under `src/pages/` thin).
  - `src/components/ui/` & `src/components/layout/` — reusable UI primitives and shell layout only.
  - `src/utils/` — pure utilities (`api.js`, `validation.js`, `formatCurrency.js`, `dateHelpers.js`, `invoiceMath.js`).
- **API & Auth:**
  - Always call the backend through `api` in `src/utils/api.js`.
  - On `401`, `api.js` clears the token and notifies `AuthContext` so React state stays synced with token storage.
- **Validation & formatting:** Reuse `src/utils/validation.js` (`gstPattern`, `emailPattern`, validators) and `src/utils/invoiceMath.js` rather than duplicating regexes or line-total calculations in pages.
- **Testing & checks:** Run `npm test`, `npm run lint`, and `npm run build` inside `frontend/`.
