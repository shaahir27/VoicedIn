# VoicedIn Engineering Rules

VoicedIn is an invoice generation and payment tracking SaaS (`backend/` Node.js + Express + PostgreSQL/Supabase, `frontend/` React + Vite + Tailwind).

## Repository Map

- `backend/` — Express REST API (`src/modules/` feature modules + `src/shared/` helpers + `src/db/` migrations)
- `frontend/` — React 19 SPA (`src/features/` domain hooks/components + `src/pages/` route shells + `src/components/ui/`)
- `.github/workflows/` — CI (`ci.yml`) and Supabase keep-alive (`supabase-keepalive.yml`)
- `render.yaml` — Render deployment blueprint (`voicedin` Node API + `voicedin2` static frontend)
- `graphify-out/` — Structural knowledge graph of the codebase (`GRAPH_REPORT.md`, `graph.json`)

## Architectural & Security Invariants (Never Break)

1. **Backend-only database access:** `frontend/` never connects directly to Supabase Postgres or holds `DATABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`. Public tables stay behind backend-only RLS.
2. **Tenant isolation:** Every query and storage path for user-owned resources (`invoices`, `clients`, `business_profiles`, `payment_records`, `subscriptions`, `share_links`) must scope by `user_id = req.user.id` (never trust client-supplied `userId`).
3. **Server-side money math:** Always compute line totals, `subtotal`, `taxTotal`, and `total` on the backend (`backend/src/modules/invoices/`). Never accept client-calculated invoice totals.
4. **Fail-closed production secrets:** Production requires explicit `DATABASE_URL`, `JWT_SECRET`, and `GODMODE_ADMIN_KEY` (no `'dev-*'` fallbacks when `NODE_ENV === 'production'`).
5. **Database migrations:** Schema changes require a sequential SQL file in `backend/src/db/migrations/`, keeping RLS intact, and updating `MIGRATION_REQUIRED_VERSION` in `render.yaml` and `backend/.env.example`.

## Development Standards (Ponytail Discipline)

- **Smallest complete change:** Solve the full problem (including callers, validation, and tests) with the least new code. No speculative wrappers, unused flags, or extra abstractions.
- **Zero duplicated helpers:** Reuse shared utilities (`backend/src/shared/`, `frontend/src/utils/`). Never copy-paste buffer, PDF, theme, or regex validators across files.
- **TDD & verification before done:** Write/update tests first for new behavior or bug fixes, then run the full workspace verification before claiming completion:
  - `npm test` (runs backend + frontend test suites)
  - `npm run lint` (frontend ESLint)
  - `npm run build` (frontend Vite production build)
- **Known limits:** Any intentional shortcut with a boundary gets a one-line comment: `shortcut: <limit>, <when to upgrade>`.

## graphify

This repo uses `graphify-out/` to maintain a structural knowledge graph (`GRAPH_REPORT.md` and `graph.json`):

- **Before answering architectural questions or searching broadly:** Read `graphify-out/GRAPH_REPORT.md` or query `graphify-out/graph.json` first (`uv tool run --from graphifyy python -c ...` or `graphify query "<question>"`).
- **After modifying code:** Refresh the graph (`npm run graph:update` or incremental Graphify update) before finalizing large structural changes so `graphify-out/` never goes stale.
- **Ignore rules:** Only commit `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`, `graphify-out/manifest.json`, and `graphify-out/cost.json`; keep `graphify-out/.graphify_*`, `cache/`, and `graph.html` untracked.
