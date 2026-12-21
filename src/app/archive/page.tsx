import type { Metadata } from "next";
import { ArchiveRolodex } from "@/components/archive/archive-rolodex";
import { archiveYears } from "@/data/stills";
import styles from "@/components/archive/archive-rolodex.module.css";

export const metadata: Metadata = {
  title: "Archive",
  description: "AK's work by year and event: Goodwood, Formula One and Ultrace, 2024–2026.",
  alternates: { canonical: "/archive" },
  openGraph: { url: "/archive" },
};

const collections = archiveYears.reduce((n, y) => n + y.entries.length, 0);

// Header as on every interior page (Visualization is the reference); the Rolodex below is unchanged.
export default function ArchivePage() {
  return (
    <main id="main" tabIndex={-1} className="page">
      <header className={`wrap page-header ${styles.pageHeader}`}>
        <p className="label eyebrow">
          <span className="dot-signal" aria-hidden="true" /> Chronological · {archiveYears.at(-1)?.year}–{archiveYears[0]?.year}
        </p>
        <h1 id="archive-title" className="display page-title">
          Archive
        </h1>
        <p className="label">
          {archiveYears.length} years · {collections} collections
        </p>
      </header>
      <ArchiveRolodex years={archiveYears} />
    </main>
  );
}
