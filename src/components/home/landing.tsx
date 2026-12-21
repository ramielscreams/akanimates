import Image from "next/image";
import Link from "next/link";
import { landingDestinations } from "@/data/site";
import { LandingLoader } from "./landing-loader";
import styles from "./landing.module.css";

// Restored from the original landing page (home-entry, commit 18e82d9), with the destinations set as a 2 × 2 grid
// in AK's order (src/data/site.ts: landingDestinations).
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
        <h1 className="sr-only">AKANIMATES: automotive photography and CGI by AK</h1>
        <nav aria-label="Destinations" className={styles.destinations}>
          {landingDestinations.map((d, i) => (
            <Link key={d.href} href={d.href}>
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
