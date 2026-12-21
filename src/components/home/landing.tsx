import Image from "next/image";
import Link from "next/link";
import { LandingLoader } from "./landing-loader";
import styles from "./landing.module.css";

// Restored from the original landing page (home-entry, commit f67c9a7), with the destinations set as a 2 × 2 grid in
// AK's order. "Viz" is the visible label only; links keep the full section name for assistive technology.
const destinations = [
  { href: "/archive", label: "Archive" },
  { href: "/stills", label: "Stills" },
  { href: "/visualization", label: "Viz", name: "Visualization" },
  { href: "/about", label: "About" },
];

export function Landing() {
  return (
    <main id="main" tabIndex={-1} className={styles.entry} data-page="home">
      <div className={styles.background} aria-hidden="true">
        <Image
          src="/photos/film-red/f40laf_mc.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className={styles.photo}
          data-landing-photo // the loader waits for this image (initial-load.ts)
        />
      </div>
      <div className={styles.content}>
        <h1 className="sr-only">AK automotive photography and CGI portfolio</h1>
        <nav aria-label="Destinations" className={styles.destinations}>
          {destinations.map((d, i) => (
            <Link key={d.href} href={d.href} aria-label={d.name && `${String(i + 1).padStart(2, "0")} / ${d.name}`}>
              <span className={styles.number}>{String(i + 1).padStart(2, "0")} /</span>{" "}
              <span className={styles.name}>{d.label}</span>
            </Link>
          ))}
        </nav>
        <p className={styles.caption}>Automotive photography &amp; CGI.</p>
      </div>
      <LandingLoader />
    </main>
  );
}
