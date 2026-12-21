import Image from "next/image";
import Link from "next/link";
import { selection } from "@/data/stills";
import styles from "./stills-selection.module.css";

// The six curated albums, their thumbnails and crops, in AK's order (restored from commit 18e82d9). Tiles follow
// Visualization's: rounded media with a hairline, a hint in the corner on hover, number and title underneath.
export function StillsSelection() {
  return (
    <div className={styles.grid} role="group" aria-label="Curated Stills photographs">
      {selection.map((album, i) => (
        <Link key={album.slug} href={`/stills/${album.slug}`} className={styles.tile} aria-label={`Open ${album.title} curated Stills collection`}>
          <span className={styles.media}>
            {/* Phones: 75vw (not the tile's ~90vw) picks the 828w file, ~2.2x density, as the original grid did.
                Wider: two columns (~46vw), then three inside the 112rem content column (~34rem). */}
            <Image
              src={album.cover.src}
              alt=""
              fill
              preload={i < 2}
              sizes="(min-width: 1900px) 34rem, (min-width: 640px) 46vw, 75vw"
              style={{ objectPosition: album.cover.position }}
            />
            <span className={styles.hint} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
            </span>
          </span>
          <span className={styles.caption} aria-hidden="true">
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            <span className={styles.title}>{album.title}</span>
            {album.year ? <span className="label">{album.year}</span> : null}
          </span>
        </Link>
      ))}
    </div>
  );
}
