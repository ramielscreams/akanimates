# AKANIMATES — production tracker and release report

Branch `production/december-2026` (from `master` @ `c2b71e6`). Last updated 2026-12-20.
Status: **implementation complete and verified locally; not deployed, not pushed** (see "Needs AK").

## 1. Baseline findings (2026-12-20)

- `master` contained **committed merge-conflict markers** in 8 files (merge `35bbe82`), so production could not build.
  Resolved in `8a6d9a8`. Rollback to `c2b71e6` is therefore *not* a working state — use `8a6d9a8` or later.
- Local `node_modules` had drifted from the lockfile (Next 16.4.5 installed vs 16.2.10 pinned); reinstalled with `npm ci`.
- The six year/event albums (Goodwood, Ultrace, Formula One) had **no photographs** — only placeholder media and
  filler copy. Only seven albums contain real photographs.
- `gh` CLI is not authenticated on this machine (no PR could be opened from here).

## 2. What shipped (7 experiences)

| Experience | Route | Notes |
|---|---|---|
| Home | `/` | Existing hero photo (F40 + LaFerrari) uncropped in its own column ≥900px, full-bleed below. |
| Chronological Rolodex | `/#archive` | Sticky 3D drum, one 3:2 panel per event, 740ms rotation, active index derived from native scroll (no wheel capture, no trap), direct year/event buttons, live region, reduced-motion crossfade. |
| Photography selection + albums | `/#stills`, `/stills/[album]` | The six previously curated albums with their cover crops; grid resolves to 1×6, 2×3, 3×2 or 6×1 only. Album sequences preserved; each row fits one viewport; `<dialog>` lightbox with arrows/swipe/Esc and focus return. |
| Visualization | `/visualization` | 10 projects, rotated masters, 5s muted previews (hover / first tap; one at a time; unmounted on leave = no background network), theater `<dialog>` player: play/pause, seek, time, mute, volume, fullscreen, keys Space/K, ←/→, M, F, Esc. `?project=` is shareable and Back closes it. |
| About + contact | `/about` | Existing bio copy; disciplines from the directive; events derived from the confirmed archive; REACH ME with icon links (email, Instagram, LinkedIn). |
| 404 | any unknown URL | Returns HTTP 404 with branded page and section links. |
| Loading | `loading.tsx`, player, lightbox | Thin progress line appears only after 300ms of streaming; buffering spinner and retryable error state in the player; no forced durations. |

Legacy URLs (`/work`, `/work?mode=cgi&project=…`, `/work/stills/:year/:collection`, `/photography/*`, `/cgi`,
`/design/*`, `/contact`) are permanent (308) redirects. `/privacy` was kept as a legal utility page and corrected to
describe the current code (no cookies, no storage).

## 3. Decisions

- **Removed** the six empty event album pages rather than publish placeholders; events appear in the Rolodex and
  can link to an album by setting `album` in `src/data/stills.ts` once photographs exist.
- Archive limited to AK's confirmed groupings (2026 Goodwood/F1, 2025 Ultrace/F1, 2024 Goodwood/Ultrace). Older data
  also listed 2025 Goodwood and 2026 Ultrace without assets — dropped as unverified. Unverified locations
  ("Wroclaw", "Trackside") and filler bios were removed.
- CGI masters are portrait-encoded horizontal footage; the UI rotates them. Per-film letterbox was measured from
  frames and stored as data so tiles crop bars consistently; the player always shows the full frame.
- Design system consolidated into `src/app/globals.css` tokens + CSS Modules (was ~7,470 lines of layered CSS and
  Tailwind). Fonts: Barlow Condensed 900 (display) and Roboto Serif (prose), both SIL OFL, self-hosted by
  `next/font`; UI text uses the platform system font (SF on Apple devices — referenced, not redistributed).
- No component/animation/icon libraries were added: native `<dialog>`, CSS 3D transforms and transitions, an in-house
  8-icon SVG set. Evaluated alternatives (Radix/React Aria dialogs, Embla, Vidstack/Media Chrome, PhotoSwipe/YARL,
  Motion/GSAP) were not needed for this scope; each would add bundle weight and maintenance.

## 4. Verification (measured)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` | pass |
| `npm run build` (Next 16.5.3) | pass — all routes static/SSG |
| Playwright: 125 tests × desktop Chromium, Firefox, WebKit + Pixel 7, iPhone 14 emulation | **115 passed, 10 skipped** (hover/keyboard-only cases on touch projects) |
| axe-core (WCAG 2.0/2.1/2.2 A+AA rules) on `/`, `/visualization`, `/about`, `/privacy`, an album | 0 violations in all 5 browsers |
| Horizontal overflow at 320, 375, 768, 1024, 1920, 2560 (live resize) | none |
| `npm audit` | 0 vulnerabilities |
| Media integrity (`scripts/verify-media.mjs`) | 75 originals, 0 missing/changed/unlisted; `git diff c2b71e6..HEAD -- public` empty |

Lab metrics (`docs/lab-metrics.json`, local production server, Chromium; mobile = Pixel 7, 4× CPU, 150ms RTT,
~1.6 Mbps). These are **lab numbers, not field data**:

| Route | Mobile LCP | Desktop LCP | CLS | Transfer (mobile) | JS |
|---|---|---|---|---|---|
| `/` | 1.29 s | 0.12 s | 0 | 362 KB | 162 KB |
| `/visualization` | 1.67 s | 0.17 s | 0 | 334 KB | 162 KB |
| `/stills/clk-gtr` | 1.98 s | 0.10 s | 0 | 581 KB | 165 KB |
| `/about` | 1.11 s | 0.10 s | 0 | 266 KB | 156 KB |

Lighthouse itself was not run (not installed; no new tooling added). INP was not measured in the lab.
Screenshots for review: `docs/screenshots/` (375, 1440, 2560 px).

Independent review: Codex reviewed the branch diff; 3 findings fixed (history after Forward, iPhone fullscreen,
mouse-drag swipe), 1 left by design (Space toggles playback while a slider is focused). Codex did not cover the
Rolodex index maths or accessibility; those are covered by the tests above instead.

## 5. Known limitations

- Real Safari/iOS devices were not available; WebKit and iPhone results are Playwright emulation.
- On iPhone, fullscreen uses the native player, which shows the master as encoded (sideways in portrait).
  Re-encoding upright derived copies (originals untouched) would fix this — needs AK's approval.
- Album photo alt text is generic ("Ferrari F40, 2026, photograph 3 of 7"); descriptive alt text per photo needs AK.
- First uncached request for each image triggers AVIF encoding (slow on a cold server); hosting with a persistent
  image cache (e.g. Vercel) avoids repeat cost.
- Rolodex event panels are typographic because no event photography exists yet.

## 6. Deployment

The previous setup ignores `.vercel`, suggesting Vercel. Nothing has been deployed by this work.

1. Review and merge the PR from `production/december-2026` into `master` (needs a push — see below).
2. Vercel: framework preset Next.js, build `npm run build`, Node 20+. Production domain akanimates.com.
   Self-hosting alternative: `npm ci && npm run build && npm start` behind a reverse proxy (needs a persistent
   `.next/cache` for image optimisation).
3. After deploy: open `/`, `/visualization?project=turbo`, `/stills/clk-gtr`, `/work?mode=cgi` (must redirect),
   `/does-not-exist` (must be 404), `/sitemap.xml`, `/robots.txt`.

## 7. Rollback

- Vercel: promote the previous production deployment (instant, no rebuild).
- Git: `git revert` the merge commit on `master` and redeploy. Do **not** roll back to `c2b71e6` or earlier
  `master` (conflict markers; does not build); the last buildable pre-redesign state is `8a6d9a8`.

## 8. Needs AK (authorisation / input)

1. Push `production/december-2026` and open the PR (`gh auth login` is required on this machine, or push from yours).
2. Confirm hosting/deployment target and approve production deployment.
3. Event photography for Goodwood / Formula One / Ultrace, if those should become albums.
4. Optional: approve upright derived video copies for iPhone fullscreen; descriptive alt text per photograph.
5. Confirm the brand kit referenced in the directive — only the palette in the directive was available to this work
   (accessible text tints `#6E9BEB` / `#E8667F` applied as specified).
