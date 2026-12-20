"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/data/site";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.brand} aria-label="AKANIMATES home">
          <Image src="/logo.svg" alt="" width={32} height={32} unoptimized />
          <span className={styles.wordmark} aria-hidden="true">
            AKANIMATES
          </span>
        </Link>
        <nav aria-label="Primary">
          <ul className={styles.nav}>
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
