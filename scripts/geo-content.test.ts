import assert from "node:assert/strict";
import test from "node:test";
import { pageTemplates, isPageKey } from "@/data/cms-pages";
import { alchemyArticle, starterArticle } from "@/data/site-editorial";
import { validatePage } from "@/lib/cms/fields";
import baseline from "./geo-content-baseline.json" with { type: "json" };
import { planGuide, planPage, skipReason } from "./geo-content";

function originalPage(key: keyof typeof baseline.pages) {
  const values = validatePage(pageTemplates[key], {});
  for (const [field, old] of Object.entries(baseline.pages[key])) {
    if (old === null) delete values[field];
    else values[field] = old;
  }
  return values;
}

test("only the two existing guides are eligible, and absent, draft and scheduled records are skipped", () => {
  assert.deepEqual(Object.keys(baseline.articles), [starterArticle.path, alchemyArticle.path]);
  assert.ok(skipReason(undefined));
  assert.ok(skipReason({ _status: "draft" }));
  assert.ok(skipReason({ _status: "published", published: "invalid" }));
  assert.ok(skipReason({ _status: "published", published: new Date(Date.now() + 60_000).toISOString() }));
  assert.equal(skipReason({ _status: "published", published: "2020-01-01" }), undefined);
});

test("each page preview matches the new defaults, with no changes on a second run", () => {
  for (const [key, previous] of Object.entries(baseline.pages)) {
    assert.ok(isPageKey(key));
    const template = pageTemplates[key];
    const old = originalPage(key as keyof typeof baseline.pages);
    const first = planPage(template, previous, old);
    assert.deepEqual(first.review, [], key);
    assert.ok(first.update, key);
    assert.deepEqual(first.update.copy, validatePage(template, {}), key);
    for (const { field, before, after } of first.changes) {
      assert.equal(before, old[field] ?? null);
      assert.equal(after, first.update.copy[field] ?? null);
    }
    const second = planPage(template, previous, first.update.copy);
    assert.deepEqual(second.changes, []);
    assert.deepEqual(second.review, []);
    assert.equal(second.update, undefined);
  }
});

test("older shared records inherit the Terms link and existing footer links are preserved", () => {
  const copy = originalPage("shared");
  const plan = () => planPage(pageTemplates.shared, baseline.pages.shared, copy);
  const missing = plan();
  assert.deepEqual(missing.review, []);
  assert.equal(missing.update?.copy["footer.2.links.5.label"], "Terms");
  assert.equal(missing.update?.copy["footer.2.links.5.href"], "/terms");
  copy["footer.2.links.5.label"] = "Terms";
  copy["footer.2.links.5.href"] = "/terms";
  assert.ok(!plan().changes.some(change => change.field.startsWith("footer.2.links.5.")));
  copy["footer.2.links.5.label"] = "Terms of use";
  const edited = plan();
  assert.deepEqual(edited.review, ["footer.2.links.5.label"]);
  assert.equal(edited.update?.copy["footer.2.links.5.label"], "Terms of use");
  assert.equal(edited.update?.copy["mainNavigation.3.href"], "/blogs");
});

test("an edited destination preserves its label while other links and the menu migrate", () => {
  const copy = originalPage("shared");
  copy["footer.1.links.1.href"] = "/about";
  copy["social.0.label"] = "Custom label";
  const { update, review } = planPage(pageTemplates.shared, baseline.pages.shared, copy);
  assert.deepEqual(review, ["footer.1.links.1.href"]);
  assert.ok(update);
  assert.equal(update.copy["footer.1.links.1.href"], "/about");
  assert.equal(update.copy["footer.1.links.1.label"], copy["footer.1.links.1.label"]);
  assert.equal(update.copy["social.0.label"], "Custom label");
  assert.equal(update.copy["mainNavigation.0.href"], "/private-label");
  assert.equal(update.copy["footer.2.links.2.label"], "Articles");
  assert.equal(update.copy["navigation.0.href"], undefined);
});

test("retired editor text blocks the page instead of being removed by Payload", () => {
  const copy = originalPage("about");
  copy["team.1.description"] = "Edited profile";
  const { update, review, changes } = planPage(pageTemplates.about, baseline.pages.about, copy);
  assert.ok(review.includes("team.1.description"));
  assert.equal(update, undefined);
  assert.deepEqual(changes, []);
});

test("an editor's answer stays paired with its original FAQ question", () => {
  const copy = originalPage("home");
  copy["faqs.5.answer"] = "Edited answer";
  const { update, review } = planPage(pageTemplates.home, baseline.pages.home, copy);
  assert.deepEqual(review, ["faqs.5.answer"]);
  assert.equal(update?.copy["faqs.5.answer"], "Edited answer");
  assert.equal(update?.copy["faqs.5.question"], copy["faqs.5.question"]);
});

test("an edited title does not block an independent introduction", () => {
  const copy = originalPage("home");
  copy["hero.title"] = "Editor title";
  const { update, review } = planPage(pageTemplates.home, baseline.pages.home, copy);
  assert.deepEqual(review, ["hero.title"]);
  assert.equal(update?.copy["hero.title"], "Editor title");
  assert.equal(update?.copy["hero.introduction"], pageTemplates.home.hero.introduction);
});

const previous = baseline.articles["/blogs/perfume-manufacturing-erp-from-brief-to-batch"];
const original = {
  description: previous.description,
  sections: [{
    anchor: previous.anchor, heading: "Edited heading", id: "row-id",
    paragraphs: "Editor introduction.\r\n\r\n" + previous.paragraph + "\r\n\r\nEditor closing.",
    links: [{ id: "link-id", ...previous.link }]
  }]
};

test("the ERP correction preserves unrelated paragraphs, separators, row IDs and link destinations", () => {
  const { update, changes, review } = planGuide(alchemyArticle, previous, original);
  assert.deepEqual(review, []);
  assert.equal(changes.length, 3);
  const desired = alchemyArticle.sections.find(section => section.id === previous.anchor)!;
  assert.deepEqual(update, {
    description: alchemyArticle.description,
    sections: [{
      ...original.sections[0],
      paragraphs: "Editor introduction.\r\n\r\n" + desired.paragraphs[0] + "\r\n\r\nEditor closing.",
      links: [{ id: "link-id", ...desired.links![0] }]
    }]
  });
  assert.equal(planGuide(alchemyArticle, previous, { ...original, ...update }).update, undefined);
});

test("the release skips a changed guide paragraph, changed description and redirected link", () => {
  const edited = structuredClone(original);
  edited.description = "Rewritten summary";
  edited.sections[0].paragraphs += "\n\n" + previous.paragraph;
  edited.sections[0].links[0].href = "/about";
  const { changes, update, review } = planGuide(alchemyArticle, previous, edited);
  assert.deepEqual(changes, []);
  assert.equal(update, undefined);
  assert.equal(review.length, 3);
});
