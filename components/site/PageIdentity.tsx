import { getPage } from "@/lib/cms/public";
import { createPageGraph, serialiseJsonLd } from "@/lib/structured-data";

type IdentityPage = "home" | "about" | "journal" | "contact";

async function graphFor(page: IdentityPage) {
  if (page === "home") {
    const [{ metadata, faqs }, { social }] = await Promise.all([getPage(page), getPage("shared")]);
    return createPageGraph({ page, metadata, faqs, social });
  }
  if (page === "about") {
    const { metadata, teamProfiles } = await getPage(page);
    return createPageGraph({ page, metadata, teamProfiles });
  }
  return createPageGraph({ page, metadata: (await getPage(page)).metadata });
}

export default async function PageIdentity({ page }: { page: IdentityPage }) {
  const graph = await graphFor(page);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(graph) }} />;
}
