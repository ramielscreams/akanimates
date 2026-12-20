import Image from "next/image";
import Link from "next/link";
import { albumPhotos, selection } from "@/data/stills";
import styles from "./stills-selection.module.css";

export function StillsSelection() {
  return (
    <section id="stills" className={`wrap ${styles.section}`} aria-labelledby="stills-title">
      <header className={styles.header}>
        <h2 id="stills-title" className={`display ${styles.title}`}>
          Stills
        </h2>
        <p className="label">Selected albums</p>
      </header>
      <ul className={styles.grid}>
        {selection.map((album, i) => (
          <li key={album.slug}>
            <Link href={`/stills/${album.slug}`} className={styles.card}>
              <span className={styles.frame}>
                <Image
                  src={album.cover.src}
                  alt=""
                  fill
                  sizes="(min-width: 1600px) 16vw, (min-width: 1000px) 31vw, (min-width: 560px) 48vw, 100vw"
                  style={{ objectPosition: album.cover.position }}
                  className={styles.image}
                />
              </span>
              <span className={styles.caption}>
                <span className={styles.name}>{album.title}</span>
                <span className="label">
                  {[album.year, `${albumPhotos(album).length} photos`].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className={`label ${styles.index}`} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
