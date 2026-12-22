"use client";

import Link from "next/link";
import styles from "./not-found.module.css";

// Branded fallback for unexpected runtime errors in any route below the root layout.
export default function RouteError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main id="main" tabIndex={-1} className={`wrap ${styles.page}`}>
      <p className="label eyebrow">
        <span className="dot-signal" aria-hidden="true" /> Error
      </p>
      <h1 className="display page-title">Stalled.</h1>
      <p className={styles.copy}>Something went wrong while loading this page. Try again, or head back to the portfolio.</p>
      <ul className={styles.links}>
        <li>
          <button type="button" className={styles.primary} onClick={retry}>
            Try again
          </button>
        </li>
        <li>
          <Link href="/">Return home</Link>
        </li>
      </ul>
    </main>
  );
}
