// CGI / animation projects. Masters are horizontal footage stored rotated in 720x1280 portrait
// frames; the UI rotates them -90deg for display, so the originals never need re-encoding.

export type MotionProject = {
  slug: string;
  title: string;
  video: string;
  poster: string;
  /** Start (seconds) of the hover preview segment (3–5 s, looped on hover; played once on a first tap). */
  previewStart: number;
  /** End (seconds) of the hover preview segment. */
  previewEnd: number;
  /** Letterbox bar baked into the master, as a fraction of display height per side (measured). */
  letterbox: number;
};

const project = (file: string, title: string, previewStart: number, previewEnd: number, letterbox = 0): MotionProject => ({
  slug: file,
  title,
  video: `/work/cgi/${file}.mp4`,
  poster: `/work/cgi/posters/${file}.jpg`,
  previewStart,
  previewEnd,
  letterbox,
});

/** Tiles crop the letterbox (capped so ultra-wide films are not over-cropped); the player never does. */
export const tileZoom = (p: MotionProject) => Math.min(1 / (1 - 2 * p.letterbox), 1.35);

// Starts recovered from f67c9a7 (cgi-projects.ts, fixed 5 s window) unless noted. Every window was checked frame by
// frame (2026-12-20): moving footage, no title cards, black frames or credits.
export const motionProjects: MotionProject[] = [
  project("3rslaststand", "The Last Stand", 15, 20, 0.125),
  project("f1", "The Formula for Speed", 15, 20, 0.125),
  project("projecteva", "Project: Evangelion", 107.5, 111.5), // new: launch tube → unit lights up (5–10 ran into a title card)
  project("rsr", "RS-FKN-R", 36, 40.5), // new: night race (10–15 ended on black frames)
  project("senna", "Regenmeister", 44, 48.5, 0.25), // new: sparks at speed (15–20 was a near-static helmet shot)
  project("valour", "Tame the Untamable", 34, 38.5, 0.125), // new: one mountain-road shot (15–20 was near-black)
  project("venomf5revo", "The Revolution", 10, 15, 0.125),
  project("mfghost", "MF Ghost", 5, 10),
  project("3rstrack", "Trackday", 5, 10),
  project("turbo", "Turbo", 41.8, 46.8, 0.167), // traffic collision sequence
];

export const getMotionProject = (slug: string | null) => motionProjects.find((p) => p.slug === slug);
