# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 1 — Foundation
**Last completed:** 04 Database Schema
**Next:** 05 Profile Page — Full UI

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth — code complete; OAuth redirect allowlist configured
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [ ] 05 Profile Page — Full UI
- [ ] 06 Profile Save Logic
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

---

## Decisions Made During Build

- Authentication uses `@insforge/sdk` SSR helpers so OAuth code exchange and
  refresh tokens remain server-owned. Google and GitHub begin at dedicated API
  routes and return through `/callback`.
- Next.js 16 `proxy.ts` refreshes sessions and protects `/dashboard`,
  `/profile`, and `/find-jobs`; protected placeholder pages also verify the
  current user server-side.
- Root-layout session reads for PostHog identification run inside an async
  component behind `Suspense`, so Cache Components can prerender the static
  shell and generated not-found route.
- Feature 04 created the documented `profiles`, `agent_runs`, `jobs`, and
  `agent_logs` tables through the InsForge migration
  `20261115194605_foundation-schema.sql`, with owner-scoped RLS and indexes.
- The private `resumes` storage bucket was created; undefined “tailored fields”
  were intentionally not added because they are not declared in the schema
  documentation.
- OAuth providers are enabled in InsForge and the redirect allowlist is
  configured for the current environments.
- OAuth UI only uses the four approved PostHog product events. Login and logout
  do not emit custom analytics events; logout resets the identified PostHog user
  and uses Next.js client navigation to return to `/login`.
- The login UI uses a responsive split-panel layout: product messaging on the
  left and OAuth provider actions on the right.
- Logged-in homepage visitors redirect to `/dashboard`; protected placeholders
  show a shared sign-out action, while the login navbar hides its self-link.

---

## Notes

- Tailwind CSS 4.3.3 uses the CSS-first `@theme` setup in `app/globals.css`; no Tailwind config file is needed.
- Global design tokens and Inter font setup are configured before feature UI work begins.
- Homepage UI is componentized under `components/layout/` and `components/homepage/`; `app/page.tsx` remains a composition route.
