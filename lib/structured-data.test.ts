import assert from "node:assert/strict";
import test from "node:test";
import { pageTemplates, pageRoutes } from "@/data/cms-pages";
import { createLlmsText } from "@/data/llms";
import { alpacArticle, journalArticles, starterArticle } from "@/data/site-editorial";
import { applyText } from "@/lib/cms/fields";
import { createArticleStructuredData, createPageMetadata, SITE_ORIGIN } from "@/lib/site";
import { createPageGraph, serialiseJsonLd, type OfferPage } from "@/lib/structured-data";

const counts = {
  "private-label": 6, "blend-engine": 7, "alchemy-engine": 5, "starter-kit": 8,
  "perfume-manufacturing-erp": 6, "perfume-brand-websites": 7, "wholesale-fragrance-oils": 0
} satisfies Record<OfferPage, number>;

test("each offer has one identity, its actual metadata and only the displayed FAQ pairs", () => {
  for (const page of Object.keys(counts) as OfferPage[]) {
    const content = pageTemplates[page];
    const metadata = content.metadata;
    const faqs = "faqs" in content ? content.faqs : undefined;
    const path = pageRoutes[page].path;
    const title = "manufacturing" in content ? content.manufacturing.title :
      "eyebrow" in content ? content.eyebrow : content.title;
    const description = "manufacturing" in content ? content.manufacturing.description :
      "description" in content ? content.description : content.introduction;
    const nodes = createPageGraph({ page, title, description, metadata, faqs })["@graph"];
    const [webPage, offer, breadcrumb, faq] = nodes;
    assert.equal(new Set(nodes.map(item => item["@id"])).size, nodes.length);
    assert.equal(webPage.name, createPageMetadata({ ...metadata, path }).openGraph?.title);
    assert.equal(webPage.url, SITE_ORIGIN + path);
    assert.deepEqual(webPage.mainEntity, { "@id": offer["@id"] });
    assert.equal(offer["@type"], page === "alchemy-engine" || page === "blend-engine" ? "SoftwareApplication" : "Service");
    assert.equal(offer.description, description);
    assert.deepEqual(webPage.breadcrumb, { "@id": breadcrumb["@id"] });
    assert.equal(faqs?.length ?? 0, counts[page]);
    if (faqs) {
      assert.deepEqual(webPage.hasPart, { "@id": faq["@id"] });
      assert.deepEqual(faq.isPartOf, { "@id": webPage["@id"] });
      assert.equal(faq["@type"], "FAQPage");
      assert.deepEqual(faq.mainEntity, faqs.map(({ question, answer }) => ({
        "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer }
      })));
    } else {
      assert.equal(webPage.hasPart, undefined);
      assert.equal(faq, undefined);
    }
  }
});

test("home FAQs reflect CMS edits, including text that could close the script tag", () => {
  const answer = "A </script><script>test</script> & other text";
  const { faqs, metadata } = applyText(pageTemplates.home, { "faqs.0.answer": answer });
  const graph = createPageGraph({ page: "home", faqs, metadata, social: pageTemplates.shared.social });
  const html = serialiseJsonLd(graph);
  assert.doesNotMatch(html, /</);
  const faq = JSON.parse(html)["@graph"].find((node: { "@type": string }) => node["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, faqs.length);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, answer);
});

test("the homepage founder and four About profiles use the same stable IDs after an edit", () => {
  const { faqs, metadata } = pageTemplates.home;
  const social = pageTemplates.shared.social;
  const home = createPageGraph({ page: "home", faqs, metadata, social })["@graph"];
  const org = home.find(item => item["@type"] === "Organization");
  assert.ok(org);
  assert.ok(org.logo);
  assert.ok(Array.isArray(org.sameAs) && org.sameAs.includes(social[0].href));
  const about = applyText(pageTemplates.about, { "teamProfiles.0.role": "Updated role" });
  const [webPage, ...team] = createPageGraph({ page: "about", ...about })["@graph"];
  assert.equal(webPage["@type"], "AboutPage");
  assert.equal(webPage.name, "About Basenote Solutions | Fragrance & Technology");
  assert.equal(team.length, 4);
  assert.deepEqual(org.founder, { "@id": team[0]["@id"] });
  assert.equal(team[0].jobTitle, "Updated role");
  for (const member of team) assert.deepEqual(member.worksFor, { "@id": org["@id"] });
});

test("index and contact use CMS metadata and published articles keep real dates and images", () => {
  for (const page of ["journal", "contact"] as const) {
    const { metadata } = pageTemplates[page];
    const [node] = createPageGraph({ page, metadata })["@graph"];
    assert.equal(node["@type"], page === "journal" ? "CollectionPage" : "ContactPage");
    assert.equal(node.description, metadata.description);
    assert.equal(node.name, createPageMetadata({ ...metadata, path: pageRoutes[page].path }).openGraph?.title);
  }
  for (const article of [starterArticle, alpacArticle]) {
    const [entry] = createArticleStructuredData(article)["@graph"];
    assert.equal(entry["@type"], article === starterArticle ? "BlogPosting" : "Article");
    assert.equal(entry.image?.url, SITE_ORIGIN + article.image.src);
    assert.equal(entry.datePublished, article.published);
    assert.equal(entry.dateModified, article.modified);
    assert.equal(entry.author?.["@id"], SITE_ORIGIN + "/#organization");
  }
});

test("llms.txt includes only curated links which are currently public", () => {
  const text = createLlmsText([...Object.values(pageRoutes), ...journalArticles]);
  assert.equal((text.match(/\]\(https:\/\/www\.basenotesolutions\.com\/blogs\//g) ?? []).length, 4);
  assert.match(text, /Alchemy AI.*currently in development/);
  assert.match(text, /Fragrance Development.*up to two sampling rounds of up to five samples/);
  const limited = createLlmsText([pageRoutes.contact, starterArticle, { path: "/blogs/unlisted" }]);
  assert.deepEqual([...limited.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]), [
    SITE_ORIGIN + starterArticle.path, SITE_ORIGIN + "/contact"
  ]);
  assert.doesNotMatch(limited, /## Core products|## Supporting services/);
});
