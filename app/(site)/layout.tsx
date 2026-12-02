import type { Metadata, Viewport } from "next";

import { isDraftPreview } from "@/lib/cms/public";
import DraftNotice from "@/components/cms/DraftNotice";
import SmoothScroll from "@/components/SmoothScroll";
import PrivacyChoices from "@/components/site/PrivacyChoices";
import {
  SITE_NAME,
  SITE_ORIGIN,
  SITE_THEME_COLOR,
  SITE_TITLE
} from "@/lib/site";

import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  applicationName: SITE_NAME,
  title: {
    default: `${SITE_TITLE} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`
  }
};

export const viewport: Viewport = {
  themeColor: SITE_THEME_COLOR,
  colorScheme: "dark"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body>
        <a href="#main-content" className="skipLink">
          Skip to content
        </a>
        {await isDraftPreview() && <DraftNotice />}
        <SmoothScroll />
        {children}
        <PrivacyChoices />
      </body>
    </html>
  );
}
