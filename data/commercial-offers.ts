type Link = { label: string; href: string };

export type CommercialOffer = {
  title: string;
  introduction: string;
  metadata: { title: string; description: string };
  image: { src: string; alt: string; width: number; height: number };
  detailHeading: string;
  details: { title: string; description: string }[];
  example: { title: string; description: string; link: Link };
  brief: { title: string; description: string };
  enquiry: Link;
  related: Link;
};

export const perfumeWebsites = {
  title: "E-commerce websites for perfume brands",
  introduction: "We design and build Shopify and bespoke storefronts for fragrance brands. Commission a standalone shop or take your Starter Kit waitlist into a full e-commerce launch.",
  metadata: { title: "Perfume Brand Websites & Custom Shopify Development", description: "Commission a Shopify or bespoke e-commerce website for your perfume brand. See ALPAC London’s fragrance storefront and discuss your catalogue, launch and checkout." },
  image: { src: "/media/editorial/alpac-drop-001.webp", alt: "ALPAC London’s Drop 001 collection with separate pages for ÀṢẸ and ẸWÀ", width: 1440, height: 1654 },
  detailHeading: "What does your shop need to sell?",
  details: [
    { title: "A first collection", description: "Give each fragrance a product page that explains how it wears. Connect bottle sizes, discovery sets and availability to checkout so a shopper can choose the right format." },
    { title: "A limited release", description: "Build a home for each drop, decide what visitors see between releases and give the next waitlist its own invitation. We agree the release and stock handover with your team." },
    { title: "A custom storefront", description: "Bring the buying journey your current theme cannot support. We scope Shopify development or a bespoke build around your catalogue, content and the systems your team already uses." }
  ],
  example: { title: "Inside the ALPAC London store", description: "We built ALPAC’s Shopify Hydrogen storefront. Its Drop 001 collection leads to two distinct scent pages, the homepage collects interest in the next release, and a bottle owner can return to verify a certificate code.", link: { href: "/case-studies/alpac-london-shopify", label: "Explore the ALPAC storefront case study" } },
  brief: { title: "Brief us on your store", description: "Tell us your launch date, sales markets, number of scents and sizes, and who manages stock and fulfilment. If you have an existing store, include the journey you want to improve. We quote the build against that scope." },
  enquiry: { href: "/contact?interest=Perfume%20Websites", label: "Discuss a perfume website" },
  related: { href: "/starter-kit", label: "Explore the brand and waitlist Starter Kit" }
} satisfies CommercialOffer;

export const wholesaleOils = {
  title: "Wholesale fragrance oils",
  introduction: "Basenote sources fragrance oils and develops bespoke oils for brands and manufacturers. The minimum is 10 kg per oil. Allow 2–10 weeks for sourcing or creation, with the project schedule confirmed against your brief.",
  metadata: { title: "Wholesale Fragrance Oils & Bespoke Oil Creation", description: "Source a fragrance oil or commission a bespoke scent for your brand. Basenote’s minimum is 10 kg per oil, with a 2–10 week project timeline. Request a quote." },
  image: { src: "/media/basenote-handoff/editorial-2.png", alt: "Raw fragrance materials and a notebook on a perfumer’s workbench", width: 1672, height: 941 },
  detailHeading: "Source an oil or develop a new direction",
  details: [
    { title: "Source an existing oil", description: "Describe the scent, intended application and qualities that matter in use. A reference sample or a description of the dry-down helps us discuss suitable options." },
    { title: "Commission a bespoke oil", description: "Start with the wearer, the scent direction and how you will evaluate the sample. Agree on the version you want quoted before confirming the bulk order." },
    { title: "Plan the quantities", description: "Each different oil carries its own 10 kg minimum. Two different oils therefore start at 20 kg in total. Tell us how much of each oil you expect to need and where it will be delivered." }
  ],
  example: { title: "Oil supply or finished perfume?", description: "Choose oil supply when your own team or filling partner will handle the finished product. If you need finished bottles, Basenote can also scope fragrance development, components, filling and packaging with its UAE manufacturing partner.", link: { href: "/private-label", label: "Explore private label perfume manufacturing" } },
  brief: { title: "Request an oil quote", description: "Include the intended use, scent references, quantity per oil, destination and target date. Flag any evaluation samples or documents your team needs so we can confirm them in the quotation." },
  enquiry: { href: "/contact?interest=Fragrance%20Oils", label: "Request a fragrance oil quote" },
  related: { href: "/private-label/guide", label: "Plan a finished fragrance with the Private Label Guide" }
} satisfies CommercialOffer;

export const factoryErp = {
  title: "Custom ERP for perfume manufacturers",
  introduction: "Basenote’s Factory ERP connects formula revisions, material lots, purchasing and production work orders. We scope the implementation around how your fragrance house moves a brief from the lab to the filling site.",
  metadata: { title: "Custom Perfume Manufacturing ERP Software", description: "Manage formula revisions, material lots, purchasing and factory work orders with Basenote’s ERP for perfume manufacturers. Discuss a workflow for your factory." },
  image: { src: "/media/basenote-handoff/lab.png", alt: "A technician working alongside bottles in a fragrance production facility", width: 1672, height: 941 },
  detailHeading: "Follow one batch through the factory",
  details: [
    { title: "Release the formula", description: "For an example amber fragrance, revision B replaces revision A after bench review. The production team can identify which revision the work order calls for before issuing materials." },
    { title: "Trace the material lots", description: "Check the material requirements against stock. Follow a shortage from the supplier quotation and receipt to the lots available for the order." },
    { title: "Hand over to filling", description: "Issue the work order, record the lots sent to the filling site and follow progress towards readiness. The order gives the factory and office a common reference when they discuss a delivery." }
  ],
  example: { title: "From a fragrance brief to a batch record", description: "Our worked example follows one formula through revision, stock reservation, work orders and the production handover. Bring a representative order to a demo and we can follow the same steps for your factory.", link: { href: "/blogs/perfume-manufacturing-erp-from-brief-to-batch", label: "Read the ERP workflow example" } },
  brief: { title: "Discuss your factory workflow", description: "Tell us which teams handle formula approvals, stock and production today. Identify a handover that regularly causes rework and the records the receiving team needs to see." },
  enquiry: { href: "/contact?interest=Factory%20ERP", label: "Discuss a factory ERP implementation" },
  related: { href: "/alchemy-engine", label: "Explore AI-assisted fragrance formulation" }
} satisfies CommercialOffer;
