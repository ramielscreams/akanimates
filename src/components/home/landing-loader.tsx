"use client";

import { type Ref, useEffect } from "react";
import { type LoadState, useInitialLoad } from "./initial-load";
import styles from "./landing-loader.module.css";
import { MonzaCircuit } from "./monza-circuit";

/** The two layers, without any loading logic (also used by /loader-preview). The artwork can be swapped freely. */
export function LoaderLayers({ state, ref }: { state: LoadState; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={styles.loader} data-landing-loader data-state={state} aria-hidden="true">
      <div className={styles.backdrop} data-lap />
      <MonzaCircuit />
    </div>
  );
}

/**
 * One lap of Monza over the landing page while it first loads, thinning out to reveal the photograph. When it ends is
 * decided in initial-load.ts; how it looks is in landing-loader.module.css. Lap preview in development: /loader-preview.
 */
export function LandingLoader() {
  const state = useInitialLoad();
  // The pointer is stopped by the loader itself; inert does the same for the keyboard until the page is revealed. Only the
  // controls are inert: the main landmark and the heading stay available to assistive technology during the lap.
  useEffect(() => {
    const controls = document.querySelectorAll<HTMLElement>(".skip-link, header, main nav, footer");
    const setInert = (inert: boolean) => controls.forEach((el) => (el.inert = inert));
    setInert(state === "loading");
    return () => setInert(false);
  }, [state]);
  return <LoaderLayers state={state} />;
}
