import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className={`wrap ${styles.page}`}>
      <p className="label eyebrow">
        <span className="dot-signal" aria-hidden="true" /> Error 404
      </p>
      <h1 className="display page-title">Off route.</h1>
      <p className={styles.copy}>The page you’re looking for isn’t here. It may have moved when the portfolio was reorganised.</p>
      <nav aria-label="Portfolio sections">
        <ul className={styles.links}>
          <li>
            <Link href="/" className={styles.primary}>
              Return home
            </Link>
          </li>
          <li>
            <Link href="/stills">Stills</Link>
          </li>
          <li>
            <Link href="/archive">Archive</Link>
          </li>
          <li>
            <Link href="/visualization">Visualization</Link>
          </li>
          <li>
            <Link href="/about">About</Link>
          </li>
        </ul>
      </nav>
      <span className={`display ${styles.numeral}`} aria-hidden="true">
        404
      </span>
    </main>
  );
}
