import Image from "next/image";
import Link from "next/link";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <figure className={styles.media}>
        <Image
          src="/photos/film-red/f40laf_mc.jpg"
          alt="Red Ferrari F40 and LaFerrari."
          fill
          priority
          sizes="(min-width: 900px) 50vw, 100vw"
          className={styles.image}
        />
      </figure>
      <div className={`wrap ${styles.copy}`}>
        <p className="label">Photography · Motorsport · CGI</p>
        <h1 id="hero-title" className={`display ${styles.title}`}>
          AKANIMATES
        </h1>
        <p className={styles.lead}>Automotive photography &amp; CGI.</p>
        <ul className={styles.links}>
          <li>
            <Link href="#archive">
              <span className="label">01</span> Archive
            </Link>
          </li>
          <li>
            <Link href="#stills">
              <span className="label">02</span> Stills
            </Link>
          </li>
          <li>
            <Link href="/visualization">
              <span className="label">03</span> Visualization
            </Link>
          </li>
          <li>
            <Link href="/about">
              <span className="label">04</span> About
            </Link>
          </li>
        </ul>
        <a href="#archive" className={styles.cue}>
          <span>Scroll to the archive</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14m0 0-6-6m6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
      </div>
    </section>
  );
}
