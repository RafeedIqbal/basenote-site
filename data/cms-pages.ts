import {
  alchemyEngine, blendEngine, footerGroups, homeFaqs, homePage, aboutPage,
  journalIntro, mainNavigation, privateLabel, privateLabelFaqs, privateLabelGuide,
  starterTeaser, socialLinks, starterKit, contactDetails, perfumeWebsites, wholesaleOils, factoryErp
} from "@/data/site-content";
import { privacy, terms } from "@/data/legal";
import { SITE_TITLE, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/site-brand";

export { isPageKey, pageRoutes, type PageKey } from "@/data/site-routes";
import type { PageKey } from "@/data/site-routes";

export const pageTemplates = {
  home: { ...homePage, faqs: homeFaqs, metadata: { title: SITE_TITLE, description: SITE_DESCRIPTION } },
  "perfume-brand-websites": perfumeWebsites,
  "wholesale-fragrance-oils": wholesaleOils,
  "perfume-manufacturing-erp": factoryErp,
  "starter-kit": starterKit,
  "blend-engine": blendEngine,
  "alchemy-engine": alchemyEngine,
  "private-label": { ...privateLabel, starter: starterTeaser, faqs: privateLabelFaqs, manufacturing: {
    title: "Private label perfume manufacturing",
    description: "We develop finished perfume for brands worldwide with TAC Perfumes, our UAE manufacturing partner. A typical order starts at 500 units per fragrance and takes around 8–12 weeks. Fragrance development, component choice, approvals and delivery affect the final minimum and schedule.",
    oils: { href: "/wholesale-fragrance-oils", label: "Sourcing oils for your own filling partner?" }
  } },
  guide: privateLabelGuide,
  about: aboutPage,
  journal: journalIntro,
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
  shared: { mainNavigation, footer: footerGroups, social: socialLinks, tagline: SITE_TAGLINE }
} satisfies Record<PageKey, object>;
