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
