"use client";

import Image from "next/image";
import { type CSSProperties, type PointerEvent, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { type Album, albumLabel, albumPhotos } from "@/data/stills";
import styles from "./album-gallery.module.css";

const SIZES = { single: "(min-width: 900px) 60vw, 100vw", pair: "(min-width: 700px) 45vw, 100vw", wide: "100vw" };

export function AlbumGallery({ album }: { album: Album }) {
  const photos = albumPhotos(album);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? null : photos[index];

  const open = (i: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setIndex(i);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      // Make the focus destination deterministic across browsers. The native dialog
      // focus algorithm otherwise varies when the image has not rendered yet.
      dialog.focus();
    }
  };
  const step = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length));
  const close = () => dialogRef.current?.close();

  const onPointerUp = (event: PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (start === null) return;
    const dx = event.clientX - start.x;
    // Only a mostly horizontal swipe changes photo; diagonal/vertical drags stay scrolls.
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y)) step(dx < 0 ? 1 : -1);
  };

  let flat = 0;

  return (
    <>
      <div className={styles.rows}>
        {album.rows.map((row, r) => (
          <div
            key={r}
            className={styles.row}
            data-kind={row.kind}
            style={{ "--ar": row.photos[0].width / row.photos[0].height } as CSSProperties}
          >
            {row.photos.map((p) => {
              const i = flat++;
              return (
                <button
                  key={p.src}
                  type="button"
                  className={styles.thumb}
                  style={{ aspectRatio: `${p.width} / ${p.height}` }}
                  aria-label={`View photograph ${i + 1} of ${photos.length} full screen`}
                  onClick={(e) => open(i, e.currentTarget)}
                >
                  <Image src={p.src} alt={p.alt} fill sizes={SIZES[row.kind]} preload={i === 0} className={styles.thumbImage} />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        tabIndex={-1}
        aria-label={`${albumLabel(album)} viewer`}
        onClose={() => {
          setIndex(null);
          triggerRef.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
      >
        <div
          className={styles.stage}
          onPointerDown={(e) => (swipeRef.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY })}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeRef.current = null)}
        >
          {photo ? <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className={styles.full} /> : null}
        </div>
        <div className={styles.bar}>
          <p className="label" aria-live="polite">
            {index === null ? "" : `${index + 1} / ${photos.length}`}
          </p>
          <div className={styles.controls}>
            <button type="button" className={styles.control} onClick={() => step(-1)} aria-label="Previous photograph">
              <Icon name="previous" />
            </button>
            <button type="button" className={styles.control} onClick={() => step(1)} aria-label="Next photograph">
              <Icon name="next" />
            </button>
            <button type="button" className={styles.control} onClick={close} aria-label="Close viewer">
              <Icon name="close" />
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
