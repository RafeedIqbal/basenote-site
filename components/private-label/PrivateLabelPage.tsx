import Link from "next/link";
import mobilePoster from "@/data/private-label-mobile-poster.json";
import OfferIdentity from "@/components/site/OfferIdentity";
import { RelatedArticles } from "@/components/site/ArticleSections";
import { getPage, getArticles } from "@/lib/cms/public";
import { SiteFrame, FaqList } from "@/components/site/shared";
import PortfolioCarousel from "./PortfolioCarousel";
import AudiencePanels from "./AudiencePanels";
import CapabilityWheel from "./CapabilityWheel";
import ClientJourney from "./ClientJourney";
import FeaturedProject from "./FeaturedProject";
import CommercialStats from "./CommercialStats";
import GuideTeaser from "./GuideTeaser";
import PrivateLabelClosing from "./PrivateLabelClosing";
import { FloatingChat } from "./PrivateLabelChrome";
import PrivateLabelHero from "./PrivateLabelHero";
import styles from "./PrivateLabel.module.css";

export default async function PrivateLabelPage() {
  const [content, articles] = await Promise.all([getPage("private-label"), getArticles()]);
  const slides = content.portfolio.slides.map(slide => slide.caseStudy && !articles.some(a => a.path === slide.caseStudy?.href) ? { ...slide, caseStudy: undefined } : slide);
  return (
    <SiteFrame className={styles.page} footer={<PrivateLabelClosing />}>
      <PrivateLabelHero mobilePoster={mobilePoster} />
      <section className={styles.section} aria-labelledby="manufacturing-intro">
        <OfferIdentity page="private-label" title={content.manufacturing.title} description={content.manufacturing.description} />
        <div className={`${styles.sectionHeading} ${styles.manufacturingHeading}`}>
          <h2 id="manufacturing-intro">{content.manufacturing.title}</h2>
          <div>
            <p>{content.manufacturing.description}</p>
            <Link className={styles.readingLink} href={content.manufacturing.oils.href}>{content.manufacturing.oils.label}</Link>
          </div>
        </div>
      </section>
      <PortfolioCarousel {...content.portfolio} slides={slides} />
      <AudiencePanels />
      <CapabilityWheel />
      <ClientJourney />
      {content.featured.enabled ? <FeaturedProject /> : null}
      <CommercialStats />
      <section className={styles.section} aria-labelledby="starter-kit">
        <div className={`${styles.sectionHeading} ${styles.manufacturingHeading}`} data-reveal="">
          <h2 id="starter-kit">{content.starter.title}</h2>
          <div>
            <p>{content.starter.description}</p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} href={content.starter.link.href}>{content.starter.link.label}</Link>
            </div>
          </div>
        </div>
      </section>
      <GuideTeaser />
      <section
        id="faq"
        className={`${styles.section} ${styles.faqSection}`}
        aria-labelledby="faq-title"
      >
        <div className={styles.sectionHeading} data-reveal="">
          <h2 id="faq-title">{content.faqTitle}</h2>
        </div>
        <FaqList items={content.faqs} exclusive />
      </section>
      <RelatedArticles page="private-label" />
      <FloatingChat heroId="hero" />
    </SiteFrame>
  );
}
