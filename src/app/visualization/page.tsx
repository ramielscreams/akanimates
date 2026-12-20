import type { Metadata } from "next";
import { VisualizationBrowser } from "@/components/visualization/visualization-browser";
import { motionProjects } from "@/data/visualization";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Visualization",
  description: "CGI, animation and motion work by AK.",
  alternates: { canonical: "/visualization" },
  openGraph: { url: "/visualization" },
};

export default function VisualizationPage() {
  return (
    <main id="main" tabIndex={-1} className={`wrap ${styles.page}`}>
      <header className={styles.header}>
        <p className="label">
          <span className="dot-technical" aria-hidden="true" /> CGI · Animation · Motion
        </p>
        <h1 className={`display ${styles.title}`}>Visualization</h1>
        <p className="label">{motionProjects.length} projects</p>
      </header>
      <VisualizationBrowser />
    </main>
  );
}
