import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { pageRoutes, type pageTemplates } from "@/data/cms-pages";
import { relatedGuides } from "@/lib/article-list";
import { blendBars, contactDetails } from "@/data/site-content";
import { getOptionalPage, getPage, publicArticles } from "@/lib/cms/public";
import { RelatedArticles } from "@/components/site/ArticleSections";
import OfferIdentity from "./OfferIdentity";
import { Eyebrow, FaqList, SectionDivider, SiteFrame } from "./shared";
import common from "./SitePages.module.css";
import editorial from "./Editorial.module.css";
import styles from "./ProductPages.module.css";

type ProductKey = "blend-engine" | "alchemy-engine" | "starter-kit" | "perfume-manufacturing-erp" | "perfume-brand-websites";
type Product = (typeof pageTemplates)[ProductKey];
type Action = { href: string; label: string };
type SectionCopy = { title: string; paragraphs: string[]; link?: Action };
type ItemList = { title: string; description?: string; items: { title: string; description: string }[] };

function BlendInterface() {
  return (
    <div className={`${common.blendPanel} ${common.blendPanelDetailed}`} data-reveal="">
      <div className={common.panelTopline}>
        <span className={common.liveDot} />
        <span>Blend Studio</span>
        <span className={common.sessionLabel}>Example scent profile</span>
      </div>
      <div className={common.blendDetailGrid}>
        <div>
          {blendBars.map((bar) => (
            <div key={bar.name} className={common.blendBar}>
              <div className={common.blendBarLabel}><span>{bar.name}</span><span>{bar.percentage}%</span></div>
              <div className={common.blendTrack}>
                <span style={{ "--bar-width": `${bar.percentage}%` } as CSSProperties} />
              </div>
            </div>
          ))}
        </div>
        <div className={common.predictedProfile}>
          <Eyebrow tone="blue">Scent direction</Eyebrow>
          <h3>Amber · Woody</h3>
          <p>Smell this direction on a blotter and record what the customer would keep or change.</p>
        </div>
      </div>
    </div>
  );
}

const waves = Array.from({ length: 24 }, (_, index) => ({
  "--wave-duration": `${(0.7 + (index % 5) * 0.18).toFixed(2)}s`,
  "--wave-height": `${25 + Math.round(60 * Math.abs(Math.sin(index * 0.9)))}%`,
}));

function AlchemyInterface({ stages }: { stages: (typeof pageTemplates)["alchemy-engine"]["stages"] }) {
  return (
    <div className={`${common.alchemyPanel} ${common.alchemyPanelDetailed}`} data-reveal="" data-loop="">
      <div className={common.panelToplineAmber}>
        <span className={common.trainingDot} />
        <span>Alchemy AI · Example formulation brief</span>
      </div>
      <div className={`${common.waveform} ${common.waveformLarge}`} aria-hidden="true">
        {waves.map((wave, index) => <span key={index} style={wave as CSSProperties} />)}
      </div>
      <div className={common.alchemyStats}>
        {stages.map((stage) => (
          <div key={stage.title}><strong>{stage.title}</strong><span>{stage.description}</span></div>
        ))}
      </div>
    </div>
  );
}

function Introduction({ content, children, id }: { content: SectionCopy; children?: ReactNode; id?: string }) {
  return (
    <section className={styles.band} id={id} tabIndex={id ? -1 : undefined}>
      <div className={styles.split}>
        <h2>{content.title}</h2>
        <div>
          {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {content.link && <Link className={styles.link} href={content.link.href}>{content.link.label}</Link>}
        </div>
      </div>
      {children && <div className={styles.demo}>{children}</div>}
    </section>
  );
}

function Audiences({ product }: { product: (typeof pageTemplates)["blend-engine" | "alchemy-engine" | "perfume-brand-websites"] }) {
  const { audience } = product;
  return (
    <section className={styles.band}>
      <h2>{audience.title}</h2>
      <ol className={styles.audiences}>
        {audience.items.map((item) => (
          <li key={item.title} data-reveal="">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p className={styles.examples}><span>{audience.label}</span>{item.examples}</p>
          </li>
        ))}
        {product.id !== "perfume-brand-websites" &&
          <li data-reveal="">
            <h3>{product.invite.title}</h3>
            <p>{product.invite.description}</p>
            <Link className={styles.link} href={product.enquiryHref}>{product.invite.label}</Link>
          </li>}
      </ol>
    </section>
  );
}

function Packages({ kit }: { kit: (typeof pageTemplates)["starter-kit"] }) {
  return (
    <section className={styles.band} aria-labelledby="kit-options">
      <h2 id="kit-options">{kit.optionsTitle}</h2>
      <div className={`${editorial.packages} ${styles.options}`}>
        {kit.packages.map((option) => (
          <section key={option.title} data-reveal="">
            <h3>{option.title}</h3>
            <p>{option.description}</p>
            <div>
              <h4>{kit.includesLabel}</h4>
              <ul>{option.includes.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div><h4>{kit.bestForLabel}</h4><p>{option.bestFor}</p></div>
            <Link
              href={{ pathname: "/contact", query: { interest: "Starter Kit", brief: `I’m interested in the ${option.title} package.` } }}
              className={`${common.secondaryButton} ${editorial.packageAction}`}
            >
              {option.label}
            </Link>
          </section>
        ))}
      </div>
      <p>{kit.pricing}</p>
    </section>
  );
}

function Process({ content, example }: { content: ItemList; example?: Action }) {
  return (
    <section className={`${styles.band} ${styles.split}`}>
      <div>
        <h2>{content.title}</h2>
        {content.description && <p>{content.description}</p>}
      </div>
      <div>
        <ol className={styles.steps}>
          {content.items.map((step) => (
            <li key={step.title} data-reveal="">
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
        {example && <Link className={styles.link} href={example.href}>{example.label}</Link>}
      </div>
    </section>
  );
}

function Capabilities({ content }: { content: ItemList }) {
  return (
    <section className={styles.band}>
      <h2>{content.title}</h2>
      {content.description && <p>{content.description}</p>}
      <dl className={styles.features}>
        {content.items.map((item) => (
          <div key={item.title} data-reveal=""><dt>{item.title}</dt><dd>{item.description}</dd></div>
        ))}
      </dl>
    </section>
  );
}

async function Details({ product }: { product: Product }) {
  const { id } = product;
  const software = id === "blend-engine" || id === "alchemy-engine";
  // Only link to a public example. When the card is present this jump avoids a duplicate article link.
  const [publications, journal] = await Promise.all([
    id === "perfume-manufacturing-erp" || id === "perfume-brand-websites" ? publicArticles() : [],
    id === "perfume-manufacturing-erp" ? getOptionalPage("journal") : undefined,
  ]);
  const example = id === "perfume-manufacturing-erp" && publications.some((article) => article.path === product.workflowExample.href)
    ? product.workflowExample : undefined;
  const jumpToCard = example && journal && relatedGuides(publications, id).some((article) => article.path === example.href);
  return (
    <>
      <Introduction content={product.intro} id="discover">
        {id === "alchemy-engine" ? <AlchemyInterface stages={product.stages} /> : id === "blend-engine" && <BlendInterface />}
      </Introduction>
      {(software || id === "perfume-brand-websites") && <Audiences product={product} />}
      {id === "starter-kit" && <Packages kit={product} />}
      {(id === "perfume-manufacturing-erp" || id === "perfume-brand-websites") &&
        <Capabilities content={product.capabilities} />}
      <Process content={product.workflow} example={jumpToCard ? { ...example, href: "#related-articles" } : example} />
      {id === "alchemy-engine" && <Capabilities content={product.capabilities} />}
      {id === "perfume-brand-websites" && publications.some((article) => article.path === product.caseStudy.link.href) &&
        <Introduction content={product.caseStudy} />}
      <Introduction content={product.outlook} />
      {id === "perfume-manufacturing-erp" && <>
        <Introduction content={product.clients} />
        <Process content={product.delivery} />
      </>}
      <section className={`${styles.band} ${styles.split}`}>
        <h2>{product.faqTitle}</h2>
        <FaqList items={product.faqs} />
      </section>
    </>
  );
}

export default async function ProductPage({ page }: { page: ProductKey }) {
  const booking = page === "blend-engine" || page === "perfume-manufacturing-erp";
  const [product, contact] = await Promise.all([getPage(page), booking ? getOptionalPage("contact") : undefined]);
  const tone = page === "blend-engine" ? "blue" : page === "alchemy-engine" ? "amber" : "black";
  const button = tone === "blue" ? common.blueButton : tone === "amber" ? common.amberButton : common.primaryButton;
  const closingHref = product.id === "blend-engine" || product.id === "perfume-manufacturing-erp"
    ? contact?.booking.href ?? contactDetails.booking.href : product.enquiryHref;

  return (
    <SiteFrame>
      <div className={styles.wrap} data-product={page}>
        <OfferIdentity page={page} title={pageRoutes[page].label} description={product.description} />
        {"image" in product ? (
          <header className={styles.hero}>
            <div>
              <span className={styles.kicker}>{product.eyebrow}</span>
              <h1>{product.title}</h1>
              <p>{product.description}</p>
              <Link className={button} href={closingHref}>{product.heroLabel}</Link>
            </div>
            <Image {...product.image} alt={product.image.alt} loading="eager"
              sizes="(max-width: 760px) 92vw, (max-width: 1320px) 42vw, 532px" />
          </header>
        ) : (
          <header className={`${common.centerProductHero} ${styles.softwareHero}`}>
            <div className={common.centerProductHeroInner}>
              <Eyebrow tone={page === "blend-engine" ? "blue" : "amber"}>{product.eyebrow}</Eyebrow>
              <h1>{product.title}</h1>
              <p>{product.description}</p>
              <a href="#discover" className={button}>{product.heroLabel}</a>
            </div>
          </header>
        )}
        <Details product={product} />
      </div>
      <RelatedArticles page={page} />
      <SectionDivider tone={tone} />
      <section className={common.ctaSection}>
        <div className={common.ctaGlow} />
        <div className={common.ctaContent} data-reveal="">
          <h2>{product.closing.title}</h2>
          <p>{product.closing.description}</p>
          <Link className={button} href={closingHref}>{product.closing.label}</Link>
        </div>
      </section>
    </SiteFrame>
  );
}
