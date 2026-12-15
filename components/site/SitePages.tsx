import Image from "next/image";
import Link from "next/link";
import type { aboutPage } from "@/data/site-content";
import { getOptionalPage, getPage, getArticles, publicArticles } from "@/lib/cms/public";
import { articleFilters, categoryOf, latestGuides } from "@/lib/article-list";
import { LegalCopy } from "./LegalCopy";
import ArticleFilterList from "./ArticleFilter";
import { ArticleCard, EditorialGrid } from "./ArticleSections";
import PageIdentity from "./PageIdentity";
import { SiteFrame, Eyebrow, SectionDivider } from "./shared";
import styles from "./SitePages.module.css";

function PageCta({ tone = "black", copy }: {
  tone?: "black" | "red";
  copy?: typeof aboutPage.closing;
}) {
  return (
    <section className={`${styles.ctaSection} ${tone === "red" ? styles.toneRed : styles.toneBlack}`}>
      <div className={styles.ctaGlow} />
      <div className={styles.ctaContent} data-reveal="">
        <h2>{copy?.title ?? "Ready to Build Something?"}</h2>
        <p>{copy?.description ?? "Whether you need a product, a brand, or a technology partner — let’s talk."}</p>
        <Link href={copy?.enquiry.href ?? "/contact"} className={styles.primaryButton}>
          {copy?.enquiry.label ?? "Get in touch"}
        </Link>
      </div>
    </section>
  );
}

export async function AboutPage() {
  const about = await getPage("about");
  return (
    <SiteFrame>
      <PageIdentity page="about" />
      <section className={styles.pageHero}>
        <div className={styles.container}>
          <Eyebrow>{about.hero.eyebrow}</Eyebrow>
          <h1>{about.hero.title}</h1>
          <p className={styles.listingIntro}>{about.hero.intro}</p>
        </div>
      </section>
      <SectionDivider tone="red" />
      <section className={styles.sectionCompact}>
        <div className={`${styles.container} ${styles.aboutIntro}`}>
          <h2 className={styles.sectionTitle}>{about.story.title}</h2>
          <div data-reveal="">
            <p>{about.story.introduction}</p>
            {about.story.paragraphs.map(p => <p key={p}>{p}</p>)}
          </div>
        </div>
      </section>
      <SectionDivider />
      <section className={styles.sectionCompact}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>{about.perspectives.title}</h2>
          <div className={styles.perspectives}>
            {about.perspectives.areas.map(area => (
              <article key={area.title} data-reveal="">
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <div className={styles.actions}>
                  {area.links.map(link => <Link key={link.href} className={styles.readingLink} href={link.href}>{link.label}</Link>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <SectionDivider />
      <section className={styles.sectionCompact}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>{about.teamTitle}</h2>
          <p className={styles.listingIntro}>{about.teamIntro}</p>
          <div className={styles.teamGrid}>
            {about.teamProfiles.map(member => (
              <article key={member.id} data-reveal="">
                <div className={styles.initial} aria-hidden="true">{member.initial}</div>
                <h3>{member.name}</h3>
                <span>{member.role}</span>
                <p>{member.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <SectionDivider />
      <section className={styles.sectionCompact}>
        <div className={`${styles.container} ${styles.aboutIntro}`}>
          <h2 className={styles.sectionTitle}>{about.partners.title}</h2>
          <div data-reveal="">
            <p>{about.partners.intro}</p>
            <p>{about.partners.legalName}</p>
            <div className={styles.actions}>
              <a className={styles.readingLink} href={about.registry.href}>{about.registry.label}</a>
              <Link className={styles.readingLink} href={about.partners.work.href}>{about.partners.work.label}</Link>
            </div>
          </div>
        </div>
      </section>
      <SectionDivider />
      <PageCta copy={about.closing} />
    </SiteFrame>
  );
}

export async function BlogsPage() {
  const [journal, articles] = await Promise.all([getPage("journal"), publicArticles()]);
  const cards = latestGuides(articles).map(article => ({
    category: categoryOf(article),
    content: <ArticleCard key={article.path} article={article} listing />
  }));
  return (
    <SiteFrame>
      <PageIdentity page="journal" />
      <section className={`${styles.listingHero} ${styles.articlesHero}`}>
        <div className={styles.container}>
          <h1>{journal.title}</h1>
          <p className={styles.listingIntro}>{journal.description}</p>
        </div>
      </section>
      <SectionDivider />
      <section className={styles.listingSection} aria-label={journal.title}>
        <div className={styles.container}>
          <ArticleFilterList filters={articleFilters.map((id, i) => ({ id, label: journal.filters[i] }))} cards={cards} />
        </div>
      </section>
      <SectionDivider tone="red" />
      <PageCta tone="red" />
    </SiteFrame>
  );
}

export async function CaseStudiesPage() {
  const [work, privateLabel, articles] = await Promise.all([getPage("work"), getOptionalPage("private-label"), getArticles()]);
  const caseStudies = privateLabel?.portfolio.slides ?? [];
  const caseArticles = articles.filter(a => a.path.startsWith("/case-studies/"));
  const extra = caseArticles.filter(a => !caseStudies.some(study => study.caseStudy?.href === a.path));
  return (
    <SiteFrame>
      <section className={`${styles.listingHero} ${styles.toneBlack}`}>
        <div className={styles.container}>
          <Eyebrow>{work.eyebrow}</Eyebrow>
          <h1 data-reveal="">{work.title}</h1>
        </div>
      </section>
      <SectionDivider />
      <section className={`${styles.listingSection} ${styles.toneBlack}`}>
        <div className={`${styles.container} ${styles.caseList}`}>
          {caseStudies.map((study) => (
            <article
              key={study.slug}
              id={study.slug}
              aria-labelledby={`${study.slug}-title`}
              className={styles.caseCard}
              data-reveal=""
            >
              <div className={styles.caseImage}>
                <Image
                  src={study.images[0].src}
                  alt={study.images[0].alt}
                  fill
                  sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 859px) calc(100vw - 48px), (max-width: 1248px) 44vw, 522px"
                />
              </div>
              <div className={styles.caseCopy}>
                <span className={styles.caseClient}>{study.name}</span>
                <h2 id={`${study.slug}-title`}>{study.headline}</h2>
                {study.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {study.caseStudy && caseArticles.some(a => a.path === study.caseStudy?.href) && <Link href={study.caseStudy.href} className={styles.readingLink}>{study.caseStudy.label}</Link>}
              </div>
            </article>
          ))}
          {extra.length > 0 && <EditorialGrid cards={extra} listing />}
        </div>
      </section>
      <SectionDivider tone="red" />
      <PageCta tone="red" />
    </SiteFrame>
  );
}

type LegalSection = {
  body: ReadonlyArray<string>;
  title: string;
};

export function LegalPage({
  eyebrow,
  intro,
  lastUpdated,
  sections,
  title
}: {
  eyebrow: string;
  intro: string;
  lastUpdated: string;
  sections: ReadonlyArray<LegalSection>;
  title: string;
}) {
  return (
    <SiteFrame>
      <section className={`${styles.listingHero} ${styles.toneBlack}`}>
        <div className={styles.container}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 data-reveal="">{title}</h1>
          <p className={styles.legalIntro} data-reveal="">{intro}</p>
        </div>
      </section>
      <SectionDivider />
      <section className={`${styles.section} ${styles.toneBlack}`}>
        <div className={`${styles.container} ${styles.legalLayout}`}>
          <div className={styles.legalMeta}>
            <Eyebrow>Last updated</Eyebrow>
            <strong>{lastUpdated}</strong>
          </div>
          <div className={styles.legalSections}>
            {sections.map((section) => (
              <section key={section.title} data-reveal="">
                <h2>{section.title}</h2>
                {section.body.map((paragraph, index) => <p key={index}><LegalCopy text={paragraph} /></p>)}
              </section>
            ))}
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
