import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { hasDatabase, session, readCopy, readArticles, readPageKeys } from "@/lib/cms/repository";
import { isPageKey, pageRoutes, pageTemplates, type PageKey } from "@/data/cms-pages";
import { journalArticles } from "@/data/site-content";
import { applyText } from "./fields";
import { createPageMetadata } from "@/lib/site";

const publishedCopy = unstable_cache((key: PageKey) => readCopy(key, false), ["basenote-page-v2"], { tags: ["basenote-content"] });

export const getOptionalPage = cache(async <K extends PageKey>(key: K): Promise<(typeof pageTemplates)[K] | null> => {
  const template = pageTemplates[key];
  if (!hasDatabase()) return template;
  const values = await session() ? await readCopy(key, true) : await publishedCopy(key);
  if (!values && key !== "shared") return null;
  return values ? applyText(template, values) : template;
});

export const getPage = cache(async <K extends PageKey>(key: K) => await getOptionalPage(key) ?? notFound());
const publishedPageRecords = unstable_cache(readPageKeys, ["basenote-page-dates-v1"], { tags: ["basenote-content"] });
export async function sitemapPages() {
  const pages = hasDatabase() ? await publishedPageRecords() : Object.entries(pageRoutes).map(([key]) => ({ key, updatedAt: undefined }));
  return pages.flatMap(({ key, updatedAt }) => isPageKey(key) && key !== "shared"
    ? [{ path: pageRoutes[key].path, modified: updatedAt }] : []);
}

export async function pageMetadata(key: Exclude<PageKey, "shared">) {
  const { metadata } = await getPage(key);
  const result = createPageMetadata({ ...metadata, path: pageRoutes[key].path });
  return await isDraftPreview() ? { ...result, robots: { index: false, follow: false } } : result;
}

const publishedArticles = unstable_cache(() => readArticles(false), ["basenote-articles-v2"], { tags: ["basenote-content"], revalidate: 300 });
export const publicArticles = () => hasDatabase() ? publishedArticles() : Promise.resolve(journalArticles.filter(article => Date.parse(article.published) <= Date.now()));
export const getArticles = cache(async () => hasDatabase() && await session() ? readArticles(true) : publicArticles());
export const findArticle = cache(async (path: string) => (await getArticles()).find(article => article.path === path));

export const isDraftPreview = cache(async () => hasDatabase() && Boolean(await session()));
