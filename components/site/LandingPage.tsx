import Image from "next/image";
import Link from "next/link";

import { latestGuides } from "@/lib/article-list";
import { EditorialGrid } from "./ArticleSections";
import { getOptionalPage, getPage, publicArticles } from "@/lib/cms/public";
import ArrowIcon from "./ArrowIcon";
import { FaqList, SiteFrame } from "./shared";
import styles from "./LandingPage.module.css";

function ProjectEnquiry({ enquiry }: { enquiry: { href: string; label: string } }) {
  return (
    <Link href={enquiry.href} className={styles.enquiry}>
      {enquiry.label}
      <ArrowIcon />
    </Link>
  );
}

export default async function LandingPage() {
  const [homePage, privateLabel, articles] = await Promise.all([getPage("home"), getOptionalPage("private-label"), publicArticles()]);
  const { hero, work, questions, services, expertise, starter, closing, faqs } = homePage;
  const caseStudies = privateLabel?.portfolio.slides ?? [];
  const guides = latestGuides(articles).slice(0, 6);
  const featuredProjects = homePage.work.projectSlugs
    .map((slug) => caseStudies.find((project) => project.slug === slug && project.images.length > 0))
    .filter((project) => project !== undefined);

  return (
    <SiteFrame className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroArt}>
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 700px) 100vw, 66vw"
          />
        </div>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <h1 id="home-title">{hero.title}</h1>
            <p>{hero.introduction}</p>
            <div className={styles.actions}>
              <a href={hero.services.href} className={styles.enquiry}>{hero.services.label}<ArrowIcon /></a>
              <Link href={homePage.enquiry.href} className={styles.textLink}>{homePage.enquiry.label}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.band} ${styles.services}`} aria-labelledby="services">
        <div className={styles.servicesIntro}>
          <h2 id="services" tabIndex={-1} className={styles.sectionTitle}>{services.title}</h2>
          <p className={styles.servicesLead}>{services.intro}</p>
          <p className={styles.servicesLead}>{services.description}</p>
          <div className={styles.bench}>
            <Image
              src={services.image.src}
              alt={services.image.alt}
              fill
              sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1320px) 40vw, 510px"
            />
          </div>
        </div>
        <div>
          <h2 className={styles.offersTitle}>{services.offersTitle}</h2>
          <ul className={styles.serviceList}>
            {services.offers.map(offer => (
              <li key={offer.link.href} className={styles.offer}>
                <span>{offer.eyebrow}</span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                <Link className={styles.textLink} href={offer.link.href}>{offer.link.label}<ArrowIcon /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${styles.band} ${styles.services}`} aria-labelledby="expertise">
        <div className={styles.servicesIntro}>
          <h2 id="expertise" className={styles.sectionTitle}>{expertise.title}</h2>
          <p className={styles.servicesLead}>{expertise.description}</p>
          <div className={styles.additional}><ProjectEnquiry enquiry={expertise.enquiry} /></div>
        </div>
        <ul className={styles.serviceList}>
          {expertise.areas.map(area => (
            <li key={area.href}>
              <Link href={area.href} className={styles.serviceLink}>
                <h3>{area.title}</h3>
                <ArrowIcon />
                <p>{area.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.band} ${styles.closing}`} aria-labelledby="starter-kit">
        <div>
          <h2 id="starter-kit" className={styles.sectionTitle}>{starter.title}</h2>
          <p>{starter.description}</p>
        </div>
        <ProjectEnquiry enquiry={starter.link} />
      </section>

      <section className={styles.band} aria-labelledby="home-work">
        <div className={styles.workHeader}>
          <div>
            <h2 id="home-work" className={styles.sectionTitle}>{work.title}</h2>
            <p>{work.intro}</p>
            <p>{work.credit}</p>
          </div>
          <Link href={work.all.href} className={styles.textLink}>{work.all.label}<ArrowIcon /></Link>
        </div>
        <div className={styles.projects}>
          {featuredProjects.map((project, index) => (
            <article key={project.slug} className={styles.project}>
              <Link href={(articles.some(a => a.path === project.caseStudy?.href) ? project.caseStudy?.href : undefined) ?? `${work.all.href}#${project.slug}`}>
                <div className={styles.projectImage}>
                  <Image
                    src={project.images[0].src}
                    alt={project.images[0].alt}
                    fill
                    sizes={index === 0
                      ? "(max-width: 700px) calc(100vw - 40px), (max-width: 1320px) 42vw, 530px"
                      : "(max-width: 359px) calc(100vw - 40px), (max-width: 700px) 44vw, (max-width: 1320px) 26vw, 320px"}
                  />
                </div>
                <div className={styles.projectCaption}>
                  <h3>{project.name}</h3>
                  <ArrowIcon />
                  <p>{project.headline}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {guides.length > 0 && (
        <section className={styles.band} aria-labelledby="home-articles">
          <div className={styles.workHeader}>
            <div>
              <h2 id="home-articles" className={styles.sectionTitle}>{homePage.articles.title}</h2>
              <p>{homePage.articles.description}</p>
            </div>
            <Link href={homePage.articles.all.href} className={styles.textLink}>{homePage.articles.all.label}<ArrowIcon /></Link>
          </div>
          <EditorialGrid cards={guides} />
        </section>
      )}

      <section className={`${styles.band} ${styles.questions}`} aria-labelledby="home-questions">
        <div className={styles.questionsIntro}>
          <h2 id="home-questions" className={styles.sectionTitle}>{questions.title}</h2>
          <Link href={questions.guide.href} className={styles.textLink}>{questions.guide.label}<ArrowIcon /></Link>
        </div>
        <div className={styles.answers}><FaqList items={faqs} /></div>
      </section>

      <section className={`${styles.band} ${styles.closing}`} aria-labelledby="home-closing">
        <div>
          <h2 id="home-closing" className={styles.sectionTitle}>{closing.title}</h2>
          <p>{closing.intro} {closing.description}</p>
        </div>
        <ProjectEnquiry enquiry={closing.enquiry} />
      </section>
    </SiteFrame>
  );
}
