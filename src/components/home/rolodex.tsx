"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { ArchiveEvent } from "@/data/stills";
import styles from "./rolodex.module.css";

/**
 * Chronological archive drum. The active panel is derived from native scroll position inside a
 * sticky stage, so input is never captured: wheel, touch, keyboard paging, back/forward and rapid
 * scrolling all resolve to one consistent index. Direct navigation scrolls to an index.
 */
export function Rolodex({ events }: { events: ArchiveEvent[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const count = events.length;
  const years = [...new Set(events.map((e) => e.year))];
  const first = events[count - 1]?.year;
  const last = events[0]?.year;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel > 0 ? Math.min(Math.max(-rect.top / travel, 0), 1) : 0;
      setActive(Math.min(count - 1, Math.floor(progress * count)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [count]);

  // On narrow screens the event list scrolls horizontally: keep the current event centred in it.
  useEffect(() => {
    const nav = navRef.current;
    const button = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!nav || !button || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: button.offsetLeft - nav.clientWidth / 2 + button.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  const go = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    // Aim for the middle of the index's scroll segment so small offsets cannot land on a neighbour.
    const top = section.getBoundingClientRect().top + window.scrollY + (travel * (index + 0.5)) / count;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const current = events[active];

  return (
    <section
      id="archive"
      ref={sectionRef}
      className={styles.section}
      style={{ "--count": count } as CSSProperties}
      aria-labelledby="archive-title"
    >
      <div className={styles.sticky}>
        <header className={`wrap ${styles.header}`}>
          <h2 id="archive-title" className="label">
            <span className="dot-signal" aria-hidden="true" /> Archive {first}–{last}
          </h2>
          <p className="label" aria-hidden="true">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
        </header>

        <nav ref={navRef} className={styles.nav} aria-label="Archive years and events">
          <ol className={styles.years}>
            {years.map((year) => (
              <li key={year}>
                <span className={styles.year}>{year}</span>
                <ul className={styles.events}>
                  {events.map((e, i) =>
                    e.year === year ? (
                      <li key={i}>
                        <button
                          type="button"
                          className={styles.eventButton}
                          aria-current={i === active ? "true" : undefined}
                          aria-label={`${e.event} ${e.year}`}
                          onClick={() => go(i)}
                        >
                          {e.event}
                        </button>
                      </li>
                    ) : null,
                  )}
                </ul>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.stage}>
          <div className={styles.drum}>
            {events.map((e, i) => {
              const slot = i - active;
              return (
                <article
                  key={i}
                  className={styles.panel}
                  data-active={slot === 0 || undefined}
                  data-far={Math.abs(slot) > 1 || undefined}
                  aria-hidden={slot !== 0}
                  style={{ "--slot": slot, "--distance": Math.abs(slot) } as CSSProperties}
                  onClick={slot === 0 ? undefined : () => go(i)}
                >
                  <div className={styles.panelTop}>
                    <span className="label">Stills archive</span>
                    <span className="label">
                      {String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                    </span>
                  </div>
                  <span className={styles.numeral} aria-hidden="true">
                    {e.year}
                  </span>
                  <div className={styles.panelBottom}>
                    <h3 className={`display ${styles.event}`}>{e.event}</h3>
                    <p className={styles.panelYear}>
                      <span className="dot-signal" aria-hidden="true" /> {e.year}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {current ? `${current.event}, ${current.year}. ${active + 1} of ${count}.` : ""}
        </p>
      </div>
    </section>
  );
}
