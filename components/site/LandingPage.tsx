import Image from "next/image";
import Link from "next/link";

import { homePage as originalHome } from "@/data/site-content";
import { getOptionalPage, getPage, getArticles } from "@/lib/cms/public";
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
  const [homePage, privateLabel, articles] = await Promise.all([getPage("home"), getOptionalPage("private-label"), getArticles()]);
  const { hero, work, questions, positioning: homePositioning, serviceCards: services, faqs: homeFaqs } = homePage;
  const caseStudies = privateLabel?.portfolio.slides ?? [];
  const reading = originalHome.questions.reading.flatMap(ref => articles.filter(article => article.path === ref.path));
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
              <ProjectEnquiry enquiry={homePage.enquiry} />
              <a href={hero.services.href} className={styles.textLink}>{hero.services.label}</a>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.band} ${styles.services}`} aria-labelledby="services">
        <div className={styles.servicesIntro}>
          <h2 id="services" tabIndex={-1} className={styles.sectionTitle}>{homePositioning.servicesTitle}</h2>
          <p className={styles.servicesLead}>{homePositioning.description}</p>
          <div className={styles.bench}>
            <Image
              src={homePage.services.image.src}
              alt={homePage.services.image.alt}
              fill
              sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1320px) 40vw, 510px"
            />
          </div>
        </div>
        <div>
          <ul className={styles.serviceList}>
            {services.map((service) => (
              <li key={service.href}>
                <Link href={service.href} className={styles.serviceLink}>
                  <h3>{service.title}</h3>
                  <ArrowIcon />
                  <p>{service.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <nav className={styles.additional} aria-label={homePage.services.additionalLabel}>
            {homePage.services.additional.filter(item => !services.some(service => service.href === item.href)).map((service) => (
              <Link key={service.href} href={service.href} className={styles.textLink}>{service.label}</Link>
            ))}
          </nav>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="home-work">
        <div className={styles.workHeader}>
          <div>
            <h2 id="home-work" className={styles.sectionTitle}>{work.title}</h2>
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

      <section className={`${styles.band} ${styles.questions}`} aria-labelledby="home-questions">
        <div className={styles.questionsIntro}>
          <h2 id="home-questions" className={styles.sectionTitle}>{questions.title}</h2>
          <Link href={questions.guide.href} className={styles.textLink}>{questions.guide.label}<ArrowIcon /></Link>
        </div>
        <div className={styles.answers}><FaqList items={homeFaqs} /></div>
        <aside className={styles.reading} aria-labelledby="home-reading">
          <h3 id="home-reading">{questions.readingTitle}</h3>
          {reading.map((article) => (
            <Link key={article.path} href={article.path}>{article.title}<ArrowIcon /></Link>
          ))}
        </aside>
      </section>

      <section className={`${styles.band} ${styles.closing}`} aria-labelledby="home-closing">
        <div>
          <h2 id="home-closing" className={styles.sectionTitle}>{homePositioning.title}</h2>
          <p>{homePositioning.intro}</p>
        </div>
        <ProjectEnquiry enquiry={homePage.enquiry} />
      </section>
    </SiteFrame>
  );
}
