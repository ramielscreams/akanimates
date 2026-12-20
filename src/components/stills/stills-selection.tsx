import Image from "next/image";
import Link from "next/link";
import { selection } from "@/data/stills";
import styles from "./stills-selection.module.css";

// Restored Stills / Selection grid (stills-curated-opening, commit 8a6d9a8): the six curated albums, their
// thumbnails and crops, in AK's order. The chronological record lives separately at /archive.
export function StillsSelection() {
  return (
    <section className={styles.section} aria-labelledby="stills-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h1 id="stills-title" className={styles.label}>
            Stills / Selection
          </h1>
        </header>

        <div className={styles.grid} role="group" aria-label="Curated Stills photographs">
          {selection.map((album, i) => (
            <Link
              key={album.slug}
              href={`/stills/${album.slug}`}
              className={styles.tile}
              aria-label={`Open ${album.title} curated Stills collection`}
            >
              <span className={styles.media} aria-hidden="true">
                {/* Preload the first row (desktop) / both on-screen tiles (phones); phones get ~2.2x density (828w). */}
                <Image
                  src={album.cover.src}
                  alt=""
                  fill
                  preload={i < 3}
                  sizes="(max-width: 639px) 75vw, (max-width: 1199px) 48vw, 31vw"
                  style={{ objectPosition: album.cover.position }}
                />
              </span>
              <svg aria-hidden="true" className={styles.arrow} fill="none" viewBox="0 0 24 24">
                <path d="M6 18 18 6M8 6h10v10" />
              </svg>
              <span className={styles.caption} aria-hidden="true">
                <span>{album.title}</span>
              </span>
            </Link>
          ))}
        </div>

        <Link href="/archive" className={styles.cue}>
          <span>Explore archive</span>
          <span className={styles.cueArrow} aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
