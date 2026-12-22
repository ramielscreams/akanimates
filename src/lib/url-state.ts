// Client URL state shared by the archive (?year=) and the Visualization player (?project=).
// The URL is the single source of truth; components subscribe with useSyncExternalStore.
import { useSyncExternalStore } from "react";

export const URL_EVENT = "ak:url";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
};

/** Current location.search on the client; `prerendered` (the query this HTML was built for) during SSR and hydration. */
export const useLocationSearch = (prerendered = "") =>
  useSyncExternalStore(subscribe, () => window.location.search, () => prerendered);

/** Change the URL without navigation and notify subscribers. */
export function setUrl(url: string, mode: "push" | "replace", state: unknown = window.history.state) {
  window.history[mode === "push" ? "pushState" : "replaceState"](state, "", url);
  window.dispatchEvent(new Event(URL_EVENT));
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** prefers-reduced-motion as reactive state; false during SSR. */
export const useReducedMotion = () =>
  useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => false);

/** Any media query as reactive state; `false` during SSR (CSS carries the matching layout from first paint). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
