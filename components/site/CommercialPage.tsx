import Image from "next/image";
import Link from "next/link";
import { findArticle, getPage } from "@/lib/cms/public";
import { SiteFrame } from "./shared";
import OfferIdentity from "./OfferIdentity";
import common from "./SitePages.module.css";
import styles from "./CommercialPage.module.css";

type OfferKey = "perfume-brand-websites" | "wholesale-fragrance-oils" | "perfume-manufacturing-erp";

export default async function CommercialPage({ page }: { page: OfferKey }) {
  const guidePath = { "perfume-brand-websites": "/blogs/how-to-brief-a-perfume-ecommerce-website",
    "wholesale-fragrance-oils": "/blogs/how-to-commission-a-wholesale-fragrance-oil", "perfume-manufacturing-erp": "" }[page];
  const [content, guide] = await Promise.all([getPage(page), guidePath ? findArticle(guidePath) : undefined]);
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
    <section className={styles.brief}>
      <h2>{content.brief.title}</h2><p>{content.brief.description}</p>
      {guide && <p><Link className={styles.related} href={guide.path}>{guide.title}</Link></p>}
      <div className={styles.actions}><Link className={common.primaryButton} href={content.enquiry.href}>{content.enquiry.label}</Link>
        <Link className={styles.related} href={content.related.href}>{content.related.label}</Link></div>
    </section>
  </div></SiteFrame>;
}
