import type { MetadataRoute } from "next";

import { publicArticles, sitemapPages } from "@/lib/cms/public";
import { SITE_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, articles] = await Promise.all([sitemapPages(), publicArticles()]);
  return [...pages, ...articles.map(article => ({ path: article.path, modified: article.modified ?? article.published }))].map(page => ({
    url: new URL(page.path, SITE_ORIGIN).href,
    lastModified: page.modified
  }));
}
