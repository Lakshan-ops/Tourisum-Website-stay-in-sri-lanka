# Stay in Sri Lanka

A tourism website for a Sri Lankan homestay and local experiences. Visitors can explore the property, traditional food, yoga, village life and cycling, nearby places, and an Ayurveda centre referral. They can send an enquiry when email delivery is configured or use the supplied Booking.com listing.

The site includes public pages, a Sanity price editor, automated tests, and Netlify deployment through GitHub Actions. It does not handle online payments or live booking availability.

## Features

- Public pages: home (`/`), the stay (`/stay`), experiences (`/experiences`), local attractions (`/explore`), contact (`/contact`), and media credits (`/credits`).
- Responsive layouts, property photos, destination videos, and reduced-motion support.
- Contact enquiries through `POST /api/contact`, with Zod validation, a honeypot field, an origin check, and Resend email delivery.
- Sanity Studio at `/studio` for reviewing and publishing accommodation and experience prices.
- Published prices with currency, charging unit, and inclusions. Missing or invalid prices show “Contact us for current rates.”
- Local fonts, Next.js image optimisation, compressed hero films, and browser caching for media.

The [v0.2.0 release PR](https://github.com/Lakshan-ops/Tourisum-Website-stay-in-sri-lanka/pull/17) includes performance and CI improvements. The package version in `package.json` is still `0.1.0`.

## Technology stack

| Area | Tools |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| Styling and animation | Tailwind CSS 4, custom CSS, Motion |
| Price editing | Sanity, next-sanity |
| Validation and email | Zod, Resend HTTP API |
| Tests | Vitest, React Testing Library, jsdom, Playwright, axe-core |
| Build and hosting | Node.js 24, npm, GitHub Actions, Netlify Next.js plugin |

Exact dependency versions are recorded in [package.json](package.json) and [package-lock.json](package-lock.json).

## Local setup

Install Git and Node.js 24 with npm. The Node version is also recorded in [.nvmrc](.nvmrc).

```bash
git clone https://github.com/Lakshan-ops/Tourisum-Website-stay-in-sri-lanka.git
cd Tourisum-Website-stay-in-sri-lanka
git switch develop
npm ci
cp .env.example .env.local
npm run dev
```

If you use nvm, run `nvm install` and `nvm use` before `npm ci`. On Windows, copy `.env.example` to `.env.local` using your editor or file manager.

Open http://localhost:3000. The public pages work without Sanity or email credentials: prices use their fallback text, the editor shows setup information, and contact enquiries use the external listing.

For a local production build:

```bash
npm run build
npm run start
```

## Environment variables

Copy [.env.example](.env.example) to `.env.local` and fill in only the services you need. Keep secrets out of Git. Variables beginning with `NEXT_PUBLIC_` are public and must never contain credentials.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Empty | Sanity project used for published prices and the Studio. |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | Public Sanity dataset containing price documents. |
| `NEXT_PUBLIC_SITE_APPROVED` | `false` | Set to `true` to allow search indexing through page metadata after content approval. This is not access control. |
| `CONTACT_FORM_ENABLED` | `false` | Set to `true` to enable the enquiry form when all three email settings below are present. |
| `RESEND_API_KEY` | Empty | Server-only Resend API key for sending enquiries. |
| `CONTACT_TO_EMAIL` | Empty | Server-only recipient address for the host. |
| `CONTACT_FROM_EMAIL` | Empty | Server-only sender address authorised by your Resend account. |

Restart the development server after changing these settings. Rebuild deployed sites after changing public variables or settings that affect rendered pages.

### Prices and content editing

1. Configure a Sanity project with a public dataset for price documents.
2. Set the two Sanity variables in `.env.local`.
3. Configure the permitted Studio origins and editor access in Sanity for your local and deployed sites.
4. Open `/studio`, sign in with an authorised Sanity account, and create or edit a price.
5. Use **Review & publish** to publish the website price.

The public site reads published prices without a private token and uses a 60-second revalidation interval. Drafts are not shown. Website prices do not update Booking.com.

Sanity currently edits prices only. Business details, room inventory, gallery references, and shared content are maintained in [src/lib/content.ts](src/lib/content.ts); page copy is in `src/app/(public)/`. Several business fields are intentionally empty until confirmed by the host.

### Contact enquiries

Set `CONTACT_FORM_ENABLED=true` and provide all three email settings to show the form. The server sends the host an HTML email and a plain-text version, with the guest's email as the reply-to address. An enquiry does not confirm a booking.

When delivery is not configured, the contact page shows the external listing instead. The API returns an unavailable response if called while disabled.

## npm scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server using webpack. |
| `npm run build` | Create the production build using webpack. |
| `npm run start` | Serve an existing production build. |
| `npm run typecheck` | Check TypeScript without emitting files. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:e2e` | Run the Playwright browser tests. |

There is no separate lint script in the current package.

## Testing

Run the same basic checks used by CI:

```bash
npm run typecheck
npm test
npm run build
```

For browser tests, install Chromium once, then run Playwright:

```bash
npx playwright install chromium
npm run test:e2e
```

On Linux environments that need browser system libraries, use `npx playwright install --with-deps chromium`.

Playwright tests desktop Chrome and a Pixel 7 mobile profile. It builds and serves the application at http://localhost:3100 with test-only settings. The contact browser tests intercept API requests, and the test server uses an empty Sanity project ID and dummy email credentials. Keep port 3100 free so Playwright starts the intended test server; locally it can reuse a server already running there.

Useful commands:

```bash
npm run test:e2e -- --project=desktop
npm run test:e2e -- --project=mobile
npx playwright show-report
```

Vitest tests live alongside the source. Browser tests in `e2e/` cover public pages, navigation, mobile menus, contact form behaviour, and accessibility checks. Playwright retains failure traces and screenshots; its HTML report is written to `playwright-report/`.

## CI and Netlify deployment

The workflow definitions are the source of truth:

- [CI workflow](.github/workflows/ci.yml)
- [Deploy workflow](.github/workflows/deploy.yml)
- [Netlify configuration](netlify.toml)

| Event | Behaviour |
| --- | --- |
| Push to `develop`, `feature/**`, `fix/**`, `docs/**`, or `ci/**` | Typecheck, Vitest tests, and production build. |
| Pull request into `develop` | The same checks; Playwright also runs when the PR has the `e2e` label. No deploy is triggered by these workflows. |
| Manual CI run | Basic checks and Playwright. |
| Pull request into `main` | Reusable CI including Playwright, followed by a Netlify preview for same-repository PRs. Fork PRs do not receive a preview deployment. |
| Push or merge into `main` | Reusable CI, followed by the production deployment. This event does not request Playwright again. |

CI uses Node.js from `.nvmrc`. Browser tests run in the Playwright container matching the package version, and reports are uploaded for 14 days.

### Netlify setup

1. Create or select the Netlify site.
2. Add `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` as GitHub Actions secrets available to the deployment jobs.
3. Set the application environment variables on the Netlify site for the appropriate production and deploy-preview contexts. Make server-only email settings available to the server runtime as well as builds.
4. Keep Netlify's **Stop builds** setting on, as noted in `netlify.toml`, to avoid duplicate Git-triggered builds. GitHub Actions performs the build and deployment.
5. Review changes through `develop`; a later PR into `main` runs release checks and creates a preview. Merging into `main` deploys production after CI passes.

Netlify uses `npm run build`, publishes `.next`, and loads `@netlify/plugin-nextjs` for server rendering, API routes, image optimisation, and Studio. This is a Next.js runtime deployment, not a static export.

The deploy workflow pins Netlify CLI and uses `netlify deploy --build` in one command. Keep build and upload together because the Next.js plugin prepares the publish assets during its build hooks. Preview deployments use the `deploy-preview` context and a `pr-<number>` alias; production uses the `production` context and `--prod`.

Media under `/media/*` is cached for one week, with one day of stale-while-revalidate caching. When replacing media that must update immediately, use a new filename.

## Project layout

| Path | Contents |
| --- | --- |
| `src/app/(public)/` | Public pages and their shared layout |
| `src/app/api/contact/` | Contact enquiry API |
| `src/app/studio/` | Embedded Sanity Studio |
| `src/components/` | Shared interface components |
| `src/lib/` | Business content, validation, prices, and email rendering |
| `src/sanity/` | Price schema and review-before-publish action |
| `public/media/` | Photos, videos, and brand assets |
| `e2e/` | Playwright browser tests |
| `scripts/` | Media and font preparation utilities |
| `docs/qa/` | Saved QA reports and screenshots |
| `.github/workflows/` | CI and Netlify deployment workflows |

Media attribution is available on `/credits` and in [src/lib/media-credits.ts](src/lib/media-credits.ts). Client photo records are kept in [docs/client-photo-register.json](docs/client-photo-register.json).
