"use client";

import { useEffect, useRef, useState } from "react";
import { Landing } from "@/components/home/landing";
import type { LoadState } from "@/components/home/initial-load";
import { LoaderLayers } from "@/components/home/landing-loader";
import { useReducedMotion } from "@/lib/url-state";
import styles from "./preview.module.css";

/** Development only (see pageExtensions in next.config.ts): the real loader over the real landing page and photograph,
    behaving as if everything were cached (one lap, then the reveal), with replay, pause and scrubbing. */
export default function LoaderPreview() {
  const loaderRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [playing, setPlaying] = useState(true);
  const reduced = useReducedMotion();

  const backdrop = () => loaderRef.current!.querySelector("[data-lap]")!;
  const animations = () => loaderRef.current!.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation);
  const lapMs = () => Number(backdrop().getAnimations()[0].effect!.getTiming().duration);

  /** Every layer runs on one timeline, so one time in milliseconds positions all of them. */
  const seek = (ms: number, play: boolean) => {
    setState("loading");
    setPlaying(play);
    animations().forEach((a) => {
      if (play) a.play();
      else a.pause();
      a.currentTime = ms; // last: a pause takes effect a frame later
    });
  };

  useEffect(() => {
    if (reduced) return;
    const lap = backdrop().getAnimations()[0];
    const reveal = () => {
      setState("ready");
      setPlaying(false);
    };
    lap.addEventListener("finish", reveal);
    // The slider and the readout follow what is on screen.
    let frame = requestAnimationFrame(function follow() {
      const progress = Math.min(1, Number(lap.currentTime) / Number(lap.effect!.getTiming().duration));
      const opacity = Math.round(Number(getComputedStyle(backdrop()).opacity) * 100);
      if (sliderRef.current) sliderRef.current.value = String(progress);
      if (readoutRef.current) readoutRef.current.textContent = `Lap ${Math.round(progress * 100)}% · background ${opacity}%`;
      frame = requestAnimationFrame(follow);
    });
    return () => {
      lap.removeEventListener("finish", reveal);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <>
      <Landing />
      <LoaderLayers ref={loaderRef} state={state} />
      <section className={styles.controls} aria-label="Loader preview">
        {reduced ? (
          <button type="button" onClick={() => setState(state === "ready" ? "loading" : "ready")}>
            {state === "ready" ? "Show loader" : "Reveal page"}
          </button>
        ) : (
          <>
            <button type="button" onClick={() => seek(0, true)}>
              Replay
            </button>
            <button type="button" disabled={state === "ready"} onClick={() => seek(Number(sliderRef.current!.value) * lapMs(), !playing)}>
              {playing ? "Pause" : "Play"}
            </button>
          </>
        )}
        <label>
          <span ref={readoutRef}>Reduced motion: still outline</span>
          <input ref={sliderRef} type="range" min={0} max={1} step={0.001} defaultValue={0} disabled={reduced} onChange={(e) => seek(Number(e.target.value) * lapMs(), false)} />
        </label>
      </section>
    </>
  );
}
