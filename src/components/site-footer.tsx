"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { contactMethods } from "@/data/contact";
import { SITE_LAST_MODIFIED } from "@/data/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  // The restored landing page keeps its original single, fixed Privacy link instead of the full footer.
  if (usePathname() === "/") {
    return (
      <footer className={styles.landing}>
        <Link href="/privacy">Privacy</Link>
      </footer>
    );
  }

  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        {/* A fixed year, not new Date(): pages are prerendered, so a runtime year would differ from the built HTML after
            New Year and break hydration. */}
        <p className="label">© {SITE_LAST_MODIFIED.slice(0, 4)} AKANIMATES</p>
        <ul className={styles.links}>
          {contactMethods.map((m) => (
            <li key={m.key}>
              <a href={m.href} target={m.external ? "_blank" : undefined} rel={m.external ? "noopener noreferrer" : undefined}>
                {m.label}
                {m.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
              </a>
            </li>
          ))}
          <li>
            <Link href="/privacy">Privacy</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
