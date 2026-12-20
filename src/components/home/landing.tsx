import Image from "next/image";
import Link from "next/link";
import styles from "./landing.module.css";

// Restored from the original landing page (home-entry, commit 8a6d9a8). The original "WORK" entry split into
// Stills, Archive and Visualization; edit this list to change the destinations.
const destinations = [
  { href: "/stills", label: "Stills" },
  { href: "/archive", label: "Archive" },
  { href: "/visualization", label: "Visualization" },
  { href: "/about", label: "About" },
];

export function Landing() {
  return (
    <main id="main" tabIndex={-1} className={styles.entry} data-page="home">
      <div className={styles.background} aria-hidden="true">
        <Image src="/photos/film-red/f40laf_mc.jpg" alt="" fill preload sizes="100vw" className={styles.photo} />
      </div>
      <div className={styles.content}>
        <h1 className="sr-only">AK automotive photography and CGI portfolio</h1>
        <nav aria-label="Destinations" className={styles.destinations}>
          {destinations.map((d, i) => (
            <Link key={d.href} href={d.href}>
              <span className={styles.number}>{String(i + 1).padStart(2, "0")} /</span>{" "}
              <span className={styles.name}>{d.label}</span>
            </Link>
          ))}
        </nav>
        <p className={styles.caption}>Automotive photography &amp; CGI.</p>
      </div>
    </main>
  );
}
