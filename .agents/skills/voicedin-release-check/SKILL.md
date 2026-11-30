---
name: voicedin-release-check
description: Full verification gate before committing or deploying VoicedIn (backend tests, frontend lint/tests/build, ponytail review, and Graphify update).
---

# VoicedIn Release Verification

Before declaring a feature or refactor ready to ship:

1. **Backend tests:** Run `npm --prefix backend test` — 0 failures.
2. **Frontend checks:** Run `npm --prefix frontend run lint`, `npm --prefix frontend test`, and `npm --prefix frontend run build` — 0 errors.
3. **Graph refresh:** Update `graphify-out/` (`npm run graph:update`) if files were added, moved, or restructured.
4. **Ponytail check:** Confirm no duplicated helpers (`toBuffer`, `validatePdfBuffer`, regex patterns, theme definitions), no `pool.query` inside controllers/routes, and no leaked dev secrets in production paths.
