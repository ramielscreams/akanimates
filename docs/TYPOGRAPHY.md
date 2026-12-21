# Typography

Current direction (AK, 2026-12-21): **Google Sans Flex** for every role. Anything else below is a recommendation
only and needs AK's approval before it is implemented.

## Implementation

- Source: the official Google Fonts release (SIL Open Font License 1.1), downloaded at build time and served from
  this site by `next/font/google` (`src/app/layout.tsx`). No request goes to Google at runtime.
- Axes loaded: `wght` (1–1000) and `wdth` (25–151). `opsz` is left out on purpose: it grows the preloaded Latin file
  from ~120 KB to ~369 KB, and the display role needs one fixed proportion at every size. `GRAD`, `ROND` and `slnt`
  are not used (no measured benefit; each would add file size).
- Roles (tokens in `src/app/globals.css`):
  - **Display** (`.display`, landing words, Rolodex years): weight 900, `--display-axes: "wdth" 25`. Calibrated
    against the former Barlow Condensed Black by measured occupied width (ARCHIVE 3.38em vs 3.33em) and by eye for
    apparent weight (800 looked light, 1000 too heavy). Applied through `font-variation-settings` because CSS
    `font-stretch` cannot go below 50%.
  - **Labels** (landing numbers): weight 500, `--label-axes: "wdth" 40`.
  - **Interface and prose**: default width, the weights the components already used (400/500/600).
- Fallback: `next/font` adds a size-adjusted local fallback; the landing loader waits for `document.fonts.ready`, so
  the landing grid only shows the fallback if the font takes longer than the loader's 4 s ceiling.

## Before and after (measured 2026-12-21, Chromium, 1440 × 900 and 375 × 812)

Width change of the rendered text at the same font size; "lines" is the number of lines the text wraps to.

| Element | Before | After | Width | Lines |
|---|---|---|---|---|
| Page titles (`About`, `Privacy`, album, `Visualization`, 404) | Barlow Condensed 900, 153.6px | Google Sans Flex 900 wdth 25 | −1% to +3% | 1 → 1 |
| Rolodex panel numeral / year tabs | Barlow Condensed 900 | same as display | +3% | 1 → 1 |
| Uppercase labels (12px, 600, tracked) | system UI (Segoe UI here) | Google Sans Flex 600 | +2% to +7% | unchanged |
| Entry and project titles (16–18px, 600) | system UI | Google Sans Flex 600 | +4% to +8% | 1 → 1 |
| Landing caption | Roboto Serif 400 | Google Sans Flex 400 | −12% | 1 → 1 |
| Landing words | Barlow Condensed 900, 156px | Google Sans Flex 900 wdth 25, 114px | — | 1 → 1 |

The landing words are smaller by design, not by the font change: the grid now has to fit the full word
VISUALIZATION (5.77em) beside ARCHIVE (3.38em) instead of VIZ, so one common size is fitted to the two widest
words (`landing.module.css`, `--words`). Container sizes and wrapping are unchanged everywhere else.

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
