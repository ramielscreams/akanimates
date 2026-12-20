"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";
import { Icon } from "@/components/icon";
import { albumPhotos, type ArchiveYear } from "@/data/stills";
import { setUrl, useLocationSearch, useReducedMotion } from "@/lib/url-state";
import styles from "./archive-rolodex.module.css";

const SWIPE_PX = 40;
const WHEEL_PX = 60;
const WHEEL_QUIET_MS = 220;

/**
 * Hierarchical archive: one year drum (outer layer) and the selected year's events (inner layer).
 * The selected year lives in the URL (?year=), so it is shareable and survives reloads. Vertical
 * scrolling is never intercepted: only horizontal swipes and horizontal trackpad gestures turn the drum.
 */
export function ArchiveRolodex({ years }: { years: ArchiveYear[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const search = useLocationSearch();
  const reduceMotion = useReducedMotion();
  const requested = years.findIndex((y) => y.year === new URLSearchParams(search).get("year"));
  const active = requested >= 0 ? requested : 0;
  const current = years[active];

  const select = (index: number, focusTab = false) => {
    const next = Math.min(Math.max(index, 0), years.length - 1);
    if (focusTab) tabRefs.current[next]?.focus();
    if (next === active) return;
    const params = new URLSearchParams(window.location.search);
    params.set("year", years[next].year);
    setUrl(`${window.location.pathname}?${params}${window.location.hash}`, "replace");
  };

  // Horizontal trackpad gestures turn the drum one step per gesture; vertical wheel input passes through.
  // The listener is attached once; it always calls the latest render's step function through a ref.
  const stepRef = useRef((delta: number) => select(active + delta));
  useEffect(() => {
    stepRef.current = (delta: number) => select(active + delta);
  });
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let sum = 0;
    let locked = false;
    let quiet = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        sum = 0;
        locked = false;
      }, WHEEL_QUIET_MS);
      if (locked) return;
      sum += event.deltaX;
      if (Math.abs(sum) >= WHEEL_PX) {
        locked = true;
        stepRef.current(sum > 0 ? 1 : -1);
      }
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.clearTimeout(quiet);
      stage.removeEventListener("wheel", onWheel);
    };
  }, []);

  const onTabKey = (event: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: years.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(keys[event.key], true);
  };

  const onPointerUp = (event: PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(event.clientY - start.y)) select(active + (dx < 0 ? 1 : -1));
  };

  const panelId = "archive-year-panel";

  return (
    <section id="archive" className={styles.section} aria-labelledby="archive-title">
      <div className="wrap">
        <header className={styles.header}>
          <h1 id="archive-title" className={`label ${styles.title}`}>
            <span className="dot-signal" aria-hidden="true" /> Archive
          </h1>
          <p className="label">
            <span className={styles.wide}>Chronological · </span>
            {years.at(-1)?.year}–{years[0]?.year}
          </p>
        </header>

        <div className={styles.selector}>
          <button type="button" className={styles.step} onClick={() => select(active - 1)} disabled={active === 0} aria-label="Newer year">
            <Icon name="previous" />
          </button>
          <div role="tablist" aria-label="Archive years" className={styles.years} onKeyDown={onTabKey}>
            {years.map((y, i) => (
              <button
                key={y.year}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`archive-tab-${y.year}`}
                aria-selected={i === active}
                aria-controls={panelId}
                tabIndex={i === active ? 0 : -1}
                className={styles.year}
                onClick={() => select(i)}
              >
                <span className={styles.yearLabel}>{y.year}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.step}
            onClick={() => select(active + 1)}
            disabled={active === years.length - 1}
            aria-label="Older year"
          >
            <Icon name="next" />
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className={styles.stage}
        data-reduced={reduceMotion || undefined}
        aria-hidden="true"
        onPointerDown={(e) => (swipeRef.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeRef.current = null)}
      >
        {years.map((y, i) => {
          const slot = i - active;
          return (
            <div
              key={y.year}
              className={styles.panel}
              data-active={slot === 0 || undefined}
              data-far={Math.abs(slot) > 1 || undefined}
              style={{ "--slot": slot, "--distance": Math.abs(slot) } as CSSProperties}
              onClick={slot === 0 ? undefined : () => select(i)}
            >
              {y.cover ? (
                <Image
                  src={y.cover.src}
                  alt=""
                  fill
                  draggable={false}
                  preload={i === 0}
                  quality={50}
                  sizes="(min-width: 900px) 45vw, 80vw"
                  className={styles.cover}
                  style={{ objectPosition: y.cover.position }}
                />
              ) : null}
              <span className={styles.panelTop}>
                <span className={`label ${styles.panelEvents}`}>{y.entries.map((e) => e.title).join(" · ")}</span>
                <span className={`label ${styles.counter}`}>
                  {String(i + 1).padStart(2, "0")} / {String(years.length).padStart(2, "0")}
                </span>
              </span>
              <span className={`display ${styles.numeral}`}>{y.year}</span>
              <span className={styles.panelMeta}>
                {y.entries.length} {y.entries.length === 1 ? "collection" : "collections"}
              </span>
            </div>
          );
        })}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`archive-tab-${current.year}`} className="wrap">
        <ul key={current.year} className={styles.entries}>
          {current.entries.map((entry) => (
            <li key={`${entry.kind}-${entry.title}`}>
              {entry.album ? (
                <Link href={`/stills/${entry.album.slug}`} className={styles.entry}>
                  <span className={styles.thumb}>
                    <Image
                      src={entry.album.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 900px) 20vw, 45vw"
                      style={{ objectPosition: entry.album.cover.position }}
                    />
                  </span>
                  <span className={styles.entryText}>
                    <span className={styles.entryTitle}>{entry.title}</span>
                    <span className="label">
                      {current.year} · {albumPhotos(entry.album).length} photos
                    </span>
                  </span>
                </Link>
              ) : (
                <div className={styles.entry}>
                  <span className={`${styles.thumb} ${styles.thumbEvent}`} aria-hidden="true">
                    <span className="display">’{current.year.slice(-2)}</span>
                  </span>
                  <span className={styles.entryText}>
                    <span className={styles.entryTitle}>{entry.title}</span>
                    <span className="label">
                      <span className="dot-signal" aria-hidden="true" /> {current.year} · Event
                    </span>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      <p className="sr-only" aria-live="polite">
        {`${current.year}: ${current.entries.map((e) => e.title).join(", ")}`}
      </p>
    </section>
  );
}
