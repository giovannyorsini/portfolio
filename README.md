# Giovanny Orsini · Portfolio

A bilingual (EN / PT-BR) single-page portfolio built with Next.js, React and TypeScript. It has light and dark themes, a smooth-scrolled page with GSAP motion, and a Measure mode that draws the page's own dimensions.

Live site: [giovannyorsini.dev](https://giovannyorsini.dev)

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

## Deploying to Vercel

1. Push the repository to GitHub.
2. In Vercel, import the repository. The defaults work: Next.js, pnpm, `pnpm build`.
3. Set `NEXT_PUBLIC_SITE_URL` in the project's Environment Variables, and add the domain if there is one.

## Project layout

```
src/app/[lang]/  layout (html, metadata, boot script) and the page
src/app/         sitemap, robots, favicon and app icons
src/proxy.ts     locale negotiation
src/assets/      original photos and screenshots (never served)
src/components/  header, hero, sections, overlays (channel, measure), footer, media, shell
src/i18n/        messages, rendering, the T component, the language switch
src/motion/      event bus, scramble, reveal, scroll layer, Lenis + GSAP
src/theme/       boot script and theme switching
src/lib/         pure logic with unit tests (clocks, channel, measure, schedule)
src/styles/      tokens, reset and primitives; index.ts sets the cascade order
public/          fonts (self-hosted, OFL), brand icons, photos, social previews
scripts/         build-time helpers
tests/e2e/       behaviour, accessibility, no-JS, reduced-motion and SEO checks
```

## Credits

Fonts: Archivo and JetBrains Mono (SIL Open Font License, see `public/fonts`). Brand icons: gilbarbara/logos (CC0) and VS Code Icons (MIT), listed in `public/icons/icons-credits.json`. Stand-in photos: Wikimedia Commons, credited in the footer and `public/img/credits.json`.
