import type { Metadata } from "next";
import Link from "next/link";
import { StillsSelection } from "@/components/stills/stills-selection";
import { selection } from "@/data/stills";
import styles from "@/components/stills/stills-selection.module.css";
import { openGraph } from "@/data/site";

export const metadata: Metadata = {
  title: "Stills",
  description: "Selected automotive photography by AK: Ferrari F40, SF90XX, Mercedes-Benz CLK GTR, Porsche 993 and more.",
  alternates: { canonical: "/stills" },
  openGraph: { ...openGraph, url: "/stills" },
};

// Same composition as Visualization (the reference interior page), in Signal Red.
export default function StillsPage() {
  return (
    <main id="main" tabIndex={-1} className={`wrap page ${styles.page}`}>
      <header className="page-header">
        <p className={`label eyebrow ${styles.eyebrow}`}>
          <span className="dot-signal" aria-hidden="true" /> Photography · Selection
        </p>
        <h1 className="display page-title">Stills</h1>
        <p className="label">{selection.length} albums</p>
      </header>
      <StillsSelection />
      <footer className="page-next">
        <span className="label">By year and event</span>
        <Link href="/archive" className="display page-next-link">
          Explore archive
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14m0 0-6-6m6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </Link>
      </footer>
    </main>
  );
}
