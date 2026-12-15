import Link from "next/link";
import { getPage } from "@/lib/cms/public";
import { createPageGraph, serialiseJsonLd, type OfferPage } from "@/lib/structured-data";
import styles from "./Editorial.module.css";

export default async function OfferIdentity({ page, title, description }: {
  page: OfferPage; title: string; description: string;
}) {
  const content = await getPage(page);
  const graph = createPageGraph({
    page, title, description, metadata: content.metadata,
    faqs: "faqs" in content ? content.faqs : undefined
  });
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(graph) }} />
    <nav aria-label="Breadcrumb" className={styles.offerBreadcrumb}><ol>
      <li><Link href="/">Home</Link></li><li aria-current="page">{title}</li>
    </ol></nav>
  </>;
}
