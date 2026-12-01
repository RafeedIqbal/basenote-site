import type { Metadata, Viewport } from "next";
import { Lexend_Deca, Source_Serif_4, Space_Mono } from "next/font/google";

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

import "../globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif"
});

const lexendDeca = Lexend_Deca({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body"
});

const spaceMono = Space_Mono({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-mono"
});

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
    <html
      lang="en-GB"
      className={`${sourceSerif.variable} ${lexendDeca.variable} ${spaceMono.variable}`}
    >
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
