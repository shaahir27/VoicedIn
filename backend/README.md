# VoicedIn Backend

Production-ready Node.js + Express backend for the voicedIn invoice platform.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, etc.
# If PDF generation cannot launch a browser, set PUPPETEER_EXECUTABLE_PATH to Chrome or Chromium.

# 3. Create database
createdb voicedin
# Or use psql: CREATE DATABASE voicedin;

# 4. Run all migrations
npm run migrate

# 5. (Optional) Seed sample data
psql -d voicedin -f src/db/seed.sql

# 6. Start server
npm run dev

# 7. Run tests
npm test
```

## Static Premium Payment

The app uses a static QR payment flow instead of a payment provider checkout. Configure these values in `.env`:

```env
PREMIUM_PAYMENT_AMOUNT=49
PREMIUM_PAYMENT_UPI_ID=your-upi-id@bank
PREMIUM_PAYMENT_PAYEE_NAME=Your Name
PREMIUM_PAYMENT_QR_URL=/my-payment-qr.jpeg
PREMIUM_PAYMENT_NOTE=Send payment screenshot after scanning the QR. Premium is activated after confirmation.
```

Premium activation is manual: after confirming payment, update the user's subscription/user status in the database.

## Tech Stack
- **Runtime**: Node.js (ES modules)
- **Framework**: Express 4 (+ Helmet & rate limiting)
- **Database**: PostgreSQL via `pg` (Supabase Postgres recommended for production)
- **Auth**: JWT + Google OAuth
- **PDF**: Puppeteer + deterministic PDF fallback
- **Exports**: ExcelJS for `.xlsx` plus CSV/PDF generation
- **File uploads**: Multer + Supabase Storage in production, local uploads as a development fallback
- **Testing**: Vitest + Supertest

## Production Database & Storage

Production should point `DATABASE_URL` at the Supabase Postgres connection string and run `npm run migrate` before serving traffic. The backend remains the only database access path; do not expose database credentials to the frontend.

Required production settings:

```env
DATABASE_URL=postgresql://...
MIGRATION_REQUIRED_VERSION=009_enable_rls_on_hardening_tables.sql
JWT_SECRET=your-strong-production-secret
GODMODE_ADMIN_KEY=your-strong-admin-key
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_PUBLIC_BUCKET=public-assets
SUPABASE_STORAGE_PRIVATE_BUCKET=private-assets
```

Create the Supabase Storage buckets before deploy. `public-assets` is used for business logos, and `private-assets` is used for generated invoices and exports served through authenticated backend routes.

Existing files under `uploads/` are not moved automatically when Supabase Storage is enabled. Run a dry-run first, then apply the backfill after the buckets and database env vars are configured:

```bash
npm run migrate:uploads
npm run migrate:uploads -- --apply
```

The backfill copies matched invoice PDFs to the private bucket and business logos to the public bucket, then updates `pdf_storage_key` and `logo_storage_key`. It intentionally leaves local files in place as a rollback fallback. Legacy export files are not backfilled because their filenames do not include enough user ownership information to safely map them to `users/{userId}/exports/...`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | DB schema & Supabase health check (`?keepalive=1` also checks REST) |
| POST | `/api/auth/signup` | Email/password signup |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/google` | Google OAuth login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/users/me` | Get current user profile |
| GET | `/api/dashboard` | Dashboard stats + alerts + chart |
| GET/PUT | `/api/business-profile` | Business profile CRUD |
| POST | `/api/business-profile/logo` | Upload logo |
| GET/POST | `/api/clients` | List / create clients |
| GET | `/api/clients/autocomplete` | Client autocomplete |
| GET/PUT/DEL | `/api/clients/:id` | Client CRUD |
| GET | `/api/clients/:id/invoices` | Client invoices |
| GET | `/api/clients/:id/payments` | Client payments |
| GET/POST | `/api/invoices` | List / create invoices |
| GET | `/api/invoices/next-number` | Preview next number |
| GET | `/api/invoices/last/:clientId` | Last invoice for client |
| GET/PUT/DEL | `/api/invoices/:id` | Invoice CRUD |
| PATCH | `/api/invoices/:id/status` | Quick status update |
| POST | `/api/invoices/:id/duplicate` | Duplicate invoice |
| GET | `/api/invoices/:id/pdf` | Generate/download PDF |
| POST | `/api/invoices/:id/pay` | Mark as paid |
| POST | `/api/invoices/:id/unpay` | Mark as unpaid |
| GET | `/api/payments` | List all payments |
| GET | `/api/payments/alerts` | Due/overdue alerts |
| GET | `/api/invoice-templates` | List templates |
| POST | `/api/exports/csv` | Export CSV |
| POST | `/api/exports/excel` | Export Excel |
| GET | `/api/exports/download/:filename` | Download export artifact |
| POST | `/api/share-links` | Create share link |
| GET | `/api/share-links/:token` | Public collection view |
| GET | `/api/subscription` | Current subscription |
| GET | `/api/subscription/billing-history` | Billing history |
| POST | `/api/subscription/checkout` | Static QR payment instructions |
| POST | `/api/subscription/webhook` | Legacy no-op webhook |
| GET | `/api/settings` | Get all settings |
| PUT | `/api/settings/tax` | Update tax settings |
| PUT | `/api/settings/invoice` | Update invoice prefs |

## Demo User Credentials (Seeded)
- Email: `alex@freelance.io`
- Password: `demo123`

## Project Structure
```
src/
├── config/          # Fail-closed env config
├── db/              # Pool, migrations, seed
├── middleware/      # Auth, godmode auth, premium guard, errors
├── modules/         # Feature-sliced routes, controllers, and services
├── shared/          # Shared PDF/browser helpers & template themes
├── utils/           # JWT, validators, transformers, errors
├── app.js           # Express app setup
└── server.js        # Entry point with graceful shutdown
```
