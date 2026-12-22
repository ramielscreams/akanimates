"use client";

import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Icon } from "@/components/icon";
import { albumPhotos, type ArchiveYear } from "@/data/stills";
import { setUrl, useLocationSearch, useMediaQuery, useReducedMotion } from "@/lib/url-state";
import styles from "./archive-rolodex.module.css";

const SWIPE_PX = 40;
const WHEEL_PX = 60;
const WHEEL_QUIET_MS = 220;
/** A wheel gesture turns the drum only when clearly horizontal; anything else is left to the page. */
const WHEEL_HORIZONTAL_RATIO = 2;
/** Once the pinned frame did not fit, retry only if the width changes or the window grows by this much. */
const REFIT_GROWTH_PX = 80;
/** Must match the sticky media queries in archive-rolodex.module.css. Phones need more height: their collections stack. */
const STICKY_QUERY =
  "(prefers-reduced-motion: no-preference) and (min-width: 640px) and (min-height: 600px), " +
  "(prefers-reduced-motion: no-preference) and (min-height: 740px)";

/** Viewport size as reactive state ("" during SSR), so layout decisions are re-taken after any resize or rotation. */
const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};
const useViewportKey = () =>
  useSyncExternalStore(subscribeResize, () => `${window.innerWidth}x${window.innerHeight}`, () => "");

/**
 * Hierarchical archive: one year drum (outer layer) and the selected year's collections (inner layer).
 * The selected year lives in the URL (?year=), so it is shareable and survives reloads.
 *
 * Sticky mode (enough height, motion allowed): the section is taller than the screen and its frame stays pinned
 * while the visitor scrolls through it; each year owns an equal stretch of that scroll, so the drum follows native
 * scrolling and every control (tabs, arrows, keys, swipe) scrolls to the chosen year's stretch. Otherwise the
 * archive is a normal block and controls change the year directly. Vertical scrolling is never intercepted.
 */
export function ArchiveRolodex({ years, initialYear }: { years: ArchiveYear[]; initialYear?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const search = useLocationSearch(initialYear && `?year=${initialYear}`);
  const reduceMotion = useReducedMotion();
  const requested = years.findIndex((y) => y.year === new URLSearchParams(search).get("year"));
  const active = requested >= 0 ? requested : 0;
  const current = years[active];

  // Pinning only makes sense when the whole frame (drum + collections) fits on screen. The frame is measured in
  // sticky layout; if it overflows, this viewport size is remembered as "no fit" and the plain block is used until
  // the viewport changes meaningfully. (Re-measuring the plain block would flip back and forth, as its padding differs;
  // mobile toolbars nudge the height while scrolling, so small height changes keep the decision.)
  // Where the last control asked to go. While a smooth scroll is still travelling, further presses count from that
  // destination rather than from the year on screen, so rapid input is never lost or locked out.
  const targetRef = useRef<number | null>(null);
  const viewport = useViewportKey();
  const [vw, vh] = viewport.split("x").map(Number);
  const stickyQuery = useMediaQuery(STICKY_QUERY);
  const [noFitAt, setNoFitAt] = useState<{ w: number; h: number } | null>(null);
  const noFit = stickyQuery && viewport !== "" && noFitAt !== null && noFitAt.w === vw && vh < noFitAt.h + REFIT_GROWTH_PX;
  const sticky = stickyQuery && viewport !== "" && !noFit; // CSS pins from first paint; JS follows after hydration
  useEffect(() => {
    const frame = frameRef.current;
    if (!sticky || !frame) return;
    const check = () => {
      if (frame.scrollHeight > window.innerHeight + 1) setNoFitAt({ w: window.innerWidth, h: window.innerHeight });
    };
    const observer = new ResizeObserver(check); // fires once on observe, then on every size change
    observer.observe(frame);
    return () => observer.disconnect();
  }, [sticky, viewport]);

  // If the pinned layout is abandoned while the visitor is part-way through it (it does not fit, or a phone was turned on
  // its side), the section shrinks under them: keep the archive in view instead of leaving them below it.
  const wasSticky = useRef(false);
  useEffect(() => {
    const section = sectionRef.current;
    if (wasSticky.current && !sticky && section) {
      targetRef.current = null;
      if (section.getBoundingClientRect().top < 0) section.scrollIntoView({ block: "start", behavior: "instant" });
    }
    wasSticky.current = sticky;
  }, [sticky]);

  const writeYear = (index: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("year", years[index].year);
    setUrl(`${window.location.pathname}?${params}${window.location.hash}`, "replace");
  };

  /** Page offset of the middle of year `index`'s scroll stretch (sticky mode only). */
  const stretchTop = (index: number) => {
    const section = sectionRef.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = section.offsetHeight - window.innerHeight;
    return top + (travel * (index + 0.5)) / years.length;
  };

  const select = (index: number, focusTab = false) => {
    const next = Math.min(Math.max(index, 0), years.length - 1);
    if (focusTab) tabRefs.current[next]?.focus({ preventScroll: true });
    if (sticky) {
      const top = stretchTop(next);
      // Already there: nothing will scroll, so nothing may stay pending (it would pull a later scroll back).
      targetRef.current = Math.abs(top - window.scrollY) > 1 ? next : null;
      // The year follows the scroll position, so moving the page there turns the drum (through any years between).
      window.scrollTo({ top, behavior: "smooth" });
      return;
    }
    if (next !== active) writeYear(next);
  };
  const step = (delta: number) => select((targetRef.current ?? active) + delta);

  // Sticky mode: derive the year from how far the visitor has scrolled through the section.
  const activeRef = useRef(active);
  const writeRef = useRef(writeYear);
  useEffect(() => {
    activeRef.current = active;
    writeRef.current = writeYear;
    if (targetRef.current === active) targetRef.current = null; // arrived
  });
  useEffect(() => {
    const section = sectionRef.current;
    if (!sticky || !section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      const index = Math.min(years.length - 1, Math.floor(progress * years.length));
      if (index !== activeRef.current) writeRef.current(index);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Scrolling by hand cancels any pending control destination.
    const onManual = () => (targetRef.current = null);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (!event.defaultPrevented && /^(Page|ArrowUp|ArrowDown|Home|End)/.test(event.key)) onManual();
    };
    // Firefox can drop a smooth scroll requested while another is finishing. If scrolling stops short of the pending
    // destination, ask again, once, so a quick press or swipe back is never lost.
    const onScrollEnd = () => {
      const target = targetRef.current;
      targetRef.current = null;
      if (target !== null) window.scrollTo({ top: stretchTop(target), behavior: "smooth" });
    };
    // A shared ?year= link (or a resize that moved the stretches) keeps the selected year: move to its stretch once,
    // before following the scroll.
    if (activeRef.current > 0 && Math.abs(window.scrollY - stretchTop(activeRef.current)) > window.innerHeight * 0.3) {
      window.scrollTo({ top: stretchTop(activeRef.current), behavior: "instant" });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("wheel", onManual, { passive: true });
    window.addEventListener("touchstart", onManual, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", onManual);
      window.removeEventListener("touchstart", onManual);
      window.removeEventListener("keydown", onKey);
    };
    // stretchTop only reads refs and layout; `viewport` re-runs this after resizes so the year is preserved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sticky, years.length, viewport]);

  // Horizontal trackpad gestures turn the drum one step per gesture; vertical wheel input passes through.
  // The listener is attached once; it always calls the latest render's step function through a ref.
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let sum = 0;
    let locked = false;
    let quiet = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= WHEEL_HORIZONTAL_RATIO * Math.abs(event.deltaY)) return;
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
    const base = targetRef.current ?? active;
    const keys: Record<string, number> = { ArrowRight: base + 1, ArrowLeft: base - 1, Home: 0, End: years.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(keys[event.key], true);
  };

  const onPointerUp = (event: PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(event.clientY - start.y)) step(dx < 0 ? 1 : -1);
  };

  const panelId = "archive-year-panel";

  return (
    <section
      ref={sectionRef}
      id="archive"
      className={styles.section}
      aria-labelledby="archive-title"
      data-nofit={noFit || undefined}
      style={{ "--years": years.length } as CSSProperties}
    >
      <div ref={frameRef} className={styles.frame}>
        <div className="wrap">
          <div className={styles.selector}>
            <button
              type="button"
              className={styles.step}
              onClick={() => step(-1)}
              disabled={active === 0}
              aria-label="Newer year"
            >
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
              onClick={() => step(1)}
              disabled={active === years.length - 1}
              aria-label="Older year"
            >
              <Icon name="next" />
            </button>
          </div>
          {/* Scroll-driven (CSS view timeline): how far through the pinned interval the visitor is. Decorative. */}
          <span className={styles.progress} aria-hidden="true" />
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
                    preload={y.year === (initialYear ?? years[0].year)}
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

        {/* Every year's collections share one grid cell, so the frame is as tall as the fullest year and never jumps
            when the year changes; only the selected year's list is visible and reachable (the others are inert). */}
        <div id={panelId} role="tabpanel" aria-labelledby={`archive-tab-${current.year}`} className={`wrap ${styles.lists}`}>
          {years.map((y, i) => (
            <ul
              key={y.year}
              className={styles.entries}
              data-active={i === active || undefined}
              inert={i !== active}
              aria-hidden={i !== active || undefined}
            >
              {y.entries.map((entry) => (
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
                        <span className={styles.entryTitle}>
                          {entry.title}{" "}
                          {entry.kind === "event" && <span className={styles.albumName}>{entry.album.title}</span>}
                        </span>
                        <span className="label">
                          {y.year} · {albumPhotos(entry.album).length} photos
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <div className={styles.entry}>
                      <span className={`${styles.thumb} ${styles.thumbEvent}`} aria-hidden="true">
                        <span className="display">’{y.year.slice(-2)}</span>
                      </span>
                      <span className={styles.entryText}>
                        <span className={styles.entryTitle}>{entry.title}</span>
                        <span className="label">
                          <span className="dot-signal" aria-hidden="true" /> {y.year} · Event
                        </span>
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {`${current.year}: ${current.entries.map((e) => e.title).join(", ")}`}
      </p>
    </section>
  );
}
