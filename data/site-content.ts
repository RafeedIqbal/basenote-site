export { starterKit, blendEngine, alchemyEngine, perfumeWebsites, factoryErp } from "./product-pages";
export { wholesaleOils, type CommercialOffer } from "./commercial-offers";
export { statusPages, type StatusPageCopy } from "./status-pages";
import guideOptions from "./private-label-options.json";
import { alpacCasePath } from "./site-editorial";

export {
  alchemyArticle, alpacArticle, blendArticle, blogArticles, journalArticles,
  privateLabelArticle, starterArticle, type JournalArticle
} from "./site-editorial";

export const articleShareImages: ReadonlyMap<string, string> = new Map([
  ["/media/basenote-handoff/editorial-2.png", "/media/basenote-handoff/editorial-2.jpg"],
  ["/media/basenote-handoff/editorial-3.png", "/media/basenote-handoff/editorial-3.jpg"],
  ["/media/basenote-handoff/lab.png", "/media/basenote-handoff/lab.jpg"],
  ["/media/basenote-handoff/product-1.png", "/media/basenote-handoff/product-1.jpg"],
  ["/media/private-label/portfolio/alpac.png", "/media/private-label/portfolio/alpac.jpg"],
]);

export type NavItem = {
  href: string;
  label: string;
};

export type FaqItem = {
  answer: string;
  question: string;
};

export const mainNavigation: NavItem[] = [
  { label: "Private Label", href: "/private-label" },
  { label: "Blend Engine", href: "/blend-engine" },
  { label: "Alchemy AI", href: "/alchemy-engine" },
  { label: "Articles", href: "/blogs" },
  { label: "About", href: "/about" },
];

const consultationHref = "https://calendly.com/outreach-team-pibp/30min";

export const contactDetails = {
  emailLabel: "Email",
  email: "marketing@basenotesolutions.com",
  emailFallbackPrefix: "You can also email us at",
  booking: { label: "Book a call", href: consultationHref },
};

export const journalIntro = {
  title: "Articles",
  description: "Explore the business, science and technology behind fragrance. Practical guides, industry insights and expertise for founders, retailers, perfumers and manufacturers.",
  filters: [
    "All articles",
    "Private Label",
    "Blend Engine",
    "Alchemy AI"
  ],
  relatedTitle: "Related articles",
  teasers: {
    quotes: "Understand what goes into a manufacturing quote, from fragrance and packaging to minimum orders, costs and timelines.",
    demand: "Develop your fragrance, test your concept and learn what your audience is looking for before committing to production.",
    blending: "From the customer journey to staffing, fragrance selection and preparation, explore what goes into creating an in-store perfume blending experience.",
    formulation: "Explore the science behind fragrance formulation, from ingredient interactions to the role of artificial intelligence in perfumery.",
    read: "Read the article"
  },
  all: {
    label: "View all articles",
    href: "/blogs"
  },
  metadata: {
    title: "Fragrance Industry Articles & Guides | Basenote Solutions",
    description: "Explore fragrance development, perfume manufacturing, personalised blending and fragrance technology through practical guides and industry insights from Basenote Solutions."
  }
};

export const barriers = [
  {
    title: "No factory access",
    description: "Manufacturing is gatekept behind relationships.",
  },
  {
    title: "Capital & connections",
    description: "Traditional entry needs both, upfront.",
  },
  {
    title: "No brand or tech in-house",
    description: "Product is only half the battle.",
  },
] as const;

export const capabilities = [
  {
    title: "Direct UAE manufacturing",
    description: "Via TAC Perfumes — no middlemen.",
  },
  {
    title: "Brand · Web · Tech",
    description: "Full identity and digital build.",
  },
  {
    title: "AI fragrance tools",
    description: "Blend Engine & Alchemy AI.",
  },
] as const;

export const audienceLabels = [
  "Start-ups & New Brands",
  "Established Brands",
  "Influencers",
  "Corporate Clients",
  "Weddings & Events",
] as const;

export const audienceSegments = [
  {
    number: "01",
    title: "Start-Ups & New Brands",
    description:
      "Test your idea with the Starter Kit, or bring a launch-ready brief to our private label team.",
  },
  {
    number: "02",
    title: "Established Brands",
    description:
      "A reliable manufacturing and tech partner who understands fragrance and won’t disrupt what you’ve built.",
  },
  {
    number: "03",
    title: "Influencers & Personal Brands",
    description:
      "A signature fragrance turns audience trust into product. We handle creation to packaging.",
  },
  {
    number: "04",
    title: "Corporate Clients",
    description:
      "Bespoke branded perfume as a corporate gift — more distinctive than standard merchandise.",
  },
  {
    number: "05",
    title: "Weddings & Events",
    description:
      "Custom perfume favours with bespoke packaging — a keepsake guests actually keep.",
  },
] as const;

export const processSteps = [
  {
    number: "1",
    title: "Get in Touch",
    description:
      "Tell us what you’re building — product, brand, or both. We’ll ask the right questions.",
  },
  {
    number: "2",
    title: "We Scope It Together",
    description:
      "We map requirements, timeline and budget. No guesswork, no generic packages.",
  },
  {
    number: "3",
    title: "We Build It",
    description:
      "Manufacturing, branding, tech — or all three. Our team and partners deliver.",
  },
  {
    number: "4",
    title: "You Launch",
    description:
      "A product you own, a brand that works, and support for whatever comes next.",
  },
] as const;

export const blendBars = [
  { name: "Bergamot", percentage: 72 },
  { name: "Amber", percentage: 88 },
  { name: "Cedarwood", percentage: 54 },
  { name: "Musk", percentage: 66 },
] as const;

export const aboutPage = {
  hero: {
    eyebrow: "About Basenote Solutions",
    title: "Fragrance is only the beginning.",
    intro: "We bring together fragrance, science, technology and business to create new possibilities for the fragrance industry."
  },
  story: {
    title: "Why Basenote exists",
    introduction: "Creating a fragrance is one thing. Building a business around it, manufacturing it at scale or finding new ways for people to experience it requires an entirely different set of skills.",
    paragraphs: [
      "Basenote Solutions is a British fragrance and technology company founded by Taseen Choudhury to bring those worlds together. We work with founders, brands, retailers, perfumers and manufacturers internationally.",
      "We develop fragrances, build online stores and deliver blending and factory software. We’re also developing Alchemy AI to support professional fragrance formulation."
    ]
  },
  perspectives: {
    title: "One industry. Different perspectives.",
    areas: [
      {
        title: "01 / Fragrance & manufacturing",
        description: "From the first scent brief to the finished bottle, we bring fragrance development, product design, packaging and manufacturing together.",
        links: [
          {
            label: "Explore Private Label",
            href: "/private-label"
          }
        ]
      },
      {
        title: "02 / Science & technology",
        description: "We are developing new ways to apply artificial intelligence and fragrance chemistry, from personalised perfume blending with Blend Engine to professional formulation with Alchemy AI.",
        links: [
          {
            label: "Explore Blend Engine",
            href: "/blend-engine"
          },
          {
            label: "Explore Alchemy AI",
            href: "/alchemy-engine"
          }
        ]
      },
      {
        title: "03 / Brand & business",
        description: "We look beyond the product itself, bringing commercial strategy, branding and digital development into the way fragrance businesses launch, operate and grow.",
        links: [
          {
            label: "Explore our work",
            href: "/case-studies"
          }
        ]
      }
    ]
  },
  teamTitle: "Meet the team",
  teamIntro: "Different backgrounds. A shared ambition for the future of fragrance.",
  teamProfiles: [
    {
      id: "taseen-choudhury",
      initial: "T",
      name: "Taseen Choudhury",
      role: "Founder & CEO",
      description: "An entrepreneur working across perfumery and technology, Taseen founded Basenote Solutions to bring fragrance manufacturing and technology together. He shapes the company's direction, connecting fragrance development with new commercial and technological opportunities for the industry."
    },
    {
      id: "rafeed-iqbal",
      initial: "R",
      name: "Rafeed Iqbal",
      role: "Technology Director",
      description: "Rafeed leads Basenote's technology development, translating the needs of fragrance businesses into practical software solutions. His work brings together product development, engineering and delivery across Blend Engine, Alchemy AI and bespoke technology projects."
    },
    {
      id: "kaynat-choudhury",
      initial: "K",
      name: "Kaynat Choudhury",
      role: "Marketing Director",
      description: "With a background in marketing leadership across fintech, consumer brands and technology, Kaynat brings a commercial perspective to fragrance. Her work spans brand strategy, positioning, customer experience and growth, connecting the development of products and technology with the businesses and markets they are built for."
    },
    {
      id: "amrit-attra",
      initial: "A",
      name: "Amrit Attra",
      role: "Scientific Director & Perfumer",
      description: "A perfumer and University of Cambridge chemist, Amrit brings creative and scientific expertise to Basenote's fragrance development and technology. His work across Blend Engine and Alchemy AI connects fragrance chemistry with artificial intelligence, helping shape the science behind personalised fragrance blending and professional formulation."
    }
  ],
  partners: {
    title: "From the lab to the world",
    intro: "Working with our manufacturing partner in the UAE and our software development partner, Arizmi Labs, we bring together the expertise to develop fragrances, manufacture products and build technology for the fragrance industry. Our Fragrance Brand Starter Kit sample batches are made in the UK.",
    legalName: "BASENOTE SOLUTIONS LTD is registered in England and Wales under company number 16514935.",
    work: {
      label: "View our case studies",
      href: "/case-studies"
    }
  },
  registry: {
    label: "View our Companies House record",
    href: "https://find-and-update.company-information.service.gov.uk/company/16514935"
  },
  closing: {
    title: "What would you like to create?",
    description: "A fragrance. A brand. A new way of doing business. Tell us what you have in mind.",
    enquiry: {
      label: "Get in touch",
      href: "/contact"
    }
  },
  metadata: {
    title: "About Basenote Solutions | Fragrance & Technology",
    description: "Meet the team behind Basenote Solutions, a British fragrance and technology company connecting manufacturing, chemistry, AI and commercial expertise."
  }
};

export const homeFaqs: FaqItem[] = [
  {
    question: "Can I test a perfume brand before ordering a full production run?",
    answer: "Yes. The Starter Kit comes in three packages. Fragrance Development includes a workshop with our perfumer, up to two rounds of sampling with up to five samples per round, and one 50ml bottle of your approved fragrance. Digital Launch adds a branded website with a waitlist and digital mockups. Digital + Sample Batch adds a UK-made batch of 10–20 finished units. Each package is priced on enquiry.",
  },
  {
    question: "What is the minimum order quantity for private label?",
    answer:
      "A typical private label order starts at 500 units per fragrance. We confirm the minimum for your chosen components and packaging when we scope the brief.",
  },
  {
    question: "Do you work with clients outside the UK?",
    answer:
      "Yes. We work with clients internationally. Our private label manufacturing partners include a UAE facility, and the optional Starter Kit sample batch is made in the UK.",
  },
  {
    question: "Can I order fragrance oils without a full private label order?",
    answer:
      "Yes. We source fragrance oils and create bespoke oils independently of a finished perfume order. The minimum is 10 kg per oil, and the project timeline is 2–10 weeks.",
  },
  {
    question: "How long does a private label order take?",
    answer:
      "A typical project takes around 8–12 weeks. Bespoke fragrance development, packaging, approvals and delivery can extend that window.",
  },
  {
    question: "What’s the difference between Blend Engine and Alchemy AI?",
    answer:
      "Blend Engine helps retailers guide customers through an in-store perfume blending session. Factory ERP manages stock, sourcing and production. Alchemy AI is in development for professional fragrance formulation. Perfumers, chemists and manufacturers can register their interest.",
  },
  {
    question: "Do you offer branding as a standalone service?",
    answer:
      "Yes. Branding, website and social setup can be taken independently or bundled with a private label order.",
  },
];

const standaloneServices = [
  { label: "Wholesale fragrance oils", href: "/wholesale-fragrance-oils" },
  { label: "Branding", href: "/contact?interest=Branding" },
  { label: "Consultancy", href: "/contact?interest=Consultancy" },
] as const satisfies readonly NavItem[];

export const footerGroups = [
  {
    title: "Services",
    links: [
      { label: "Fragrance Brand Starter Kit", href: "/starter-kit" },
      { label: "Private Label", href: "/private-label" },
      { label: "Private Label Guide", href: "/private-label/guide" },
      ...standaloneServices,
    ],
  },
  {
    title: "Technology",
    links: [
      { label: "Blend Engine", href: "/blend-engine" },
      { label: "Alchemy AI", href: "/alchemy-engine" },
      {
        label: "Perfume brand websites",
        href: "/perfume-brand-websites",
      },
      { label: "Perfume manufacturing ERP", href: "/perfume-manufacturing-erp" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Articles", href: "/blogs" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
    ],
  },
] as const;

export const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/basenotesolutions/" },
  { label: "LinkedIn", href: "https://uk.linkedin.com/company/basenote-solutions" },
] as const;

export type PrivateLabelSegment = {
  number: string;
  title: string;
  description: string;
  expanded: string;
  bestFor: string | null;
};
export type PrivateLabelStage = {
  number: string;
  title: string;
  description: string;
};
export type PrivateLabelContent = {
  contactHref: string;
  guideHref: string;
  eyebrow: string;
  chat: string;
  hero: {
    title: string;
    description: string;
    primary: string;
    secondary: string;
    image: string;
    imageAlt: string;
    openImage: string;
    frames: string;
    callouts: {
      id: "cap" | "oil" | "packaging" | "branding";
      label: string;
      text: [number, number];
      end: [number, number];
      mobileText: [number, number];
      mobileEnd: [number, number];
      reveal: number;
    }[];
  };
  portfolio: {
    label: string;
    slides: PortfolioProject[];
    labels: {
      close: string;
      previousImage: string;
      nextImage: string;
      imageUnavailable: string;
    };
  };
  audience: {
    title: string;
    bestForLabel: string;
    contact: string;
    learn: string;
    segments: PrivateLabelSegment[];
  };
  capabilities: {
    title: string;
    description: string;
    logo: string;
    logoAlt: string;
    selectionLabel: string;
    items: { label: string; icon: string }[];
  };
  journey: {
    title: string;
    stages: PrivateLabelStage[];
    cta: string;
    navigationLabel: string;
    scrollHint: string;
    swipeHint: string;
    keyboardHint: string;
  };
  featured: {
    enabled: boolean;
    title: string;
    video: string | null;
    poster: string;
    posterAlt: string;
    play: string;
    error: string;
  };
  commercial: { title: string; stats: { value: string; label: string }[] };
  guide: { title: string; description: string; cta: string; draft: boolean };
  faqTitle: string;
  final: { title: string; description: string; cta: string; href: string };
  metadata: { title: string; description: string; draft: boolean };
};

export const privateLabelFaqs: FaqItem[] = [
  {
    question: "How long does the process take?",
    answer:
      "A typical project takes around 8-12 weeks, although bespoke fragrance development, custom packaging or more complex projects can take longer.",
  },
  {
    question: "Can Basenote develop the fragrance?",
    answer:
      "Yes. We can develop the fragrance with you with our in-house chemist. We can also refine an existing direction, or work with a fragrance you already have.",
  },
  {
    question: "Can you source bottles and packaging?",
    answer:
      "Yes. We can support bottle selection, caps, pumps, decoration, packaging and production as part of the project.",
  },
  {
    question: "Can you help with branding?",
    answer:
      "Yes. We can support everything from positioning and storytelling through to visual identity, packaging, website and launch assets, depending on what you need.",
  },
  {
    question: "Do you support international clients?",
    answer:
      "Yes. We work with clients internationally and can support projects across different markets.",
  },
  {
    question: "Can I order fragrance oils without a full private label order?",
    answer:
      "Yes. We can source or create bespoke fragrance oils separately. The minimum is 10 kg per oil and the project timeline is 2–10 weeks.",
  },
];

export const privateLabel: PrivateLabelContent = {
  contactHref: "/contact?interest=Private%20Label",
  guideHref: "/private-label/guide",
  eyebrow: "Private Label",
  chat: "Let’s chat",
  hero: {
    title: "Launch your own fragrance",
    description:
      "From bespoke fragrance development and packaging to manufacturing and delivery, we handle the full private label process for you.",
    primary: "Start your fragrance",
    secondary: "Explore the process",
    image: "/media/private-label/hero/bottle-closed.webp",
    openImage: "/media/private-label/hero/bottle-open.webp",
    imageAlt: "A glowing fragrance bottle with its lid, atomizer and branding separated to reveal the fragrance oil and packaging",
    frames: "/media/private-label/hero/sheets",
    callouts: [
      { id: "cap", label: "Lid and atomizer", text: [0.685, 0.17], end: [0.672, 0.17], mobileText: [0.64, 0.03], mobileEnd: [0.74, 0.125], reveal: 0.50 },
      { id: "oil", label: "Fragrance oil", text: [0.71, 0.53], end: [0.697, 0.53], mobileText: [0.81, 0.49], mobileEnd: [0.79, 0.56], reveal: 0.62 },
      { id: "packaging", label: "Bottle and packaging", text: [0.68, 0.79], end: [0.667, 0.79], mobileText: [0.57, 0.91], mobileEnd: [0.74, 0.885], reveal: 0.70 },
      { id: "branding", label: "Branding and marketing", text: [0.218, 0.68], end: [0.231, 0.68], mobileText: [0.02, 0.88], mobileEnd: [0.22, 0.854], reveal: 0.57 },
    ],
  },
  portfolio: {
    label: "Private label portfolio",
    labels: {
      close: "Close project",
      previousImage: "Previous project image",
      nextImage: "Next project image",
      imageUnavailable: "Project image unavailable.",
    },
    slides: [
      {
        name: "Firmino",
        slug: "firmino",
        logo: {
          src: "/media/private-label/portfolio/logos/firmino.png", alt: "Firmino",
          width: 5579, height: 1914,
          bounds: { left: 581, top: 675, width: 4527, height: 568 },
        },
        headline: "A farewell gift for a Liverpool icon.",
        paragraphs: [
          "Created to mark Roberto Firmino’s departure from Liverpool FC, this bespoke fragrance project turned a significant sporting moment into a personal commemorative piece.",
          "We developed the fragrance and presentation as a one-off commemorative piece, designed around the occasion rather than a conventional retail launch.",
        ],
        images: [{ src: "/media/private-label/portfolio/firmino.png", alt: "Firmino fragrance project" }],
      },
      {
        name: "Rizla",
        slug: "rizla",
        logo: {
          src: "/media/private-label/portfolio/logos/rizla-transparent.png", alt: "Rizla",
          width: 2170, height: 725,
          bounds: { left: 83, top: 171, width: 1975, height: 410 },
        },
        headline: "From rolling papers to fragrance.",
        paragraphs: [
          "For Riz, by Rizla, the brand played on the rise of “rizz” culture and temporarily reimagined itself through scent.",
          "We helped bring the fragrance concept to life, turning an unexpected brand extension into a physical product that could carry the joke beyond the campaign itself.",
        ],
        images: [{ src: "/media/private-label/portfolio/rizla.png", alt: "Rizla fragrance project" }],
      },
      {
        name: "Fashion TV",
        slug: "fashion-tv",
        logo: {
          src: "/media/private-label/portfolio/logos/fashion-tv.png", alt: "Fashion TV",
          width: 1864, height: 1374,
          bounds: { left: 0, top: 0, width: 1864, height: 1374 },
        },
        headline: "Taking a global fashion brand into fragrance.",
        paragraphs: [
          "We worked with FashionTV on fragrance development, translating an established fashion and lifestyle identity into a physical scent product.",
          "The project demonstrates how fragrance can extend an existing brand into a new category while still feeling recognisably its own.",
        ],
        images: [{ src: "/media/private-label/portfolio/fashion-tv.png", alt: "Fashion TV fragrance project" }],
      },
      {
        name: "Ingrained Oil",
        slug: "ingrained-oil",
        logo: {
          src: "/media/private-label/portfolio/logos/ingrained-oil.png", alt: "Ingrained Oil",
          width: 1823, height: 204,
          bounds: { left: 0, top: 0, width: 1823, height: 198 },
        },
        headline: "Built to meet retail standards.",
        paragraphs: [
          "For Ingrained Oil, the challenge went beyond creating the product. We handled the compliance work required to prepare the range for retail with John Lewis.",
          "From documentation through to regulatory requirements, this project shows the less visible side of bringing fragrance products to market.",
        ],
        images: [{ src: "/media/private-label/portfolio/ingrained-oil.png", alt: "Ingrained Oil fragrance project" }],
      },
      {
        name: "ALPAC London",
        slug: "alpac-london",
        caseStudy: { href: alpacCasePath, label: "Read the ALPAC London Shopify case study" },
        logo: {
          src: "/media/private-label/portfolio/logos/alpac-london.png", alt: "ALPAC London",
          width: 1701, height: 569,
          bounds: { left: 0, top: 0, width: 1701, height: 569 },
        },
        headline: "From an idea to a fragrance brand.",
        paragraphs: [
          "Basenote worked with ALPAC London from the ground up, developing the brand strategy, positioning, packaging, website and go-to-market approach alongside the fragrance launch.",
          "The result was a complete brand system built around a limited-drop model, with every customer touchpoint designed to support the same proposition.",
        ],
        images: [{ src: "/media/private-label/portfolio/alpac.png", alt: "ALPAC London Ewa fragrance" }],
      },
    ],
  },
  audience: {
    title: "We work with",
    bestForLabel: "BEST FOR",
    contact: "Talk to us",
    learn: "Learn more",
    segments: [
      {
        number: "01",
        title: "Start-ups & new brands",
        description:
          "From first idea through to a finished fragrance ready for production.",
        expanded:
          "You do not need to arrive with a finished brief, formula or supply chain. We can help shape the concept, fragrance, product, packaging and route into production around the audience and price point you want to reach.",
        bestFor:
          "First-time founders · new fragrance brands · early-stage concepts",
      },
      {
        number: "02",
        title: "Established brands",
        description:
          "Launch a fragrance line without having to build the supply chain yourself.",
        expanded:
          "Add fragrance to an existing brand without having to manage fragrance houses, component suppliers and manufacturers separately. We can handle the full process or slot into the stages you need support with.",
        bestFor:
          "Brand extensions · new product lines · existing customer bases",
      },
      {
        number: "03",
        title: "Creators & influencers",
        description:
          "Develop a fragrance around your audience, identity or story.",
        expanded:
          "Turn your personal brand, community or creative direction into a fragrance product that feels genuinely connected to you. We can support everything from concept and storytelling through to fragrance development, packaging and production.",
        bestFor: "Creators · influencers · public figures · personal brands",
      },
      {
        number: "04",
        title: "Retailers & hospitality",
        description:
          "Create fragrance products for retail, spaces, gifting or customer experience.",
        expanded:
          "Develop fragrance products around your environment, audience or customer experience, from retail lines and signature scents to gifting and hospitality concepts. We can build around existing brand guidelines or develop the product direction with you.",
        bestFor: "Retailers · hotels · venues · hospitality groups",
      },
      {
        number: "05",
        title: "Corporate & private projects",
        description:
          "For campaigns, launches, gifting, events and bespoke commissions.",
        expanded:
          "Create fragrance for a specific moment, campaign or audience without needing to build a full fragrance brand around it. We can support focused projects, short runs and bespoke commissions with the same production and compliance standards.",
        bestFor: "Corporate gifting · events · campaigns · private commissions",
      },
      {
        number: "06",
        title: "Have something else in mind?",
        description: "Talk to us about what you’re looking to create.",
        expanded:
          "Not every fragrance brief fits neatly into a category. If you have a product idea, collaboration or unusual use case in mind, tell us what you are trying to achieve and we will work out the most practical route.",
        bestFor: null,
      },
    ],
  },
  capabilities: {
    title: "One partner. Every stage.",
    description:
      "Basenote brings the full fragrance process together, whether you need one partner from idea to launch or expert support at a specific stage.",
    logo: "/media/basenote-handoff/logo-white.png",
    logoAlt: "Basenote",
    selectionLabel: "Choose a capability",
    items: [
      {
        label: "Fragrance development",
        icon: "/media/private-label/capabilities/fragrance-development.svg",
      },
      {
        label: "Packaging",
        icon: "/media/private-label/capabilities/packaging.svg",
      },
      {
        label: "Sourcing",
        icon: "/media/private-label/capabilities/sourcing.svg",
      },
      {
        label: "Branding",
        icon: "/media/private-label/capabilities/branding.svg",
      },
      {
        label: "Compliance",
        icon: "/media/private-label/capabilities/compliance.svg",
      },
      {
        label: "Production",
        icon: "/media/private-label/capabilities/production.svg",
      },
      {
        label: "Strategy",
        icon: "/media/private-label/capabilities/strategy.svg",
      },
      {
        label: "Website dev",
        icon: "/media/private-label/capabilities/website-dev.svg",
      },
    ],
  },
  journey: {
    title: "From idea to market",
    navigationLabel: "Private label journey stages",
    scrollHint: "Scroll to explore",
    swipeHint: "Swipe to explore",
    keyboardHint:
      "Use the left and right arrow keys to explore the stages. Home returns to the first stage; End moves to the last.",
    stages: [
      {
        number: "01",
        title: "Idea",
        description:
          "Bring us the thought, reference or ambition. We’ll help shape what it could become.",
      },
      {
        number: "02",
        title: "Strategy",
        description:
          "Define the audience, positioning, price point and commercial direction.",
      },
      {
        number: "03",
        title: "Fragrance development",
        description:
          "Develop, sample and refine the scent until it’s ready for production.",
      },
      {
        number: "04",
        title: "Product design",
        description:
          "Choose the bottle, cap, decoration and finish around the brief and budget.",
      },
      {
        number: "05",
        title: "Packaging",
        description:
          "Develop the carton, inserts, print and finishes that complete the product.",
      },
      {
        number: "06",
        title: "Branding",
        description:
          "Build the story and identity, or work within the brand you already have.",
      },
      {
        number: "07",
        title: "Digital",
        description:
          "Create the website, ecommerce and digital assets needed to launch.",
      },
      {
        number: "08",
        title: "Production",
        description:
          "Move the approved product into filling, assembly, quality checks and packing.",
      },
      {
        number: "09",
        title: "Delivery",
        description:
          "Coordinate the finished stock from production to its final destination.",
      },
      {
        number: "10",
        title: "Marketing",
        description:
          "Plan the launch, content and campaigns that take the fragrance to market.",
      },
    ],
    cta: "Ready to get started?",
  },
  featured: {
    // Temporarily hide this section while keeping it available to restore.
    enabled: false,
    title: "Meet ALPAC.",
    // Enable playback once the project film is supplied.
    video: null,
    poster: "/media/private-label/portfolio/alpac.png",
    posterAlt: "ALPAC London Ewa fragrance",
    play: "Play the ALPAC film",
    error: "The film could not play. Please try again.",
  },
  commercial: {
    title: "What to expect",
    stats: [
      {
        value: "500 UNITS",
        label: "Typical minimum order",
      },
      {
        value: "8–12 WEEKS",
        label: "Typical lead time",
      },
      {
        value: "FROM £20 / UNIT",
        label: "Indicative unit cost",
      },
      {
        value: "BUILT AROUND YOU",
        label: "From focused support to full end-to-end delivery",
      },
    ],
  },
  guide: {
    title: "See how it all comes together",
    description:
      "From packaging and bottle selection to fragrance development, production and delivery, our Private Label Guide walks you through the decisions behind building your product.",
    cta: "Read the guide",
    draft: true,
  },
  faqTitle: "Frequently asked questions",
  final: {
    title: "Ready to make\nyour fragrance?",
    description:
      "Tell us what you’re looking to create. We’ll talk through the idea, what you need from us and the best route forward. Even if you don’t have an idea yet, we’re here to help.",
    cta: "Book a call",
    href: consultationHref,
  },
  metadata: {
    title: "Private Label Perfume",
    description:
      "Launch your own fragrance with bespoke development, packaging, manufacturing and delivery, with support shaped around your project.",
    draft: true,
  },
};
export const caseStudies: PortfolioProject[] = privateLabel.portfolio.slides;

export const starterTeaser = {
  title: "Looking for a faster way into fragrance?",
  description: "Develop your own perfume, bring your brand to life and test market demand with our Fragrance Brand Starter Kit, without the commitment of full-scale manufacturing.",
  link: {
    label: "Explore the Starter Kit",
    href: "/starter-kit"
  }
};

export const homePage = {
  enquiry: {
    label: "Get in touch",
    href: "/contact"
  },
  hero: {
    title: "Where fragrance meets business",
    introduction: "From creating your own fragrance brand to developing the technology behind the next generation of perfumery, Basenote brings fragrance, science, manufacturing and business together.",
    image: {
      src: "/media/basenote-handoff/editorial-3.png",
      alt: "A glass perfume bottle on dark stone beside white blossoms and sample vials"
    },
    services: {
      label: "Explore what we do",
      href: "#services"
    }
  },
  services: {
    title: "A different kind of fragrance partner",
    intro: "Basenote Solutions is a British fragrance and technology company working with founders, brands, retailers, perfumers and manufacturers worldwide.",
    description: "We bring together the expertise to create fragrance, the infrastructure to manufacture it and the technology to change how it is developed and experienced.",
    image: {
      src: "/media/basenote-handoff/editorial-2.png",
      alt: "Hands sorting raw fragrance ingredients beside sample vials and a lab notebook"
    },
    offersTitle: "Three ways to work with us",
    offers: [
      {
        eyebrow: "01 / Private Label",
        title: "Launch your own fragrance.",
        description: "From bespoke fragrance development and packaging to manufacturing and delivery, we bring your fragrance to life under your own brand.",
        link: {
          label: "Explore Private Label",
          href: "/private-label"
        }
      },
      {
        eyebrow: "02 / Blend Engine",
        title: "Launch your own perfume bar.",
        description: "Create personalised fragrance experiences for your customers with our AI-powered perfume blending software, connecting the first consultation to the finished bottle.",
        link: {
          label: "Explore Blend Engine",
          href: "/blend-engine"
        }
      },
      {
        eyebrow: "03 / Alchemy AI",
        title: "Reimagine how fragrance is formulated.",
        description: "Currently in development, Alchemy AI brings artificial intelligence and fragrance chemistry together to support perfumers, chemists and fragrance manufacturers in developing, refining and evaluating fragrance formulations.",
        link: {
          label: "Explore Alchemy AI",
          href: "/alchemy-engine"
        }
      }
    ]
  },
  expertise: {
    title: "Expertise beyond the bottle",
    description: "Not every project needs the full journey. We can work with you at the stage where you need us most.",
    areas: [
      {
        title: "Fragrance oils",
        description: "Source fragrance oils or develop a bespoke scent for your own products and manufacturing requirements.",
        href: "/wholesale-fragrance-oils"
      },
      {
        title: "Branding & identity",
        description: "Develop a distinctive brand, from its positioning and story to its visual identity and packaging.",
        href: "/contact?interest=Branding"
      },
      {
        title: "Digital & ecommerce",
        description: "Create Shopify and bespoke websites built around the way fragrance brands launch, sell and grow.",
        href: "/perfume-brand-websites"
      },
      {
        title: "Factory technology",
        description: "Develop bespoke ERP solutions around the operational needs of fragrance manufacturers.",
        href: "/perfume-manufacturing-erp"
      },
      {
        title: "Consultancy",
        description: "Access expertise across fragrance development, manufacturing, market entry and commercial strategy.",
        href: "/contact?interest=Consultancy"
      }
    ],
    enquiry: {
      label: "Talk to us",
      href: "/contact"
    }
  },
  starter: starterTeaser,
  work: {
    title: "Selected work",
    intro: "Different brands. Different ambitions. One fragrance partner.",
    credit: "Selected projects delivered in association with our manufacturing partner.",
    projectSlugs: [
      "firmino",
      "rizla",
      "alpac-london"
    ],
    all: {
      label: "View all case studies",
      href: "/case-studies"
    }
  },
  articles: {
    title: "Articles",
    description: "Explore the business, science and technology behind fragrance.",
    all: {
      label: "View all articles",
      href: "/blogs"
    }
  },
  questions: {
    title: "Common questions",
    guide: {
      label: "Read the Private Label Guide",
      href: privateLabel.guideHref
    }
  },
  closing: {
    title: "What would you like to create?",
    intro: "A fragrance. A brand. A new way of doing business.",
    description: "Tell us what you have in mind.",
    enquiry: {
      label: "Book a call",
      href: consultationHref
    }
  }
};

export type GuideImage = { src: string; alt: string };
export type PortfolioProject = {
  name: string;
  slug: string;
  headline: string;
  paragraphs: string[];
  images: GuideImage[];
  caseStudy?: NavItem;
  logo?: GuideImage & {
    width: number;
    height: number;
    /** Visible artwork bounds, excluding transparent padding in the source. */
    bounds: { left: number; top: number; width: number; height: number };
  };
};
export type GuideChoiceCard = {
  title: string;
  description: string;
  image: GuideImage;
};
export type GuideCatalogueItem = GuideImage & { number: string };
export type GuideStep = {
  title: string;
  paragraphs: string[];
  points?: string[];
  note?: string;
};
export type PrivateLabelGuideChapter = {
  id: string;
  number: string;
  title: string;
  headline: string;
  paragraphs: string[];
};
export type PrivateLabelGuideContent = {
  title: string;
  introduction: string;
  back: string;
  progressLabel: string;
  chapterLabel: string;
  contentsLabel: string;
  metadata: { title: string; description: string };
  chapters: PrivateLabelGuideChapter[];
  elements: { title: string; subtitle: string; paragraphs: string[] }[];
  packaging: {
    optionsTitle: string;
    sizeTitle: string;
    sizes: string[];
    finishTitle: string;
    finishes: string[];
    paperTitle: string;
    paperImages: GuideImage[];
    rigidTitle: string;
    types: { title: string; images: GuideImage[] }[];
  };
  components: {
    cap: { title: string; description: string; cards: GuideChoiceCard[] };
    bottle: { title: string; description: string; cards: GuideChoiceCard[] };
    sourcingTitle: string;
    sourcingDescription: string;
    finishTitle: string;
    finishDescription: string;
    finishes: { title: string; description: string; images: GuideImage[] }[];
  };
  fragrance: {
    routes: { title: string; subtitle: string; paragraphs: string[] }[];
    timelineTitle: string;
    steps: GuideStep[];
  };
  production: { steps: GuideStep[]; qualification: string };
  final: {
    primary: string;
    secondary: string;
    consultationHref: string;
    formTitle: string;
    detailsTitle: string;
    choicesTitle: string;
    notesTitle: string;
    submit: string;
    success: string;
  };
  formFields: {
    requiredHint: string;
    name: string;
    email: string;
    phone: string;
    spoken: string;
    choose: string;
    undecided: string;
    packaging: string;
    bottle: string;
    cap: string;
    finish: string;
    fragrance: string;
    notes: string;
    images: string;
    privacy: string;
  };
  labels: {
    jumpToReference: string;
    catalogueKeyboardHint: string;
    previousImage: string;
    nextImage: string;
    imageUnavailable: string;
    catalogueUnavailable: string;
    step: string;
    close: string;
    closeDrawer: string;
    sending: string;
    error: string;
    uploadHint: string;
    privacy: string;
  };
};

// Supplied Private Label Guide, Google Doc 1POnHMwxhE2u-1xX2zjPmrGs8CAZNbeXEDFqVfiEi4qo, 8 September 2026.
export const privateLabelGuide: PrivateLabelGuideContent = {
  title: "Everything you need to understand before creating your fragrance.",
  introduction:
    "From packaging and bottles to fragrance development, production and launch, this guide breaks the process down into simple decisions.",
  back: "Private Label",
  progressLabel: "Reading progress",
  chapterLabel: "Chapter",
  contentsLabel: "Contents",
  metadata: {
    title: "Private Label Guide",
    description:
      "From packaging and bottles to fragrance development, production and launch, this guide breaks the process down into simple decisions.",
  },
  chapters: [
    {
      id: "start-here",
      number: "01",
      title: "Start here",
      headline: "Three elements bring the product together",
      paragraphs: [
        "Private label comes down to three things: packaging, bottle & cap, and fragrance. Get those right, and the rest becomes much easier to build.",
      ],
    },
    {
      id: "choose-your-packaging",
      number: "02",
      title: "Choose your packaging",
      headline: "Choose your packaging",
      paragraphs: [
        "There are two main routes or tiers: paper packaging or rigid packaging.",
        "The right choice depends on the product you’re building, how you want it to feel and where you want it to sit in the market.",
      ],
    },
    {
      id: "choose-your-bottle-cap",
      number: "03",
      title: "Choose your bottle & cap",
      headline: "Choose your bottle & cap",
      paragraphs: [
        "Start with the cap, then find the bottle that works around it. From there, coatings and finishes can completely change how the final product looks.",
        "Caps generally offer less room for customisation unless we move into custom moulds, so choosing the cap first can help avoid having to rework the bottle later. Bottles offer much more freedom through shape, coating, printing and labels.",
      ],
    },
    {
      id: "create-your-fragrance",
      number: "04",
      title: "Create your fragrance",
      headline: "Create your fragrance",
      paragraphs: [
        "There are two ways to approach the scent itself: start from an existing fragrance direction or formulate something bespoke.",
      ],
    },
    {
      id: "get-production-ready",
      number: "05",
      title: "Get production-ready",
      headline: "Get production-ready",
      paragraphs: [
        "Once the fragrance, bottle, cap and packaging are aligned, we can lock the specification, confirm the costs and prepare the product for manufacture.",
      ],
    },
    {
      id: "make-it-real",
      number: "06",
      title: "Make it real",
      headline: "Ready for the next step?",
      paragraphs: [
        "Whether you’re still exploring or already working through your options with us, send us what you’ve chosen and we’ll take it from there.",
      ],
    },
  ],
  elements: [
    {
      title: "Packaging",
      subtitle: "How the product is presented.",
      paragraphs: [
        "Packaging sets the tone before the bottle is even opened.",
        "Choose between paper and rigid formats, then refine the structure, inserts, print and finishes around the position you want the product to hold in the market.",
        "From understated and accessible to highly finished and premium, the packaging should support both the product and the price point.",
      ],
    },
    {
      title: "Bottle & cap",
      subtitle: "The physical shape of the product.",
      paragraphs: [
        "Choose the bottle size, weight and silhouette, then pair it with a cap that works technically and visually.",
        "The base components are only the starting point. Coatings, colour, printing, labels and decoration can completely change how the finished bottle feels.",
        "We’ll help you balance what looks right with what is practical to manufacture at your volume.",
      ],
    },
    {
      title: "Fragrance",
      subtitle: "Formulate the scent.",
      paragraphs: [
        "This is where you define what the fragrance actually smells like.",
        "Start with a direction, reference or idea, then develop it through sampling and refinement until the formula is ready for production.",
        "You can work from an existing fragrance direction or create something bespoke with a chemist, depending on the product you want to build, the market you’re entering and how distinctive you want the scent to be.",
      ],
    },
  ],
  packaging: {
    optionsTitle: "Customisation Options",
    sizeTitle: "Size / Shape options",
    sizes: ["Fully Custom", "Made-To-Measure"],
    finishTitle: "Finish Options",
    finishes: ["UV", "Spot UV", "Textured (Sanded)", "Foiling"],
    paperTitle: "Paper / Flat box with card insert",
    paperImages: guideOptions["Paper / Flat box with card insert"],
    rigidTitle: "Rigid box",
    types: [
      { title: "Lid & base box", images: guideOptions["Two Part Hard box"] },
      {
        title: "Fold-flat box",
        images: guideOptions["Foldable Rigid Box"],
      },
    ],
  },
  components: {
    cap: {
      title: "Start with the cap.",
      description:
        "Caps are one of the less flexible parts of the product, so it often makes sense to choose one first and build the bottle around it.",
      cards: [
        {
          title: "Basic",
          description: "Simple, lightweight caps, typically in plastic. A practical option for keeping the overall pack cost efficient.",
          image: { src: "/media/private-label/guide/components/cap-basic.png", alt: "Illustration of a simple cylindrical cap" },
        },
        {
          title: "Premium",
          description: "More substantial caps with upgraded materials or finishes, including metal or mixed-material options.",
          image: { src: "/media/private-label/guide/components/cap-premium.png", alt: "Illustration of a premium fragrance cap" },
        },
        {
          title: "Luxe",
          description: "Heavier, more distinctive caps with elevated materials, detailing and finish for a stronger premium feel.",
          image: { src: "/media/private-label/guide/components/cap-luxe.png", alt: "Illustration of a distinctive luxe fragrance cap" },
        },
      ],
    },
    bottle: {
      title: "Then choose your bottle.",
      description:
        "Shape is only the starting point. Once you have the bottle, coatings, colour, printing and labels can completely change how it feels.",
      cards: [
        {
          title: "30ml",
          description: "Compact and portable. Ideal for gifting, travel or a smaller fragrance format.",
          image: { src: "/media/private-label/guide/components/bottle-30ml.png", alt: "Square fragrance bottle illustration" },
        },
        {
          title: "50ml",
          description: "The most versatile everyday size, balancing presence, practicality and price.",
          image: { src: "/media/private-label/guide/components/bottle-50ml.png", alt: "Faceted fragrance bottle illustration" },
        },
        {
          title: "100ml",
          description: "A larger format with stronger shelf presence and a more substantial feel.",
          image: { src: "/media/private-label/guide/components/bottle-100ml.png", alt: "Curved fragrance bottle illustration" },
        },
      ],
    },
    sourcingTitle: "Can’t see what you’re looking for?",
    sourcingDescription:
      "We also have a wider bottle and cap catalogue available on request, or if you have something specific in mind, send us a reference and we can explore sourcing it for you.",
    finishTitle: "Choose your finish",
    finishDescription:
      "A clear bottle can become almost anything. Coating changes the colour, opacity, texture and overall feel of the finished product.",
    finishes: [
      {
        title: "Matte",
        description:
          "A smooth, non-reflective finish that gives the bottle a soft, understated and premium appearance.",
        images: guideOptions.Matte,
      },
      {
        title: "Frosting",
        description:
          "A translucent, diffused finish that gives glass a soft, misted appearance while partially obscuring the contents.",
        images: guideOptions.Frosting,
      },
      {
        title: "Metallic",
        description:
          "A reflective metal-like finish, such as gold or silver, that creates a polished and luxurious appearance.",
        images: guideOptions.Metallic,
      },
      {
        title: "Transparent",
        description:
          "A clear or tinted transparent finish that adds colour while allowing the glass and bottle contents to remain visible.",
        images: guideOptions.Transparent,
      },
      {
        title: "Gradient",
        description:
          "A finish where one colour smoothly transitions into another colour, shade or level of transparency across the bottle.",
        images: guideOptions.Gradient,
      },
      {
        title: "Jet",
        description:
          "A deep, highly opaque dark finish, typically jet black, that creates a bold, dramatic and premium look.",
        images: guideOptions.Jet,
      },
    ],
  },
  fragrance: {
    routes: [
      {
        title: "Inspired by",
        subtitle: "Start from a familiar direction",
        paragraphs: [
          "Use an existing fragrance as the reference point and develop a scent in a similar direction.",
          "This can be a quicker, more accessible route, but it gives you less opportunity to create something genuinely distinctive in a crowded market.",
        ],
      },
      {
        title: "Bespoke",
        subtitle: "Formulate your own.",
        paragraphs: [
          "Work with a chemist to develop a fragrance around your brief, references and creative direction.",
          "You’ll sample and refine the scent until the formula is ready for production.",
          "Bespoke development takes more time and investment, but gives you a much stronger opportunity to create something that belongs to your brand.",
        ],
      },
    ],
    timelineTitle: "From idea to approved formula",
    steps: [
      {
        title: "Define the direction",
        paragraphs: [
          "Tell us what you want the fragrance to feel like, who it’s for and any references you already have.",
        ],
      },
      {
        title: "Choose your route",
        paragraphs: [
          "Start from an existing fragrance direction or develop something bespoke with a chemist.",
        ],
      },
      {
        title: "Develop the first samples",
        paragraphs: [
          "We translate the brief into fragrance samples for you to experience and compare.",
        ],
      },
      {
        title: "Review and refine",
        paragraphs: [
          "Tell us what’s working and what isn’t. We adjust the fragrance and develop the next iteration.",
        ],
      },
      {
        title: "Approve the fragrance",
        paragraphs: [
          "Once the scent is right, the final direction is signed off.",
        ],
      },
      {
        title: "Confirm the concentration",
        paragraphs: [
          "Lock the concentration and final fragrance specification ready for costing and production.",
        ],
      },
    ],
  },
  production: {
    steps: [
      {
        title: "Lock the specification",
        paragraphs: ["Bring the final decisions together:"],
        points: [
          "fragrance",
          "concentration",
          "bottle",
          "cap",
          "packaging",
          "decoration / finish",
        ],
      },
      {
        title: "Confirm quantities and cost",
        paragraphs: [
          "Once the specification is defined, Basenote can provide the final quotation.",
          "Costs will depend on the fragrance, components, packaging, finishes and order volume.",
        ],
        note: "Typical minimum order: 500 units per fragrance, depending on the product and components selected.",
      },
      {
        title: "Approve the final sample",
        paragraphs: [
          "A production-ready sample gives you the opportunity to see the elements working together before the full order moves ahead.",
          "Nothing goes into manufacture until the agreed sample is approved.",
        ],
      },
      {
        title: "Compliance and production checks",
        paragraphs: [
          "Before manufacture, the product needs to be checked against the relevant regulatory and production requirements.",
          "This is where Basenote handles the technical work behind the scenes so the finished product is ready for its intended market.",
        ],
      },
      {
        title: "Sign off the project",
        paragraphs: ["Once everything is agreed:"],
        points: [
          "final specification approved",
          "final quotation approved",
          "project plan agreed",
          "production timeline confirmed",
        ],
        note: "The project is then ready to move into manufacture.",
      },
      {
        title: "Production deposit",
        paragraphs: [
          "50% of the order value is invoiced before manufacture begins.",
        ],
      },
    ],
    qualification:
      "Figures are a guide. The typical minimum order is 500 units per fragrance and can vary with the product and components selected. Final cost depends on the fragrance, components, packaging, volume, shipping, delivery and level of support. Bespoke fragrance development, custom packaging and more complex projects can take longer.",
  },
  final: {
    primary: "Send us your choices",
    secondary: "New to Basenote? Book a consultation",
    consultationHref,
    formTitle: "Your project details",
    detailsTitle: "Your details",
    choicesTitle: "What have you chosen so far?",
    notesTitle: "Anything else?",
    submit: "Submit my project details",
    success:
      "Got it. We’ll review your choices and come back to you with the next step.",
  },
  formFields: {
    requiredHint: "Fields marked * are required. Everything else is optional.",
    name: "Name",
    email: "Email",
    phone: "Phone / WhatsApp",
    spoken: "Have you already spoken to someone at Basenote?",
    choose: "Select one",
    undecided: "Not sure yet",
    packaging: "Packaging type",
    bottle: "Bottle size / reference",
    cap: "Cap tier / reference",
    finish: "Finish",
    fragrance: "Fragrance route",
    notes: "Notes / references",
    images: "Upload images or inspiration if useful",
    privacy: "Privacy policy",
  },
  labels: {
    jumpToReference: "Go to reference",
    catalogueKeyboardHint: "Use the left and right arrow keys to explore references. Home and End jump to the first and last reference. Page Up and Page Down move by nine references.",
    previousImage: "Previous image",
    nextImage: "Next image",
    imageUnavailable: "Ask us to see the available options.",
    catalogueUnavailable: "Contact us to explore the full catalogue.",
    step: "Step",
    close: "Close form",
    closeDrawer: "Close details",
    sending: "Sending your project details…",
    error: "Something went wrong. Please try again.",
    uploadHint: "Up to 3 images (JPG or PNG), 3 MB in total.",
    privacy: "Your details are used to respond to your project enquiry.",
  },
};
