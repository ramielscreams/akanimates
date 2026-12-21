import type { Metadata } from "next";
import { StillsSelection } from "@/components/stills/stills-selection";

export const metadata: Metadata = {
  title: "Stills",
  description: "Selected automotive photography by AK: Ferrari F40, SF90XX, Mercedes-Benz CLK GTR, Porsche 993 and more.",
  alternates: { canonical: "/stills" },
  openGraph: { url: "/stills" },
};

export default function StillsPage() {
  return (
    <main id="main" tabIndex={-1}>
      <StillsSelection />
    </main>
  );
}
