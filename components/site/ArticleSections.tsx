import Image from "next/image";
import Link from "next/link";
import { blendArticle, privateLabelArticle, starterArticle, type JournalArticle } from "@/data/site-content";
import { relatedGuides, type RelatedPage } from "@/lib/article-list";
import { getOptionalPage, publicArticles } from "@/lib/cms/public";
import { formatArticleDate } from "@/lib/site";
import ArrowIcon from "./ArrowIcon";
import common from "./SitePages.module.css";
import styles from "./ArticleSections.module.css";

export function ArticleCard({ article, listing = false, teaser, action }: {
  article: JournalArticle;
  listing?: boolean;
  teaser?: string;
  action?: string;
}) {
  const Heading = listing ? "h2" : "h3";
  return (
    <article className={common.editorialCard}>
      <div className={common.editorialImage}>
        <Image src={article.image.src} alt="" fill sizes="(max-width: 640px) 94vw, (max-width: 980px) 45vw, 530px" />
      </div>
      <div className={common.editorialCopy}>
        <span className={common.articleMeta}>
          {article.path.startsWith("/case-studies/") && "Case study · "}{article.topic}
          {listing && <> · <time dateTime={article.published}>{formatArticleDate(article.published)}</time></>}
        </span>
        <Heading><Link href={article.path}>{article.title}</Link></Heading>
        {(listing || teaser) && <p>{teaser ?? article.description}</p>}
        {action && <span aria-hidden="true" className={styles.read}>{action}<ArrowIcon /></span>}
      </div>
    </article>
  );
}

export function EditorialGrid({ cards, listing }: { cards: JournalArticle[]; listing?: boolean }) {
  return (
    <div className={common.editorialGrid}>
      {cards.map(article => <ArticleCard key={article.path} article={article} listing={listing} />)}
    </div>
  );
}

export async function RelatedArticles({ page }: { page: RelatedPage }) {
  const [journal, articles] = await Promise.all([getOptionalPage("journal"), publicArticles()]);
  const cards = relatedGuides(articles, page);
  if (!journal || !cards.length) return null;
  const { teasers } = journal;
  const descriptions = new Map([
    [privateLabelArticle.path, teasers.quotes],
    [starterArticle.path, teasers.demand],
    [blendArticle.path, teasers.blending]
  ]);
  return (
    <section id="related-articles" className={styles.related} aria-labelledby="related-heading">
      <div className={styles.heading}>
        <h2 id="related-heading">{journal.relatedTitle}</h2>
        <Link href={journal.all.href}>{journal.all.label}<ArrowIcon /></Link>
      </div>
      {page === "alchemy-engine" && <p>{teasers.formulation}</p>}
      <div className={`${common.editorialGrid} ${styles.relatedGrid}`}>
        {cards.map(article => (
          <ArticleCard key={article.path} article={article}
            teaser={descriptions.get(article.path) ?? article.description}
            action={article.path === blendArticle.path ? teasers.read : undefined} />
        ))}
      </div>
    </section>
  );
}
