# AKANIMATES — production tracker and release report

Branch `production/december-2026` (from `master` @ `c2b71e6`). Last updated 2026-12-20.
Status: **implementation complete and verified locally; not pushed, not deployed** (see §9 "Needs AK").

## 1. Summary

Two directives were delivered on this branch:

1. **Rebuild** (`8a6d9a8`…`c9b7ced`): seven experiences on one token-based design system, legacy redirects,
   cross-browser test suite, media-integrity tooling, Next.js 16.5.3 security upgrade.
2. **Remediation** (`37cfe88`…`ba673f9`): the four review defects fixed with regression tests; the scroll Rolodex replaced
   by the approved **hierarchical archive** (year drum → that year's events and albums); repository-wide Codex audit
   with confirmed findings fixed; security/cache headers, error boundary, documentation consolidated.
3. **Archive-first homepage** (`eb43224`) — *reversed by AK's corrective directive*; see 4.
4. **Five independent sections** (HEAD). The rebuild (`a748a1f`) and step 3 had merged the landing page, Stills and
   the Archive into `/`. That is undone without rolling anything back:
   - **`/` Home** — the original landing page recovered from `8a6d9a8` (last buildable original `master`): the
     F40/LaFerrari photograph at its original crop (58% 68%) under the same two gradients, the large AK mark, the
     numbered Barlow Condensed destinations with hairline rules, the Roboto Serif caption and the fixed bottom-left
     Privacy link. Values were read from the *running* original build (computed styles and winning CSS rules at
     1440, 768 and 375 px), not re-imagined. Deliberate differences: the destinations list STILLS · ARCHIVE ·
     VISUALIZATION · ABOUT (the original "WORK" hub no longer exists), so the original 11.2vw type is capped by height
     to fit four lines; the photo is served through `next/image` (AVIF) instead of a raw CSS background.
   - **`/stills` Stills** — the original "Stills / Selection" grid recovered from `stills-curated-opening`: Signal Red
     label and glow, 3:2 tiles in 1 / 2 / 3 columns (<640 / 640–1199 / ≥1200 px), corner arrow, hover caption and
     shade, "Explore archive" cue (now a link to `/archive`). Thumbnails, crops and order are AK's last curated six
     (`c4dd521`); an older 9-tile version (`57c72cc`) pointed only at empty event placeholders, so it was not used.
     Album pages stay at `/stills/[album]` (old `/photography/<album>` links redirect there).
   - **`/archive` Archive** — the hierarchical Rolodex, unchanged, on its own route (`components/archive`).
   - **Navigation** — logo = Home; STILLS · ARCHIVE · VISUALIZATION · ABOUT top right; below 640 px the original
     "Menu" button returns (native popover). Old URLs: `/work` → `/stills`, `/photography` → `/stills`,
     `/work/stills/<year>/…` and `/photography/<event>-<year>` → `/archive?year=<year>`, `/?year=` → `/archive?year=`.
   - Historical-vs-restored comparison: `docs/screenshots/restoration-desktop.jpg`, `restoration-mobile.jpg`.

Information architecture: `/` Home · `/stills` (+ `/stills/[album]`) · `/archive` · `/visualization` · `/about` ·
`/privacy` · custom 404, loading and error states.

## 2. The four identified defects

| # | Defect | Status | Fix | Regression test |
|---|---|---|---|---|
| 3.1 | Touch previews loop and keep downloading after scrolling away | **Fixed** | Touch previews play their 5 s segment once, then unmount; previews also stop when the tile leaves the viewport (IntersectionObserver), the page is hidden, the URL changes, or on unmount. Media is released (`src` removed + `load()`), per-start tokens stop late events ending a newer preview; "armed" (second tap opens) is separate from "playing". Hover previews still loop. | `tests/visualization.spec.ts` (once-only, viewport exit, hidden, hover loop) |
| 3.2 | `verify-media.mjs` breaks in paths with spaces | **Fixed** | `fileURLToPath(new URL("..", import.meta.url))`; inventory paths joined per-OS; independent of cwd. | `tests/verify-media.node.mjs`: fixture under `…/ak media */Portfólio with spaces`, run from another cwd; asserts CHANGED/MISSING/UNLISTED |
| 3.3 | Keyboard Enter after a touch tap previews instead of opening | **Fixed** | Keyboard clicks have `detail === 0` and always open; pointer type comes from `pointerdown` and is reset after every click and on `pointercancel`. (WebKit labels the click after a tap `pointerType: "mouse"`, so the click's own type is not trusted.) | Enter and Space after a touch pointer event open the player |
| 3.4 | Privacy imports About's CSS module | **Fixed** | `src/app/privacy/page.module.css`; shared look comes from tokens/primitives only. | `tests/structure.node.mjs` fails on any cross-route CSS import |

Measured network effect (mobile Chromium, 200 KB/s, 150 ms RTT): tapping Turbo loaded ~705 KB in 4 s; after
scrolling it off-screen both media requests were aborted and **0 KB** arrived in the next 8 s. Before the fix the
preview kept streaming the 11.7 MB file.

## 3. Hierarchical archive (signature interaction)

- **One principal state:** the selected year, stored in `?year=` (shareable, survives reload; unknown values fall
  back to the newest year). `src/lib/url-state.ts` provides the URL and reduced-motion stores shared with the
  Visualization player (`?project=`).
- **Outer layer — year drum:** 3:2 panels on a horizontal cylinder (CSS 3D transforms, 740 ms rotation, 280 ms
  fades from tokens); neighbours visible, further panels hidden. The active year is typographically dominant in the
  selector; each panel carries that year's cover from its own albums.
- **Inner layer — collections:** the selected year's events and dated albums as a direct, restrained list; albums
  link to `/stills/<slug>`, events without photography are labelled as events (nothing invented).
- **Input:** year tabs (WAI-ARIA tabs: ←/→/Home/End, roving tabindex), previous/next buttons, direct click,
  horizontal swipe (pointer events, `touch-action: pan-y`), horizontal trackpad gestures (one step per gesture).
  Vertical wheel and touch scrolling are never captured; no nested scroll areas.
- **Accessibility:** the decorative drum is `aria-hidden` and holds no focusable elements; a polite live region
  announces "2025: Ultrace, Formula One, F40"; every year tab keeps a 44 px target (only its label scales).
- **Reduced motion:** no rotation; the active panel replaces the previous one with a short fade.
- **Data model** (`src/data/stills.ts`): `archive` (confirmed `{year, event, album?}`) + `albums` (with optional
  `year`) → derived `archiveYears: { year, entries[], cover }[]`, newest first. **Adding 2027 is a data-only change.**

Current content: 2026 — Goodwood, Formula One, F40 album · 2025 — Ultrace, Formula One, F40 album ·
2024 — Goodwood, Ultrace. Only the two F40 albums carry a year in the existing data.

## 4. Additional defects found and resolved

| Sev | Finding (source) | Resolution |
|---|---|---|
| P1 | No route error boundary (Codex audit) | `src/app/error.tsx`, branded, uses Next 16 `retry()` |
| P2 | No security headers; public media served `max-age=0` (own audit, Codex) | `headers()` in `next.config.ts`: nosniff, Referrer-Policy, X-Frame-Options + CSP `frame-ancestors`, Permissions-Policy, HSTS; 1-week `Cache-Control` for `/photos`, `/work` (originals never change; not `immutable`, no hash in names) |
| P2 | Full player kept playing in a hidden tab (Codex) | pause on `visibilitychange` |
| P2 | Closing a deep-linked player left focus on `<body>` (Codex) | focus returns to that project's tile |
| P2 | Diagonal (mostly vertical) swipe changed lightbox photo (Codex) | horizontal movement must dominate |
| P2 | Year buttons shrank below 44 px via `transform: scale` (own review) | scale the label, not the button |
| P2 | Legacy event URLs landed on the archive without the year | redirects now go to `/?year=:year#archive` |
| P3 | Archive cards wrapped at ultrawide; oversized mobile thumbs (visual review) | wider card minimum, fluid thumb width |

Not adopted: Codex's suggestion to remove horizontal-wheel year turning — the directive asks for trackpad support,
vertical scrolling is never captured, and tests prove it. Final independent Codex review (fresh context, HEAD
`03b9e1f`): **no verified defects; "release-ready from a code standpoint."**

## 5. Files

- **Created:** `src/components/home/archive-rolodex.{tsx,module.css}`, `src/lib/url-state.ts`, `src/app/error.tsx`,
  `src/app/privacy/page.module.css`, `tests/archive.spec.ts`, `tests/visualization.spec.ts`,
  `tests/verify-media.node.mjs`, `tests/structure.node.mjs`, `AGENTS.md` (written by `next dev`; points to CLAUDE.md).
- **Modified:** `src/data/stills.ts`, `src/app/page.tsx`, `src/components/visualization/{visualization-browser,video-player}.tsx`,
  `src/components/stills/album-gallery.tsx`, `src/app/privacy/page.tsx`, `src/app/not-found.module.css`,
  `next.config.ts`, `package.json` (scripts, engines), `scripts/{verify-media,measure}.mjs`, `tests/site.spec.ts`,
  `README.md`, `CLAUDE.md`, this file, `docs/lab-metrics.json`, `docs/screenshots/*`.
- **Removed:** `src/components/home/rolodex.{tsx,module.css}` (superseded); `src/components/home/hero.{tsx,module.css}`
  and the rebuild's `home/stills-selection` (replaced by the restored landing page and Stills grid); `public/{file,globe,next,vercel,window}.svg`
  (create-next-app boilerplate, unreferenced, not portfolio media; recoverable from `42d2cf9`); empty `.codex/`.
- **Dependencies:** none added, updated or removed in the remediation (runtime: `next` 16.5.3, `react`/`react-dom`
  19.2.4; 9 dev dependencies).

## 6. Before / after

| Measure | `master` c2b71e6 | Rebuild c9b7ced | Now |
|---|---|---|---|
| Tracked files (all / non-media) | 145 / 64 | 156 / 75 | 159 / 83 |
| `src/` files · lines · KB | 46 · 12,727* · 381 | 38 · 3,120 · 90 | 41 · 3,428 · 100 |
| Dependencies (runtime + dev) | 7 + 11 | 3 + 9 | 3 + 9 |
| Protected media (`public/`) | 89.7 MB | 89.7 MB | 89.7 MB (75 originals unchanged) |
| JS per route (gzip, from build) | did not build | — | 182–188 KB (≈180 KB shared React/Next runtime) |

\* includes committed merge-conflict duplicates. Non-media growth since the rebuild is tests (+4 files) and the
archive/error/url-state modules.

## 7. Verification (measured 2026-12-20, fresh production build)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` (src, tests, scripts) | pass |
| `npm run build` | pass — all routes static/SSG |
| `npm run test:unit` | 3/3 pass |
| `npx playwright test` — desktop Chromium, Firefox, WebKit; Pixel 7, iPhone 14 emulation | **226 passed, 29 skipped** (touch-only or keyboard/hover-only cases), 0 failed |
| axe-core WCAG 2.0/2.1/2.2 A+AA on `/`, `/visualization`, `/about`, `/privacy`, an album | 0 violations, all 5 projects |
| Horizontal overflow, live resize 320–2560 px | none |
| Security headers, 206 byte ranges, media cache header | tested |
| `npm audit` | 0 vulnerabilities |
| Media integrity (`npm run verify:media`) | before and after: 75 originals, 0 problems |

Lab metrics (`docs/lab-metrics.json`; local `next start`, Chromium; mobile = Pixel 7, 4× CPU, 150 ms RTT, ~1.6 Mbps).
**Lab numbers, not field data:**

| Route | Mobile LCP | Desktop LCP | CLS | Transfer (mobile) |
|---|---|---|---|---|
| `/` Home | 0.95 s | 0.08 s | 0 | 398 KB |
| `/stills` | 1.58 s (1.6–2.0 across runs) | 0.19 s | 0 | 537 KB |
| `/archive` | 1.08 s | 0.16 s | 0 | 333 KB |
| `/visualization` | 1.36 s | 0.18 s | 0 | 340 KB |
| `/stills/clk-gtr` | 1.94 s | 0.14 s | 0 | 583 KB |
| `/about` | 0.96 s | 0.11 s | 0 | 274 KB |

The archive's year cover is served at quality 50 (`images.qualities: [50, 75]`; it is shown dimmed behind the
numeral). On `/stills` the first row of tiles is preloaded and phones receive the 828w variant (~2.2× density),
which brought mobile LCP from 2.1–2.7 s to 1.6–2.0 s. Originals are untouched; only the optimiser's derived copies differ.

Screenshots: `docs/screenshots/` (375, 1440, 2560 px; home, stills, archive, album, visualization, about, privacy, 404;
plus the restoration comparisons),
reviewed visually. Lighthouse and INP were not measured (no Lighthouse tooling installed; none added).

## 8. Known limitations

- Real Safari/iOS devices were not available; WebKit/iPhone results are Playwright emulation.
- iPhone fullscreen uses the native player, which shows the master as encoded (sideways in portrait); upright
  derived copies (originals untouched) would fix it — needs AK's approval.
- `/?year=` is applied after hydration: a shared link to an older year shows the newest year for one frame first
  (the home page stays fully static).
- Event entries are typographic (no event photography exists); album alt text is generic per photo.
- First uncached request per image triggers AVIF encoding; hosting with a persistent image cache avoids repeats.
- No CSP for scripts (Next's inline bootstrap would need per-request nonces, which would make every page dynamic).

## 9. Needs AK (authorisation / input)

1. Push `production/december-2026` and open the PR (`gh auth login` on this machine, or push from yours).
2. Confirm hosting and approve production deployment (see README "Deployment"; rollback in README "Rollback").
3. Event photography for Goodwood / Formula One / Ultrace, if those should become albums (set `album` in data).
4. Optional: upright derived video copies for iPhone fullscreen; descriptive alt text per photograph.
5. Confirm the brand kit — only the directive's palette was available (accessible tints `#6E9BEB` / `#E8667F` applied).

## 10. Verdict

**Ready to ship from a code, test and media-integrity standpoint.** Remaining steps are AK's: push/PR review,
hosting choice and deployment.
