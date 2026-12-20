import { ArchiveRolodex } from "@/components/home/archive-rolodex";
import { StillsSelection } from "@/components/home/stills-selection";
import { archiveYears } from "@/data/stills";

// The home page is the archive: no landing screen before the year drum.
export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <ArchiveRolodex years={archiveYears} />
      <StillsSelection />
    </main>
  );
}
