import Link from "next/link";
import { InteriorMenu } from "@/components/navigation/interior-menu";

export default function Home() {
  return (
<<<<<<< HEAD
    <main id="main" tabIndex={-1} className="home-entry min-h-dvh bg-bg text-text-primary">
=======
    <main id="main-content" className="home-entry min-h-dvh bg-bg text-text-primary">
>>>>>>> origin/claude/ak-animates-hig-remediation-2026-12-05
      <InteriorMenu />
      <div className="home-entry__background" aria-hidden="true" />
      <div className="home-entry__content site-safe-x">
        <h1 className="sr-only">AK automotive photography and CGI portfolio</h1>
        <nav aria-label="Primary destinations" className="home-entry__destinations">
          <Link href="/about"><span className="site-technical-label">01 /</span><span>ABOUT</span></Link>
          <Link href="/work"><span className="site-technical-label">02 /</span><span>WORK</span></Link>
        </nav>
        <p className="home-entry__caption">Automotive photography & CGI.</p>
      </div>
    </main>
  );
}
