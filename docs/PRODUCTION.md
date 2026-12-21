# AKANIMATES — production tracker and release report

Branch `production/december-2026` (from `master` @ `2d82761`). Last updated 2026-12-21.
Status: **implementation complete and verified locally; not pushed, not deployed** (see §9 "Needs AK").

## 1. Summary

Two directives were delivered on this branch:

1. **Rebuild** (`18e82d9`…`813ae0d`): seven experiences on one token-based design system, legacy redirects,
   cross-browser test suite, media-integrity tooling, Next.js 16.5.3 security upgrade.
2. **Remediation** (`1ef3a08`…`4e1f076`): the four review defects fixed with regression tests; the scroll Rolodex replaced
   by the approved **hierarchical archive** (year drum → that year's events and albums); repository-wide Codex audit
   with confirmed findings fixed; security/cache headers, error boundary, documentation consolidated.
3. **Archive-first homepage** (`3152f95`) — *reversed by AK's corrective directive*; see 4.
4. **Five independent sections** (HEAD). The rebuild (`fc6b78e`) and step 3 had merged the landing page, Stills and
   the Archive into `/`. That is undone without rolling anything back:
   - **`/` Home** — the original landing page recovered from `18e82d9` (last buildable original `master`): the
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
5. **Final refinement** (AK's directive, 2026-12-20):
   - **Landing destinations as a 2 × 2 grid** in AK's order — 01 / ARCHIVE · 02 / STILLS · 03 / VIZ · 04 / ABOUT
     ("Viz" visible; its link is announced as "03 / Visualization"). Type is sized from the grid's own width
     (container query units) so ARCHIVE always fits its column, and capped by height so both rows fit the first
     screen: ~156 px at 1440 × 900 (original single column: 161 px; the stacked four-line version had shrunk it to
     112 px), ~164 px on large/ultrawide screens. Phones keep 2 × 2 with each number above its word. Photo,
     gradients, caption, Privacy link and hover/focus language unchanged. Checked 320 px → 3440 px, portrait and
     landscape: no scrolling, no overflow.
   - **Archive persistence** (see §3): the archive pins while the visitor scrolls through one stretch per year.
   - **Visualization previews** (see §3a): per-project segments, recovered where they were good, re-chosen where not.
6. **Final engineering, HIG and production pass** (2026-12-21):
   - **Codex as main engineer for audits:** four focused passes (A lifecycle/media, B routes/SEO/config,
     C album lightbox/URL state, D independent final review) plus Claude's integration, visual and HIG work.
     Their findings and fixes are listed in §4.
   - **Motion system:** reusable tokens in `globals.css` (`--d-press`, `--d-fast`, `--d-base`, `--d-slow`, `--ease`,
     `--ease-out`, `--press-scale`, `--press-scale-surface`, `--press-dim`, `--nudge`). The patterns come from
     Radix, React Aria, Motion and Codrops, but each one is written in native CSS. Press-in on `:active` (fast in,
     normal release). A hover preview of the header's selection rule, which then grows to full strength on the
     current page. Directional arrow nudges, colour/opacity fades, and the phone Menu panel opening from its button
     (`@starting-style`). No animation dependency was added: every pattern is a few lines of CSS, and Motion or
     React Aria would add client JS to every page. Rejected: springs, bounces, magnetic effects, text scrambling,
     large scaling. Reduced motion zeroes durations, press scales and nudges.
   - **Landing loader** (functional placeholder; final design open):
     - **Timing:** `initial-load.ts` keeps the loader up only on the first document load of `/`, until the
       photograph decodes and fonts are ready. There is no minimum duration and a 4 s ceiling.
     - **Look:** `landing-loader.tsx` and its stylesheet: a brand-colour veil with a thin soft-purple progress line,
       fading out over the photograph.
     - **Never replays:** in-app navigation to `/` never shows it.
     - **Failure-safe:** a failed photo still reveals the page, and without JavaScript the veil lifts by itself.
     - **Accessibility:** it is aria-hidden and never takes pointer input.
     - **Measured:** lifts ~0.8 s after a local production load; mobile LCP of `/` unchanged (0.96 s).
   - **HIG / WCAG pass:** every route checked at 375 and 1440 px for targets < 44 px, focus visibility and axe
     (WCAG 2.2 AA + best practice): 0 axe violations. Short links (About's "Stills", 404 links) and the album's
     next-album link (39 px tall on phones) now meet 44 px. The Menu button shows its open state.
   - **History:** AI attribution trailers removed from this branch's unpublished commits; disabled for the project in
     `.claude/settings.json` (see §11).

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
- **Screen persistence (pinned interval):** when the screen is tall enough (≥ 600 px; ≥ 740 px below 640 px wide,
  where collections stack) and motion is allowed, `/archive` becomes one screen plus 65 svh of scroll per year. The
  frame is `position: sticky`; the year follows how far the visitor has scrolled through the section, then normal
  scrolling resumes. Controls (tabs, arrows, keys, swipe, trackpad) scroll smoothly to the chosen year's stretch,
  so the drum turns through any years in between; repeated presses count from the pending destination, so rapid
  input is never lost. A 1 px rule under the selector shows progress through the interval via a CSS view timeline
  (no JS; hidden where unsupported). Nothing is captured: vertical wheel/touch scroll the page as usual, and a
  trackpad gesture turns the drum only when it is clearly horizontal (|dx| > 2|dy|).
- **Fallback:** if the frame does not fit the screen (measured), on short screens, or with reduced motion, the archive
  is a normal block and controls switch the year directly. The fit decision is remembered per viewport (mobile
  toolbar height changes don't flip it); a late switch keeps the archive in view. The selected year survives resizes.
- **Motion:** 860 ms drum turn with a heavy-wheel deceleration (`--d-drum`, `--ease-drum`); panels 30° apart on a
  2.1×-width radius, so neighbours stay separate and visible; transitions retarget mid-flight. Every year's
  collection list shares one grid cell (inactive ones `inert` + hidden), so the page never changes height between
  years and the new list fades in behind the turning drum.
- **Reduced motion:** no pinning and no rotation; the active panel replaces the previous one with a short fade.
- **Data model** (`src/data/stills.ts`): `archive` (confirmed `{year, event, album?}`) + `albums` (with optional
  `year`) → derived `archiveYears: { year, entries[], cover }[]`, newest first. **Adding 2027 is a data-only change.**

### 3a. Visualization hover previews

Starts come from `18e82d9` (`src/data/cgi-projects.ts`, fixed 5 s window); there was never a `previewEnd`,
`hoverPreview` or `previewDuration` in history. Each project now has `previewStart`/`previewEnd` in
`src/data/visualization.ts`. Every window was checked frame by frame in Edge (H.264): brightness, frame-to-frame
motion and a contact sheet.

| Project | Window (s) | Source | Note |
|---|---|---|---|
| The Last Stand | 15–20 | recovered | car chase, strong motion |
| The Formula for Speed | 15–20 | recovered | on-track overtakes |
| Project: Evangelion | 107.5–111.5 | **new** | launch tube → unit lights up (5–10 ran into a kanji title card) |
| RS-FKN-R | 36–40.5 | **new** | night race (10–15 ended on black) |
| Regenmeister | 44–48.5 | **new** | sparks at speed (15–20 was a near-static helmet shot, then dark) |
| Tame the Untamable | 34–38.5 | **new** | one continuous mountain-road shot (15–20 near-black) |
| The Revolution | 10–15 | recovered | car through the wet |
| MF Ghost | 5–10 | recovered | wheel → livery details |
| Trackday | 5–10 | recovered | aerial → head-on 911 (one white transition) |
| Turbo | 41.8–46.8 | recovered | the traffic-collision sequence AK asked for |

Behaviour: after 120 ms hover intent a muted video mounts over the poster (source attached in the effect, with a
`#t=` media fragment); the poster stays until the video is playing at the segment, then a 200 ms cross-fade; the
segment loops while hovered; on leave the media is paused and released (`src` removed + `load()`), poster back.
Verified in Edge: visible within ~250 ms, loops 46.8 → 41.8, zero `<video>` after leaving, and a fast sweep across
seven tiles issues one request (only the tile the pointer settles on). Undecodable or failed media leaves the poster
(tested). Touch (first tap plays once, second opens), keyboard (opens directly), off-screen/hidden/navigation
teardown and reduced motion are unchanged. Fixed on the way: React's development double effect removed the source
and treated the interrupted `play()` (AbortError) as a failure, so previews never appeared in development.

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

Final pass (2026-12-21):

| Sev | Finding (source) | Resolution |
|---|---|---|
| High | Video player read `document` during server prerender (Codex A) | server-safe guard |
| Medium | Off-screen hover tile could still start its preview after the intent delay (Codex A) | pending intent tracked per tile and cancelled by the IntersectionObserver |
| Medium | Sitemap without `lastModified`; inconsistent OG URLs, no Twitter image (Codex B) | fixed in `sitemap.ts`, route metadata, `layout.tsx` |
| Medium | CSP covered only framing; `X-Powered-By` sent (Codex B) | full static CSP (`'unsafe-eval'` only in development), `poweredByHeader: false` |
| Low | `/_next/static` not marked immutable (Codex B) | one-year immutable cache |
| Low | Space/K on a focused seek or volume slider triggered player shortcuts (Codex A) | ignored while a slider has focus |
| Low | Player "Try again" reloaded but never played (Codex A) | reload, then play |
| P2 | Album pages preloaded the whole first row (Codex C) | only the first photo |
| P2 | Lightbox focus target depended on browser heuristics (Codex C) | dialog focused after `showModal()` |
| P3 | Lightbox arrow keys also scrolled the page (Codex C) | `preventDefault` |
| P3 | Targets under 44 px: About/404 short links, album next link on phones (HIG scan) | `min-width`/`min-height: var(--hit)` |
| P3 | `typedRoutes` (added by Codex B) broke type checking of string links | removed (not needed) |
| — | Two flaky tests: sitemap URL format, scroll read during a smooth scroll | tests corrected |

Reviewed with no defect found (Codex C): album page params/metadata/preload, `url-state.ts` (hydration-safe; `replace`
keeps Next's `history.state`, so Back/Forward scroll restoration works), `stills.ts` derivations, Privacy's own
stylesheet, error boundary retry, 404 links, redirect loops.

Not adopted: Codex's suggestion to remove horizontal-wheel year turning — the directive asks for trackpad support,
vertical scrolling is never captured, and tests prove it. Final independent Codex review (fresh context, HEAD
`053b8ed`): **no verified defects; "release-ready from a code standpoint."**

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

| Measure | `master` 2d82761 | Rebuild 813ae0d | Now |
|---|---|---|---|
| Tracked files (all / non-media) | 145 / 64 | 156 / 75 | 159 / 83 |
| `src/` files · lines · KB | 46 · 12,727* · 381 | 38 · 3,120 · 90 | 41 · 3,428 · 100 |
| Dependencies (runtime + dev) | 7 + 11 | 3 + 9 | 3 + 9 |
| Protected media (`public/`) | 89.7 MB | 89.7 MB | 89.7 MB (75 originals unchanged) |
| JS per route (gzip, from build) | did not build | — | 182–188 KB (≈180 KB shared React/Next runtime) |

\* includes committed merge-conflict duplicates. Non-media growth since the rebuild is tests (+4 files) and the
archive/error/url-state modules.

## 7. Verification (measured 2026-12-21, fresh production build)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` (src, tests, scripts) | pass |
| `npm run build` | pass — all routes static/SSG |
| `npm run test:unit` | 3/3 pass |
| `npx playwright test` — desktop Chromium, Firefox, WebKit; Pixel 7, iPhone 14 emulation | **261 passed, 39 skipped** (touch-only, hover-only, or H.264 in Playwright's Windows WebKit), 0 failed |
| axe-core WCAG 2.0/2.1/2.2 A+AA on `/`, `/visualization`, `/about`, `/privacy`, an album | 0 violations, all 5 projects |
| axe + best practice, 44 px targets, focus rings: every route at 375 and 1440 px | 0 violations; targets fixed (see §4) |
| Production console on every route (CSP) | no errors |
| Horizontal overflow, live resize 320–2560 px | none |
| Security headers, 206 byte ranges, media cache header | tested |
| `npm audit` | 0 vulnerabilities |
| Media integrity (`npm run verify:media`) | before and after: 75 originals, 0 problems |

Lab metrics (`docs/lab-metrics.json`; local `next start`, Chromium; mobile = Pixel 7, 4× CPU, 150 ms RTT, ~1.6 Mbps).
**Lab numbers, not field data:**

| Route | Mobile LCP | Desktop LCP | CLS | Transfer (mobile) |
|---|---|---|---|---|
| `/` Home | 0.96 s | 0.16 s | 0 | 406 KB |
| `/stills` | 1.61 s (1.5–2.0 across runs) | 0.19 s | 0 | 544 KB |
| `/archive` | 1.10 s | 0.16 s | 0 | 489 KB (all years' thumbnails load with the page) |
| `/visualization` | 1.35 s | 0.18 s | 0 | 346 KB |
| `/stills/clk-gtr` | 1.88 s | 0.13 s | 0 | 589 KB |
| `/about` | 1.07 s | 0.11 s | 0 | 280 KB |

The archive's year cover is served at quality 50 (`images.qualities: [50, 75]`; it is shown dimmed behind the
numeral). On `/stills` the first row of tiles is preloaded and phones receive the 828w variant (~2.2× density),
which brought mobile LCP from 2.1–2.7 s to 1.6–2.0 s. Originals are untouched; only the optimiser's derived copies differ.

Screenshots: `docs/screenshots/` (375, 1440, 2560 px; home, stills, archive, album, visualization, about, privacy, 404;
plus the restoration comparisons),
reviewed visually. Lighthouse and INP were not measured (no Lighthouse tooling installed; none added).

## 8. Known limitations

- Real Safari/iOS devices were not available; WebKit/iPhone results are Playwright emulation. Playwright's Windows
  WebKit cannot decode H.264, so hover playback was verified in Edge and Chromium, not WebKit.
- The pinned archive is tuned for today's 2–3 collections per year; if a year ever holds many more, a phone screen
  may not fit the frame and that viewport automatically uses the plain (non-pinned) archive.
- iPhone fullscreen uses the native player, which shows the master as encoded (sideways in portrait); upright
  derived copies (originals untouched) would fix it — needs AK's approval.
- `/?year=` is applied after hydration: a shared link to an older year shows the newest year for one frame first
  (the home page stays fully static).
- Event entries are typographic (no event photography exists); album alt text is generic per photo.
- First uncached request per image triggers AVIF encoding; hosting with a persistent image cache avoids repeats.
- The CSP allows inline scripts (`'unsafe-inline'`): Next's inline bootstrap would otherwise need per-request nonces,
  which would make every page dynamic.
- The landing loader's look is a placeholder by request; its final design is still open.

## 9. Needs AK (authorisation / input)

1. Push `production/december-2026` and open the PR (`gh auth login` on this machine, or push from yours).
2. Confirm hosting and approve production deployment (see README "Deployment"; rollback in README "Rollback").
3. Event photography for Goodwood / Formula One / Ultrace, if those should become albums (set `album` in data).
4. Optional: upright derived video copies for iPhone fullscreen; descriptive alt text per photograph.
5. Confirm the brand kit — only the directive's palette was available (accessible tints `#6E9BEB` / `#E8667F` applied).

## 10. Verdict (see also §11)

**Ready to ship from a code, test and media-integrity standpoint.** Remaining steps are AK's: push/PR review,
hosting choice and deployment.

## 11. Git history (2026-12-21)

All 17 earlier commits on this branch carried an automatic `Co-Authored-By: Claude …` trailer. This branch was never
pushed: no remote branch contains these commits. So the trailers were removed with a message-only rewrite
(`git filter-branch --msg-filter`) over `2d82761..HEAD`.
- **Unchanged:** every commit's tree, author, author date, committer and committer date were verified identical
  before and after.
- **Backup:** the previous history is kept in the local branch `backup/production-before-attribution-cleanup`.
- **Left alone:** `202bfb7` on `origin/master` also carries such a trailer. It is published history, so it was not
  touched; rewriting it would need a force-push.
- **Settings:** `.claude/settings.json` now disables commit and PR attribution for this project.
- **New hashes:** commit hashes changed, and references in docs and code comments were updated. The most cited one
  is the restored original site, `8a6d9a8` → `18e82d9`. Old → new for the whole branch:
  8a6d9a8→18e82d9, a748a1f→fc6b78e, 3a4c36f→2ef0bb1, d30e933→46509b2, dc5d624→5accfb1, c9b7ced→813ae0d,
  37cfe88→1ef3a08, 79df8e0→0375add, e78ee43→5cf62ac, 01b5988→27733f0, 03b9e1f→053b8ed, ba673f9→4e1f076,
  eb43224→3152f95, 18eca10→7717107, d091944→3593b0a, a9bc039→62e805a, 9b55276→c727880.
