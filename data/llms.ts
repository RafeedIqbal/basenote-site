import { alchemyArticle, alpacCasePath, blendArticle, privateLabelArticle, starterArticle } from "@/data/site-editorial";
import { pageRoutes } from "@/data/site-routes";
import { SITE_ORIGIN } from "@/lib/site-brand";

const introduction = `# Basenote Solutions

> Basenote Solutions is a British fragrance and technology company working internationally with founders, fragrance brands, retailers, perfumers and manufacturers. We develop private label perfumes with our manufacturing partner in the UAE, build fragrance technology and support fragrance businesses with branding, ecommerce and bespoke factory software.

BASENOTE SOLUTIONS LTD is registered in England and Wales under company number 16514935. Founded by Taseen Choudhury, Founder & CEO. The leadership team includes Rafeed Iqbal, Technology Director; Kaynat Choudhury, Marketing Director; and Amrit Attra, Scientific Director & Perfumer.`;

// Only these curated links can appear, and only while their destinations are public.
const sections = [
  {
    heading: "Core products",
    links: [
      {
        path: pageRoutes["private-label"].path, label: "Private Label",
        description: "Fragrance development, bottles, packaging and finished perfume manufacturing for brands. Typical minimum orders start at 500 units per fragrance, depending on specification."
      },
      {
        path: pageRoutes["blend-engine"].path, label: "Blend Engine",
        description: "AI-powered perfume blending software for fragrance retailers, perfume bars and personalised fragrance experiences. Guides consultations, scent selection, refinement and bottle preparation. Licensed per location, with ongoing fragrance oil and accord supply available."
      },
      {
        path: pageRoutes["alchemy-engine"].path, label: "Alchemy AI",
        description: "AI-assisted professional fragrance formulation software, not yet available and currently in development. Initially focused on alcohol-based fine fragrances and perfume oils, with ingredient selection, substitutions, formula costing and regulatory evaluation within the planned scope. Chemists retain responsibility for physical validation and formula approval."
      }
    ]
  },
  {
    heading: "Fragrance Brand Starter Kit",
    links: [
      {
        path: pageRoutes["starter-kit"].path, label: "Fragrance Brand Starter Kit",
        description: "Develop a perfume and explore demand before committing to full-scale production. Fragrance Development includes a workshop, up to two sampling rounds of up to five samples each and one 50ml bottle of the approved fragrance. Digital Launch adds a branded waitlist website and digital product and packaging mockups. Digital + Sample Batch adds a UK-made batch of 10–20 finished units. All packages are quoted on enquiry."
      }
    ]
  },
  {
    heading: "Supporting services",
    links: [
      {
        path: pageRoutes["wholesale-fragrance-oils"].path, label: "Wholesale fragrance oils",
        description: "Fragrance oil supply and bespoke fragrance oil development for brands and manufacturers."
      },
      {
        path: pageRoutes["perfume-brand-websites"].path, label: "Perfume brand websites",
        description: "Shopify and bespoke ecommerce development for new and established fragrance brands."
      },
      {
        path: pageRoutes["perfume-manufacturing-erp"].path, label: "Factory ERP",
        description: "Bespoke ERP software for fragrance manufacturers, connecting formula management, procurement, inventory, production and batch traceability."
      }
    ]
  },
  {
    heading: "Guides and articles",
    links: [
      {
        path: pageRoutes.guide.path, label: "Private Label Guide",
        description: "Information on developing and manufacturing a private label perfume."
      },
      {
        path: pageRoutes.journal.path, label: "Articles",
        description: "Guides and insight into the business, science and technology of fragrance."
      },
      {
        path: privateLabelArticle.path, label: "Compare private label perfume manufacturing quotes",
        description: "Understanding manufacturing specifications, costs, minimum orders and timelines."
      },
      {
        path: blendArticle.path, label: "Set up an in-store perfume blending bar",
        description: "Considerations for introducing a personalised perfume blending experience."
      },
      {
        path: alchemyArticle.path, label: "Perfume manufacturing ERP: from brief to batch",
        description: "An example of the fragrance manufacturing workflow."
      },
      {
        path: starterArticle.path, label: "Test demand before launching a perfume brand",
        description: "Exploring demand before full-scale manufacture."
      }
    ]
  },
  {
    heading: "Company and contact",
    links: [
      {
        path: pageRoutes.about.path, label: "About Basenote Solutions",
        description: "Company background, leadership team, UAE manufacturing partnership and software development partnership with Arizmi Labs."
      },
      {
        path: pageRoutes.work.path, label: "Case studies",
        description: "Selected fragrance and technology projects."
      },
      {
        path: alpacCasePath, label: "ALPAC London",
        description: "Fragrance brand and ecommerce project."
      },
      {
        path: pageRoutes.contact.path, label: "Contact Basenote Solutions",
        description: "Project enquiries, licensing enquiries and Alchemy AI expressions of interest. Email: marketing@basenotesolutions.com."
      }
    ]
  }
];

export function createLlmsText(published: readonly { path: string }[]) {
  const paths = new Set(published.map(item => item.path));
  const blocks = [introduction];
  for (const section of sections) {
    const links = section.links
      .filter(link => paths.has(link.path))
      .map(link => `- [${link.label}](${SITE_ORIGIN}${link.path}): ${link.description}`);
    if (links.length) blocks.push("## " + section.heading, links.join("\n"));
  }
  return blocks.join("\n\n") + "\n";
}
