"use client";

import { useEffect, useRef, useState } from "react";
import { Landing } from "@/components/home/landing";
import veil from "@/components/home/landing-loader.module.css";
import { MonzaCircuit } from "@/components/home/monza-circuit";
import { useReducedMotion } from "@/lib/url-state";
import styles from "./preview.module.css";

/** Development only (see pageExtensions in next.config.ts): the real veil and artwork over the real landing page,
    held open so a whole lap can be watched, paused or scrubbed. The site's own loading is not involved. */
export default function LoaderPreview() {
  const veilRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(true);
  const [covered, setCovered] = useState(true);
  const reduced = useReducedMotion();
  const laps = () => veilRef.current?.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation) ?? [];

  const setPlay = (play: boolean) => {
    laps().forEach((a) => (play ? a.play() : a.pause()));
    setPlaying(play);
  };
  const scrub = (cycle: number) => {
    setPlay(false);
    laps().forEach((a) => (a.currentTime = cycle * Number(a.effect!.getTiming().duration)));
  };

  // The slider follows the lap while it plays.
  useEffect(() => {
    if (!playing || !covered || reduced) return;
    let frame = requestAnimationFrame(function follow() {
      const progress = laps()[0]?.effect?.getComputedTiming().progress;
      if (sliderRef.current && progress != null) sliderRef.current.value = String(progress);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, covered, reduced]);

  return (
    <>
      <Landing />
      <div ref={veilRef} className={veil.veil} data-state={covered ? "preview" : "ready"} aria-hidden="true">
        <MonzaCircuit />
      </div>
      <section className={styles.controls} aria-label="Loader preview">
        <button type="button" onClick={() => setPlay(!playing)} disabled={reduced || !covered}>
          {playing ? "Pause" : "Play"}
        </button>
        <label>
          {reduced ? "Reduced motion: static outline" : "Lap 1 draws, lap 2 clears"}
          <input ref={sliderRef} type="range" min={0} max={0.999} step={0.001} defaultValue={0} disabled={reduced || !covered} onChange={(e) => scrub(Number(e.target.value))} />
        </label>
        <button
          type="button"
          onClick={() => {
            setCovered(!covered);
            setPlaying(true);
          }}
        >
          {covered ? "Reveal page" : "Show loader"}
        </button>
      </section>
    </>
  );
}
