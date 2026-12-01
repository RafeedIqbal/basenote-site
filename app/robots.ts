import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/media/file/"],
      disallow: ["/admin", "/api/", "/cms/preview"]
    },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`
  };
}
