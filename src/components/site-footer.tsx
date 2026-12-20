import Link from "next/link";
import { contactMethods } from "@/data/contact";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <p className="label">© {new Date().getFullYear()} AKANIMATES</p>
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
