import type { Metadata } from "next";
import Link from "next/link";
import { contactMethods, type ContactMethodKey } from "@/data/contact";
import { archive } from "@/data/stills";
import { openGraph } from "@/data/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "AK — automotive and motorsport photographer, CGI artist and automotive designer. Contact and biography.",
  alternates: { canonical: "/about" },
  openGraph: { ...openGraph, url: "/about" },
};

const disciplines = ["Automotive photography", "Motorsport photography", "CGI & animation", "Automotive design"];

const glyphs: Record<ContactMethodKey, React.ReactNode> = {
  email: <path d="M3.5 6h17v12h-17zM4 6.5l8 6 8-6" />,
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17" cy="7" r="0.6" fill="currentColor" />
    </>
  ),
  linkedin: <path d="M5 10v9M5 5.5v.5M9.5 19v-9m0 4c0-2.5 1.5-4 3.5-4s3.5 1.2 3.5 4v5" />,
};

// Events grouped by name, years ascending — derived from the verified archive.
const events = Object.entries(
  archive.reduce<Record<string, string[]>>((acc, e) => ({ ...acc, [e.event]: [...(acc[e.event] ?? []), e.year] }), {}),
).map(([event, years]) => ({ event, years: years.sort().join(", ") }));

export default function AboutPage() {
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <header className="page-header">
        <p className="label">Biography</p>
        <h1 className="display page-title">About</h1>
      </header>

      <div className={styles.grid}>
        <div className={styles.bio}>
          <p className={styles.lead}>
            AK is an automotive visual practitioner working across photography and CGI. The portfolio is built around
            image-led projects, technical restraint and a focused interest in vehicle form.
          </p>
          <p>
            The work moves between real-world automotive imagery, digital visualization and concept development, keeping
            each discipline connected through one visual language.
          </p>
        </div>

        <dl className={styles.facts}>
          <div>
            <dt className="label">Disciplines</dt>
            <dd>
              <ul>
                {disciplines.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="label">Events photographed</dt>
            <dd>
              <ul>
                {events.map((e) => (
                  <li key={e.event}>
                    {e.event} <span className={styles.years}>{e.years}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="label">Work</dt>
            <dd>
              <ul>
                <li>
                  <Link href="/stills" className={styles.inline}>Stills</Link>
                </li>
                <li>
                  <Link href="/archive" className={styles.inline}>Archive</Link>
                </li>
                <li>
                  <Link href="/visualization" className={styles.inline}>Visualization</Link>
                </li>
              </ul>
            </dd>
          </div>
        </dl>
      </div>

      <section id="contact" className={styles.contact} aria-labelledby="contact-title">
        <h2 id="contact-title" className={`display ${styles.reach}`}>
          Reach me
        </h2>
        <ul className={styles.methods}>
          {contactMethods.map((m) => (
            <li key={m.key}>
              <a
                href={m.href}
                className={styles.method}
                target={m.external ? "_blank" : undefined}
                rel={m.external ? "noopener noreferrer" : undefined}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {glyphs[m.key]}
                </svg>
                <span className={styles.methodText}>
                  <span className="label">{m.label}</span>
                  <span>{m.value}</span>
                </span>
                {m.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
