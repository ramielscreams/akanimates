import type { Metadata } from "next";
import { contactLinks } from "@/data/contact";
import { openGraph } from "@/data/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy information for the AKANIMATES portfolio website.",
  alternates: { canonical: "/privacy" },
  openGraph: { ...openGraph, url: "/privacy" },
};

// Keep in step with the code: update this notice if analytics, cookies, forms or embeds are ever added.
const sections = [
  ["What this site is", "This portfolio presents automotive photography and CGI work. It has no contact form, accounts, checkout, comments, embedded social feeds, advertising pixels or analytics scripts."],
  ["Cookies and storage", "The site does not set cookies and does not store anything in your browser's local or session storage. Because no optional tracking is present, no cookie banner is shown."],
  ["Hosting and server logs", "The hosting provider may process standard technical request information, such as IP address, user agent, requested URL and time of request, to deliver and secure the site."],
  ["Fonts, media and third parties", "Fonts are bundled with the site rather than loaded from a third party in your browser. Videos and photographs are served from this site. Links to Instagram or LinkedIn take you to those platforms, which apply their own privacy practices."],
  ["Contact", `If you contact AK at ${contactLinks.email.value} or through a social link, the information you send is handled by the relevant email or social platform and by AK for the purpose of responding to you.`],
  ["Changes", "If this notice changes, the current version will always be published on this page."],
];

export default function PrivacyPage() {
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <header className="page-header">
        <p className="label">Legal</p>
        <h1 className="display page-title">Privacy</h1>
      </header>
      <div className={styles.sections}>
        {sections.map(([title, body]) => (
          <section key={title} className={styles.section}>
            <h2 className="label">{title}</h2>
            <p className={styles.body}>{body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
