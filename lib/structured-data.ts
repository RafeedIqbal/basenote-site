import { contactDetails, type FaqItem } from "@/data/site-content";
import { pageRoutes, type PageKey } from "@/data/site-routes";
import { formatPageTitle, SITE_LOGO, SITE_NAME, SITE_ORIGIN, SITE_SHORT_NAME } from "@/lib/site";

const organisation = { "@id": SITE_ORIGIN + "/#organization" };
const website = { "@id": SITE_ORIGIN + "/#website" };
const aboutUrl = SITE_ORIGIN + pageRoutes.about.path;

const offers = {
  "alchemy-engine": { name: "Alchemy AI" },
  "blend-engine": { name: "Blend Engine", alternateName: "Basenote Blend Engine" },
  "private-label": { name: "Private Label", serviceType: "Private label perfume manufacturing" },
  "starter-kit": { name: "Fragrance Brand Starter Kit", serviceType: "Fragrance brand development" },
  "perfume-brand-websites": { name: "Perfume Brand Websites", serviceType: "Fragrance ecommerce design and development" },
  "perfume-manufacturing-erp": { name: "Factory ERP", serviceType: "Bespoke fragrance manufacturing ERP development" },
  "wholesale-fragrance-oils": { name: "Wholesale Fragrance Oils", serviceType: "Wholesale fragrance oil supply and development" }
} satisfies Partial<Record<PageKey, { name: string; alternateName?: string; serviceType?: string }>>;

export type OfferPage = keyof typeof offers;
type Person = { id: string; name: string; role: string; description: string };
type Entity = { "@id": string; "@type": string; [property: string]: unknown };
type PageIdentity = { metadata: { title: string; description: string } } & (
  | { page: "home"; social: readonly { href: string }[]; faqs: readonly FaqItem[] }
  | { page: "about"; teamProfiles: readonly Person[] }
  | { page: "contact" | "journal" }
  | { page: OfferPage; title: string; description: string; faqs?: readonly FaqItem[] }
);

function siteEntities(description: string, social: readonly { href: string }[]) {
  return [
    {
      "@type": "Organization", ...organisation, name: SITE_NAME, alternateName: SITE_SHORT_NAME,
      legalName: "BASENOTE SOLUTIONS LTD", url: SITE_ORIGIN + "/",
      description: "Basenote Solutions is a British fragrance and technology company working with founders, brands, retailers, perfumers and manufacturers worldwide, with perfume manufacturing delivered through its partner in the UAE.",
      identifier: { "@type": "PropertyValue", propertyID: "Companies House company number", value: "16514935" },
      email: contactDetails.email, areaServed: "Worldwide",
      founder: { "@id": aboutUrl + "#taseen-choudhury" },
      knowsAbout: [
        "Private label perfume", "Fragrance development", "Fragrance oils", "Perfume blending software",
        "Fragrance formulation software", "Perfume manufacturing ERP", "Fragrance brand ecommerce"
      ],
      logo: { "@type": "ImageObject", url: SITE_ORIGIN + SITE_LOGO, width: 512, height: 512, caption: SITE_NAME },
      sameAs: [...social.map(link => link.href), "https://find-and-update.company-information.service.gov.uk/company/16514935"]
    },
    {
      "@type": "WebSite", ...website, name: SITE_NAME, alternateName: SITE_SHORT_NAME,
      url: SITE_ORIGIN + "/", description, inLanguage: "en-GB", publisher: organisation
    }
  ];
}

function teamEntities(teamProfiles: readonly Person[]) {
  return teamProfiles.map(({ id, name, role, description }) => ({
    "@type": "Person", "@id": aboutUrl + "#" + id, name, jobTitle: role, description, worksFor: organisation,
    ...(id === "amrit-attra" && description.includes("University of Cambridge") && {
      alumniOf: { "@type": "CollegeOrUniversity", name: "University of Cambridge" }
    })
  }));
}

function offerEntities(page: OfferPage, url: string, title: string, description: string) {
  const offer = offers[page];
  return [
    {
      // Keep the canonical offer ID when refining the type of an existing entity.
      "@id": url + "#offer", url, description, ...offer,
      ...("serviceType" in offer
        ? { "@type": "Service", areaServed: "Worldwide", provider: organisation }
        : { "@type": "SoftwareApplication", applicationCategory: "BusinessApplication", publisher: organisation })
    },
    {
      "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN + "/" },
        { "@type": "ListItem", position: 2, name: title, item: url }
      ]
    }
  ];
}

export function createPageGraph(input: PageIdentity) {
  const { page, metadata } = input;
  const url = SITE_ORIGIN + pageRoutes[page].path;
  const faqs = "faqs" in input ? input.faqs : undefined;
  const faqId = url + "#faq";
  const webPage = {
    "@type": "WebPage", "@id": url + "#webpage", url, name: formatPageTitle(metadata.title),
    description: metadata.description, inLanguage: "en-GB", isPartOf: website, publisher: organisation,
    ...(faqs?.length && { hasPart: { "@id": faqId } })
  };
  const nodes: Entity[] = [];
  if (page === "home") {
    nodes.push({ ...webPage, mainEntity: organisation }, ...siteEntities(metadata.description, input.social));
  } else if (page === "about") {
    const team = teamEntities(input.teamProfiles);
    nodes.push({
      ...webPage, "@type": "AboutPage", mainEntity: organisation,
      about: [organisation, ...team.map(person => ({ "@id": person["@id"] }))]
    }, ...team);
  } else if (page === "contact") {
    nodes.push({ ...webPage, "@type": "ContactPage", mainEntity: organisation });
  } else if (page === "journal") {
    nodes.push({ ...webPage, "@type": "CollectionPage" });
  } else if ("title" in input) {
    nodes.push({
      ...webPage, mainEntity: { "@id": url + "#offer" }, breadcrumb: { "@id": url + "#breadcrumb" }
    }, ...offerEntities(page, url, input.title, input.description));
  }

  if (faqs?.length) {
    nodes.push({
      "@type": "FAQPage", "@id": faqId, url, isPartOf: { "@id": webPage["@id"] },
      mainEntity: faqs.map(({ question, answer }) => ({
        "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer }
      }))
    });
  }
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function serialiseJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
