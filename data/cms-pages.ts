import {
  alchemyEngine, blendEngine, footerGroups, homeFaqs, homePage, homePositioning,
  journalIntro, navigation, privateLabel, privateLabelFaqs, privateLabelGuide,
  services, socialLinks, starterKit, teamMembers, contactDetails, perfumeWebsites, wholesaleOils, factoryErp
} from "@/data/site-content";
import { privacy, terms } from "@/data/legal";
import { SITE_TITLE, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/site-brand";

export { isPageKey, pageRoutes, type PageKey } from "@/data/site-routes";
import type { PageKey } from "@/data/site-routes";

export const pageTemplates = {
  home: {
    hero: { title: SITE_TAGLINE, ...homePage.hero },
    enquiry: homePage.enquiry, services: homePage.services, serviceCards: services,
    positioning: homePositioning, work: homePage.work,
    questions: { title: homePage.questions.title, guide: homePage.questions.guide, readingTitle: homePage.questions.readingTitle },
    faqs: homeFaqs, metadata: { title: SITE_TITLE, description: SITE_DESCRIPTION }
  },
  "perfume-brand-websites": perfumeWebsites,
  "wholesale-fragrance-oils": wholesaleOils,
  "perfume-manufacturing-erp": factoryErp,
  "starter-kit": {
    ...starterKit, optionsTitle: "Choose your Starter Kit", privateLabelLink: "Explore private label perfume manufacturing",
    metadata: { title: starterKit.title, description: starterKit.metadata }
  },
  "blend-engine": {
    ...blendEngine, eyebrow: "Tech & AI · Blend Engine",
    metadata: { title: "Blend Engine | Retail Perfume Blending Software", description: blendEngine.metadata }
  },
  "alchemy-engine": {
    ...alchemyEngine, eyebrow: "Alchemy Engine",
    metadata: { title: "Alchemy Engine | AI Fragrance Formulation Software", description: alchemyEngine.metadata }
  },
  "private-label": { ...privateLabel, faqs: privateLabelFaqs, manufacturing: {
    title: "Private label perfume manufacturing",
    description: "We develop finished perfume for brands worldwide with TAC Perfumes, our UAE manufacturing partner. A typical order starts at 500 units per fragrance and takes around 8–12 weeks. Fragrance development, component choice, approvals and delivery affect the final minimum and schedule.",
    oils: { href: "/wholesale-fragrance-oils", label: "Sourcing oils for your own filling partner?" }
  } },
  guide: privateLabelGuide,
  about: {
    hero: { eyebrow: "About Basenote Solutions", title: "Tech People.", secondLine: "Fragrance Industry." },
    story: {
      introduction: "Basenote Solutions is a British fragrance and technology company serving founders, retailers and perfume manufacturers internationally.",
      paragraphs: [
        "Founded by Taseen Ahmed Choudhury, Basenote works with TAC Perfumes, its UAE fragrance manufacturing partner, and the development team at Arizmi Labs. The optional Starter Kit sample batch is made in the UK.",
        "BASENOTE SOLUTIONS LTD is registered in England and Wales under company number 16514935. Our team develops fragrances, builds online stores and delivers commercial blending, formulation and factory software."
      ]
    },
    registry: { href: "https://find-and-update.company-information.service.gov.uk/company/16514935", label: "View our Companies House record" },
    teamTitle: "The Team", team: teamMembers, metadata: { title: "About Basenote Solutions and Our Fragrance Partners", description: "Meet the team behind Basenote Solutions and learn how fragrance manufacturing, brand building, and technology come together in our model." }
  },
  journal: { ...journalIntro, metadata: {
    title: "Fragrance Business Journal", description: "Guides to testing a perfume brand, comparing private label quotes, running a blending bar and managing factory production, with work from ALPAC London."
  } },
  work: {
    eyebrow: "Selected Work · In association with TAC Perfumes", title: "Case Studies",
    metadata: { title: "Fragrance Brand Case Studies", description: "Explore Basenote’s fragrance brand projects, including the packaging, launch strategy and Shopify storefront for ALPAC London’s limited perfume drops." }
  },
  contact: {
    title: "Let's Talk", introduction: "Tell us what you're working on and we'll come back to you within one business day.",
    booking: contactDetails.booking, emailLabel: contactDetails.emailLabel,
    metadata: { title: "Contact", description: "Tell us about your fragrance brand, private label project or software enquiry. We reply within one business day, or you can book a call." }
  },
  privacy, terms,
  shared: { navigation, footer: footerGroups, social: socialLinks, tagline: SITE_TAGLINE }
} satisfies Record<PageKey, object>;
