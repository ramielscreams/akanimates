import type { Metadata } from "next";
import { ArchiveRolodex } from "@/components/archive/archive-rolodex";
import { archiveYears } from "@/data/stills";

export const metadata: Metadata = {
  title: "Archive",
  description: "AK's work by year and event: Goodwood, Formula One and Ultrace, 2024–2026.",
  alternates: { canonical: "/archive" },
  openGraph: { url: "/archive" },
};

export default function ArchivePage() {
  return (
    <main id="main" tabIndex={-1}>
      <ArchiveRolodex years={archiveYears} />
    </main>
  );
}
