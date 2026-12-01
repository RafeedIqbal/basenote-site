import Link from "next/link";
import { pageRoutes, type PageKey } from "@/data/site-routes";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site-brand";
import styles from "./Editorial.module.css";

const software = new Set<PageKey>(["blend-engine", "alchemy-engine", "perfume-manufacturing-erp"]);

export default function OfferIdentity({ page, title, description }: {
  page: PageKey; title: string; description: string;
}) {
  const url = SITE_ORIGIN + pageRoutes[page].path;
  const company = { "@type": "Organization", "@id": SITE_ORIGIN + "/#organization", name: SITE_NAME, url: SITE_ORIGIN };
  const isSoftware = software.has(page);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url + "#webpage", url, name: title, description,
        inLanguage: "en-GB", isPartOf: { "@id": SITE_ORIGIN + "/#website" }, mainEntity: { "@id": url + "#offer" },
        breadcrumb: { "@id": url + "#breadcrumb" } },
      { "@type": isSoftware ? "SoftwareApplication" : "Service", "@id": url + "#offer", name: title, description, url,
        ...(isSoftware ? { applicationCategory: "BusinessApplication", publisher: company } : { serviceType: title, provider: company }) },
      { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN + "/" },
        { "@type": "ListItem", position: 2, name: title, item: url }
      ] }
    ]
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
    <nav aria-label="Breadcrumb" className={styles.offerBreadcrumb}><ol>
      <li><Link href="/">Home</Link></li><li aria-current="page">{title}</li>
    </ol></nav>
  </>;
}
