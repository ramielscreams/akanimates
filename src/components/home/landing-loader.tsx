"use client";

import { useInitialLoad } from "./initial-load";
import styles from "./landing-loader.module.css";
import { MonzaCircuit } from "./monza-circuit";

/**
 * A veil over the landing page while it first loads, then a fade revealing the photograph. All timing lives in
 * initial-load.ts; the artwork is the one child and can be swapped freely. Purely visual: aria-hidden, never takes
 * pointer input, and the page underneath is readable throughout. Lap preview in development: /loader-preview.
 */
export function LandingLoader() {
  const state = useInitialLoad();
  return (
    <div className={styles.veil} data-landing-loader data-state={state} aria-hidden="true">
      <MonzaCircuit />
    </div>
  );
}
