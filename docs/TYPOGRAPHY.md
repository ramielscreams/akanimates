# Typography

Current direction (AK, 2026-12-21, second directive): **Google Sans Flex** for display, **Google Sans** for the
interface, **Roboto Serif** for biography and editorial prose. All three are SIL OFL 1.1; the official licence texts
are in `public/licenses/fonts/`. Anything else below is a recommendation only and needs AK's approval.

## Implementation

- Source: the official Google Fonts releases (SIL Open Font License 1.1), served from this site; no request goes to Google at
  runtime. Google Sans and Google Sans Flex are the unmodified Latin WOFF2 files in `src/app/fonts`, loaded with
  `next/font/local`; Roboto Serif comes through `next/font/google`, which downloads it at build time (`src/app/layout.tsx`).
- Axes loaded: `wght` (1–1000) and `wdth` (25–151). `opsz` is left out on purpose: it grows the preloaded Latin file
  from ~120 KB to ~369 KB, and the display role needs one fixed proportion at every size. `GRAD`, `ROND` and `slnt`
  are not used (no measured benefit; each would add file size).
- Roles (tokens in `src/app/globals.css`):
  - **Display** (`.display`, landing words, Rolodex years): weight 900, `--display-axes: "wdth" 25`. Calibrated
    against the former Barlow Condensed Black by measured occupied width (ARCHIVE 3.38em vs 3.33em) and by eye for
    apparent weight (800 looked light, 1000 too heavy). Applied through `font-variation-settings` because CSS
    `font-stretch` cannot go below 50%.
  - **Interface** (`--f-ui`: navigation, buttons, labels, landing numbers, metadata, media controls): Google Sans,
    variable weight 400–700, no extra axes. Its `GRAD` axis was not loaded: no measured need, and it adds file size.
  - **Prose** (`--f-prose`: About biography, Privacy, 404 message, landing caption): Roboto Serif, weight axis only,
    `preload: false` (it is never the first text on a page).
  - Not used: Flex's `opsz` (see above; it also changes a word's width with its size, which would break the landing
    fit) and `GRAD` (Google Sans Flex has no grade axis).
- Fallback (2026-12-22): `next/font/google` builds a size-adjusted fallback from a table inside Next.js
  (`next/dist/server/capsize-font-metrics.json`). Next 16.5.3 has no `googleSans` or `googleSansFlex` entry there, so it logged
  "Failed to find font override values" and shipped both without a fallback. `next/font/local` measures the file itself, but at its
  default width and weight, which is wrong for the display role (`wdth` 25, weight 900). So the automatic fallback is off for these two
  and `globals.css` declares measured ones: Arial Bold at 74% for display, Arial at 102% and Arial Bold at 97.5% for the interface,
  with the fonts' own ascent and descent. `tests/structure.node.mjs` fails if a font without a fallback is added.

  | Measured (fonts blocked against loaded) | Before | After |
  |---|---|---|
  | VISUALIZATION while fonts load | 8.9em, over its 5.9em column | 5.75em, fits at 21 sizes |
  | Mercedes-Benz album: content moves by | 135 px (the title wrapped) | 0 px |
  | Display words, width difference | 36–59% | 0–14% (words such as VISUALIZATION under 1%) |
  | Render-blocking font CSS | 25.4 KB (6.5 KB compressed), 43 faces | 12.9 KB (3.9 KB), 11 faces |
  | Font files preloaded | 118.5 + 35.7 KB | the same two files |

  Safari ignores `ascent-override`, so there a line's text can sit a few pixels higher or lower until the font arrives.

## Before and after (measured 2026-12-21, Chromium, 1440 × 900 and 375 × 812)

Width change of the rendered text at the same font size; "lines" is the number of lines the text wraps to.

| Element | Before | After | Width | Lines |
|---|---|---|---|---|
| Page titles (`About`, `Privacy`, album, `Visualization`, 404) | Barlow Condensed 900, 153.6px | Google Sans Flex 900 wdth 25 | −1% to +3% | 1 → 1 |
| Rolodex panel numeral / year tabs | Barlow Condensed 900 | same as display | +3% | 1 → 1 |
| Uppercase labels (12px, 600, tracked) | system UI (Segoe UI here) | Google Sans 600 (second pass; widths not re-measured) | — | unchanged (sweep) |
| Entry and project titles (16–18px, 600) | system UI | Google Sans 600 (second pass; widths not re-measured) | — | 1 → 1 (sweep) |
| Landing caption | Roboto Serif 400 | Roboto Serif 400 (restored in the second pass) | 0% | 1 → 1 |
| Landing words | Barlow Condensed 900, 156px | Google Sans Flex 900 wdth 25, 91px (equal columns) | — | 1 → 1 |

The landing words are smaller by design, not by the font change: the grid is now two equal columns that must fit
the full word VISUALIZATION (5.77em) after its number, instead of VIZ, so one common size is fitted to one column
(`landing.module.css`, `--longest`): ~91 px at 1440 × 900, 22.5 px at 320 px. Container sizes and wrapping are
unchanged everywhere else.

## Recommendations (ranked)

Evaluated: Google Sans Flex, Neue Montreal, Suisse Int'l, Neue Haas Grotesk, Univers, Söhne, Space Grotesk,
Manrope, Instrument Sans, Instrument Serif, Bodoni Moda, Fraunces, Roboto Serif, plus Archivo (Omnibus-Type).
Criteria: a genuinely condensed heavy display cut (the landing and Rolodex depend on it), uppercase proportions,
tabular-looking numerals for years, long-form readability, behaviour over dark photographs and the purple/red
palette, licence, and delivery size.

### 1. Google Sans Flex (implemented)
- Display: Google Sans Flex 900, `wdth` 25. Interface: Google Sans Flex 400–600, default width.
  Optional editorial: Instrument Serif (OFL) for pull quotes on About, if AK wants a contrasting voice.
- Sections: everything. Licence: SIL OFL 1.1, free for web use, self-hosted.
- Why: one ~120 KB file covers condensed display, interface and prose; the width axis gives a true condensed
  face without a second family; open licence; humanist details keep it warmer than a strict grotesque.
- Trade-off: it is Google's product face and widely recognisable; the condensed extreme is less distinctive than
  a dedicated condensed design.

### 2. Söhne (Klim Type Foundry)
- Display: Söhne Schmal (condensed) Fett/Kräftig. Interface: Söhne Buch / Halbfett. Optional editorial: Tiempos
  Text (Klim) for long biography text.
- Sections: display for landing, page titles and Rolodex years; Söhne for navigation, labels and body.
- Licence: commercial; Klim web licences are per font and priced by monthly page views, WOFF2 files only.
- Why: Akzidenz-Grotesk lineage gives an engineered, editorial precision that suits automotive work; the Schmal
  width is a real condensed design with excellent numerals.

### 3. Archivo (Omnibus-Type, Google Fonts)
- Display: Archivo 800–900 at `wdth` 62 (ExtraCondensed). Interface: Archivo 400–600 at `wdth` 100. Optional
  editorial: Fraunces (variable `opsz`, OFL) for the About biography.
- Licence: SIL OFL, free, self-hostable via `next/font`.
- Why: a grotesque built for headlines with a width axis; heavier, more industrial and more "motorsport" than
  Google Sans Flex, while staying free and small.

### 4. Neue Haas Grotesk (Monotype; Christian Schwartz revival)
- Display: Neue Haas Grotesk Display 75 Bold / 95 Black. Interface: Neue Haas Grotesk Text 55 / 65. Optional
  editorial: Instrument Serif.
- Licence: commercial web licence from Monotype (page-view based).
- Why: the most refined and restrained option; very strong uppercase. No condensed width, so the landing grid would
  need a smaller size or a different composition.

### 5. Instrument Sans + Instrument Serif (Instrument, Google Fonts)
- Display: Instrument Sans 700 at its condensed width. Interface: Instrument Sans 400–600. Editorial: Instrument
  Serif for titles on About and album intros.
- Licence: SIL OFL, free.
- Why: a coherent free sans/serif pair with an editorial feel. Weight tops out at 700, so the display would read
  lighter than today's 900.

### Considered and not ranked
- **Neue Montreal** (Pangram Pangram; commercial web licence by page views): attractive, but no condensed width.
- **Suisse Int'l** (Swiss Typefaces; commercial): excellent, with a Condensed family; on a par with Söhne,
  ranked below it for numeral design at display sizes.
- **Univers / Univers Next** (Monotype; commercial): has condensed cuts but reads corporate.
- **Space Grotesk** (OFL): idiosyncratic shapes; reads tech/startup rather than refined.
- **Manrope** (OFL): interface face; no condensed width or heavy display weight.
- **Bodoni Moda, Fraunces, Roboto Serif** (OFL): editorial accents only; high-contrast Bodoni hairlines break up
  over photographs at small sizes.

Licence notes come from the foundries' published licence pages (2026-12-21); prices were not checked and must be
confirmed at purchase.
