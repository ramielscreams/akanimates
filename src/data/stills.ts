// Single source of truth for photography: albums (real photos only), the home selection and the event archive.

export type Photo = { src: string; width: number; height: number; alt: string };
export type AlbumRow = { kind: "single" | "pair" | "wide"; photos: Photo[] };
export type Album = {
  slug: string;
  title: string;
  year?: string;
  cover: Photo & { position: string };
  rows: AlbumRow[];
};

const photos = (slug: string, title: string, sizes: Array<[number, number]>): Photo[] =>
  sizes.map(([width, height], i) => ({
    src: `/work/stills/${slug}/${slug}-${String(i + 1).padStart(2, "0")}.jpg`,
    width,
    height,
    alt: `${title}, photograph ${i + 1} of ${sizes.length}.`,
  }));

const single = (p: Photo): AlbumRow => ({ kind: "single", photos: [p] });
const pair = (a: Photo, b: Photo): AlbumRow => ({ kind: "pair", photos: [a, b] });
const wide = (p: Photo): AlbumRow => ({ kind: "wide", photos: [p] });
const repeat = (size: [number, number], n: number) => Array.from({ length: n }, () => size);

const f40_2026 = photos("f40-2026", "Ferrari F40, 2026", [[1080, 1349], ...repeat([1080, 1350], 4), [1080, 1349], [1080, 1350]]);
const sf90xx = photos("sf90xx", "Ferrari SF90XX", [...repeat([1440, 1800], 7), [1440, 1799]]);
const clkGtr = photos("clk-gtr", "Mercedes-Benz CLK GTR", [...repeat([758, 1349], 4), [1080, 607], [1080, 1349], ...repeat([758, 1349], 3)]);
const p993 = photos("993", "Porsche 993", [[1080, 1350], [1080, 1350], [1080, 1350], [1080, 1349], [1080, 1350]]);
const f40_2025 = photos("f40-2025", "Ferrari F40, 2025", repeat([1170, 2080], 5));
const tailshots = photos("tailshots", "Tailshots", [[1440, 1799], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1799], [1440, 1799], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1799]]);
const ultrace = photos("mercedes-benz-ultrace", "Mercedes-Benz at Ultrace", repeat([1206, 2144], 4));

// Sequences and cover crops are carried over unchanged from the previous editorial layout.
export const albums: Album[] = [
  {
    slug: "f40-2026",
    title: "F40",
    year: "2026",
    cover: { src: "/photos/stills-selection/f40-2026.jpg", width: 1080, height: 1350, alt: "Black Ferrari F40 hood detail.", position: "58% 58%" },
    rows: [single(f40_2026[0]), pair(f40_2026[1], f40_2026[2]), pair(f40_2026[3], f40_2026[4]), pair(f40_2026[5], f40_2026[6])],
  },
  {
    slug: "sf90xx",
    title: "SF90XX",
    cover: { ...sf90xx[2], alt: "Ferrari SF90XX.", position: "50% 54%" },
    rows: [single(sf90xx[0]), pair(sf90xx[1], sf90xx[2]), pair(sf90xx[3], sf90xx[4]), pair(sf90xx[5], sf90xx[6]), single(sf90xx[7])],
  },
  {
    slug: "clk-gtr",
    title: "CLK GTR",
    cover: { src: "/photos/stills-selection/clk-gtr.jpg", width: 1080, height: 1349, alt: "Mercedes-Benz CLK GTR side and windscreen detail.", position: "58% 44%" },
    rows: [pair(clkGtr[0], clkGtr[1]), pair(clkGtr[2], clkGtr[3]), wide(clkGtr[4]), pair(clkGtr[5], clkGtr[6]), pair(clkGtr[7], clkGtr[8])],
  },
  {
    slug: "993",
    title: "993",
    cover: { src: "/photos/stills-selection/993.jpg", width: 1080, height: 1350, alt: "Red Porsche 993 headlight with flowers.", position: "56% 45%" },
    rows: [single(p993[0]), pair(p993[1], p993[2]), pair(p993[3], p993[4])],
  },
  {
    slug: "f40-2025",
    title: "F40",
    year: "2025",
    cover: { src: "/photos/stills-selection/f40-2025.jpg", width: 1170, height: 2080, alt: "Red Ferrari F40 beside a swimming pool.", position: "58% 42%" },
    rows: [single(f40_2025[0]), pair(f40_2025[1], f40_2025[2]), pair(f40_2025[3], f40_2025[4])],
  },
  {
    slug: "tailshots",
    title: "Tailshots",
    cover: { ...tailshots[6], alt: "Tailshots collection.", position: "50% 58%" },
    rows: [single(tailshots[0]), pair(tailshots[1], tailshots[2]), pair(tailshots[3], tailshots[4]), pair(tailshots[5], tailshots[6]), pair(tailshots[7], tailshots[8]), single(tailshots[9])],
  },
  {
    slug: "mercedes-benz-ultrace",
    title: "Mercedes-Benz Ultrace",
    cover: { src: "/photos/stills-selection/mercedes-benz-ultrace.jpg", width: 1206, height: 2144, alt: "Mercedes-Benz race car windscreen and bodywork detail.", position: "65% 32%" },
    rows: [pair(ultrace[0], ultrace[1]), pair(ultrace[2], ultrace[3])],
  },
];

/** The six albums shown on the home page, in the previously curated order. */
export const selection = ["f40-2026", "sf90xx", "clk-gtr", "993", "f40-2025", "tailshots"].map(
  (slug) => albums.find((a) => a.slug === slug)!,
);

export const getAlbum = (slug: string) => albums.find((a) => a.slug === slug);
export const albumPhotos = (album: Album) => album.rows.flatMap((r) => r.photos);
export const albumLabel = (album: Album) => [album.title, album.year].filter(Boolean).join(" ");

export type ArchiveEvent = { year: string; event: string; album?: string };

/** Event archive (newest first). Groupings confirmed by AK; add `album` once event photography is published. */
export const archive: ArchiveEvent[] = [
  { year: "2026", event: "Goodwood" },
  { year: "2026", event: "Formula One" },
  { year: "2025", event: "Ultrace" },
  { year: "2025", event: "Formula One" },
  { year: "2024", event: "Goodwood" },
  { year: "2024", event: "Ultrace" },
];

export type ArchiveEntry = { title: string; kind: "event" | "album"; album?: Album };
export type ArchiveYear = { year: string; entries: ArchiveEntry[]; cover?: Album["cover"] };

/**
 * The hierarchical archive: years (newest first), each holding its events plus every album dated that year.
 * Derived entirely from data, so a new year needs only new `archive` / `albums` entries.
 */
export const archiveYears: ArchiveYear[] = [...new Set([...archive.map((e) => e.year), ...albums.flatMap((a) => (a.year ? [a.year] : []))])]
  .sort((a, b) => Number(b) - Number(a))
  .map((year) => {
    const events: ArchiveEntry[] = archive
      .filter((e) => e.year === year)
      .map((e) => ({ title: e.event, kind: "event", album: e.album ? getAlbum(e.album) : undefined }));
    const linked = new Set(events.map((e) => e.album?.slug));
    const dated: ArchiveEntry[] = albums
      .filter((a) => a.year === year && !linked.has(a.slug))
      .map((a) => ({ title: a.title, kind: "album", album: a }));
    const entries = [...events, ...dated];
    return { year, entries, cover: entries.find((e) => e.album)?.album?.cover };
  });
