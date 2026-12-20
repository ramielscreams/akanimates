// CGI / animation projects. Masters are horizontal footage stored rotated in 720x1280 portrait
// frames; the UI rotates them -90deg for display, so the originals never need re-encoding.

export type MotionProject = {
  slug: string;
  title: string;
  video: string;
  poster: string;
  /** Start (seconds) of the ~5s hover preview segment. */
  previewStart: number;
  /** Letterbox bar baked into the master, as a fraction of display height per side (measured). */
  letterbox: number;
};

const project = (file: string, title: string, previewStart: number, letterbox = 0): MotionProject => ({
  slug: file,
  title,
  video: `/work/cgi/${file}.mp4`,
  poster: `/work/cgi/posters/${file}.jpg`,
  previewStart,
  letterbox,
});

/** Tiles crop the letterbox (capped so ultra-wide films are not over-cropped); the player never does. */
export const tileZoom = (p: MotionProject) => Math.min(1 / (1 - 2 * p.letterbox), 1.35);

export const PREVIEW_SECONDS = 5;

export const motionProjects: MotionProject[] = [
  project("3rslaststand", "The Last Stand", 15, 0.125),
  project("f1", "The Formula for Speed", 15, 0.125),
  project("projecteva", "Project: Evangelion", 5),
  project("rsr", "RS-FKN-R", 10),
  project("senna", "Regenmeister", 15, 0.25),
  project("valour", "Tame the Untamable", 15, 0.125),
  project("venomf5revo", "The Revolution", 10, 0.125),
  project("mfghost", "MF Ghost", 5),
  project("3rstrack", "Trackday", 5),
  project("turbo", "Turbo", 41.8, 0.167), // traffic collision sequence
];

export const getMotionProject = (slug: string | null) => motionProjects.find((p) => p.slug === slug);
