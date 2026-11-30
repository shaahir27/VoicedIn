# Graph Report - VoicedIn  (2026-11-30)

## Corpus Check
- 169 files · ~53,455 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .example 3, (none) 3, .css 1)

## Summary
- 827 nodes · 2322 edges · 32 communities (23 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `77d806ac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- App.jsx
- invoices.service.js
- steps
- frontend/package.json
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
- Backend Rules (`backend/`)
- VoicedIn Engineering Rules
- index.js
- server.js
- express
- React + Vite
- frontend/AGENTS.md
- businessProfile.controller.js
- subscription.controller.js
- payments.controller.js
- shareLinks.controller.js
- react-router-dom
- godmode.controller.js
- users.controller.js
- auth.js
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
- `Backend Rules (`backend/`)` --references--> `authenticate()`  [INFERRED]
  backend/AGENTS.md → backend/src/middleware/auth.js
- `Backend Rules (`backend/`)` --references--> `godmodeAuth()`  [INFERRED]
  backend/AGENTS.md → backend/src/middleware/godmodeAuth.js

## Import Cycles
- None detected.

## Communities (32 total, 9 thin omitted)

### Community 0 - "App.jsx"
Cohesion: 0.07
Nodes (82): Logo(), AppLayout(), findVisibleElement(), isEditableElement(), items, MobileNav(), bottomItems, navItems (+74 more)

### Community 1 - "invoices.service.js"
Cohesion: 0.06
Nodes (75): Backend Rules (`backend/`), pool, poolConfig, logAuditEvent(), forgotPassword(), googleAuth(), googleClient, login() (+67 more)

### Community 2 - "steps"
Cohesion: 0.10
Nodes (20): jobs, verify, name, on, pull_request, push, permissions, contents (+12 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.05
Nodes (49): dependencies, lucide-react@^1.8.0, react@^19.2.4, react-dom@^19.2.4, react-router-dom@^7.14.0, recharts@^3.8.1, tailwindcss@^4.2.2, @tailwindcss/vite@^4.2.2 (+41 more)

### Community 4 - "InvoicePdfDocument.jsx"
Cohesion: 0.18
Nodes (17): @react-pdf/renderer@^4.4.1, BankDetails(), formatMoney(), formatNumber(), getPdfLogoSource(), getPdfTemplateTheme(), hasBankDetails(), InvoicePdfDocument() (+9 more)

### Community 5 - "backend/package.json"
Cohesion: 0.06
Nodes (44): dependencies, bcryptjs@^2.4.3, cors@^2.8.5, dotenv@^16.4.5, exceljs@^4.4.0, express@^4.21.0, express-rate-limit@^8.7.5, google-auth-library@^9.14.0 (+36 more)

### Community 6 - "App.jsx"
Cohesion: 0.08
Nodes (39): App(), AppRoutes(), ClientDetailPage, ClientsPage, CreateInvoicePage, DashboardPage, DemoPage, ExportPage (+31 more)

### Community 7 - "storage.service.js"
Cohesion: 0.09
Nodes (40): VoicedIn Database Migration Workflow, VoicedIn Release Verification, backendRoot, createSupabaseClient(), __dirname, fileExists(), main(), migrateBusinessLogos() (+32 more)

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
Cohesion: 0.18
Nodes (8): authLimiter, __dirname, godmodeLimiter, errorHandler(), router, router, router, router

### Community 12 - "scripts"
Cohesion: 0.12
Nodes (15): description, name, private, scripts, build, dev:backend, dev:frontend, graph:update (+7 more)

### Community 13 - "VoicedIn Backend"
Cohesion: 0.22
Nodes (8): API Endpoints, Demo User Credentials (Seeded), Production Database & Storage, Project Structure, Quick Start, Static Premium Payment, Tech Stack, VoicedIn Backend

### Community 14 - "Backend Rules (`backend/`)"
Cohesion: 0.31
Nodes (5): demoAware(), premiumGuard(), router, router, ForbiddenError

### Community 15 - "VoicedIn Engineering Rules"
Cohesion: 0.33
Nodes (5): Architectural & Security Invariants (Never Break), Development Standards (Ponytail Discipline), graphify, Repository Map, VoicedIn Engineering Rules

### Community 16 - "index.js"
Cohesion: 0.07
Nodes (20): { join }, __dirname, run(), __dirname, ensureMigrationsTable(), hasExistingInitialSchema(), migrationsDir, runMigrations() (+12 more)

### Community 17 - "server.js"
Cohesion: 0.33
Nodes (4): app, DEMO_USER, { queryMock, connectMock }, USER_1

### Community 18 - "express"
Cohesion: 0.29
Nodes (3): router, router, express

### Community 22 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 31 - "react-router-dom"
Cohesion: 0.10
Nodes (25): @testing-library/user-event@^14.6.13, mockUseAuth, GoogleIcon(), GoogleSignInButton(), loadGoogleScript(), { apiGetMock }, Footer(), Navbar() (+17 more)

### Community 35 - "auth.js"
Cohesion: 0.46
Nodes (3): authenticate(), optionalAuth(), verifyToken()

### Community 39 - "validation.js"
Cohesion: 0.42
Nodes (7): EMAIL_PATTERN, GST_PATTERN, isValidEmail(), isValidGst(), isValidPhone(), normalizeClientForm(), validateClientForm()

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `App.jsx`, `frontend/package.json`, `App.jsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06997455470737914 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `frontend/package.json`, `App.jsx`, `react-router-dom`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `invoices.service.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060492905153099324 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `invoices.service.js` to `auth.js`, `storage.service.js`, `exports.service.js`, `app.js`, `index.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05224963715529753 - nodes in this community are weakly interconnected._