import type { Metadata } from "next";

import StatusPage from "@/components/site/StatusPage";
import { statusPages } from "@/data/status-pages";
import { SITE_NAME } from "@/lib/site-brand";

// Without these the layout's default title and an inherited canonical would describe the homepage.
export const metadata: Metadata = {
  title: { absolute: `Page not found | ${SITE_NAME}` },
  robots: { index: false, follow: false },
  alternates: { canonical: null }
};

export default function NotFound() {
  return <StatusPage {...statusPages.notFound} />;
}
