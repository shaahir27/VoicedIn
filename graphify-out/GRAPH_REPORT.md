# Graph Report - VoicedIn  (2026-11-30)

## Corpus Check
- 169 files · ~53,661 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .example 3, (none) 3, .css 1)

## Summary
- 836 nodes · 2333 edges · 34 communities (29 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e0c7fdca`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- App.jsx
- auth.service.js
- steps
- devDependencies
- InvoicePdfDocument.jsx
- backend/package.json
- App.jsx
- storage.service.js
- exports.service.js
- supabase-keepalive.yml
- services
- app.js
- scripts
- VoicedIn Backend
- invoices.service.js
- VoicedIn Engineering Rules
- index.js
- subscription.service.js
- frontend/package.json
- dependencies
- transformers.js
- React + Vite
- clients.service.js
- frontend/AGENTS.md
- @testing-library/react
- payments.service.js
- scripts
- @vitejs/plugin-react
- pool.js
- api.js
- validation.js

## God Nodes (most connected - your core abstractions)
1. `Button()` - 45 edges
2. `Card()` - 33 edges
3. `react` - 32 edges
4. `lucide-react` - 30 edges
5. `AppError` - 27 edges
6. `NotFoundError` - 27 edges
7. `useApp()` - 27 edges
8. `react-router-dom` - 26 edges
9. `ValidationError` - 25 edges
10. `formatCurrency()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `VoicedIn Database Migration Workflow` --references--> `healthCheck()`  [INFERRED]
  .agents/skills/voicedin-migration/SKILL.md → backend/src/app.js
- `VoicedIn Release Verification` --references--> `validatePdfBuffer()`  [INFERRED]
  .agents/skills/voicedin-release-check/SKILL.md → backend/src/shared/pdfUtils.js
- `VoicedIn Release Verification` --references--> `toBuffer()`  [INFERRED]
  .agents/skills/voicedin-release-check/SKILL.md → backend/src/shared/pdfUtils.js
- `Backend Rules (`backend/`)` --references--> `godmodeAuth()`  [INFERRED]
  backend/AGENTS.md → backend/src/middleware/godmodeAuth.js
- `Backend Rules (`backend/`)` --references--> `approvePremiumPaymentRequest()`  [INFERRED]
  backend/AGENTS.md → backend/src/modules/godmode/godmode.service.js

## Import Cycles
- None detected.

## Communities (34 total, 5 thin omitted)

### Community 0 - "App.jsx"
Cohesion: 0.06
Nodes (99): Logo(), AppLayout(), findVisibleElement(), isEditableElement(), Footer(), items, MobileNav(), Navbar() (+91 more)

### Community 1 - "auth.service.js"
Cohesion: 0.22
Nodes (18): logAuditEvent(), forgotPassword(), googleAuth(), googleClient, login(), provisionNewUserDefaults(), resetPassword(), signup() (+10 more)

### Community 2 - "steps"
Cohesion: 0.07
Nodes (29): if, needs, runs-on, steps, timeout-minutes, RENDER_API_KEY, TARGET_SHA, jobs (+21 more)

### Community 3 - "devDependencies"
Cohesion: 0.19
Nodes (13): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, jsdom@^31.0.1, eslint (+5 more)

### Community 4 - "InvoicePdfDocument.jsx"
Cohesion: 0.18
Nodes (17): @react-pdf/renderer@^4.4.1, BankDetails(), formatMoney(), formatNumber(), getPdfLogoSource(), getPdfTemplateTheme(), hasBankDetails(), InvoicePdfDocument() (+9 more)

### Community 5 - "backend/package.json"
Cohesion: 0.06
Nodes (44): dependencies, bcryptjs@^2.4.3, cors@^2.8.5, dotenv@^16.4.5, exceljs@^4.4.0, express@^4.21.0, express-rate-limit@^8.7.5, google-auth-library@^9.14.0 (+36 more)

### Community 6 - "App.jsx"
Cohesion: 0.12
Nodes (25): App(), AppRoutes(), ClientDetailPage, ClientsPage, CreateInvoicePage, DashboardPage, DemoPage, ExportPage (+17 more)

### Community 7 - "storage.service.js"
Cohesion: 0.08
Nodes (42): VoicedIn Database Migration Workflow, VoicedIn Release Verification, { join }, backendRoot, createSupabaseClient(), __dirname, fileExists(), main() (+34 more)

### Community 8 - "exports.service.js"
Cohesion: 0.07
Nodes (61): buildExportFallbackPdf(), drawExportTableHeader(), escapeCsv(), exportCSV(), exportExcel(), exportPDF(), fmtDate(), getFilteredInvoices() (+53 more)

### Community 9 - "supabase-keepalive.yml"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, HEALTH_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, jobs, keepalive (+13 more)

### Community 10 - "services"
Cohesion: 0.10
Nodes (20): generateValue, key, sync, value, destination, source, type, services (+12 more)

### Community 11 - "app.js"
Cohesion: 0.05
Nodes (29): Backend Rules (`backend/`), app, authLimiter, __dirname, godmodeLimiter, authenticate(), optionalAuth(), errorHandler() (+21 more)

### Community 12 - "scripts"
Cohesion: 0.12
Nodes (15): description, name, private, scripts, build, dev:backend, dev:frontend, graph:update (+7 more)

### Community 13 - "VoicedIn Backend"
Cohesion: 0.22
Nodes (8): API Endpoints, Demo User Credentials (Seeded), Production Database & Storage, Project Structure, Quick Start, Static Premium Payment, Tech Stack, VoicedIn Backend

### Community 14 - "invoices.service.js"
Cohesion: 0.17
Nodes (19): deleteClient(), attachInvoiceItems(), computeInvoiceTotals(), createInvoice(), deleteInvoice(), duplicateInvoice(), findOrCreateClientForInvoice(), getInvoice() (+11 more)

### Community 15 - "VoicedIn Engineering Rules"
Cohesion: 0.33
Nodes (5): Architectural & Security Invariants (Never Break), Development Standards (Ponytail Discipline), graphify, Repository Map, VoicedIn Engineering Rules

### Community 16 - "index.js"
Cohesion: 0.06
Nodes (20): __dirname, run(), __dirname, ensureMigrationsTable(), hasExistingInitialSchema(), migrationsDir, runMigrations(), config (+12 more)

### Community 17 - "subscription.service.js"
Cohesion: 0.32
Nodes (9): approvePremiumPaymentRequest(), listPremiumPaymentRequests(), rejectPremiumPaymentRequest(), createCheckout(), createPaymentRequest(), getLatestPaymentRequest(), getStaticPaymentInstructions(), getSubscription() (+1 more)

### Community 18 - "frontend/package.json"
Cohesion: 0.15
Nodes (12): @types/react@^19.2.14, @types/react-dom@^19.2.3, vite@^8.0.4, vitest@^5.1.2, vitest, name, private, type (+4 more)

### Community 20 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, lucide-react@^1.8.0, react@^19.2.4, react-dom@^19.2.4, react-router-dom@^7.14.0, recharts@^3.8.1, tailwindcss@^4.2.2, @tailwindcss/vite@^4.2.2 (+4 more)

### Community 21 - "transformers.js"
Cohesion: 0.36
Nodes (8): getClientInvoices(), getDashboardData(), markOverdueInvoices(), fmtDate(), transformBillingPayment(), transformInvoice(), transformInvoiceItem(), transformSubscription()

### Community 22 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 23 - "clients.service.js"
Cohesion: 0.44
Nodes (9): autocompleteClients(), createClient(), getClient(), listClients(), pickClientCompany(), pickClientGst(), updateClient(), transformClient() (+1 more)

### Community 25 - "@testing-library/react"
Cohesion: 0.20
Nodes (8): @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.13, mockLogin, mockShowToast, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event

### Community 26 - "payments.service.js"
Cohesion: 0.36
Nodes (6): getClientPayments(), listPayments(), markAsPaid(), markAsUnpaid(), transformPayment(), { queryMock, connectMock }

### Community 27 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, test:watch

### Community 30 - "pool.js"
Cohesion: 0.18
Nodes (4): pool, poolConfig, getUserProfile(), updateUserProfile()

### Community 31 - "api.js"
Cohesion: 0.17
Nodes (17): GoogleIcon(), GoogleSignInButton(), loadGoogleScript(), { apiGetMock }, AuthContext, AuthProvider(), API_ORIGIN, API_URL (+9 more)

### Community 39 - "validation.js"
Cohesion: 0.42
Nodes (7): EMAIL_PATTERN, GST_PATTERN, isValidEmail(), isValidGst(), isValidPhone(), normalizeClientForm(), validateClientForm()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `App.jsx` to `@testing-library/react`, `frontend/package.json`, `dependencies`, `App.jsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05748815939898742 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `frontend/package.json`, `dependencies`, `App.jsx`, `api.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.07126436781609195 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `pool.js` to `auth.service.js`, `storage.service.js`, `exports.service.js`, `app.js`, `invoices.service.js`, `index.js`, `subscription.service.js`, `transformers.js`, `clients.service.js`, `payments.service.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05858585858585859 - nodes in this community are weakly interconnected._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12258064516129032 - nodes in this community are weakly interconnected._