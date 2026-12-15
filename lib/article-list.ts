import type { JournalArticle } from "@/data/site-content";
import { blendArticle, privateLabelArticle, starterArticle } from "@/data/site-editorial";

export const articleFilters = ["all", "private-label", "blend-engine", "alchemy-engine"] as const;
export type ArticleFilter = typeof articleFilters[number];
export type RelatedPage = Exclude<ArticleFilter, "all"> | "starter-kit" | "perfume-brand-websites" | "perfume-manufacturing-erp" | "wholesale-fragrance-oils";

// Topics are free text in Payload. Keep the category independent of editable filter labels.
const topics = new Map<string, RelatedPage>([
  ["private label", "private-label"], ["starter kit", "starter-kit"],
  ["blend engine", "blend-engine"], ["alchemy ai", "alchemy-engine"], ["alchemy engine", "alchemy-engine"],
  ["factory erp", "perfume-manufacturing-erp"], ["perfume websites", "perfume-brand-websites"],
  ["wholesale oils", "wholesale-fragrance-oils"],
]);

function topicOf(article: JournalArticle) {
  return topics.get(article.topic.trim().toLowerCase()) ?? article.product.href.split(/[?#]/)[0].slice(1);
}

export function categoryOf(article: JournalArticle) {
  const topic = topicOf(article);
  return topic === "starter-kit" ? "private-label" : topic;
}

// Callers supply the public collection. Keep CMS position order for ties.
export function latestGuides(articles: JournalArticle[]) {
  return articles.filter(article => article.path.startsWith("/blogs/"))
    .sort((a, b) => b.published.localeCompare(a.published));
}

export function relatedGuides(articles: JournalArticle[], page: RelatedPage) {
  const first = page === "private-label" ? [privateLabelArticle.path, starterArticle.path]
    : page === "blend-engine" ? [blendArticle.path] : [];
  const guides = latestGuides(articles).filter(article =>
    (page === "starter-kit" ? topicOf(article) : categoryOf(article)) === page);
  const pinned = first.flatMap(path => guides.filter(article => article.path === path));
  return [...pinned, ...guides.filter(article => !first.includes(article.path))].slice(0, 3);
}
