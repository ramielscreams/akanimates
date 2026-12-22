"use client";

import Image from "next/image";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { getMotionProject, type MotionProject, motionProjects, tileZoom } from "@/data/visualization";
import { setUrl, URL_EVENT, useLocationSearch, useReducedMotion } from "@/lib/url-state";
import { VideoPlayer } from "./video-player";
import styles from "./visualization-browser.module.css";

const HOVER_INTENT_MS = 120;

type PreviewMode = "loop" | "once";
type PreviewState = { slug: string; token: number; mode: PreviewMode };

function Preview({ project, mode, token, onDone }: { project: MotionProject; mode: PreviewMode; token: number; onDone: (token: number) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // The source is attached here (not as a prop) so it is restored whenever the effect re-runs after a cleanup that
    // released it; the media fragment makes the first request start at the segment.
    video.src = `${project.video}#t=${project.previewStart}`;
    void video.play().catch(fail);
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
    // fail only reads props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.video, project.previewStart, token]);

  // A play() interrupted by our own pause/seek/teardown rejects with AbortError: that is not a failure. Anything else
  // (autoplay refused, unsupported source) falls back to the poster.
  function fail(error: unknown) {
    if ((error as DOMException)?.name !== "AbortError") onDone(token);
  }

  const seekToStart = (video: HTMLVideoElement) => {
    video.currentTime = project.previewStart;
    void video.play().catch(fail);
  };

  return (
    <video
      ref={videoRef}
      className={styles.preview}
      data-ready={ready ? "true" : "false"}
      muted
      autoPlay
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      onLoadedMetadata={(e) => seekToStart(e.currentTarget)}
      onPlaying={(e) => {
        const video = e.currentTarget;
        if (video.currentTime + 0.25 < project.previewStart) {
          video.pause();
          seekToStart(video);
        } else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          setReady(true);
        }
      }}
      onTimeUpdate={(e) => {
        const video = e.currentTarget;
        if (video.currentTime < project.previewStart - 0.25) {
          seekToStart(video);
          return;
        }
        if (video.currentTime < project.previewEnd) return;
        if (mode === "once") onDone(token);
        else video.currentTime = project.previewStart;
      }}
      onError={() => onDone(token)}
    />
  );
}

// The URL is the single source of truth for the open project (?project=<slug>), so deep links,
// Back/Forward and in-page navigation cannot disagree.
// Entries this page pushes for the player carry a marker, so Close knows whether Back stays on the site
// (also after Forward re-opens a player entry); deep-linked entries have no marker.
const PLAYER_STATE = { akPlayer: true };

export function VisualizationBrowser() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const intentRef = useRef<number>(0);
  const intentSlugRef = useRef<string | null>(null);
  const pointerTypeRef = useRef("mouse");
  const previewTokenRef = useRef(0);
  const previewRef = useRef<PreviewState | null>(null);
  const tileRefs = useRef(new Map<string, HTMLLIElement>());
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const search = useLocationSearch();
  const reduceMotion = useReducedMotion();
  const active = getMotionProject(new URLSearchParams(search).get("project")) ?? null;
  // The dialog's close event fires after the URL is cleared, so remember which project was open.
  const lastProjectRef = useRef<string | null>(null);
  useEffect(() => {
    if (active) lastProjectRef.current = active.slug;
  }, [active]);

  const stopPreview = useCallback(() => {
    window.clearTimeout(intentRef.current);
    intentSlugRef.current = null;
    previewTokenRef.current += 1;
    previewRef.current = null;
    setPreview(null);
  }, []);

  const finishPreview = useCallback((token: number) => {
    if (previewTokenRef.current !== token) return;
    stopPreview();
  }, [stopPreview]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    if (!active && dialog.open) dialog.close();
  }, [active]);

  const open = (project: MotionProject, trigger?: HTMLElement) => {
    if (trigger) triggerRef.current = trigger;
    stopPreview();
    setArmed(null);
    // Opening from the grid adds a history entry (Back closes); switching inside the player replaces it.
    if (active) setUrl(`/visualization?project=${project.slug}`, "replace");
    else setUrl(`/visualization?project=${project.slug}`, "push", PLAYER_STATE);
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

  const startPreview = (slug: string, mode: PreviewMode) => {
    stopPreview();
    if (reduceMotion) return;
    const begin = () => {
      intentSlugRef.current = null;
      const token = previewTokenRef.current + 1;
      previewTokenRef.current = token;
      const next = { slug, token, mode };
      previewRef.current = next;
      setPreview(next);
    };
    if (mode === "once") begin();
    else {
      intentSlugRef.current = slug;
      intentRef.current = window.setTimeout(begin, HOVER_INTENT_MS);
    }
  };

  const stopPreviewIf = useCallback((slug: string) => {
    if (previewRef.current?.slug === slug || intentSlugRef.current === slug) stopPreview();
  }, [stopPreview]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          const slug = entry.target.getAttribute("data-project");
          if (slug) {
            stopPreviewIf(slug);
            setArmed((current) => (current === slug ? null : current));
          }
        }
      }
    });
    for (const tile of tileRefs.current.values()) observer.observe(tile);
    return () => observer.disconnect();
  }, [stopPreviewIf]);

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.hidden) stopPreview();
    };
    const stopOnRouteChange = () => stopPreview();
    document.addEventListener("visibilitychange", stopWhenHidden);
    window.addEventListener("popstate", stopOnRouteChange);
    window.addEventListener(URL_EVENT, stopOnRouteChange);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      window.removeEventListener("popstate", stopOnRouteChange);
      window.removeEventListener(URL_EVENT, stopOnRouteChange);
      window.clearTimeout(intentRef.current);
      previewTokenRef.current += 1;
    };
  }, [stopPreview]);

  return (
    <>
      <ol className={styles.grid}>
        {motionProjects.map((project, i) => (
          <li
            key={project.slug}
            data-project={project.slug}
            ref={(node) => {
              if (node) tileRefs.current.set(project.slug, node);
              else tileRefs.current.delete(project.slug);
            }}
          >
            <button
              type="button"
              className={styles.tile}
              data-previewing={preview?.slug === project.slug || undefined}
              aria-label={`Play ${project.title}`}
              onPointerDown={(e) => (pointerTypeRef.current = e.pointerType)}
              onPointerCancel={() => (pointerTypeRef.current = "mouse")}
              onPointerEnter={(e) => e.pointerType !== "touch" && startPreview(project.slug, "loop")}
              onPointerLeave={(e) => e.pointerType !== "touch" && stopPreview()}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && startPreview(project.slug, "loop")}
              onBlur={stopPreview}
              onClick={(e) => {
                // Trust the pointerdown type: WebKit reports the click after a tap as "mouse". Keyboard
                // activation (Enter/Space) has detail 0, so a stale touch type can never apply to it.
                const touch = e.detail !== 0 && pointerTypeRef.current === "touch";
                pointerTypeRef.current = "mouse";
                if (touch && !reduceMotion) {
                  if (armed === project.slug) {
                    open(project, e.currentTarget);
                  } else {
                    setArmed(project.slug);
                    startPreview(project.slug, "once");
                  }
                  return;
                }
                open(project, e.currentTarget);
              }}
            >
              <span className={styles.media}>
                <span className={styles.rotate} style={{ "--zoom": tileZoom(project) } as CSSProperties}>
                  <Image src={project.poster} alt="" fill preload={i < 2} sizes="(min-width: 1900px) 20vw, (min-width: 640px) 50vw, 100vw" className={styles.poster} />
                  {preview?.slug === project.slug && !reduceMotion ? (
                    <Preview project={project} mode={preview.mode} token={preview.token} onDone={finishPreview} />
                  ) : null}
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
        onClose={() => {
          // Deep links have no trigger tile: return focus to the open project's tile instead of the page body.
          const target = triggerRef.current ?? tileRefs.current.get(lastProjectRef.current ?? "")?.querySelector("button");
          target?.focus();
          triggerRef.current = null;
        }}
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
