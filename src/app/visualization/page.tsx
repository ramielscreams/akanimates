import type { Metadata } from "next";
import { VisualizationBrowser } from "@/components/visualization/visualization-browser";
import { motionProjects } from "@/data/visualization";
import { openGraph } from "@/data/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Visualization",
  description: "CGI, animation and motion work by AK.",
  alternates: { canonical: "/visualization" },
  openGraph: { ...openGraph, url: "/visualization" },
};

export default function VisualizationPage() {
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <header className="page-header">
        <p className={`label eyebrow ${styles.eyebrow}`}>
          <span className="dot-technical" aria-hidden="true" /> CGI · Animation · Motion
        </p>
        <h1 className="display page-title">Visualization</h1>
        <p className="label">{motionProjects.length} projects</p>
      </header>
      <VisualizationBrowser />
    </main>
  );
}
