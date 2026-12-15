import Image from "next/image";
import Link from "next/link";
import { getPage } from "@/lib/cms/public";
import { RelatedArticles } from "./ArticleSections";
import { SiteFrame } from "./shared";
import OfferIdentity from "./OfferIdentity";
import common from "./SitePages.module.css";
import styles from "./CommercialPage.module.css";

export default async function CommercialPage({ page }: { page: "wholesale-fragrance-oils" }) {
  const content = await getPage(page);
  return <SiteFrame><div className={styles.wrap} data-offer={page}>
    <OfferIdentity page={page} title={content.title} description={content.introduction} />
    <header className={styles.hero}>
      <div>
        <h1>{content.title}</h1>
        <p>{content.introduction}</p>
        <Link href={content.enquiry.href} className={common.primaryButton}>{content.enquiry.label}</Link>
      </div>
      <figure><Image src={content.image.src} alt={content.image.alt} width={content.image.width} height={content.image.height}
        sizes="(max-width: 760px) 92vw, (max-width: 1250px) 43vw, 510px" /></figure>
    </header>
    <section className={styles.details}>
      <h2>{content.detailHeading}</h2>
      <dl>{content.details.map(detail => <div key={detail.title}><dt>{detail.title}</dt><dd>{detail.description}</dd></div>)}</dl>
    </section>
    <section className={styles.example}>
      <h2>{content.example.title}</h2><div><p>{content.example.description}</p>
        <Link href={content.example.link.href}>{content.example.link.label}</Link></div>
    </section>
    <RelatedArticles page={page} />
    <section className={styles.brief}>
      <h2>{content.brief.title}</h2><p>{content.brief.description}</p>
      <div className={styles.actions}><Link className={common.primaryButton} href={content.enquiry.href}>{content.enquiry.label}</Link>
        <Link className={styles.related} href={content.related.href}>{content.related.label}</Link></div>
    </section>
  </div></SiteFrame>;
}
