import Link from "next/link";
import type { ReactNode } from "react";

import type { StatusPageCopy } from "@/data/status-pages";

import styles from "./StatusPage.module.css";

// Shared by the 404 and error pages. It reads nothing from the CMS, so it still
// renders when the database is unreachable, and it has no hooks, so server pages
// and client error boundaries can both use it. Next.js ships the error and
// not-found boundaries with every page, so keep this free of heavy imports.
export default function StatusPage({ eyebrow, title, description, links, action }: StatusPageCopy & { action?: ReactNode }) {
  const [primary, ...others] = links;
  return (
    <div className={styles.page}>
      <header className={`${styles.inner} ${styles.header}`}>
        <Link href="/" className={styles.brand} aria-label="Basenote home">Basenote</Link>
      </header>
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <div className={styles.inner}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h1>{title}</h1>
          <p className={styles.description}>{description}</p>
          <div className={styles.actions}>
            {action}
            <Link href={primary.href} className={action ? styles.secondary : styles.primary}>{primary.label}</Link>
          </div>
          {others.length > 0 && (
            <nav aria-label="Helpful links" className={styles.links}>
              {others.map((link) => (
                <Link key={link.href} href={link.href}>{link.label}</Link>
              ))}
            </nav>
          )}
        </div>
      </main>
    </div>
  );
}
