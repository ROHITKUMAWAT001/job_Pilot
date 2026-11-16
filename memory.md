# Memory — Foundation Database and Authentication

Last updated: 2026-11-16 17:02:47 +05:30

## What was built

- Fixed Next.js 16 Cache Components prerendering by moving the authenticated PostHog lookup behind Suspense in `app/layout.tsx` and `components/layout/AuthenticatedPostHog.tsx`.
- Implemented Feature 04 database infrastructure with `migrations/20261115194605_foundation-schema.sql`.
- Applied the `profiles`, `agent_runs`, `jobs`, and `agent_logs` schema, indexes, and owner-scoped RLS policies to InsForge.
- Created the private `resumes` storage bucket.
- Updated `context/progress-tracker.md`, `context/build-plan.md`, and `context/architecture.md` to match the implemented scope.

## Decisions made

- Only schema fields explicitly defined in the architecture are implemented; undefined tailored fields were not invented.
- Profile rows are created later by authenticated profile-save logic rather than an auth trigger.
- RLS allows owner-scoped select, insert, and update; delete policies are intentionally omitted.
- Resume files use the private `resumes/{user_id}/resume.pdf` path.
- OAuth redirect configuration has been completed for the configured environments.

## Problems solved

- Resolved the blocking `Date.now()`/`getCurrentUser()` prerender error caused by reading the InsForge session in the root layout.
- Avoided exposing or persisting the user-provided backend credential; secure InsForge device authentication was used instead.
- Clarified the build-plan/architecture mismatch around undefined tailored job fields.

## Current state

- `npm run lint` and `npm run build` pass.
- Feature 04 is complete and the backend schema/storage setup is applied.
- OAuth redirects are configured; Google and GitHub end-to-end testing remains to be verified.
- The non-blocking PostHog Edge-runtime warning from `instrumentation.ts` remains.
- No application data has been inserted yet.

## Next session starts with

Verify Google and GitHub OAuth end to end using the configured callback URLs, then finish Feature 03 PostHog event verification.

## Open questions

- Authenticated RLS behavior still needs testing with a real user session.
- Feature 05 profile UI is next, followed by Feature 06 profile persistence and resume upload.
