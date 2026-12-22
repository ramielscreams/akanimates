"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/data/site";
import styles from "./site-header.module.css";

export function SiteHeader() {
  // /archive?year=2024 is prerendered as /archive/2024; the browser only ever sees /archive.
  const pathname = usePathname().replace(/^\/archive\/.+/, "/archive");

  return (
    <header className={styles.header} data-home={pathname === "/" || undefined}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.brand} aria-label="AKANIMATES home">
          <Image src="/logo.svg" alt="" width={32} height={32} unoptimized />
        </Link>
        <nav aria-label="Primary" className={styles.primary}>
          {/* Below 640px the links collapse behind the original "Menu" button (native popover: Esc and
              tap-outside close it). On wider screens the same list is shown inline and the button is hidden. */}
          <button type="button" className={styles.menuButton} popoverTarget="primary-menu" aria-controls="primary-menu">
            Menu
          </button>
          <ul id="primary-menu" popover="auto" className={styles.nav} onClick={(e) => e.target instanceof HTMLAnchorElement && e.currentTarget.hidePopover?.()}>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.link}
                  aria-current={
                    pathname === item.href ? "page" : item.section && pathname.startsWith(item.section) ? "true" : undefined
                  }
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
