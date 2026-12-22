"use client";

import { useSyncExternalStore } from "react";

/**
 * Loading state for the landing page's first paint, separate from how it is shown (see landing-loader.tsx).
 *
 * "loading" only while the document that was first requested is the landing page, and until both its photograph and fonts
 * have arrived and the first lap is complete (AK, 2026-12-22: at least one full lap, cached or not; none under reduced
 * motion). A failed image counts as arrived (the page shows without it). The ceiling is two laps, for slow networks.
 * Lap and ceiling are the loader's own CSS animations, never a second timer that could drift from what is on screen.
 * Reaching / by in-app navigation, or coming back to it, is always "ready", so the loader never replays.
 */
export type LoadState = "loading" | "ready";

/** Set on the landing photograph in landing.tsx (a server component, so it spells the attribute out). */
const LANDING_PHOTO_ATTR = "data-landing-photo";

let state: LoadState | null = null;
const listeners = new Set<() => void>();

function finish() {
  if (state === "ready") return;
  state = "ready";
  listeners.forEach((notify) => notify());
}

/** Resolves when the loader may go. It looks at the animations once per frame: in tests their `finished` promise did not always settle
    in WebKit, and a page that waits for it forever would stay inert. */
async function firstReveal() {
  const photo = document.querySelector<HTMLImageElement>(`img[${LANDING_PHOTO_ATTR}]`);
  let arrived = false;
  void Promise.allSettled([photo?.decode(), document.fonts?.ready]).then(() => (arrived = true));
  const loader = document.querySelector("[data-landing-loader]");
  // Leaving the page during the lap (the Back button) removes the loader and ends the wait.
  while (loader?.isConnected) {
    await new Promise(requestAnimationFrame);
    const [ceiling] = loader.getAnimations(); // none until the stylesheet has arrived
    if (!ceiling) {
      if (arrived && document.readyState === "complete") return; // it never will
      continue;
    }
    const lap = loader.querySelector("[data-lap]")?.getAnimations()[0]; // none under reduced motion
    if (ceiling.playState === "finished" || (arrived && (!lap || lap.playState === "finished"))) return;
  }
}

function initialState(): LoadState {
  // The page the browser actually loaded; any later route is client-side navigation.
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const firstPath = new URL(entry?.name ?? window.location.href).pathname;
  if (firstPath !== "/") return "ready";

  void firstReveal().then(finish, finish);
  return "loading";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

const getSnapshot = () => (state ??= initialState());

export const useInitialLoad = () => useSyncExternalStore(subscribe, getSnapshot, () => "loading" as const);
