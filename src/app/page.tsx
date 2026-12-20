import { Hero } from "@/components/home/hero";
import { ArchiveRolodex } from "@/components/home/archive-rolodex";
import { StillsSelection } from "@/components/home/stills-selection";
import { archiveYears } from "@/data/stills";

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <ArchiveRolodex years={archiveYears} />
      <StillsSelection />
    </main>
  );
}
