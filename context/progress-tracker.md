# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 5 — Dashboard
**Last completed:** 16 Recent Activity — Real Data
**Next:** None — all 17 build-plan features are complete

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth — code complete; OAuth redirect allowlist configured
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [x] 05 Profile Page — Full UI
- [x] 06 Profile Save Logic
- [x] 07 AI Profile Extraction from Resume
- [x] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [x] 09 Find Jobs Page — Full UI
- [x] 10 Adzuna Job Discovery
- [x] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [x] 12 Job Details Page — Full UI
- [x] 13 Company Research Agent

### Phase 5 — Dashboard

- [x] 14 Dashboard Page — Full UI
- [x] 15 Stats Bar — Real Data
- [x] 16 Recent Activity — Real Data
- [x] 17 Analytics Charts — PostHog Data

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
- Feature 13 implemented the Company Research Agent with a multi-tier free model pipeline: OpenRouter `openrouter/free` as primary, `nvidia/nemotron-3.5-lightning:free` as secondary fallback, and Google Gemini `gemini-2.5-flash` as tertiary safety net. Live website content is fetched via Browserbase cloud anti-bot infrastructure, following redirects natively and parsing candidate subpages (about, engineering, product, etc.).
- Complete 9-field dossier (`companyOverview`, `techStack`, `culture`, `whyThisRole`, `yourEdge`, `gapsToAddress`, `smartQuestions`, `interviewPrep`, `sources`) is persisted to `jobs.company_research` in the database, with guaranteed fallback synthesis if live websites are unreachable, and telemetry emitted via `company_researched` PostHog events.
- `CompanyResearchCard` displays all 9 fields with custom token styling, animated loading states, and a re-run research action.
- OAuth UI only uses the four approved PostHog product events. Login and logout
  do not emit custom analytics events; logout resets the identified PostHog user
  and uses Next.js client navigation to return to `/login`.
- The login UI uses a responsive split-panel layout: product messaging on the
  left and OAuth provider actions on the right.
- The homepage remains publicly accessible to signed-in users; the shared
  navbar and footer logo links route to `/` without redirecting to `/dashboard`.
- The landing page detects the current InsForge session and switches its navbar,
  hero copy, and primary CTAs between signed-out and signed-in presentation.
- Feature 05 uses a responsive local-state profile editor with representative
  mock data. Persistence, resume upload, extraction, and PDF generation remain
  separate Features 06–08.
- The Feature 05 profile UI includes a LinkedIn connected-account card; its
  action remains visual-only until a supported integration flow is designed.
- OAuth provider routes and callback wiring were statically verified, and the
  migration contains owner-scoped RLS policies for all foundation tables.
  External provider exchange and authenticated RLS behavior still require a
  real signed-in session and are not claimed as end-to-end verified.
- Feature 06 persists profile fields, completion percentage, missing fields, and
  optional resume storage URLs through an authenticated Server Action.
- Profile form selects now start with explicit placeholder options, and tolerant
  client/server validation protects numeric, URL, phone, and enum fields without
  rejecting common international phone formats.
- Profile validation now shows field-specific errors and accepts only valid
  10-digit Indian mobile numbers, with optional `+91` formatting.
- The profile UI refinement was imprinted on 2026-11-17: dropdowns use disabled
  placeholders, completed profiles hide the attention card, and validation
  styling remains consistent with the registered input pattern.
- Profile form UX fixes now normalize completion values, use authenticated email
  for the disabled email field, focus the first invalid control after Save, and
  show a persistent-until-edit `Saved` state with inline success feedback.
- Resume persistence now returns and displays the saved resume after reload,
  validates invalid files in the resume card, and uses versioned storage keys so
  failed writes cannot delete the previous resume.
- Resume controls now keep file selection separate from viewing the persisted
  resume, with a dedicated “View uploaded resume” action that opens in a new
  tab after upload or replacement selection.
- Private resume viewing now uses an authenticated `/api/resume/view` route
  backed by the stored resume key instead of linking directly to the storage
  URL, preventing `AUTH_INVALID_CREDENTIALS` errors.
- Feature 07 integrates Google Gemini via its OpenAI-compatible endpoint
  (`https://generativelanguage.googleapis.com/v1beta/openai/`) using `gemini-flash-latest`
  with automatic fallback to `gemini-2.5-flash-lite` via `lib/ai.ts` and `openai` SDK.
- The AI client is initialized lazily at request time, preventing module-evaluation
  crashes before runtime environment variables are populated.
- Next.js server configuration in `next.config.ts` registers `pdf-parse` and
  `pdfjs-dist` under `serverExternalPackages`, preventing Turbopack worker-loader
  resolution errors (`Cannot find module 'pdf.worker.mjs'`).
- Resume text extraction in `app/api/resume/extract` supports both in-memory new PDF
  uploads and existing stored resumes downloaded from InsForge Storage (`resumes` bucket).
- Extracted profile data smart-merges into client `ProfileFormState` without
  overwriting untouched or session-locked fields, displaying an informative review
  banner (`border-accent/30 bg-accent/10 text-accent`) prior to manual saving.
- Client-side extraction error handling in `ProfileForm.tsx` reads responses as text
  before parsing JSON, ensuring graceful UI feedback rather than console syntax crashes.
- Feature 08 implements server-side Resume PDF Generation from Profile:
  - Added `@react-pdf/renderer` to dependencies and `next.config.ts` under `serverExternalPackages`.
  - Created `generatePolishedResumeData` in `lib/ai.ts` using Google Gemini (`gemini-flash-latest` with fallback `gemini-2.5-flash-lite`) to produce professional executive summaries, action-verb achievement bullets, and curated skill sets.
  - Implemented `components/resume/ResumeDocument.tsx` with single-page executive layout, Helvetica typography, and subtle brand accents.
  - Created `POST /api/resume/generate` endpoint rendering PDF to buffer with `renderToBuffer()`, uploading to InsForge Storage (`resumes/{user_id}/resume.pdf`), saving keys/URLs to `profiles`, and cleaning up obsolete versions.
  - Wired "Generate Resume from Profile" button in `components/profile/ResumePanel.tsx` with spinner loading state and user notification feedback in `components/profile/ProfileForm.tsx`.
- Feature 09 implements Find Jobs Page — Full UI:
  - Reusable layout tokens and UI components built under `components/find-jobs/`: `SearchControls`, `JobFilters`, `JobsTable`, `MatchScoreBar`, `JobsPagination`, `FindJobsContent`, and `mockData`.
  - Installed `lucide-react` (approved dependency) for clean iconography (`Search`, `Sparkles`, `Building2`, `ChevronDown`).
  - Implemented client-side filtering (text search for company/role, match score high/low threshold via `MATCH_THRESHOLD = 70`, and sorting by score/newest/oldest) with full numerical pagination (6 items/page).
  - Protected `app/find-jobs/page.tsx` server-side via `requireAuthenticatedUser()` with `await connection()`.
  - Imprinted visual patterns into `context/ui-registry.md`.
- Feature 10 implements Adzuna Job Discovery and AI Matching:
  - Installed `posthog-node` and implemented server-side tracking in `lib/posthog-server.ts`.
  - Implemented Adzuna API client in `lib/adzuna.ts` with country auto-detection and mandatory `category=it-jobs`.
  - Created AI matching logic in `agent/matcher.ts` utilizing Gemini with fallbacks via OpenAI-compatible endpoints to compute 0-100 scores, match reasoning, and skill overlap.
  - Implemented agent orchestrator in `agent/adzuna.ts` to manage concurrent scoring and graceful degradation.
  - Built `POST /api/agent/find` route handler: authenticates user, verifies complete profile, records `agent_runs` and `agent_logs`, persists discovered jobs into InsForge database (`jobs` table), and dispatches PostHog events (`job_search_started`, `job_found`).
  - Wired `SearchControls.tsx` and `FindJobsContent.tsx` with dynamic loading states, error handling, live search triggers, and dynamic success banners while maintaining client-side filter/sort controls.
- Feature 11 implements database-backed Filter + Sort + Pagination:
  - `app/find-jobs/page.tsx` (Server Component) fetches user's saved jobs from InsForge `jobs` table ordered by `found_at` descending and passes `initialJobs` into `FindJobsContent`.
  - `FindJobsContent.tsx` accepts `initialJobs`, manages local job state, and deduplicates/merges newly found jobs from search runs with existing records.
  - Updated pagination page size from 6 to 20 jobs/page (`JOBS_PER_PAGE = 20`) as specified in the build plan.
  - Filtering by match score (All Matches, High Match $\ge 70$, Low Match $< 70$) and text search (case-insensitive across company and role) reactively filter the database records.
  - Sorting options (Match Score descending with timestamp tie-breaker, Newest descending, Oldest ascending) apply across all matched records.
  - Current page automatically resets to 1 whenever search text, match filter, or sort options change, and clamps safely to `Math.min(currentPage, Math.max(totalPages, 1))`.
- Feature 12 implements Job Details Page — Full UI (`app/find-jobs/[id]/page.tsx`):
  - Created dynamic Server Component route in `app/find-jobs/[id]/page.tsx` with `await requireAuthenticatedUser()`, dynamic params resolution (`await params`), and InsForge server database query with user ownership enforcement.
  - Built modular presentational components under `components/job-details/`:
    - `JobHeader.tsx`: company placeholder icon, job title, company name, green match score badge (`bg-success-lightest text-success`), and external "View Job Post" outline action.
    - `JobInfoCards.tsx`: 4-column metric cards for Salary Est., Location, Job Type, and relative Date Found with semantic color badges.
    - `MatchReasoningCard.tsx`: GPT-4o match reasoning narrative with sparkles badge and clean typography.
    - `SkillsComparisonCard.tsx`: structured skills breakdown comparing "You have" (green checkmark badges) vs. "Gap skills" (purple cross badges).
    - `JobDescriptionCard.tsx`: formatted job description text and structured lists.
    - `CompanyResearchCard.tsx`: header with "Research Company" CTA and empty state prompt prepared for Feature 13 integration.
    - `ApplyNowButton.tsx`: full-width solid accent CTA linking to the verified external application URL in a secure new tab.
  - Updated `components/find-jobs/JobsTable.tsx` so table rows and job titles link directly to `/find-jobs/[id]`.
  - Type-checked (`npx tsc --noEmit`), linted (`npm run lint`), and verified with Next.js production build (`npx next build --webpack`) across all 18 routes with 0 errors.
- Feature 13 implements the Company Research Agent:
  - Added Browserbase cloud fetching via `browserbase.fetch({ apiKey, url })` for reliable, anti-bot-bypassing HTML extraction with direct company URL derivation and fallback.
  - Multi-tiered AI dossier synthesis (`agent/research.ts`) with dual OpenRouter free models (`openrouter/free`, `nvidia/nemotron-3.5-lightning:free`) and Google Gemini fallback (`gemini-2.5-flash`).
  - Implemented 9 structured intelligence sections in `components/job-details/CompanyResearchCard.tsx`: Company Overview, Tech Stack, Why This Role Exists, Strategic Edge, Skill Gaps & Framing, Culture & Values, Interview Prep, Smart Questions, and Researched Sources.
  - Authenticated route handler at `POST /api/agent/research` persisting to `jobs.company_research` and dispatching `company_researched` PostHog events.
- Feature 14 implements Dashboard Page — Full UI (Mock Data):
  - Created complete dashboard page at `app/dashboard/page.tsx` with `await connection()`, authentication verification, and dynamic profile completion detection.
  - Enhanced `components/layout/Navbar.tsx` with Lucide iconography (`LayoutGrid`, `Search`, `User`) and active tab indicator matching the delivered visual mockup.
  - Built `components/dashboard/IncompleteProfileBanner.tsx`: dismissible alert notification prompting users to finish uploading resumes and setting job preferences.
  - Built `components/dashboard/StatsBar.tsx`: 4 metric cards ("Total Jobs Found" `284` `+12%`, "Avg. Match Rate" `82%` `+3%`, "Companies Researched" `35`, "Jobs This Week" `28`) with semantic styling and trend pills.
  - Built `components/dashboard/RecentActivity.tsx`: 5-item vertical timeline with colored status dots (purple, blue, green) and continuous connecting border.
  - Built `components/dashboard/CompanyResearchChart.tsx`: responsive weekly bar chart (Mon-Sun, 0-12 scale) with rounded bars and dotted gridlines.
  - Built `components/dashboard/JobsOverTimeChart.tsx`: responsive area spline curve (Mon-Sun, 0-100 scale) with smooth cubic Bézier interpolation and accent gradient fill.
  - Built `components/dashboard/MatchScoreDistributionChart.tsx`: responsive 5-bucket distribution bar chart (50-60% through 90-100%) with emerald/success bars.
  - Verified with 0 TypeScript errors (`npx tsc --noEmit`), 0 ESLint warnings (`npm run lint`), and complete 19-route production build (`npx next build --webpack`).
- Feature 15 wires the dashboard stat cards to owner-scoped `jobs` data:
  - `app/dashboard/page.tsx` selects only `match_score`, `company_research`, and `found_at` for the authenticated user.
  - Total jobs, rounded average match score, researched-company count, and seven-day job count are derived on the server.
  - `StatsBar` no longer falls back to mock values or displays mock trend percentages.
  - Verified with 0 TypeScript errors, 0 ESLint errors, and a successful 19-route production build.
- Feature 16 replaces the dashboard mock activity feed with owner-scoped real data:
  - `app/dashboard/page.tsx` loads completed `agent_runs` and researched `jobs` for the authenticated user.
  - Completed searches and persisted company dossiers are merged, sorted by timestamp, and limited to 10 entries.
  - `RecentActivity` displays relative timestamps, search/research dot colors, and a minimal empty state.
- Feature 17 replaces dashboard chart mocks with owner-scoped PostHog HogQL data:
  - `lib/posthog-analytics.ts` queries job-found events for the 30-day trend and match-score buckets.
  - It queries company-researched events for the 7-day activity chart.
  - The chart components have no mock defaults and show empty states when no events exist.
- AI and route hardening completed after the Feature 15 implementation:
  - Retired `gemini-2.5-pro` overrides are ignored in matcher, extraction, and resume AI helpers.
  - Adzuna job scoring runs sequentially with pacing to reduce Gemini free-tier quota exhaustion.
  - Invalid job detail and company research API IDs are rejected before UUID database queries.
  - Company research dossier sources are filtered to valid HTTP(S) URLs before rendering as outbound links.

---

## Notes

- Tailwind CSS 4.3.3 uses the CSS-first `@theme` setup in `app/globals.css`; no Tailwind config file is needed.
- Global design tokens and Inter font setup are configured before feature UI work begins.
- Homepage UI is componentized under `components/layout/` and `components/homepage/`; `app/page.tsx` remains a composition route.
