# AKANIMATES — project instructions

Portfolio for AK (automotive/motorsport photography, CGI). Next.js 16 App Router, React 19, TypeScript, CSS Modules.
This Next version may differ from training data: check `node_modules/next/dist/docs/` before using an API.

## Non-negotiable
- **Media originals are protected.** Never delete, rename, move, re-encode or overwrite anything in `public/photos` or
  `public/work`. Derived files go elsewhere. Run `node scripts/verify-media.mjs` before every release (must report 0 problems).
- Never invent clients, awards, events, albums, locations or credentials. Archive events and bio facts come from AK.

## Git workflow (AK, 2026-12-22)
- Develop directly on local `master`, in this one folder. No other branches or worktrees unless AK authorises them.
- Commit locally in focused commits with descriptive messages, after the relevant checks pass. AK is the author.
- Never deploy: no bare `vercel`, `vercel deploy` or `--prod`. The folder is linked to the project `akanimates`; `vercel.json` keeps Git
  deployments off until AK approves launch. Never create another project or change DNS.
- Out of scope (AK, 2026-12-22): physical iPhone, physical Safari and VoiceOver testing. Do not recommend them or count them.
- Never push, force-push or change anything on GitHub (branches, PRs, settings) without AK's explicit authorisation.
- No AI attribution in commits or PRs: no trailers, no footers (`.claude/settings.json` disables them).

## Where things live
- Content: `src/data/stills.ts` (albums, Stills selection, event archive), `src/data/visualization.ts` (CGI projects,
  preview start, measured letterbox), `src/data/contact.ts`, `src/data/site.ts` (nav, JSON-LD).
- Design tokens: `src/app/globals.css` only. Components use CSS Modules that read tokens; no one-off colours.
- **Five independent sections — never merge them** (AK's decision, 2026-12-20):
  `/` Home = the restored original landing page (`components/home/landing`; destinations 2 × 2 in AK's order:
  01 Stills · 02 Archive · 03 Visualization · 04 About) · `/stills` = the six curated albums
  (`components/stills/stills-selection`, Signal Red) + `/stills/[album]` · `/archive` = hierarchical year Rolodex
  (`components/archive`, `?year=`) · `/visualization` (`?project=` opens the player) · `/about`. Plus `/privacy`, 404.
  Do not put the Rolodex or the Stills grid on `/`, and do not redesign Home: it was recovered from commit `4a0520c`
  (see `docs/PRODUCTION.md` §7) and changes only when AK asks.
- Interior pages (AK, 2026-12-21): Visualization is the reference. Every interior page uses the shared primitives in
  `globals.css` (`.page`, `.page-header`, `.eyebrow`, `.page-title`, `.page-next`), so the logo, eyebrow and title
  sit at the same position and size everywhere (tested in `tests/site.spec.ts`). Stills uses Visualization's grid
  and tile pattern with 3:2 photographs; Archive's page header sits above the Rolodex, whose behaviour is unchanged.
  Accents: Stills = Signal Red, Visualization = Technical Blue. Logo: `--logo-landing`; interior `--logo-interior`
  = 80% of it.
- Primary nav (`src/data/site.ts`): logo = Home, then Archive · Stills · Visualization · About; below 640px the links sit
  behind the original "Menu" button (native popover). Never turn the global nav into a Rolodex. The header and the
  landing grid use different orders on purpose (`navigation` / `landingDestinations` over one `sections` map): never
  derive one from the other. The header shows the AK logo only, no AKANIMATES wordmark.
- Typography (AK, 2026-12-21; all SIL OFL 1.1, self-hosted via `next/font`, files in `src/app/fonts`, licences in `public/licenses/fonts`):
  Google Sans Flex = display (landing words, headings, Rolodex years; weight 900 + `--display-axes`, `wdth` 25, `wdth`
  axis only: `opsz` tripled the file, Flex has no `GRAD`) · Google Sans = interface (nav, buttons, labels, metadata,
  media controls) · Roboto Serif = biography and editorial prose. Other typefaces need AK's approval.
- Landing grid: `repeat(2, minmax(0, 1fr))`; one shared size fitted so VISUALIZATION fills one column after its number.
  `tests/site.spec.ts` checks overlap, clipping and equal columns at 21 sizes; keep it passing.
- Legacy URLs are permanent redirects in `next.config.ts` — keep redirect sources from matching `/public` asset paths.

## Conventions
- Every photograph has its own alt text in `src/data/stills.ts`, describing only what is visible (tested).
- No root `loading.tsx`: every route is static, and its Suspense boundary makes React ship any page over 12.8 KB hidden until
  scripts run (tested in `tests/site.spec.ts`).
- Page metadata spreads `openGraph` from `src/data/site.ts`; Next replaces a parent's `openGraph`, it does not merge it.
- CGI masters are horizontal footage stored rotated in 720x1280 frames: display by rotating -90deg inside a
  `container-type: size` box (see `video-player.module.css`). Never re-encode to "fix" orientation.
- Archive: one year drum controls the selected year's entries; the year lives in `?year=` (`src/lib/url-state.ts`).
  Each year is prerendered (`archive/[[...year]]`, via a rewrite in `next.config.ts`): keep it so, or shared links flash.
  Years and entries are derived from `src/data/stills.ts` (`archiveYears`) — never hard-code a year in a component.
  Only horizontal swipes/trackpad gestures turn the drum; never capture vertical wheel or touch scrolling.
  On tall screens the archive is pinned (`position: sticky`) and the year follows native scroll progress; keep the
  CSS media queries and `STICKY_QUERY` in `archive-rolodex.tsx` identical. No scroll locks or scroll hijacking.
- Visualization previews: per-project `previewStart`/`previewEnd` live only in `src/data/visualization.ts` (3–5 s,
  chosen by inspecting frames; Turbo 41.8 s is AK's collision shot). One preview at a time; release media on stop.
- Interactive targets ≥ 44px (`--hit`), visible focus (`--focus-ring`), respect `prefers-reduced-motion` via tokens.
- Motion: native CSS with the motion tokens in `globals.css` (`--d-press…--d-slow`, `--press-*`, `--nudge`); no
  animation dependencies, springs, bounces, magnetic/scramble effects or large scaling. Never delay navigation.
- Landing loader (AK, 2026-12-22): one full 2.2 s lap minimum, two at most, first load of `/` only; never on in-app navigation. All
  timing is CSS in `landing-loader.module.css`; `initial-load.ts` reads those animations: never add a timer. Never animate the opacity
  of the loader itself during the lap (it would fade the circuit). Artwork: `monza-circuit.*` (monza-7, CC BY 4.0, keep the
  attribution). Dev-only preview: `/loader-preview` (`page.dev.tsx`). Tests on `/` must wait for it (`openHome`).
- Fonts: next/font names a local family after its constant (`googleSansFlex`, `googleSans`), so do not rename those. Their fallbacks
  are measured in `globals.css`; a new family needs one too (tested).

## Checks
`npx tsc --noEmit` · `npm run lint` · `npm run test:unit` · `npm run build` · `npx playwright test` (stop anything on
port 3100 first) · `npm run verify:media` · `node scripts/measure.mjs` (needs `npm start -- -p 3100`).

Status, decisions and open items: `docs/PRODUCTION.md`.
