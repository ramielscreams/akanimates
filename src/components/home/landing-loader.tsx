"use client";

import { useInitialLoad } from "./initial-load";
import styles from "./landing-loader.module.css";

/**
 * Presentation only (the visual design is still open): a brand-colour veil with a thin progress line over the
 * landing page while it first loads, then a fade revealing the photograph. All timing lives in initial-load.ts.
 * Purely visual: aria-hidden, never takes pointer input, and the page underneath is readable throughout.
 */
export function LandingLoader() {
  const state = useInitialLoad();
  return (
    <div className={styles.veil} data-landing-loader data-state={state} aria-hidden="true">
      <span className={styles.progress} />
    </div>
  );
}
