"use client";

import { useSyncExternalStore } from "react";

/**
 * Loading state for the landing page's first paint, separate from how it is shown (see landing-loader.tsx).
 *
 * "loading" only while the document that was first requested is the landing page and its photograph and fonts are
 * still arriving. Ready as soon as they are (no minimum duration); a failed image counts as ready (the page shows
 * without it); MAX_WAIT_MS is a ceiling for slow networks, never a delay. Reaching / by in-app navigation, or coming
 * back to it, is always "ready", so the loader never replays.
 */
export type LoadState = "loading" | "ready";

const MAX_WAIT_MS = 4000;
/** Set on the landing photograph in landing.tsx (a server component, so it spells the attribute out). */
const LANDING_PHOTO_ATTR = "data-landing-photo";

let state: LoadState | null = null;
const listeners = new Set<() => void>();

function finish() {
  if (state === "ready") return;
  state = "ready";
  listeners.forEach((notify) => notify());
}

function initialState(): LoadState {
  // The page the browser actually loaded; any later route is client-side navigation.
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const firstPath = new URL(entry?.name ?? window.location.href).pathname;
  if (firstPath !== "/") return "ready";

  const photo = document.querySelector<HTMLImageElement>(`img[${LANDING_PHOTO_ATTR}]`);
  const timer = window.setTimeout(finish, MAX_WAIT_MS);
  void Promise.allSettled([photo?.decode(), document.fonts?.ready]).then(() => {
    window.clearTimeout(timer);
    finish();
  });
  return "loading";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

const getSnapshot = () => (state ??= initialState());

export const useInitialLoad = () => useSyncExternalStore(subscribe, getSnapshot, () => "loading" as const);
