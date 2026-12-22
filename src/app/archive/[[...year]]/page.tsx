import type { Metadata } from "next";
import { ArchiveRolodex } from "@/components/archive/archive-rolodex";
import { archiveYears } from "@/data/stills";
import styles from "@/components/archive/archive-rolodex.module.css";
import { openGraph } from "@/data/site";

export const metadata: Metadata = {
  title: "Archive",
  description: "AK's work by year and event: Goodwood, Formula One and Ultrace, 2024–2026.",
  alternates: { canonical: "/archive" },
  openGraph: { ...openGraph, url: "/archive" },
};

const collections = archiveYears.reduce((n, y) => n + y.entries.length, 0);

// /archive?year=2024 is served by the prerendered /archive/2024 (rewrite in next.config.ts), so a shared link has the
// right year in its first HTML; the address stays ?year=.
export const dynamicParams = false;
export const generateStaticParams = () => [{ year: [] }, ...archiveYears.map((y) => ({ year: [y.year] }))];

// Header as on every interior page (Visualization is the reference); the Rolodex below is unchanged.
export default async function ArchivePage({ params }: { params: Promise<{ year?: string[] }> }) {
  const { year } = await params;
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
      <ArchiveRolodex years={archiveYears} initialYear={year?.[0]} />
    </main>
  );
}
