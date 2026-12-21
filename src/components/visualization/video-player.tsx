"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { MotionProject } from "@/data/visualization";
import { Icon } from "@/components/icon";
import styles from "./video-player.module.css";

const HIDE_CONTROLS_MS = 2500;

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const clock = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/** Player for the rotated masters. Rotation lives on the stage so fullscreen keeps it. */
export function VideoPlayer({ project }: { project: MotionProject }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number>(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [waiting, setWaiting] = useState(true);
  const [failed, setFailed] = useState(false);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    // Opened by a click, so playback with sound is permitted; fall back to muted if a browser refuses.
    const video = videoRef.current;
    video?.play().catch(() => {
      if (!video) return;
      video.muted = true;
      video.play().catch(() => setWaiting(false));
    });
    return () => window.clearTimeout(hideTimer.current);
  }, []);

  const wake = () => {
    setIdle(false);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setIdle(true), HIDE_CONTROLS_MS);
  };

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
    wake();
  };
  const seek = (t: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = Math.min(Math.max(t, 0), v.duration || 0);
    wake();
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
    wake();
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.fullscreenEnabled) void stageRef.current?.requestFullscreen().catch(() => undefined);
    // iPhone has no element fullscreen: use the native player (shows the master as encoded).
    else (videoRef.current as WebkitVideo | null)?.webkitEnterFullscreen?.();
  };

  // Client Components are prerendered by App Router, so browser globals need a server-safe guard.
  const canFullscreen =
    typeof document !== "undefined" &&
    (document.fullscreenEnabled || "webkitEnterFullscreen" in HTMLVideoElement.prototype);

  // Backgrounding the tab pauses playback (resuming is left to the viewer).
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) videoRef.current?.pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Shortcuts work anywhere while the player is mounted (it only exists inside the open theater).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const onSlider = e.target instanceof HTMLInputElement;
      if (onSlider) return;
      const k = e.key.toLowerCase();
      if (k === " " || k === "k") {
        if (e.target instanceof HTMLButtonElement && k === " ") return; // let the focused button act
        e.preventDefault();
        toggle();
      } else if (!onSlider && (k === "arrowright" || k === "arrowleft")) {
        e.preventDefault();
        seek((videoRef.current?.currentTime ?? 0) + (k === "arrowright" ? 5 : -5));
      } else if (k === "m") toggleMute();
      else if (k === "f" && canFullscreen) toggleFullscreen();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const progress = duration ? (time / duration) * 100 : 0;
  const loaded = duration ? (buffered / duration) * 100 : 0;
  const controlsHidden = playing && idle;

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-idle={controlsHidden || undefined}
      onPointerMove={wake}
      onFocusCapture={wake}
    >
      <div className={styles.rotate}>
        <video
          ref={videoRef}
          className={styles.video}
          src={project.video}
          poster={project.poster}
          playsInline
          preload="auto"
          aria-label={`${project.title} video`}
          onClick={toggle}
          onPlay={() => {
            setPlaying(true);
            wake();
          }}
          onPause={() => {
            setPlaying(false);
            setIdle(false);
          }}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onProgress={(e) => {
            const b = e.currentTarget.buffered;
            if (b.length) setBuffered(b.end(b.length - 1));
          }}
          onVolumeChange={(e) => {
            setMuted(e.currentTarget.muted);
            setVolume(e.currentTarget.volume);
          }}
          onError={() => {
            setFailed(true);
            setWaiting(false);
          }}
        />
      </div>

      {waiting && !failed ? (
        <span className={styles.spinner} role="status">
          <span className="sr-only">Loading video</span>
        </span>
      ) : null}

      {failed ? (
        <div className={styles.error} role="alert">
          <p>This video couldn’t be loaded.</p>
          <button
            type="button"
            className={styles.retry}
            onClick={() => {
              setFailed(false);
              setWaiting(true);
              const video = videoRef.current;
              video?.load();
              void video?.play().catch(() => setWaiting(false));
            }}
          >
            Try again
          </button>
        </div>
      ) : null}

      <div className={styles.controls} role="group" aria-label="Playback controls">
        <button type="button" className={styles.button} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <span className={styles.time}>
          {clock(time)}
          <span aria-hidden="true"> / </span>
          <span className="sr-only"> of </span>
          {clock(duration)}
        </span>
        <input
          type="range"
          className={styles.scrubber}
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Seek"
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          style={{ "--progress": `${progress}%`, "--loaded": `${loaded}%` } as CSSProperties}
        />
        <button type="button" className={styles.button} onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
          <Icon name={muted || volume === 0 ? "muted" : "volume"} />
        </button>
        <input
          type="range"
          className={`${styles.scrubber} ${styles.volume}`}
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => {
            const v = videoRef.current;
            if (!v) return;
            v.volume = Number(e.target.value);
            v.muted = v.volume === 0;
          }}
          aria-label="Volume"
          style={{ "--progress": `${(muted ? 0 : volume) * 100}%`, "--loaded": "0%" } as CSSProperties}
        />
        {canFullscreen ? (
          <button type="button" className={styles.button} onClick={toggleFullscreen} aria-label="Toggle full screen">
            <Icon name="fullscreen" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
