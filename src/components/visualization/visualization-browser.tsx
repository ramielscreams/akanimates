"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import { getMotionProject, type MotionProject, motionProjects, PREVIEW_SECONDS, tileZoom } from "@/data/visualization";
import { VideoPlayer } from "./video-player";
import styles from "./visualization-browser.module.css";

const HOVER_INTENT_MS = 120;

function Preview({ project }: { project: MotionProject }) {
  const end = project.previewStart + PREVIEW_SECONDS;
  return (
    <video
      className={styles.preview}
      src={`${project.video}#t=${project.previewStart}`}
      muted
      autoPlay
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      // Loop only the ~5s preview segment.
      onTimeUpdate={(e) => {
        if (e.currentTarget.currentTime >= end) e.currentTarget.currentTime = project.previewStart;
      }}
    />
  );
}

// The URL is the single source of truth for the open project (?project=<slug>), so deep links,
// Back/Forward and in-page navigation cannot disagree.
const URL_EVENT = "ak:url";
const subscribeUrl = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
};
// Entries this page pushes for the player carry a marker, so Close knows whether Back stays on the site
// (also after Forward re-opens a player entry); deep-linked entries have no marker.
const PLAYER_STATE = { akPlayer: true };
const setUrl = (url: string, mode: "push" | "replace") => {
  const state = mode === "push" ? PLAYER_STATE : window.history.state;
  window.history[mode === "push" ? "pushState" : "replaceState"](state, "", url);
  window.dispatchEvent(new Event(URL_EVENT));
};

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function VisualizationBrowser() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const intentRef = useRef<number>(0);
  const pointerTypeRef = useRef("mouse");
  const [preview, setPreview] = useState<string | null>(null);
  const search = useSyncExternalStore(subscribeUrl, () => window.location.search, () => "");
  const reduceMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => false);
  const active = getMotionProject(new URLSearchParams(search).get("project")) ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    if (!active && dialog.open) dialog.close();
  }, [active]);

  const open = (project: MotionProject, trigger?: HTMLElement) => {
    if (trigger) triggerRef.current = trigger;
    setPreview(null);
    // Opening from the grid adds a history entry (Back closes); switching inside the player replaces it.
    setUrl(`/visualization?project=${project.slug}`, active ? "replace" : "push");
  };

  const close = () => {
    if (window.history.state?.akPlayer) {
      window.history.back();
    } else {
      setUrl("/visualization", "replace"); // arrived by deep link: never leave the site
    }
  };

  const step = (delta: number) => {
    if (!active) return;
    const i = motionProjects.indexOf(active);
    open(motionProjects[(i + delta + motionProjects.length) % motionProjects.length]);
  };

  const startPreview = (slug: string) => {
    window.clearTimeout(intentRef.current);
    if (reduceMotion) return;
    intentRef.current = window.setTimeout(() => setPreview(slug), HOVER_INTENT_MS);
  };
  const stopPreview = () => {
    window.clearTimeout(intentRef.current);
    setPreview(null);
  };

  return (
    <>
      <ol className={styles.grid}>
        {motionProjects.map((project, i) => (
          <li key={project.slug}>
            <button
              type="button"
              className={styles.tile}
              data-previewing={preview === project.slug || undefined}
              aria-label={`Play ${project.title}`}
              onPointerDown={(e) => (pointerTypeRef.current = e.pointerType)}
              onPointerEnter={(e) => e.pointerType !== "touch" && startPreview(project.slug)}
              onPointerLeave={(e) => e.pointerType !== "touch" && stopPreview()}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && startPreview(project.slug)}
              onBlur={stopPreview}
              onClick={(e) => {
                // Touch has no hover: the first tap previews, the second opens the player.
                if (pointerTypeRef.current === "touch" && !reduceMotion && preview !== project.slug) {
                  setPreview(project.slug);
                  return;
                }
                open(project, e.currentTarget);
              }}
            >
              <span className={styles.media}>
                <span className={styles.rotate} style={{ "--zoom": tileZoom(project) } as CSSProperties}>
                  <Image src={project.poster} alt="" fill sizes="(min-width: 1900px) 20vw, (min-width: 640px) 50vw, 100vw" className={styles.poster} />
                  {preview === project.slug && !reduceMotion ? <Preview project={project} /> : null}
                </span>
                <span className={styles.playHint} aria-hidden="true">
                  <Icon name="play" />
                </span>
              </span>
              <span className={styles.caption}>
                <span className="label">{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.title}>{project.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <dialog
        ref={dialogRef}
        className={styles.theater}
        aria-labelledby="player-title"
        onCancel={(e) => {
          e.preventDefault(); // route Esc through history so Back/Forward stay consistent
          close();
        }}
        onClose={() => triggerRef.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {active ? (
          <div className={styles.theaterInner}>
            <header className={styles.theaterBar}>
              <div>
                <p className="label">
                  <span className="dot-technical" aria-hidden="true" /> Visualization · {String(motionProjects.indexOf(active) + 1).padStart(2, "0")} / {motionProjects.length}
                </p>
                <h2 id="player-title" className={`display ${styles.theaterTitle}`}>
                  {active.title}
                </h2>
              </div>
              <div className={styles.theaterActions}>
                <button type="button" className={styles.round} onClick={() => step(-1)} aria-label="Previous project">
                  <Icon name="previous" />
                </button>
                <button type="button" className={styles.round} onClick={() => step(1)} aria-label="Next project">
                  <Icon name="next" />
                </button>
                <button type="button" className={styles.round} onClick={close} aria-label="Close player">
                  <Icon name="close" />
                </button>
              </div>
            </header>
            <VideoPlayer key={active.slug} project={active} />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
