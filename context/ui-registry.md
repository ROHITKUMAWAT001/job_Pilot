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
