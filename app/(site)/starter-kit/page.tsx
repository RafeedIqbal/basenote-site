import { findArticle, getPage, pageMetadata } from "@/lib/cms/public";
import Image from "next/image";
import Link from "next/link";
import OfferIdentity from "@/components/site/OfferIdentity";

import { SiteFrame } from "@/components/site/shared";
import styles from "@/components/site/Editorial.module.css";
import common from "@/components/site/SitePages.module.css";
import { starterArticle as originalArticle } from "@/data/site-content";

export const generateMetadata = () => pageMetadata("starter-kit");

// The contact form keeps its single "Starter Kit" interest; the package name travels in the pre-filled message.
const packageEnquiryHref = (title: string) =>
  `/contact?interest=${encodeURIComponent("Starter Kit")}&brief=${encodeURIComponent(`I’m interested in the ${title} package.`)}`;

export default async function Page() {
  const [starterKit, related] = await Promise.all([getPage("starter-kit"), findArticle(originalArticle.path)]);
  const starterArticle = related ?? originalArticle;
  return (
    <SiteFrame>
      <div className={styles.wrap}>
        <OfferIdentity page="starter-kit" title={starterKit.title} description={starterKit.description} />
        <header className={`${styles.feature} ${styles.starterHero}`}>
          <div>
            <h1>{starterKit.title}</h1>
            <p className={styles.lead}>{starterKit.description}</p>
            <Link href={starterArticle.enquiry.href} className={common.primaryButton}>{starterArticle.enquiry.label}</Link>
          </div>
          <Image src={starterArticle.image.src} alt={starterArticle.image.alt} width={starterArticle.image.width} height={starterArticle.image.height}
            sizes="(max-width: 760px) 90vw, (max-width: 1300px) 38vw, 450px" className={styles.cover} />
        </header>
        <section className={styles.kitSection} aria-labelledby="kit-options">
          <h2 id="kit-options">{starterKit.optionsTitle}</h2>
          <div className={styles.packages}>
            {starterKit.packages.map((option) => (
              <section key={option.title}>
                <h3>{option.title}</h3>
                <p>{option.description}</p>
                <ul>{option.includes.map((item) => <li key={item}>{item}</li>)}</ul>
                <Link href={packageEnquiryHref(option.title)} className={`${common.secondaryButton} ${styles.packageAction}`}
                  aria-label={`${starterKit.packageEnquiryLabel}: ${option.title}`}>{starterKit.packageEnquiryLabel}</Link>
              </section>
            ))}
          </div>
          <p>{starterKit.pricing}</p>
          {related && <Link href={related.path} className={styles.textLink}>{related.title}</Link>}
        </section>
        <section className={styles.kitSection}>
          <h2>{starterKit.shop.title}</h2>
          <p>{starterKit.shop.description}</p>
          <Link href={starterKit.shop.href} className={styles.textLink}>{starterKit.shop.label}</Link>
        </section>
        <section className={styles.kitSection}>
          <h2>{starterKit.nextTitle}</h2>
          <p>{starterKit.nextDescription}</p>
          <Link href="/private-label" className={styles.textLink}>{starterKit.privateLabelLink}</Link>
        </section>
      </div>
    </SiteFrame>
  );
}
