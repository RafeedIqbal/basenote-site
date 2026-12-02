"use client";

import { useEffect } from "react";

import StatusPage from "@/components/site/StatusPage";
import { statusPages } from "@/data/status-pages";
import { SITE_NAME } from "@/lib/site-brand";

import styles from "@/components/site/StatusPage.module.css";

type ErrorProps = {
  error: Error & { digest?: string };
  // Next.js passes `retry`; the secondary Vite target only passes `reset`.
  retry?: () => void;
  reset?: () => void;
};

export default function SiteError({ error, retry, reset }: ErrorProps) {
  const { retry: retryLabel, ...copy } = statusPages.error;
  useEffect(() => {
    console.error("Page failed to render:", error.digest ?? error.message);
  }, [error]);
  return (
    <>
      <title>{`${copy.title} | ${SITE_NAME}`}</title>
      <meta name="robots" content="noindex" />
      <StatusPage
        {...copy}
        action={
          <button type="button" className={styles.primary} onClick={() => (retry ?? reset)?.()}>
            {retryLabel}
          </button>
        }
      />
    </>
  );
}
