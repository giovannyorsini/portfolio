# Giovanny Orsini · Portfolio

A bilingual (EN / PT-BR) single-page portfolio built with Next.js, React and TypeScript. It has light and dark themes, a smooth-scrolled page with GSAP motion, and a Measure mode that draws the page's own dimensions.

Live site: [giovannyorsini.dev](https://giovannyorsini.dev)

## Highlights

- Bilingual routing: `/` and `/pt-br`, negotiated in `src/proxy.ts`, with an in-place language switch that keeps the URL in sync.
- Theme resolved before the first paint, so there is no flash between light and dark.
- A contact form with layered abuse protection (origin checks, signed tokens, a honeypot, input cleaning and rate limits) that sends through Resend. See [Contact form](#contact-form).
- Accessibility and fallbacks: keyboard and screen-reader checks, a working page without JavaScript, and reduced-motion support.
- Image pipeline that serves AVIF, then WebP, then JPEG from the same source.
- SEO: canonical and `hreflang` links, sitemap, `robots.txt` that depends on the deployment, structured data and social previews.
- Unit tests with Vitest and end-to-end tests with Playwright in Chromium, WebKit and Firefox.

## Requirements

- Node.js 20.9 or newer
- pnpm 12 (`npm install -g pnpm`)

## Scripts

| Command                                        | What it does                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm install`                                 | Install dependencies                                                                |
| `pnpm dev`                                     | Development server on http://localhost:3000                                         |
| `pnpm build` · `pnpm start`                    | Production build, then serve it                                                     |
| `pnpm lint` · `pnpm typecheck` · `pnpm format` | ESLint, TypeScript, Prettier                                                        |
| `pnpm test`                                    | Unit tests (Vitest)                                                                 |
| `pnpm test:e2e`                                | Behaviour, accessibility and SEO tests in Chromium, WebKit and Firefox (Playwright) |
| `pnpm check:content`                           | Fails while any copy is still a placeholder                                         |
| `pnpm images`                                  | Re-encode the photos in `src/assets/` into `public/img/`                            |
| `pnpm brand`                                   | Re-render the favicon, app icons and social previews                                |

Install the test browsers once with `pnpm exec playwright install chromium webkit firefox`.

## Languages and URLs

- `/` is English and `/pt-br` is Portuguese. `/en` redirects to `/`.
- On `/`, `src/proxy.ts` picks the language: a saved choice (cookie `go-x-lang`) first, then the browser's top language. Any `pt-*` goes to `/pt-br`; everything else stays in English.
- A direct link to a locale URL always shows that locale.
- The EN / PT buttons scramble the text in place, save the cookie and update the URL without a reload.
- All copy lives in `src/i18n/messages.json`: `"\n"` is a line break and `"*x*"` is emphasis.

## Theme

The first visit follows the device's light or dark preference, applied before the first paint. The toggle saves a choice in `localStorage` (`go-x-theme`), which then wins. Without a saved choice the page follows OS theme changes live.

## URL parameters

| Parameter                      | Effect                                                                                         |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| `?theme=light` / `?theme=dark` | Force a theme                                                                                  |
| `?smooth=off`                  | Native scrolling instead of the smoothed wheel                                                 |
| `?intro=off`                   | Skip the hero typing sequence                                                                  |
| `?measure=on`                  | Open with Measure mode on                                                                      |
| `?tz=America/Los_Angeles`      | Visitor clock zone, **development and preview builds only**. Production uses the device's zone |

## Images

The original PNGs live in `src/assets/`. `pnpm images` crops and encodes them, as listed in `src/lib/images.json`, into `public/img/` as AVIF, WebP and JPEG at several widths. The `Picture` component serves AVIF first, then WebP, with the JPEG as the fallback for browsers that support neither.

## Environment

Copy `.env.example` to `.env.local` for local overrides. On Vercel, set `NEXT_PUBLIC_SITE_URL` to the real domain; it feeds canonical links, `hreflang`, the sitemap and `robots.txt`. Without it the build falls back to Vercel's production URL.

`robots.txt` lets search engines in only on the Vercel production deployment (`VERCEL_ENV=production`). Preview and local builds disallow everything. On another host, set `SEO_INDEXABLE=1` to allow crawling.

## Contact form

The contact section has a form (name, email, subject, message) that sends through [Resend](https://resend.com)'s free plan, plus a button that copies the email address. Both run on Vercel Hobby with no paid service and no captcha. Without JavaScript the form is hidden and a `mailto:` link shows instead.

### Setup

1. Create a Resend account with the email you want to receive messages in, then create an API key with **Sending access** only.
2. In Vercel, add these variables to **Production** (see `.env.example`):
   - `RESEND_API_KEY`: the key.
   - `CONTACT_TO`: the inbox that receives messages.
   - `CONTACT_SECRET`: a long random string.
3. Add `CONTACT_DRY_RUN=1`, `CONTACT_TO` and `CONTACT_SECRET` to **Preview** so preview deployments accept messages without sending any.
4. Add one Vercel firewall rule (Hobby includes one): in **Firewall > Custom Rules**, match _Request Path starts with_ `/api/contact`, rate limit 12 requests per 10 minutes per IP (fixed window), action _Deny_.

Locally, set `CONTACT_DRY_RUN=1`, `CONTACT_TO` and `CONTACT_SECRET` in `.env.local`. Playwright starts its server in dry-run mode.

### Sender and domain

- The public address is `contact@giovannyorsini.dev` (`EMAIL` in `src/lib/profile.ts`). Email routing on the domain forwards it to a private inbox.
- Form messages are sent by Resend from `CONTACT_FROM` (`Portfolio <contact@giovannyorsini.dev>`) straight to `CONTACT_TO`, so they don't pass through email routing.
- Set `CONTACT_FROM` in production. Without it the sender falls back to Resend's shared test sender, `onboarding@resend.dev`, which only delivers to the email of the Resend account.
- To use another domain, verify it in Resend (DNS records), set `CONTACT_FROM` to an address on it, set `CONTACT_TO` to any inbox, set `NEXT_PUBLIC_SITE_URL` to the new domain and redeploy. No code changes.

### Protection

- Same-origin only: the `Origin` header must match the host and `Sec-Fetch-Site` must be `same-origin`.
- JSON only, with a 4 KB body cap.
- A signed token from `GET /api/contact/token` must be at least 3 seconds old and at most 1 hour old.
- A hidden field that humans never fill; bots that do get a fake success.
- Names, subjects and messages are cleaned of line breaks and control characters, so nothing reaches email headers. Emails are plain text.
- At most 2 links per message, and text with no letters or long repeated runs is refused.
- 5 messages per 10 minutes per IP in memory (best effort on serverless), plus the Vercel rule above.
- An idempotency key derived from the token, so a double submit sends one email.
- Errors are generic, and message content is never logged.

### Limits and policies

- Resend Free: 100 emails a day, 3,000 a month, 30-day logs. Resend keeps the message for those 30 days; the privacy note on the form says so. The form stores nothing else. The only cookie is `go-x-lang`, which remembers the language choice.
- This deployment runs on Vercel Hobby, which is intended for personal, non-commercial use. See the [terms](https://vercel.com/legal/terms).
- Under Brazil's LGPD, the visitor's data from the form is used only to reply. An auto-reply would require updating the privacy note on the form. [Analytics](#analytics) is cookieless and collects only aggregate visit data.

## Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) counts page views, referrers, countries, devices and browsers. It sets no cookies and builds no visitor profile.

- Enable it once in the Vercel dashboard under **Analytics**. The `Analytics` component in `src/app/[lang]/layout.tsx` does the rest.
- It renders only on the production deployment (`VERCEL_ENV=production`, see `src/lib/analytics.ts`). Local, preview and Playwright runs send nothing.
- Hobby includes 50,000 events a month and a 1-month reporting window. Going over pauses collection and never bills. UTM parameters and custom events need a paid plan.
- To see where visitors come from, filter **Referrers** (for example `linkedin.com` or `github.com`), then read the **Countries** panel. Links that send no referrer, such as a CV file or a messaging app, show up as direct.

## Deploying to Vercel

1. Push the repository to GitHub.
2. In Vercel, import the repository. The defaults work: Next.js, pnpm, `pnpm build`.
3. Set `NEXT_PUBLIC_SITE_URL` in the project's Environment Variables, and add the domain if there is one.
4. Set the contact form variables described in [Contact form](#contact-form).

## Project layout

```
src/app/[lang]/  layout (html, metadata, boot script) and the page
src/app/         sitemap, robots, favicon and app icons
src/app/api/     contact form endpoints (token and send)
src/proxy.ts     locale negotiation
src/assets/      original photos and screenshots (never served)
src/components/  header, hero, sections, overlays (channel, measure), footer, media, shell
src/i18n/        messages, rendering, the T component, the language switch
src/motion/      event bus, scramble, reveal, scroll layer, Lenis + GSAP
src/theme/       boot script and theme switching
src/lib/         pure logic with unit tests (clocks, channel, measure, schedule, contact)
src/styles/      tokens, reset and primitives; index.ts sets the cascade order
public/          fonts (self-hosted, OFL), brand icons, photos, social previews
scripts/         build-time helpers
tests/e2e/       behaviour, accessibility, no-JS, reduced-motion and SEO checks
```

## Credits

Fonts: Archivo and JetBrains Mono (SIL Open Font License, see `public/fonts`). Brand icons: gilbarbara/logos (CC0) and VS Code Icons (MIT), listed in `public/icons/icons-credits.json`. Stand-in photos: Wikimedia Commons, credited in the footer and `public/img/credits.json`.

## License and contributions

The code is published so reviewers can read it. This is not an open source project: all rights are reserved, see [LICENSE](LICENSE). Issues and pull requests are not accepted. For questions, write to contact@giovannyorsini.dev.
