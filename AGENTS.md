<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Read Before Anything Else

Read in this exact order before any implementation:

1. context/project-overview.md
2. context/architecture.md
3. context/ui-tokens.md
4. context/ui-rules.md
5. context/ui-registry.md
6. context/code-standards.md
7. context/library-docs.md
8. context/build-plan.md
9. context/progress-tracker.md

## Rules That Never Change

- Never use hardcoded hex values or raw Tailwind color classes
- Update `progress-tracker.md` and `ui-registry.md` after every feature
- Before any third party library — load its installed skill first,
  then read `context/library-docs.md` for project-specific rules
- If the same problem persists after one corrective prompt —
  stop immediately and run /recover

## InsForge SDK & MCP App Development

InsForge is the backend-as-a-service for this project. It provides PostgreSQL
through PostgREST, email/password and Google/GitHub OAuth, file storage,
OpenRouter-compatible AI access, serverless functions, and realtime WebSocket
pub/sub. The InsForge MCP server is configured globally for Codex.

Never place an InsForge admin API key, service credential, anon key, or other
secret in a tracked file, browser-only code, prompt, or log.

### Critical Setup Order

For a new InsForge app, follow these steps in order:

1. Use InsForge MCP `download-template` before manually scaffolding. It creates
   a starter with the backend URL and anon key pre-configured. Before copying a
   template into an existing directory, confirm it will not overwrite work.
2. Before writing or editing InsForge code, call `fetch-docs` with
   `docType: "instructions"`. Treat the current MCP result as authoritative,
   rather than relying on remembered SDK APIs or examples.
3. Follow this repository's third-party-library rule, then install the current
   TypeScript SDK when it is not already installed:

   ```bash
   npm install @insforge/sdk@latest
   ```

4. Create the SDK client with the backend URL and an approved, configured anon
   key. The backend URL is `https://hwnydtj7.ap-southeast.insforge.app`.

   ```ts
   import { createClient } from '@insforge/sdk'

   const client = createClient({
     baseUrl: 'https://hwnydtj7.ap-southeast.insforge.app',
     anonKey: '<configured-anon-key>',
   })
   ```

For Swift, Kotlin, or direct HTTP work, fetch the matching `fetch-sdk-docs`
documentation rather than adapting TypeScript examples by memory.

### Required Documentation Before Each Feature

Fetch the documentation for the feature being changed immediately before
implementation. Use one of these tools:

- `fetch-docs`: `auth-sdk`, `db-sdk`, `storage-sdk`, `functions-sdk`,
  `ai-integration-sdk`, `real-time`, or `deployment`.
- `fetch-sdk-docs`: choose `sdkFeature` from `auth`, `db`, `storage`,
  `functions`, `ai`, or `realtime`, plus `sdkLanguage` from `typescript`,
  `swift`, `kotlin`, or `rest-api`.

For custom authentication screens, use the auth SDK guidance. Use the
framework-specific authentication-component documentation only when building
with the supplied auth UI components. Re-fetch documentation when changing
InsForge feature areas.

### SDK for App Logic; MCP for Infrastructure

Use the **SDK** in the application for:

- Authentication: registration, login, logout, and profile work.
- Database CRUD: select, insert, update, and delete.
- Storage upload and download.
- Serverless function invocation.
- Realtime subscriptions and client events.
- AI integrations through the provisioned OpenRouter-compatible access.

Use **MCP tools** for infrastructure and administration:

- Project templates and backend metadata.
- Schema inspection and database management (`get-table-schema`,
  `run-raw-sql`).
- Bucket management.
- Function creation, updates, deletion, and log inspection.
- Frontend deployment.

State-changing MCP actions such as raw SQL, resource deletion, and deployment
require explicit user authorization unless the task already clearly requests
that exact action.

### Platform Rules and Constraints

- SDK operations return `{ data, error }`; handle both values explicitly.
- Database inserts require an array, even for one row: `insert([{ ... }])`.
- Serverless functions use one endpoint and do not support nested route paths.
- Upload file contents to storage buckets and store resulting URLs in database
  records instead of storing files in database rows.
- Make AI calls from server-side code only. Use the provisioned OpenRouter key
  with the OpenAI-compatible base URL `https://openrouter.ai/api/v1`.
- InsForge templates require Tailwind CSS 3.4. Do not upgrade to Tailwind v4
  unless the freshly fetched InsForge documentation explicitly supports it.

## Available Skills

- `/architect` — before any complex feature. Think before building.
- `/imprint` — after any new UI component. Capture patterns.
- `/review` — before demo or when something feels off.
- `/recover` — when something breaks after one failed correction.
- `/remember save` — when a feature spans multiple sessions.
- `/remember restore` — when returning after a multi-session feature.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

<!-- INSFORGE:START -->
## InsForge backend

This project uses [InsForge](https://insforge.dev): an all-in-one, open-source Postgres-based backend (BaaS) that gives this app a database, authentication, file storage, edge functions, realtime, an AI model gateway, and payments through one platform.

- **Project:** **job_pilot** (API base `https://hwnydtj7.ap-southeast.insforge.app`)
- **Skills:** these InsForge skills are installed for supported coding agents. Reach for them before implementing any InsForge feature instead of guessing the API:
  - `insforge`: app code with the `@insforge/sdk` client (database CRUD, auth, storage, edge functions, realtime, AI, email, and Stripe payments).
  - `insforge-cli`: backend and infrastructure via the `insforge` CLI (projects, SQL, migrations, RLS policies, storage buckets, functions, secrets, payment setup, schedules, deploys).
  - `insforge-debug`: diagnosing failures (SDK/HTTP errors, RLS denials, auth and OAuth issues) and running security or performance audits.
  - `insforge-integrations`: wiring external auth providers (Clerk, Auth0, WorkOS, Better Auth, etc.) for JWT-based RLS, or the OKX x402 payment facilitator.
  - `find-skills`: discovering additional skills on demand.
- **Credentials:** app code reads keys from `.env.local`; the CLI reads `.insforge/project.json`. Never hardcode or commit keys.

Key patterns:

- Database inserts take an array: `insert([{ ... }])`.
- Reference users with `auth.users(id)`; use `auth.uid()` in RLS policies.
- For storage uploads, persist both the returned `url` and `key`.
<!-- INSFORGE:END -->
