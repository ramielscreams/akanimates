# AKANIMATES

Portfolio of AK — automotive and motorsport photography, CGI and animation. Production domain: akanimates.com.

## Architecture

Next.js 16.5 App Router, every route statically generated · React 19 with the React Compiler · TypeScript ·
CSS Modules that read one token file (`src/app/globals.css`) · Playwright + axe-core tests. Runtime dependencies
are only `next`, `react` and `react-dom`. No backend, database, cookies or analytics.

| Route | What it is |
|---|---|
| `/` | **Home** — the original landing page (F40/LaFerrari photograph), restored from commit `4a0520c`; destinations in a 2 × 2 grid: 01 Stills · 02 Archive · 03 Visualization · 04 About. A brand-colour loading veil covers only the first load of `/` (not in-app navigation) |
| `/stills` | **Stills** — the curated "Stills / Selection" grid of six albums (Signal Red), linking to each album |
| `/stills/[album]` | One album with a keyboard/swipe lightbox |
| `/archive` | **Archive** — the hierarchical Rolodex: year drum → that year's events and albums (`?year=` is shareable). On tall screens it stays pinned while the page scrolls through one stretch per year |
| `/visualization` | CGI films: hover/tap previews, `?project=<slug>` opens the player (shareable) |
| `/about` | Biography and contact |
| `/privacy` | Privacy notice |
| 404, error | Branded `not-found.tsx`, `error.tsx` |

Home, Stills and Archive are **separate destinations** by design: Stills is the curated portfolio, Archive the
chronological record. They share data (`src/data/stills.ts`) but never an interface — keep them apart.

Client state lives in the URL (`?year=` for the archive, `?project=` for the player) through `src/lib/url-state.ts`,
so links are shareable and Back/Forward stay consistent.

**Motion** is native CSS only, from the tokens in `globals.css`: `--d-press` / `--d-fast` / `--d-base` / `--d-slow`,
`--ease` / `--ease-out`, `--press-scale` (round controls), `--press-scale-surface` (tiles), `--press-dim` (text links),
`--nudge` (arrows). Patterns: press-in on `:active` (fast in, normal release), a hover-preview of the selection rule
in the header, directional arrow nudges, colour/opacity fades. No animation library; no springs, bounces or large
scaling; transitions retarget, so nothing delays input or navigation. `prefers-reduced-motion` zeroes the durations,
scales and nudges.

**Typography**: three SIL Open Font License families, the official Google Fonts releases,
served from this site by `next/font` (Google Sans and Google Sans Flex from `src/app/fonts`, Roboto Serif
downloaded at build time; no third-party requests at runtime; licence texts in `public/licenses/fonts`).
Google Sans Flex is the display face (weight 900 at `wdth` 25, `--display-axes`, matched to the former Barlow
Condensed Black); Google Sans sets the interface (navigation, buttons, labels, metadata, media controls); Roboto Serif
sets the biography and editorial paragraphs (not preloaded). Flex loads only `wght` and `wdth`: it has no `GRAD` axis,
and `opsz` grows its Latin file from ~120 KB to ~370 KB.

**Navigation order** lives in `src/data/site.ts`: one `sections` map, two independently ordered lists —
`navigation` (header: Archive · Stills · Visualization · About) and `landingDestinations` (landing grid: Stills ·
Archive · Visualization · About). The header shows the AK logo only.

**Landing loader**: on the first document load of `/` only, one full lap of Monza (2.2 s) while the backdrop thins over the
photograph, then a short fade; slow assets get a second lap, never more. `landing-loader.module.css` holds the timing,
`initial-load.ts` decides when to let go, `monza-circuit.tsx` is the artwork. To replay, pause or scrub it over the real page, run
`npm run dev` and open `/loader-preview`; production builds do not contain that page. It lifts by itself without JavaScript.

```
src/app/          routes, layout, globals.css (design tokens), sitemap, robots, icon
src/components/   site header/footer, icons; home/ (landing); stills/ (selection grid, album gallery); archive/; visualization/
src/data/         all portfolio content: stills.ts (albums, selection, archive), visualization.ts, contact.ts, site.ts
src/lib/          url-state.ts (URL + reduced-motion stores)
public/           original media — protected, see CLAUDE.md
scripts/          media inventory + verification, lab measurement
tests/            Playwright suites (*.spec.ts) and Node unit tests (*.node.mjs)
docs/             production report, lab metrics, screenshots
```

## Install and run

Node 20.9 or newer.

```bash
npm ci
npm run dev                       # http://localhost:3000
npm run build && npm start        # production build on http://localhost:3000
```

## Portfolio data

Everything visible is data in `src/data/`; components never hard-code years, events or titles.

- **Album:** describe each photograph (alt text, in file order), put the photographs in a new `public/work/stills/<slug>/` folder, add an entry to `albums` in
  `src/data/stills.ts` (give it a `year` to file it under that year in the archive), then add the new files' path,
  bytes and sha256 to `scripts/media-inventory.json` once approved — `verify:media` lists them as UNLISTED until then.
- **Stills selection (`/stills`):** the `selection` slugs in `src/data/stills.ts`, in display order (3 per row on desktop).
- **Archive event:** append `{ year, event }` to `archive` in `src/data/stills.ts`; add `album: "<slug>"` once its
  photographs are published, and the event links to the album.
- **A new year (e.g. 2027):** just add its events and/or dated albums. `archiveYears` derives the year list (newest
  first), panels, covers and counts; no component changes.
- **CGI project:** add the MP4 and poster under `public/work/cgi/`, then a `project(...)` line in
  `src/data/visualization.ts` (hover preview `previewStart`/`previewEnd` in seconds: 3–5 s of moving footage, no
  titles or black frames, length enforced by a test; and the measured letterbox fraction per side).

Only publish events, albums and credits AK has confirmed.

## Testing

```bash
npx tsc --noEmit
npm run lint
npm run test:unit                 # media-check fixture (paths with spaces/Unicode), route style isolation
npx playwright test               # builds and serves on :3100; Chromium, Firefox, WebKit, Pixel 7, iPhone 14
npm run verify:media              # originals must match scripts/media-inventory.json byte-for-byte
```

Stop anything listening on port 3100 first: Playwright reuses a running server locally. Lab metrics and review
screenshots: `npm run build && npm start -- -p 3100`, then `node scripts/measure.mjs` (writes `docs/lab-metrics.json`
and `docs/screenshots/`).

## Media integrity

`scripts/media-inventory.json` records path, size and sha256 for every original photograph and video.
`npm run verify:media` fails on any MISSING, CHANGED or UNLISTED file and works from any directory. Never edit the
inventory to make a failure go away; derived files (previews, posters) go outside `public/photos` and `public/work`.

## Git workflow

Work directly on `master`: one branch, one folder, focused local commits after the checks pass. Pushing is AK's step.

## Deployment

Not deployed yet, and `vercel.json` keeps pushes from deploying. The step-by-step checklist (Vercel, GoDaddy DNS, the Google Workspace records to leave alone, checks
after launch) is in `docs/PRODUCTION.md` §4. Security and cache headers come from `next.config.ts`; no environment
variables are needed.

## Rollback

- Vercel: promote the previous production deployment (instant, no rebuild).
- Git: `git revert` the faulty commits on `master` and redeploy. Never force-push. The last buildable pre-redesign
  commit is `4a0520c`; `master` at `c8002ca` and earlier contains committed conflict markers and does not build.

Status, decisions and open items: `docs/PRODUCTION.md`.
