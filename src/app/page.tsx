import { Hero } from "@/components/home/hero";
import { Rolodex } from "@/components/home/rolodex";
import { StillsSelection } from "@/components/home/stills-selection";
import { archive } from "@/data/stills";

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Rolodex events={archive} />
      <StillsSelection />
    </main>
  );
}
