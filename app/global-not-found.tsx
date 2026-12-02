import type { Metadata, Viewport } from "next";

import StatusPage from "@/components/site/StatusPage";
import { statusPages } from "@/data/status-pages";
import { SITE_NAME, SITE_ORIGIN, SITE_THEME_COLOR } from "@/lib/site-brand";

import { fontVariables } from "./fonts";
import "./globals.css";

// Unmatched URLs have no layout to render in: the site and the CMS each have their
// own root layout. This is a complete, prerendered document that needs no database.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: `Page not found | ${SITE_NAME}`,
  robots: { index: false, follow: false }
};

export const viewport: Viewport = {
  themeColor: SITE_THEME_COLOR,
  colorScheme: "dark"
};

export default function GlobalNotFound() {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body>
        <a href="#main-content" className="skipLink">
          Skip to content
        </a>
        <StatusPage {...statusPages.notFound} />
      </body>
    </html>
  );
}
