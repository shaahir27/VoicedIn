---
name: voicedin-migration
description: Checklist for safely adding PostgreSQL migrations in VoicedIn (SQL file, RLS boundary, health check, and render.yaml version bump).
---

# VoicedIn Database Migration Workflow

When changing the database schema:

1. **Create the sequential migration file** in `backend/src/db/migrations/` (e.g. `010_add_feature.sql`). Use idempotent DDL where practical (`IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`).
2. **Maintain backend-only RLS:** Any newly created public table MUST enable Row Level Security (`ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`) so direct browser clients remain blocked.
3. **Update required version:** Bump `MIGRATION_REQUIRED_VERSION` in both:
   - `render.yaml`
   - `backend/.env.example`
4. **Update health checks if adding critical tables/constraints:** Check `healthCheck` in `backend/src/app.js` if `/api/health` should verify the new table or constraint.
5. **Verify:** Run `npm test` in `backend/` and inspect migration SQL cleanly.
