import assert from "node:assert/strict";
import test from "node:test";
import {
  alchemyArticle as erp, alpacArticle, blendArticle, privateLabelArticle, starterArticle
} from "@/data/site-editorial";
import { categoryOf, latestGuides, relatedGuides } from "@/lib/article-list";
import { canonicalInterest, reportingInterest } from "@/lib/enquiry-interest";
import { mainNavigation } from "@/data/site-content";

const articles = [starterArticle, privateLabelArticle, blendArticle, erp, alpacArticle];

test("the public index keeps equal-date order and excludes case studies", () => {
  const next = { ...starterArticle, published: "2026-12-01", path: "/blogs/testing" as const };
  const collection = [...articles, next];
  assert.deepEqual(latestGuides(collection), [next, ...articles.slice(0, 4)]);
  assert.equal(collection.at(-1), next);
  assert.equal(categoryOf(starterArticle), "private-label");
  assert.equal(categoryOf(erp), "perfume-manufacturing-erp");
});

test("related links lead with the named guides and never restore a withdrawn guide", () => {
  const extra = { ...blendArticle, published: "2026-12-02", path: "/blogs/second" as const };
  assert.deepEqual(relatedGuides(articles, "private-label"), [privateLabelArticle, starterArticle]);
  assert.deepEqual(relatedGuides(articles, "starter-kit"), [starterArticle]);
  assert.deepEqual(relatedGuides([...articles, extra], "blend-engine"), [blendArticle, extra]);
  assert.deepEqual(relatedGuides([extra], "blend-engine"), [extra]);
  assert.deepEqual(relatedGuides(articles, "alchemy-engine"), []);
  assert.deepEqual(relatedGuides(articles, "perfume-brand-websites"), []);
  assert.deepEqual(relatedGuides(articles, "perfume-manufacturing-erp"), [erp]);
});

test("a published Alchemy article enables the category under either topic spelling", () => {
  for (const topic of ["Alchemy AI", "Alchemy Engine"]) {
    const article = { ...erp, path: "/blogs/example" as const, topic };
    assert.equal(categoryOf(article), "alchemy-engine");
    assert.deepEqual(relatedGuides([...articles, article], "alchemy-engine"), [article]);
  }
});

test("legacy Alchemy links still select and report the same offer", () => {
  assert.deepEqual(mainNavigation.map(item => item.href), ["/private-label", "/blend-engine", "/alchemy-engine", "/blogs", "/about"]);
  for (const interest of ["Alchemy AI", "Alchemy Engine"]) {
    assert.equal(canonicalInterest(interest), "Alchemy AI");
    assert.equal(reportingInterest(interest), "Alchemy AI");
  }
  assert.equal(reportingInterest("Not in the list"), "Other");
  assert.equal(canonicalInterest(undefined), undefined);
});
