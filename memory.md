# Memory - Dashboard and AI Hardening

Last updated: 2026-11-20 00:28:39 +05:30

## What was built

- Completed Phase 5 Feature 15: the dashboard stat cards now derive real values from owner-scoped InsForge `jobs` rows.
- Updated `app/dashboard/page.tsx` to query `match_score`, `company_research`, and `found_at` for the authenticated user.
- Updated `components/dashboard/StatsBar.tsx` to remove mock fallback values and mock trend percentages.
- Fixed malformed job detail IDs in `app/find-jobs/[id]/page.tsx` and invalid research IDs in `app/api/agent/research/route.ts`.
- Updated AI model handling and quota resilience:
  - Retired `gemini-2.5-pro` overrides are ignored in matcher, extraction, and resume helpers.
  - Adzuna job scoring now runs sequentially with pacing to reduce Gemini free-tier quota exhaustion.
- Filtered company research dossier sources to valid HTTP(S) URLs before rendering outbound links.
- Updated `context/ui-registry.md` and `context/progress-tracker.md`.

## Decisions made

- Dashboard metrics are calculated server-side from the authenticated user's `jobs` rows.
- Invalid UUID route segments use the existing "Job Not Found" experience instead of reaching PostgreSQL.
- Company research remains graceful: malformed or inaccessible sources are not displayed as internal routes.
- Retired Gemini model names are handled centrally by the existing model-selection functions.

## Problems solved

- Malformed IDs such as job titles or dossier text no longer trigger PostgreSQL invalid UUID syntax errors.
- Retired primary Gemini model names no longer remain the effective primary model.
- Parallel job scoring was replaced with paced sequential scoring to avoid Gemini free-tier request bursts.
- Bogus dossier source strings no longer render as `<a href>` links.

## Current state

- Feature 15 is complete.
- The dashboard uses real InsForge stats for the current user.
- `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack` pass.
- The project has 19 routes.
- The remaining build-plan dashboard work is Feature 16 (Recent Activity — Real Data) and Feature 17 (Analytics Charts — PostHog Data).

## Next session starts with

- Continue Phase 5 with Feature 16: query current-user `agent_runs` and researched `jobs`, merge and sort by timestamp, then replace mock `RecentActivity` data.
- Then implement Feature 17: PostHog-backed dashboard charts.

## Open questions

- Gemini free-tier quotas remain dependent on account quota and may still require retry timing or a paid/provider fallback.
- No live end-to-end browser verification was recorded for the latest AI or malformed-ID fixes.
