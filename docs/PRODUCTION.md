# AKANIMATES: production tracker

Last updated 2026-12-22. Work happens directly on `master`. **In development, not deployed:** akanimates.com still shows a GoDaddy site.

## 1. Readiness: 44.75 of 51 (88%)

1 = complete and verified · 0.75 = implemented, awaiting AK's review or a live host · 0.5 = partly complete · 0 = missing or not
started. **Scope change (AK, 2026-12-22):** testing on a physical iPhone, in physical Safari and with VoiceOver is out of scope. Those
three items were removed from the total (54 → 51), not counted as passed; do not list them as tasks or blockers again. The
automated accessibility and five-browser tests stay.

| Area | Score | Not yet at 1 |
|---|---|---|
| Creative and visual (8) | 8 | |
| Portfolio content (8) | 6 | Event photography: missing (0) · album dates and placement (0.5) · film descriptions (0.5) |
| Engineering (8) | 8 | |
| Accessibility and performance (7) | 6.75 | Field Core Web Vitals (0.75, need visitors) |
| Production infrastructure (11) | 7.25 | Hosting: project linked, nothing deployed (0.5) · domain: added to the project, DNS not switched (0.5) · HTTPS and monitoring (0 each) · caching, video ranges and rollback on the live host (0.75 each) |
| SEO (9) | 8.75 | Structured data not checked in Google's Rich Results test (0.75) |

**Launch blockers:** AK's approval to launch, a first deployment, the domain switch. No known code defect blocks a launch.

## 2. Needs AK

1. ~~Permission~~ Confirmed by AK on 2026-12-22: every photograph and film on the site may be public. Ask again for new media.
2. ~~Loading screen~~ Approved by AK on 2026-12-22 (§7, Loader). `npm run dev`, then `/loader-preview` to replay, pause or scrub it.
3. **CLK GTR** stays in Stills only (AK, 2026-12-22), although `clk-gtr-02` shows passes printed "Ultrace 2026".
4. **Vercel plan:** Hobby or Pro (§4), before launch.

## 3. Content audit

| Item | State |
|---|---|
| Albums | 7, with 48 photographs. Every file is used, every reference resolves, every cover exists |
| Descriptions (alt text) | All 48 written from the pictures on 2026-12-22, one each (tested). AK should check the car names |
| Events with photographs | 2026 Ultrace → Mercedes-Benz (4). The slug and folder stay `mercedes-benz-ultrace` |
| Events without photographs | 2026 Goodwood, 2026 Formula One, 2025 Ultrace, 2025 Formula One, 2024 Goodwood, 2024 Ultrace |
| Albums without a year | SF90XX, CLK GTR, 993, Tailshots (not in Archive for that reason) |
| Event dates | Year only; no days or places are recorded |
| Films | 10, each with poster, title and checked preview. No year, role, software or description |
| Unused original | `photos/film-red/mc12_mc.jpg` (protected, kept) |
| Hidden metadata | No GPS, serial numbers or dates in any photograph or film |

Year and event links are one line each in `src/data/stills.ts` once AK confirms them.

## 4. Deployment checklist

**Today (checked 2026-12-22):** this folder is linked to the Vercel project `akanimates` in the team `ak-animates` (Hobby), the team's only
project. Framework Next.js, root directory `./`, Node 26, no environment variables, **no deployments**, Git not connected.
`vercel.json` (`git.deploymentEnabled: false`) is on GitHub, so connecting Git later cannot deploy by itself. `akanimates.com` and
`www.akanimates.com` are attached to the project, but DNS still points at GoDaddy's website builder: `@` →
`13.248.243.5`, `76.223.105.230`, and `www` is a CNAME to `@`. The domain is registered at GoDaddy until 2027-06-21, with
GoDaddy nameservers. The link lives in `.vercel/`, which Git ignores.

**Hosting: Vercel** (runs this Next.js version without an adapter; image optimisation, CDN, video ranges and HTTPS included).
- Hobby is free, for non-commercial personal use only: 100 GB transfer and 5,000 image transformations a month. A portfolio
  that wins paid work may count as commercial; Pro is $20 a month with 1 TB. Check current terms before choosing.
- Size: 90 MB of media, 72 MB of it film (4–12 MB each). A visit without films is about 2 MB; 100 GB is roughly 14,000 film plays.
- Alternatives: Cloudflare Workers needs an adapter and paid image resizing; a VPS needs Node 22+, an HTTPS proxy
  that passes `Range`, and a persistent `.next/cache`.

**Before**
1. [x] Publishing permission confirmed (§2 item 1).
2. [x] Vercel project created and linked; automatic Git deployments off.
3. [ ] In GoDaddy, export or photograph every DNS record. Keep the two addresses above: they are the way back.

**Launch (only when AK says so)**
4. [ ] `vercel deploy` makes a preview from this folder. Test it with the list under "After". (Vercel may label a
   project's very first deployment production; visitors do not see it while DNS still points at GoDaddy.)
5. [ ] `vercel deploy --prod` publishes it. To deploy on every push to `master` instead, connect the repository
   (`vercel git connect`), set `deploymentEnabled` to `{ "*": false, "master": true }` in `vercel.json` and push.

**Domain** (stay on GoDaddy's nameservers)
6. [ ] In Vercel → Domains, set `www.akanimates.com` to redirect to `akanimates.com` (both are attached, but `www` would serve a second
   copy of the site). Note the exact DNS values Vercel shows.
7. [ ] In GoDaddy, disconnect the domain from the website builder, then change only the `A` record of `@` and the `CNAME` of `www`.
8. [ ] **Do not touch the Google Workspace records:** `MX` `smtp.google.com`, `TXT` `google-site-verification=…`,
   `TXT` `google._domainkey` (DKIM), `TXT` `_dmarc`. Do not move the nameservers.
9. [ ] Send and receive one email afterwards.

Separate email issue: the domain has **no SPF record** while DMARC is set to quarantine. Mail passes through DKIM alone.
Google's documented value is `v=spf1 include:_spf.google.com ~all` (add `include:` entries for any other sender first).

**After**
10. [ ] `/`, `/stills`, `/archive?year=2024`, `/visualization?project=turbo`, `/stills/clk-gtr`, `/work?mode=cgi` (redirect),
   `/does-not-exist` (404), `/sitemap.xml`, `/robots.txt`; `http://` and `www` redirect to `https://akanimates.com`.
11. [ ] Films seek (`206` responses); the second image request is a cache hit; security headers are present.
12. [ ] Google Search Console (the domain already has a verification record): submit the sitemap. Rich Results test. Link
    previews in WhatsApp and LinkedIn.
13. [ ] Monitoring: a free uptime check on `/` and Vercel's usage alerts. Field Core Web Vitals appear in Search Console after
    enough visits. Adding analytics would require changing the privacy page and the CSP.

**Rollback:** promote the previous Vercel deployment (instant). For the domain, restore the two GoDaddy addresses (TTL one hour).

## 5. Verification (2026-12-22, production build)

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npm run lint`, `npm run build` | pass, no warnings; every page static |
| `npm run test:unit` | 5 of 5 |
| Playwright, 5 browser projects | 401 passed, 0 failed, 54 skipped by design (touch, keyboard or hover cases on the other kind of device; H.264 in Windows WebKit) |
| axe-core, WCAG 2.2 A and AA (in the suite) | 0 violations |
| `npm run verify:media` | 75 originals, 0 problems |
| Internal links | 16 pages, 200 links: none broken, no console or hydration errors |
| `npm audit` | 0 vulnerabilities |
| Codex, independent reviews | 3 findings on the archive and player changes, 3 on the first loader; all fixed. Third review: 3 findings, none confirmed when tested |

Lighthouse 13.9 (lab; local server, simulated phone; these are not field data):

| Page | Performance | LCP | Blocking time | CLS |
|---|---|---|---|---|
| `/` | 99–100 (two runs) | 0.9 s | 80–110 ms | 0 |
| `/stills` | 99 | 1.4 s | 110 ms | 0 |
| `/archive` | 98–99 (two runs) | 1.1 s | 90–120 ms | 0 |
| `/visualization` | 99 | 1.0 s | 110 ms | 0 |
| `/stills/clk-gtr` | 99 | 1.7 s | 90–120 ms | 0 |
| `/about` | 96–99 (two runs) | 0.9 s | 120–220 ms | 0 |

Desktop: 100 on `/` and `/stills`. Accessibility, best practices and SEO: 100 on all nine addresses tested. One earlier
`/stills` run scored 69 (4.8 s blocking time); it did not repeat. JavaScript is about 180 KB compressed per page, nearly all
React and Next.js. Films: H.264 High, 0.4–1.9 Mbps, index at the start of the file, so they play while loading everywhere.

## 6. Known limits

- Playwright's WebKit stands in for Safari. On Windows it cannot decode H.264 or open "Arial Bold" by name, so three kinds of
  checks (film playback, real preview frames, landing words with missing fonts) run in the other engines only.
- **CSP keeps `script-src 'unsafe-inline'`.** Next.js puts about nine inline scripts in each page. Nonces would make every page
  dynamic; Next's experimental SRI covers script files, not inline scripts. The site takes no input and shows no user content,
  so the practical risk is low.
- The archive unpins, and scrolls normally, when a year's events do not fit the window: from about 5 events on a phone or
  8 on a 1440 × 900 screen (measured with up to 14).
- The landing page takes at least 2.6 s to become usable on every first visit or reload (AK's choice). Lighthouse does not count it.
- Playwright can miss its 5 s limit when all browsers run at once on a fresh build. Rerun the affected browser on its own before
  suspecting the site.
- First request of each image size is slower while it is encoded; the host's image cache covers later ones.

## 7. Design decisions

- Five independent sections. **Home** is the original landing page recovered from `4a0520c` (last buildable original
  `master`): photograph, crop (58% 68%), gradients, caption and Privacy link read from the running original. Its destinations
  are a 2 × 2 grid with one size fitted so VISUALIZATION fills a column.
- **Stills** holds the six curated albums; Visualization is the reference layout for every interior page.
- **iPhone full screen:** Apple's player would show the rotated masters sideways, so the site's own player fills the page
  instead. No upright copies of the films are needed.
- **Loader** (AK, 2026-12-22): on the first load of `/` only, one full clockwise lap of Monza in 2.2 s, cached or not. The backdrop thins
  out during the lap (100, 90, 75, 55, 30% at each quarter) over the landing photograph while the circuit stays opaque; after the
  line everything fades in 360 ms. Late assets carry the car into a second lap; two laps (4.4 s) are the ceiling. Until the
  reveal the header, words and footer are at 20% and cannot be pressed or focused. Reduced motion: a still outline, no lap to wait for.
  `landing-loader.module.css` holds all timing as CSS animations on one timeline; `initial-load.ts` only reads them;
  `monza-circuit.*` is the artwork: layout `monza-7` of julesr0y/f1-circuits-svg (CC BY 4.0, `public/licenses`). It matches
  the outline used before, which came from surveyed coordinates, to within 0.5% of its width.
- **Motion** is native CSS from tokens. Rejected: animation libraries, springs, bounces, magnetic and scramble effects.
- **Typography:** `docs/TYPOGRAPHY.md`.

### Archive (`/archive`)

- **One principal state:** the selected year, stored in `?year=` (shareable, survives reload; unknown values fall
  back to the newest year). Each year is prerendered (`archive/[[...year]]`, reached by a rewrite in `next.config.ts`), so a
  shared link has the right year in its first HTML, even without JavaScript. `src/lib/url-state.ts` provides the URL and reduced-motion stores shared with the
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
- **Quick input:** Firefox can drop a smooth scroll requested while another is finishing; the drum asks once more on
  `scrollend`, and never after the visitor scrolls by hand.
- **Data model** (`src/data/stills.ts`): `archive` (confirmed `{year, event, album?}`) + `albums` (with optional
  `year`) → derived `archiveYears: { year, entries[], cover }[]`, newest first. **Adding 2027 is a data-only change.**

### Visualization previews

Starts come from `4a0520c` (`src/data/cgi-projects.ts`, fixed 5 s window); there was never a `previewEnd`,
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

## 8. Git history and attribution

- `master` has 92 commits before 2026-12-22; every author is `ak`, with no AI trailers. GitHub's contributor data lists only
  `ramielscreams`.
- PR 1's commit was rewritten twice with AK's authorisation: `202bfb7` (author Claude) → `f75ad2e` (trailers removed) →
  `4e03293` (author `ak`). Its merge is now `ee94f08`. The old commit cannot be reached from any branch.
- GitHub keeps `refs/pull/1/head` → `202bfb7`, so **the PR 1 page still shows Claude as that commit's author**. Pushing cannot
  change pull request refs. The PR can be archived (hidden from everyone without triage access); it then also closes and locks.
- Recovery bundle, outside the repository: `Documents\akanimates-backups\akanimates-recovery-2026-12-22.bundle` (complete
  history, all former backup branches and the stash; restore-tested).
- The last buildable commit before the redesign is `4a0520c`; `c8002ca` and earlier contain committed conflict markers.
