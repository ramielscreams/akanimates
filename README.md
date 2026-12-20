# AKANIMATES

Portfolio of AK — automotive and motorsport photography, CGI and animation. Production domain: akanimates.com.

## Stack

Next.js 16.5 (App Router, static generation) · React 19 + React Compiler · TypeScript · CSS Modules on one token
file · Playwright + axe-core for tests. Runtime dependencies are only `next`, `react` and `react-dom`.

## Develop

```bash
npm ci
npm run dev            # http://localhost:3000
```

## Verify before merging

```bash
npx tsc --noEmit
npm run lint
npx playwright test               # builds and serves on :3100; desktop Chromium/Firefox/WebKit + Pixel 7/iPhone 14
node scripts/verify-media.mjs     # originals must match scripts/media-inventory.json byte-for-byte
```

Optional lab metrics and review screenshots: `npm run build && npm start -- -p 3100`, then `node scripts/measure.mjs`
(writes `docs/lab-metrics.json` and `docs/screenshots/`).

## Structure

```
src/app/            routes: page (home), stills/[album], visualization, about, privacy, not-found, loading, sitemap, robots
src/components/     site header/footer, icon; home/ (hero, rolodex, stills-selection); stills/; visualization/
src/data/           all portfolio content and metadata
public/             original media (protected — see CLAUDE.md)
scripts/            media inventory + verification, lab measurement
tests/              Playwright regression suite
docs/               production report, metrics, screenshots
```

## Editing content

- Add an album: put files in a new `public/work/stills/<slug>/` folder, then add an entry to `albums` in
  `src/data/stills.ts` and re-run `node scripts/verify-media.mjs` (it lists new files as UNLISTED until their path, bytes and sha256 are added to
  `scripts/media-inventory.json` once approved).
- Add an archive event: append to `archive` in `src/data/stills.ts`; set `album` once its photographs exist.
- Add a CGI project: add the MP4 and poster under `public/work/cgi/`, then a `project(...)` line in
  `src/data/visualization.ts` (preview start in seconds, letterbox fraction per side).

Deployment and rollback: see `docs/PRODUCTION.md`.
