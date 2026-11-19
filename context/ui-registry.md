# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Homepage

Files: `app/page.tsx`, `components/layout/Logo.tsx`, `components/layout/Navbar.tsx`, `components/layout/Footer.tsx`, `components/homepage/ActionButtons.tsx`, `components/homepage/Hero.tsx`, `components/homepage/ProductPreview.tsx`, `components/homepage/FeatureSection.tsx`, `components/homepage/Testimonial.tsx`, `components/homepage/FinalCta.tsx`
Last updated: 2026-11-13

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, `bg-surface-secondary`, `bg-accent-muted` |
| Border           | `border-border`, `border-b`, `border-x`, `divide-border` |
| Border radius    | `rounded-md` for buttons, `rounded-xl` for image frames |
| Text — primary   | `text-text-primary`, `text-text-slate`, `text-text-darkest` |
| Text — secondary | `text-text-secondary`, `text-text-muted` |
| Spacing          | `px-6`, `py-20`, `p-8`, `md:p-14`, `gap-2`, `gap-7` |
| Hover state      | `hover:bg-surface-secondary`, `hover:bg-overlay-dark`, `hover:text-accent` |
| Shadow           | `shadow-sm` for feature frames, `shadow-lg` for product preview |
| Accent usage     | `text-accent`, `bg-accent-muted`, `border-accent`, `text-success` |

**Pattern notes:**
The homepage uses white content sections separated by the default border token.
Primary actions use the dark overlay token, secondary actions use a bordered white
surface, and supplied product images stay inside rounded bordered frames.
The shared logo uses the complete `/logo.png` wordmark asset without a duplicate
text label.
The logo is a shared landing-page link to `/`; clicking it from protected navbar
pages does not replace or bypass that destination with dashboard navigation.
Landing-page authentication presentation:
- Signed out: auth CTA, login-based hero/final CTAs.
- Signed in: logout action, dashboard/find-jobs destinations, and member-oriented
  hero/final copy.

### Homepage component composition

| Component | File | Responsibility |
| --------- | ---- | -------------- |
| `Logo` | `components/layout/Logo.tsx` | Shared brand mark and wordmark link |
| `Navbar` | `components/layout/Navbar.tsx` | Top navigation and primary auth CTA |
| `Footer` | `components/layout/Footer.tsx` | Footer navigation and shared logo |
| `ActionButtons` | `components/homepage/ActionButtons.tsx` | Reusable primary and secondary CTA pair |
| `Hero` | `components/homepage/Hero.tsx` | Homepage introduction and first CTA |
| `ProductPreview` | `components/homepage/ProductPreview.tsx` | Dashboard product image frame |
| `FeatureSection` | `components/homepage/FeatureSection.tsx` | Typed alternating image/content feature layout |
| `Testimonial` | `components/homepage/Testimonial.tsx` | Customer quote and attribution |
| `FinalCta` | `components/homepage/FinalCta.tsx` | Closing CTA section |

`FeatureSection` is data-driven through `components/homepage/data.ts`; visual
variants are limited to the registered accent and image-side options.

### Authentication

Files: `app/(auth)/login/page.tsx`, `components/auth/LoginCard.tsx`, `components/auth/ProtectedPlaceholder.tsx`, `components/layout/Navbar.tsx`, `components/layout/LogoutButton.tsx`, `components/layout/AuthenticatedPostHog.tsx`
Last updated: 2026-11-15

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` for the page, `bg-surface-secondary` for the story panel, `bg-surface` for the provider panel |
| Border           | `border border-border` for the frame, badge, error state, and provider actions |
| Border radius    | `rounded-xl` for the split frame, `rounded-full` for the security badge, `rounded-md` for OAuth actions and error state |
| Text — primary   | `text-text-primary`, `text-surface` on the sign-out control |
| Text — secondary | `text-text-secondary`, `text-text-muted` for trust messaging, `text-error` for logout failure |
| Spacing          | `p-4 md:p-8` around the frame, `p-8 md:p-10` for the story panel, `p-8 md:p-12` for the provider panel, `space-y-6`, `gap-2` in navbar actions |
| Hover state      | `hover:bg-surface-secondary` on OAuth actions, `hover:bg-overlay-dark` on sign out |
| Shadow           | `shadow-sm` |
| Accent usage     | `text-accent` for the login eyebrow |

**Pattern notes:**
The desktop login uses the shared 64px top navbar above a single bordered split
frame: an explanatory neutral story panel on the left and a restrained provider
panel on the right. On narrow screens the panels stack. Authentication actions
stay full-width secondary buttons, and OAuth failures use a human-readable
secondary-surface message. Protected placeholders use the same shared navbar
and standard white card surface until their full feature UI is built. The
navbar hides its auth CTA on login and shows the shared sign-out action on
protected pages. Sign out uses the existing dark-overlay primary action style,
with a compact inline error message and a disabled loading state. On successful
logout, the client resets its identified analytics state and uses Next.js router
replacement to return to the login page without leaving a protected page in
browser history.
`AuthenticatedPostHog` reads the server session behind the root layout's
Suspense boundary and renders the existing client-side identification component
only for signed-in users.

### Profile Page

Files: `app/profile/page.tsx`, `components/profile/ProfileForm.tsx`, `components/profile/CompletionIndicator.tsx`, `components/profile/ConnectedAccounts.tsx`, `components/profile/ResumePanel.tsx`
Last updated: 2026-11-17

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` page, `bg-surface` cards, `bg-surface-secondary` upload and experience surfaces |
| Border           | `border-border` cards and fields, `border-border-muted` upload drop zone |
| Border radius    | `rounded-xl` cards and drop zone, `rounded-md` fields/buttons, `rounded-sm` missing tags |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary`, `text-text-muted` placeholders |
| Spacing          | `px-4 sm:px-6`, `py-6 sm:py-8`, `p-6`, `gap-4`, `space-y-5` |
| Hover state      | `hover:border-accent`, `hover:bg-surface-secondary`, `hover:bg-accent-dark` |
| Shadow           | `shadow-sm` on cards and upload controls |
| Accent usage     | `bg-accent` primary actions, `text-accent` links and upload icon |

**Pattern notes:**
The profile page is a centered, responsive stack of white cards. The completion
indicator derives its percentage and missing tags from local form state. The
resume drop zone accepts only PDF selection locally, while the profile editor
supports skill and industry tags, up to three experience rows, and responsive
two-column form fields. Profile saves run through the authenticated Feature 06
Server Action; resume generation remains pending for Feature 08.

The connected accounts card uses `bg-linkedin-light` and `text-linkedin` for
the LinkedIn mark, with `bg-linkedin` and `text-linkedin-foreground` reserved
for its primary connection action. The button is intentionally visual-only
until an approved LinkedIn integration flow exists.

Resume panels show a dedicated “View uploaded resume” secondary action after
upload and reload, including while a replacement is selected. The action opens
the authenticated resume viewer in a new tab; it does not expose the private
storage URL directly. File selection is kept separate from opening the
persisted resume so the filename/status text never launches the file picker.
File validation errors stay inside the resume card, using the same muted
helper/error text pattern as profile fields.

Profile selects use an explicit disabled `Select ...` placeholder followed by
named options. Empty selection values remain blank until the user chooses an
option, preventing example defaults from being mistaken for saved data. The
completion attention card is hidden when the derived profile completion reaches
100%.

Validation feedback is rendered beneath the affected input or select with
`aria-invalid`, while general alerts remain reserved for save or load failures.
Indian mobile validation accepts a 10-digit local number or the same number
with an optional `+91` prefix.

On an invalid save attempt, the form smoothly scrolls to and focuses the first
invalid control. Successful saves use a compact inline status message and
change the primary action label to `Saved` until the user edits the form again.
Required-field completion and missing-field tags are derived from the same
normalized section rules, so whitespace-only values never count as complete.

Resume extraction provides an "Extract from Resume" button in the resume panel
when a file is selected or already stored (`flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60`).
During extraction, an inline SVG spinner (`h-3.5 w-3.5 animate-spin`) is shown with
disabled button state. Extracted profile data smart-merges into form state
and displays a prominent review banner (`border-accent/30 bg-accent/10 text-accent`)
above the form, keeping the session email locked and resetting save state to idle
for immediate user review before saving. Client errors use the standard `text-error bg-error-light border-error/20`
alert pattern.

Resume generation provides a dedicated "Generate Resume from Profile" primary action
in the bottom section of the resume panel (`flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-medium text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60`).
During generation, the button displays an inline spinner with "Generating Resume..." and disables inputs.
On completion, the panel immediately activates the resume action (labeled dynamically as "View new resume" when generated from profile, or "View uploaded resume" when uploaded from file) linking to `/api/resume/view`
and presents a success alert above the form. The underlying PDF is generated server-side using
`@react-pdf/renderer` in `components/resume/ResumeDocument.tsx` with an executive single-page layout,
Helvetica typography, and subtle brand accents (`#5E4CFF`).

### Connected Accounts

File: `components/profile/ConnectedAccounts.tsx`
Last updated: 2026-11-16

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, `bg-linkedin-light` for the brand mark |
| Border           | `border-border` |
| Border radius    | `rounded-xl` card, `rounded-md` mark and action |
| Text — primary   | `text-text-primary` |
| Text — secondary | `text-text-secondary`, `text-text-muted` |
| Spacing          | `p-6`, `p-3 sm:p-4`, `mt-4`, `gap-3`, `gap-4` |
| Hover state      | `hover:bg-info-dark`, focus ring using `ring-linkedin` |
| Shadow           | `shadow-sm` on the outer card |
| Accent usage     | `bg-linkedin`, `text-linkedin`, `text-linkedin-foreground` |

**Pattern notes:**
Connected account cards use the same white rounded card surface as profile
sections. Brand-specific colors are limited to the provider mark and primary
action; the current LinkedIn action remains visual-only until its integration
flow is implemented.

### Find Jobs Page

Files: `app/find-jobs/page.tsx`, `components/find-jobs/SearchControls.tsx`, `components/find-jobs/JobFilters.tsx`, `components/find-jobs/JobsTable.tsx`, `components/find-jobs/MatchScoreBar.tsx`, `components/find-jobs/JobsPagination.tsx`, `components/find-jobs/FindJobsContent.tsx`
Last updated: 2026-11-19

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` for page, `bg-surface` for cards, `bg-surface-secondary` for hover rows, `bg-surface-tertiary` for company icon container, `bg-success-lightest` for success banner, `bg-error/5` for error banner, `bg-info-lightest` / `bg-accent-muted` for source badges |
| Border           | `border-border` for cards, inputs, buttons, and table rows; `border-error/20` for error banner |
| Border radius    | `rounded-xl` for cards, `rounded-lg` for inputs, selects, error/success banners, and pagination buttons, `rounded-full` for source badges and match score progress track |
| Text — primary   | `text-text-primary` for job titles, company names, pagination numbers, and inputs |
| Text — secondary | `text-text-secondary` for uppercase field labels and table column headers, `text-text-muted` for icons, timestamps, empty state, and placeholders; `text-error` for search errors |
| Spacing          | `px-4 sm:px-6 py-6 sm:py-8` for outer container, `p-6` for cards, `space-y-6` between sections, `gap-4` for controls, `py-4 pr-4` for table cells |
| Hover state      | `hover:bg-surface-secondary` for table rows and secondary buttons, `hover:bg-accent-dark` for primary CTA, `focus:ring-1 focus:ring-accent focus:border-accent` for inputs |
| Shadow           | `shadow-sm` on search cards, primary buttons, and inner controls |
| Accent / Feedback| `bg-accent text-accent-foreground` for Find Jobs CTA and active pagination page, `bg-success` (≥80%), `bg-info` (60-79%), `bg-warning` (<60%) for Match Score progress fill, `bg-success-lightest text-success-foreground` for search notification banner |

**Pattern notes:**
The Find Jobs page employs a two-card layout over the standard neutral background. The top search controls card features responsive side-by-side inputs for Job Title (with leading Search icon) and Location, paired with a solid accent "Find Jobs" action with an animated `Loader2` spinner during discovery searches, disabled states for input controls, and an inline green success notification banner (`bg-success-lightest text-success-foreground`) displaying dynamic match counts. Below it, any runtime or API errors render inside an accessible alert banner (`rounded-lg border border-error/20 bg-error/5 px-4 py-3 text-sm text-error`). The job list card wraps a filter bar (text filter, All Matches dropdown, and Match Score sort dropdown with custom chevron indicators), an unstriped responsive table with subtle company icon blocks (`bg-surface-tertiary`), dynamic color-coded Match Score progress bars (height 4px, rounded-full), polymorphic item mapping for real database results, source badges (Search vs URL), relative timestamps, and full numerical pagination (20 jobs per page) with previous/next controls. Initial empty state displays a centered guidance prompt in `text-text-muted` when no jobs exist in the database, while an empty filter match displays a dedicated filter adjustment notice.

### Job Details Page

Files: `app/find-jobs/[id]/page.tsx`, `components/job-details/JobHeader.tsx`, `components/job-details/JobInfoCards.tsx`, `components/job-details/MatchReasoningCard.tsx`, `components/job-details/SkillsComparisonCard.tsx`, `components/job-details/JobDescriptionCard.tsx`, `components/job-details/CompanyResearchCard.tsx`, `components/job-details/ApplyNowButton.tsx`
Last updated: 2026-11-20

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` for page, `bg-surface` for cards, `bg-surface-secondary` for icon containers and hover states, `bg-success-lightest` for salary icon & match badges, `bg-info-lightest` for location icon, `bg-accent-muted` for job type icon & gap skill badges |
| Border           | `border-border` for cards, header container, and outline actions; `border-success/20` for match badges; `border-accent/20` for gap skill badges |
| Border radius    | `rounded-2xl` for content cards and apply CTA; `rounded-xl` for company icon container; `rounded-lg` for metric icon containers and outline action; `rounded-full` for skill and match score badges |
| Text — primary   | `text-text-primary` for job title, headers, metric values; `text-text-dark` for match reasoning and description body |
| Text — secondary | `text-text-secondary` for company name, card headers, breadcrumbs; `text-text-muted` for metric labels, relative timestamps, and empty state copy |
| Spacing          | `max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6` for outer layout, `p-6` for cards, `p-4 sm:p-5` for metric cards, `gap-4` for metric grid |
| Hover state      | `hover:bg-surface-secondary` for outline link actions, `hover:bg-accent-dark` for primary CTA, `hover:text-text-primary` for Back to Jobs breadcrumb |
| Shadow           | `shadow-sm` on all content cards, outline actions, and primary CTA buttons |
| Accent / Badges  | `bg-accent text-accent-foreground` for primary Apply Now and Research Company actions; `bg-success-lightest text-success-foreground` for matched skills; `bg-accent-muted text-accent` for gap skills |

**Pattern notes:**
The Job Details page implements a single-column, centered `max-w-4xl` layout with clear visual hierarchy matching the design reference. The header provides immediate context: back navigation, company placeholder icon, title, company, a green match pill (`bg-success-lightest text-success`), and an external "View Job Post" outline action. Below it, a 4-card metric grid organizes Salary Est., Location, Job Type, and relative Date Found with dedicated semantic color containers (`bg-success-lightest`, `bg-info-lightest`, `bg-accent-muted`, `bg-surface-secondary`). The AI Match Reasoning card surfaces the GPT-4o narrative under an uppercase tracking-wide header with a green sparkles badge. The Skills Comparison card segments skills into "You have" (green checkmark badges) and "Gap skills" (purple cross badges). The Job Description card formats the description text into structured paragraphs, detects snippet truncation (`...`), offers a collapsible "Show full preview" toggle for long text, displays an explicit source preview notice with a direct "View Full Post" action, and provides an "Expand Full Role Breakdown with AI" CTA backed by `agent/extractor.ts` and `actions/jobs.ts` to synthesize complete responsibilities and requirements lists. The Company Research card provides an empty state prompt, live loading spinner during browser research and AI synthesis, and renders the complete 9-field strategic briefing (`companyOverview`, `techStack` pill tags, `whyThisRole` container, `yourEdge` candidate-highlight card with checkmarks, `gapsToAddress` framing strategy card, 2-column `culture` & `interviewPrep` checklists, numbered `smartQuestions`, and validated HTTP(S) `sources` outbound links), plus an accessible "Re-run Research" action. Malformed job IDs show the existing "Job Not Found" card and never reach database UUID comparisons. The bottom action is an accessible, full-width solid accent "Apply Now at {company}" button opening the external job URL in a secure new tab.

### Job Details component composition

| Component | File | Responsibility |
| --------- | ---- | -------------- |
| `JobHeader` | `components/job-details/JobHeader.tsx` | Header card with logo placeholder, title, company, match score pill, and external link |
| `JobInfoCards` | `components/job-details/JobInfoCards.tsx` | 4-column metric grid for Salary, Location, Job Type, and relative Date Found |
| `MatchReasoningCard` | `components/job-details/MatchReasoningCard.tsx` | AI Match Reasoning narrative with sparkles badge |
| `SkillsComparisonCard` | `components/job-details/SkillsComparisonCard.tsx` | Matched ("You have") vs. gap skill badges |
| `JobDescriptionCard` | `components/job-details/JobDescriptionCard.tsx` | Description with snippet formatting, truncation detection, preview toggle, and AI expansion |
| `CompanyResearchCard` | `components/job-details/CompanyResearchCard.tsx` | Research dossier card rendering all 9 structured fields (overview, tech stack, culture, why this role, candidate edge, gap framing, smart questions, interview prep, validated HTTP(S) sources), loading spinner, and re-run research action |
| `ApplyNowButton` | `components/job-details/ApplyNowButton.tsx` | Full-width primary application CTA |

### Dashboard Page

Files: `app/dashboard/page.tsx`, `components/dashboard/IncompleteProfileBanner.tsx`, `components/dashboard/StatsBar.tsx`, `components/dashboard/RecentActivity.tsx`, `components/dashboard/CompanyResearchChart.tsx`, `components/dashboard/JobsOverTimeChart.tsx`, `components/dashboard/MatchScoreDistributionChart.tsx`
Last updated: 2026-11-20

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background` for page, `bg-surface` for cards, `bg-accent-muted` for profile banner, `bg-success-lightest` for trend badges |
| Border           | `border-border` for cards, `border-border-light` for vertical timeline connectors, `border-accent/20` for profile alert |
| Border radius    | `rounded-2xl` for dashboard cards, `rounded-full` for trend pills and timeline dots, `rounded-t-md` / `rx="4"` for SVG bar tops |
| Text — primary   | `text-text-primary` for card headings, stat values (`text-3xl font-semibold`), and activity titles |
| Text — secondary | `text-text-secondary` for stat labels, subtitle text; `text-text-muted` for timestamps, axis tick labels, and subtexts |
| Spacing          | `max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6`, `p-6` for cards, `gap-6` for responsive grids |
| Hover state      | `hover:shadow-sm` for stat cards, `hover:opacity-85` for chart bars |
| Shadow           | `shadow-xs` for cards and profile alert |
| Accent / Feedback| `bg-accent` (timeline dots, spline line, gradient area), `bg-info-medium` (research bars, timeline dots), `bg-success` (match distribution bars, timeline dots, trend badges) |

**Pattern notes:**
The Dashboard page replicates the delivered high-fidelity design layout across three vertical tiers. At the top, an optional dismissible alert banner notifies candidates if their profile requires completion to maximize AI matching accuracy. Below it, four stat cards showcase the current user's Total Jobs Found, Avg. Match Rate, Companies Researched, and Jobs This Week with 30px typography and descriptive labels. The middle row splits into a 5-item vertical Recent Activity timeline with colored status dots and connecting lines alongside a 7-day Company Research Activity bar chart. The bottom row pairs an area spline curve chart (Jobs Found Over Time, with cubic Bézier interpolation and smooth gradient underfill) with a Match Score Distribution bar chart across 5 rating buckets. All charts are rendered as native, responsive, accessible SVGs utilizing design system CSS custom properties.

### Dashboard component composition

| Component | File | Responsibility |
| --------- | ---- | -------------- |
| `IncompleteProfileBanner` | `components/dashboard/IncompleteProfileBanner.tsx` | Dismissible alert prompt with CTA to `/profile` when profile is incomplete |
| `StatsBar` | `components/dashboard/StatsBar.tsx` | 4-card metric grid with real user stats and subtexts |
| `RecentActivity` | `components/dashboard/RecentActivity.tsx` | 5-item vertical activity timeline with status dots and connector line |
| `CompanyResearchChart` | `components/dashboard/CompanyResearchChart.tsx` | Responsive weekly bar chart (Mon-Sun, 0-12 scale) with dotted gridlines |
| `JobsOverTimeChart` | `components/dashboard/JobsOverTimeChart.tsx` | Responsive area spline chart (Mon-Sun, 0-100 scale) with purple gradient fill |
| `MatchScoreDistributionChart` | `components/dashboard/MatchScoreDistributionChart.tsx` | Responsive 5-bucket distribution bar chart with emerald bars |
| `RecentActivity` | `components/dashboard/RecentActivity.tsx` | Owner-scoped search/research timeline with relative timestamps and empty state |
| `JobsOverTimeChart` | `components/dashboard/JobsOverTimeChart.tsx` | 30-day owner-scoped PostHog job-found area chart with empty state |
| `MatchScoreDistributionChart` | `components/dashboard/MatchScoreDistributionChart.tsx` | Owner-scoped PostHog match-score distribution with empty state |
| `CompanyResearchChart` | `components/dashboard/CompanyResearchChart.tsx` | 7-day owner-scoped PostHog company-research bar chart with empty state |



