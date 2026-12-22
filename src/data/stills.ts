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

type Size = [width: number, height: number];

/** `alts` describe only what is visible in each photograph, in file order. */
const photos = (slug: string, sizes: Size | Size[], alts: string[]): Photo[] =>
  alts.map((alt, i) => {
    const [width, height] = (Array.isArray(sizes[0]) ? sizes[i] : sizes) as Size;
    return { src: `/work/stills/${slug}/${slug}-${String(i + 1).padStart(2, "0")}.jpg`, width, height, alt };
  });

const single = (p: Photo): AlbumRow => ({ kind: "single", photos: [p] });
const pair = (a: Photo, b: Photo): AlbumRow => ({ kind: "pair", photos: [a, b] });
const wide = (p: Photo): AlbumRow => ({ kind: "wide", photos: [p] });

const f40_2026 = photos("f40-2026", [[1080, 1349], [1080, 1350], [1080, 1350], [1080, 1350], [1080, 1350], [1080, 1349], [1080, 1350]], [
  "Front half of a black Ferrari F40 in profile on a coastal road, with rocks and sea behind.",
  "Ferrari shield on the front wing of a black F40, beside the door mirror and front wheel.",
  "Black Ferrari F40 nose from above, with the Ferrari badge between the headlights.",
  "Rear corner of a black Ferrari F40: louvred engine cover, F40 lettering in the wing support and a round tail light.",
  "Rear half of a black Ferrari F40 in profile, with its fixed rear wing against the sea.",
  "Close-up of the prancing horse on a Ferrari F40 steering wheel.",
  "Black Ferrari F40 with its pop-up headlights raised, parked on a coastal road under a grey sky.",
]);
const sf90xx = photos("sf90xx", [[1440, 1800], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1799]], [
  "Dark Ferrari SF90 XX from the rear on a hillside road at dusk, above a coastal town.",
  "Rear wing and full-width red light bar of a dark Ferrari SF90 XX.",
  "Dark Ferrari SF90 XX bonnet with twin white stripes, low sun flaring on the headlight.",
  "Pentax film camera on the dashboard of a Ferrari SF90 XX, above the red XX badge.",
  "Dark Ferrari SF90 XX with white stripes on a sloping road, the sea at sunset behind.",
  "Dark Ferrari SF90 XX with white stripes parked by a beach, below a green hillside.",
  "Front of a dark Ferrari SF90 XX with its headlights on, under a pink sunset sky.",
  "Dark Ferrari SF90 XX head-on in a beach car park, with a rocky headland behind.",
]);
const clkGtr = photos("clk-gtr", [[758, 1349], [758, 1349], [758, 1349], [758, 1349], [1080, 607], [1080, 1349], [758, 1349], [758, 1349], [758, 1349]], [
  "Front wheel and door of a Mercedes-Benz CLK GTR, partly under a black cover.",
  "Paper passes printed Ultrace 2026 tucked under the wiper of a Mercedes-Benz CLK GTR.",
  "Silver Mercedes-Benz CLK GTR race car head-on in a dark warehouse.",
  "Silver Mercedes-Benz CLK GTR from above the front corner, with D2 Privat, Warsteiner and Mobil 1 livery.",
  "Mercedes-Benz CLK GTR headlights with Bridgestone and Mobil 1 lettering.",
  "Black-and-white view of a Mercedes-Benz CLK GTR windscreen, door mirror and number 2 panel.",
  "Multi-spoke front wheel of a Mercedes-Benz CLK GTR on a concrete floor.",
  "View along the silver bonnet of a Mercedes-Benz CLK GTR towards its windscreen and orange mirrors.",
  "Silver Mercedes-Benz CLK GTR in a dark warehouse, its rear under a black cover.",
]);
const p993 = photos("993", [[1080, 1350], [1080, 1350], [1080, 1350], [1080, 1349], [1080, 1350]], [
  "Red Porsche 993 with its door open, surrounded by pink, white and red flowers.",
  "Porsche crest on red bodywork above red and white flowers.",
  "White and pink flowers filling the open doorway of a red Porsche 993.",
  "Gold BBS wheel of a Porsche 993 behind red flowers.",
  "Red Porsche 993 headlight framed by pink and white flowers.",
]);
const f40_2025 = photos("f40-2025", [1170, 2080], [
  "Red Ferrari F40 in profile beside a swimming pool, with trees and a dark garden house behind.",
  "Red Ferrari F40 across a pool, seen past white blossom.",
  "Red Ferrari F40 from the rear beside a pool, framed by green leaves.",
  "Front of a red Ferrari F40 on the grass above swimming pool steps.",
  "Red Ferrari F40 in profile across a pool, with a dark red tree in the foreground.",
]);
const tailshots = photos("tailshots", [[1440, 1799], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1799], [1440, 1799], [1440, 1800], [1440, 1800], [1440, 1800], [1440, 1799]], [
  "Red Ferrari tail with horizontal slats, a prancing horse and two rectangular exhausts.",
  "Pale blue Pagani Imola Roadster tail with three round lights and gold details.",
  "Gold Lamborghini Miura SV tail with a 1971 SV plate.",
  "Dark carbon-fibre Pagani Utopia tail with its script badge and round lights.",
  "Blue Lamborghini Countach tail with red light clusters and paired exhausts.",
  "Dark Pagani Utopia Roadster tail in warm light.",
  "Black Pagani Zonda Arrivederci tail with red and blue stripes and a tall rear wing.",
  "Silver Mercedes-Benz CLK GTR tail and rear wing from below.",
  "Lit round tail lights on an orange and black car, beside a Pagani Huayra Roadster.",
  "Blue Ferrari race car tail with round red and orange lights and Pirelli lettering.",
]);
const ultrace = photos("mercedes-benz-ultrace", [1206, 2144], [
  "Two silver Mercedes-Benz prototype race cars on a brick floor under bright ceiling panels.",
  "Twin headlights in the silver nose of a Mercedes-Benz prototype race car.",
  "Curved windscreen and silver bodywork of a Mercedes-Benz prototype race car from above.",
  "Silver Mercedes-Benz prototype race car nose, with a second car marked J. Mass and K. Wendlinger behind.",
]);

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
    cover: { ...sf90xx[2], position: "50% 54%" },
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
    cover: { ...tailshots[6], alt: "Black Pagani Zonda tail with a tall rear wing.", position: "50% 58%" },
    rows: [single(tailshots[0]), pair(tailshots[1], tailshots[2]), pair(tailshots[3], tailshots[4]), pair(tailshots[5], tailshots[6]), pair(tailshots[7], tailshots[8]), single(tailshots[9])],
  },
  {
    slug: "mercedes-benz-ultrace",
    title: "Mercedes-Benz",
    year: "2026",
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

/** Event archive (newest first). Groupings confirmed by AK; `album` links an event to its photographs. */
export const archive: ArchiveEvent[] = [
  { year: "2026", event: "Goodwood" },
  { year: "2026", event: "Formula One" },
  { year: "2026", event: "Ultrace", album: "mercedes-benz-ultrace" },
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
    // An album dated on its own represents the year before an event's album does.
    return { year, entries, cover: [...dated, ...events].find((e) => e.album)?.album?.cover };
  });
