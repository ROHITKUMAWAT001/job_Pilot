# JobPilot

<p align="center">
  <img src="./public/logo.png" alt="JobPilot" height="64">
</p>

<p align="center">
  An authenticated job-search workspace for discovering roles, comparing match scores, researching companies, and generating a resume.
</p>

<p align="center">
  <a href="#architecture"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white"></a>
  <a href="#technology-stack"><img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827"></a>
  <a href="#technology-stack"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white"></a>
  <a href="#database"><img alt="InsForge" src="https://img.shields.io/badge/InsForge-Postgres-4F46E5"></a>
  <a href="#technology-stack"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss&logoColor=white"></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#preview">Preview</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#api-routes">API Routes</a> ·
  <a href="#database">Database</a>
</p>

---

## Overview

JobPilot combines job discovery, profile-based AI scoring, company research, resume extraction, resume generation, and an authenticated dashboard in one Next.js application.

**Core workflows**

- Google and GitHub OAuth through InsForge
- Search IT jobs through Adzuna
- Score discovered roles against the user's persisted profile
- Persist job records and agent run state in InsForge Postgres
- Research a company's public website and generate a structured candidate briefing
- Extract profile fields from a PDF resume
- Generate a PDF resume from the user's profile
- Display owner-scoped dashboard statistics, activity, and PostHog analytics

## Preview

The repository includes real interface assets for the dashboard, job list, and agent activity.

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Dashboard</strong><br>
      <img src="./public/images/dashboard-demo.png" alt="JobPilot dashboard preview">
    </td>
    <td width="50%" align="center">
      <strong>Job Discovery</strong><br>
      <img src="./public/images/jobs-lists.png" alt="JobPilot job list preview">
    </td>
  </tr>
</table>

<p align="center">
  <img src="./public/images/agnet-log.png" alt="JobPilot agent activity preview" width="72%">
</p>

## Key Capabilities

| Area | Implementation |
|---|---|
| Authentication | InsForge Google/GitHub OAuth, server-owned SSR sessions, protected Proxy routes |
| Job discovery | Adzuna IT-job searches with country detection and profile-based match scoring |
| Profile | Structured profile editor, completion state, resume upload, and private resume retrieval |
| Resume AI | PDF text extraction and PDF resume generation through an OpenAI-compatible AI client |
| Company research | Browserbase-backed public-page retrieval, multi-page extraction, and AI dossier synthesis |
| Dashboard | Real owner-scoped totals, averages, activity feed, and PostHog chart data |
| Analytics | Server-side PostHog HogQL queries for job, match-score, and research events |

## Architecture

```mermaid
flowchart LR
  U[User] --> N[Next.js App Router]
  N --> P[Proxy Session Guard]
  P -->|valid session| D[Protected Pages]

  D --> INS[InsForge SDK SSR]
  INS --> AUTH[InsForge Auth]
  INS --> DB[(InsForge Postgres)]
  INS --> ST[(Private Resume Storage)]

  D --> API[Server Route Handlers]
  API --> ADZ[Adzuna API]
  API --> AI[OpenAI-Compatible AI]
  API --> BB[Browserbase]
  API --> PH[PostHog]

  ADZ --> SCORE[Profile Matching]
  BB --> DOS[Company Dossier]
  SCORE --> DB
  DOS --> DB
  ST --> PDF[Resume PDF Generation]
```

### Request flow

```mermaid
sequenceDiagram
  participant User
  participant App as Next.js
  participant Ins as InsForge
  participant Adzuna
  participant AI
  participant PostHog

  User->>App: Complete profile and search jobs
  App->>Ins: Authenticate user and load profile
  Ins-->>App: User and profile state
  App->>Ins: Create agent_runs record
  App->>Adzuna: Search IT jobs
  Adzuna-->>App: Job listings
  App->>AI: Score each job against profile
  AI-->>App: Score, reasoning, matched and missing skills
  App->>Ins: Persist jobs
  App->>PostHog: Capture job_found events
  App-->>User: Display discovered jobs
```

### Company research flow

```mermaid
flowchart TD
  J[Job Detail] --> R[POST /api/agent/research]
  R --> V[Validate authenticated job owner]
  V --> L[Load job and profile]
  L --> URL[Resolve employer URL]
  URL --> WB[Browserbase HTML retrieval]
  WB --> EX[Extract homepage and subpages]
  EX --> AI[AI dossier synthesis]
  L --> AI
  AI --> DB[(jobs.company_research)]
  AI --> PH[PostHog company_researched]
  DB --> C[Structured dossier UI]
```

## Technology Stack

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,nodejs" alt="Next.js React TypeScript Tailwind Node.js">
</p>

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16 App Router | Pages, route handlers, server components, Proxy |
| UI | React 19, TypeScript strict | Interactive and server-rendered interfaces |
| Styling | Tailwind CSS 4, CSS custom properties | Design tokens and responsive layouts |
| Backend | InsForge SDK/SSR | Auth, Postgres, private storage |
| Database | InsForge Postgres | Profiles, agent runs, jobs, and agent logs |
| Job source | Adzuna API | IT job discovery |
| AI | OpenAI-compatible API, OpenRouter fallback | Matching, extraction, PDF content, and research |
| Web retrieval | Browserbase SDK | Company public-page retrieval |
| Analytics | PostHog JS and Node | Identity, event capture, and server-side query |
| PDF | `@react-pdf/renderer`, `pdf-parse` | Resume rendering and text extraction |

## Project Structure

```text
app/
  page.tsx                 Public landing page
  dashboard/               Authenticated dashboard
  find-jobs/               Job search and job detail routes
  profile/                 Profile and resume management
  api/                     Agent, resume, and auth route handlers
  callback/                OAuth callback exchange

agent/
  adzuna.ts                Job discovery orchestration
  matcher.ts               Profile-to-job scoring
  research.ts              Company research and dossier synthesis
  extractor.ts             Structured job description extraction

components/
  dashboard/               Dashboard cards and chart components
  find-jobs/              Search, filtering, table, and pagination
  job-details/             Job and company research presentation
  profile/                 Profile editor and resume controls
  layout/                  Navbar, footer, logo, and session UI

lib/
  insforge-server.ts       Authenticated SSR InsForge client
  ai.ts                    OpenAI-compatible AI client helpers
  adzuna.ts                Adzuna API client
  browserbase.ts           Browserbase session helper
  posthog-server.ts        PostHog Node event client
  posthog-analytics.ts     Server-side HogQL dashboard queries

migrations/
  20261115194605_foundation-schema.sql
  20261116201043_profile-completion.sql
  20261117124714_resume-storage-key.sql

public/images/
  dashboard-demo.png
  jobs-lists.png
  agnet-log.png
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- An InsForge project
- Credentials for the integrations you intend to use

### Install

```bash
git clone https://github.com/ROHITKUMAWAT001/job_Pilot.x_1.git
cd job_Pilot.x_1
npm install
npm run dev
```

Open `http://localhost:3000`.

The repository does not currently include a checked-in `.env.local.example`. Create `.env.local` from the environment table below.

## Environment Configuration

| Variable | Required | Used by |
|---|---:|---|
| `NEXT_PUBLIC_INSFORGE_URL` | Yes | Browser and SSR InsForge clients |
| `NEXT_PUBLIC_INSFORGE_ANON_KEY` | Yes | Browser and SSR InsForge clients |
| `ADZUNA_APP_ID` | Job search | Adzuna discovery |
| `ADZUNA_APP_KEY` | Job search | Adzuna discovery |
| `AI_API_KEY` | AI matching/extraction | OpenAI-compatible provider |
| `AI_API_AI_API_KEY` | Optional alias | Alternate AI API key configuration |
| `AI_BASE_URL` | Optional | Custom OpenAI-compatible provider base URL |
| `AI_MODEL` | Optional | Primary AI model override |
| `AI_FALLBACK_MODEL` | Optional | Fallback AI model override |
| `OPENAI_API_KEY` | Optional fallback | Matching, extraction, and generation |
| `OPENROUTER_API_KEY` | Research | OpenRouter dossier synthesis |
| `OPENROUTER_BASE_URL` | Optional | OpenRouter API base URL |
| `OPENROUTER_MODEL` | Optional | Primary research model |
| `OPENROUTER_FALLBACK_MODEL` | Optional | Research fallback model |
| `BROWSERBASE_API_KEY` | Research | Browserbase retrieval |
| `BROWSERBASE_PROJECT_ID` | Research | Browserbase project |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | Analytics | Browser capture and server event capture |
| `NEXT_PUBLIC_POSTHOG_KEY` | Optional alias | Server event capture fallback |
| `NEXT_PUBLIC_POSTHOG_HOST` | Analytics | PostHog client and API host |
| `POSTHOG_PROJECT_ID` | Dashboard queries | PostHog HogQL project scope |
| `POSTHOG_PERSONAL_API_KEY` | Dashboard queries | Server-side HogQL read access |
| `NEXT_PUBLIC_APP_URL` | Optional | HTTP-Referer header for OpenRouter requests |

Never commit `.env.local` or expose server-only personal API keys through `NEXT_PUBLIC_` variables.

## Usage

1. Sign in with Google or GitHub.
2. Complete the profile and upload a resume.
3. Open **Find Jobs**.
4. Enter a job title and location.
5. Review match scores, matched skills, and missing skills.
6. Open a job detail page and run company research.
7. Review the dossier and open the external application URL.
8. Use the dashboard to review real stats, activity, and analytics.

## API Routes

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/auth/google` | Begin Google OAuth |
| `GET` | `/api/auth/github` | Begin GitHub OAuth |
| `GET` | `/callback` | Complete OAuth code exchange |
| `POST` | `/api/auth/logout` | Sign out and clear server session |
| `POST` | `/api/auth/refresh` | Refresh the InsForge session |
| `POST` | `/api/agent/find` | Discover and persist scored jobs |
| `POST` | `/api/agent/research` | Generate and persist company research |
| `POST` | `/api/resume/extract` | Extract profile fields from PDF |
| `POST` | `/api/resume/generate` | Generate and store a PDF resume |
| `GET` | `/api/resume/view` | Stream the user's private resume |

Protected application routes:

- `/dashboard`
- `/find-jobs`
- `/find-jobs/[id]`
- `/profile`

## Database

The foundation migration creates four owner-scoped application tables and RLS-aware indexes.

```mermaid
erDiagram
  PROFILES ||--o{ AGENT_RUNS : owns
  AGENT_RUNS ||--o{ JOBS : discovers
  AGENT_RUNS ||--o{ AGENT_LOGS : records
  JOBS ||--o| AGENT_LOGS : may_reference

  PROFILES {
    uuid id PK
    text full_name
    text email
    text[] skills
    jsonb work_experience
    boolean is_complete
    text resume_pdf_key
  }

  AGENT_RUNS {
    uuid id PK
    uuid user_id FK
    text status
    text job_title_searched
    integer jobs_found
    timestamptz completed_at
  }

  JOBS {
    uuid id PK
    uuid user_id FK
    uuid run_id FK
    text title
    text company
    integer match_score
    jsonb company_research
  }

  AGENT_LOGS {
    uuid id PK
    uuid user_id FK
    uuid run_id FK
    uuid job_id FK
    text message
    text level
  }
```

Additional migrations add profile completion percentages and the private resume storage key.

## Deployment

The application is a Next.js server application, not a static export.

1. Provision the InsForge project and apply the SQL migrations.
2. Create the private `resumes` storage bucket with owner-only access.
3. Configure Google and GitHub OAuth redirect allowlists.
4. Set server and public environment variables in the deployment environment.
5. Deploy with the Node.js runtime.
6. Run the production build before deployment.

```bash
npm run lint
npx tsc --noEmit
npx next build --webpack
npm run start
```

A `vercel.json` is not included in this repository, and no deployment target is claimed here without project credentials.

## Testing and Quality

No test runner or test files are currently included. The verified repository checks are:

```bash
npm run lint
npx tsc --noEmit
npx next build --webpack
```

Before adding a new workflow, use these checks to verify Route Handler output, SSR cache behavior, authentication, and owner-scoped queries.

## Roadmap

All 17 build-plan features are implemented. No additional roadmap commitments are stored in the repository.

## Contributing

1. Create a focused branch.
2. Read `context/code-standards.md` and `context/architecture.md`.
3. Make one feature-complete change.
4. Run lint, TypeScript, and the production build.
5. Avoid secrets and unrelated refactors.

## License

No license file is currently present in the repository. License terms are therefore unspecified.

## Acknowledgements

- [Next.js](https://nextjs.org/)
- [InsForge](https://insforge.dev/)
- [Adzuna](https://developer.adzuna.com/)
- [Browserbase](https://www.browserbase.com/)
- [PostHog](https://posthog.com/)
