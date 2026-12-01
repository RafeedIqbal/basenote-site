import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { pageTemplates, pageRoutes } from "../data/cms-pages.ts";
import { journalArticles } from "../data/site-editorial.ts";
import { contentFields } from "../lib/cms/fields.ts";
import { asArticle } from "../lib/cms/article.ts";

const baseline = JSON.parse(await readFile(new URL("./search-content-baseline.json", import.meta.url), "utf8"));
const newPages = ["perfume-brand-websites", "wholesale-fragrance-oils", "perfume-manufacturing-erp"];
const newGuides = new Set(["/blogs/how-to-brief-a-perfume-ecommerce-website", "/blogs/how-to-commission-a-wholesale-fragrance-oil"]);
const contentMarker = "basenote.search-content.2026-12-01";
const publishStaged = process.argv.includes("--publish-staged");
const marker = publishStaged ? contentMarker + ".scheduled" : contentMarker;
const apply = process.argv.includes("--apply");
const stageGuides = process.argv.includes("--stage-guides");
if (!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET) throw new Error("Supply the target CMS database and secret.");
const client = await getPayload({ config });
const context = { seed: true };
const changed = [];
const preserved = [];

// Compare editorial values, discarding Payload's internal IDs on links and rows.
function comparable(value) {
  if (Array.isArray(value)) return value.map(comparable);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([k, v]) => k !== "id" && v != null).map(([k,v]) => [k, comparable(v)]));
  }
  return value;
}

function updates(current, previous, desired, label) {
  const patch = {};
  for (const [key, before] of Object.entries(previous)) {
    if (isDeepStrictEqual(comparable(current[key]), comparable(desired[key]))) continue;
    if (isDeepStrictEqual(comparable(current[key]), comparable(before))) patch[key] = desired[key];
    else preserved.push(label + " / " + key);
  }
  return patch;
}

function sectionData(section, media) {
  return { heading: section.heading, anchor: section.id, paragraphs: section.paragraphs.join("\n\n"),
    checklist: section.checklist?.join("\n"), links: section.links,
    figure: section.figure ? media.get(section.figure.src) : undefined, figureAlt: section.figure?.alt, caption: section.figure?.caption };
}

async function publishStagedGuides(req) {
  if (!await client.kv.get(contentMarker)) throw new Error("Apply the initial content release first.");
  for (const article of journalArticles.filter(item => newGuides.has(item.path))) {
    const [, section, slug] = article.path.split("/");
    const { docs: [doc] } = await client.find({ collection: "articles", where: { section: { equals: section }, slug: { equals: slug } }, draft: true, req, depth: 1, limit: 1 });
    if (!doc) throw new Error("Missing staged guide " + slug);
    if (doc._status === "published") continue;
    const current = asArticle(doc);
    const fields = ["title", "topic", "description", "introduction", "sections", "product", "enquiry", "image"];
    const publishAt = article.published + "T00:00:00.000Z";
    // Older seeds passed a date alone, which Payload interpreted at local midnight.
    const localMidnight = new Date(article.published + "T00:00:00").toISOString();
    const sameDate = doc.published === publishAt || doc.published === localMidnight;
    const sameAnchors = isDeepStrictEqual(current?.sections.map(s => s.id), article.sections.map(s => s.id));
    if (!current || !sameDate || !sameAnchors || fields.some(key => !isDeepStrictEqual(comparable(current[key]), comparable(article[key])))) {
      throw new Error("An editor changed the staged guide. Review its revision before publishing " + slug);
    }
    changed.push("Schedule " + article.path + " for " + article.published);
    if (apply) await client.update({ collection: "articles", id: doc.id, req, context, data: { _status: "published", published: publishAt } });
  }
}

async function release(req) {
  const mediaDocs = await client.find({ collection: "media", req, depth: 0, pagination: false, select: { sourcePath: true } });
  const media = new Map(mediaDocs.docs.map(doc => [doc.sourcePath, doc.id]));
  for (const key of [...Object.keys(baseline.pages), ...newPages]) {
    const { docs: [doc] } = await client.find({ collection: "pages", where: { key: { equals: key } }, draft: true, req, depth: 0, limit: 1 });
    const desired = Object.fromEntries(contentFields(pageTemplates[key]).map(field => [field.key, field.initial]));
    if (!doc && newPages.includes(key)) {
      changed.push("Create " + key);
      if (apply) await client.create({ collection: "pages", req, context, data: { key, title: pageRoutes[key].label, copy: desired, _status: "published" } });
    } else if (!doc || doc._status !== "published") {
      preserved.push(key + " / existing draft or withdrawn record");
    } else if (baseline.pages[key]) {
      const patch = updates(doc.copy, baseline.pages[key], desired, key);
      if (!Object.keys(patch).length) continue;
      changed.push("Update " + key);
      if (apply) await client.update({ collection: "pages", id: doc.id, req, context, data: { copy: { ...doc.copy, ...patch }, _status: "published" } });
    }
  }
  for (const article of journalArticles) {
    const base = baseline.articles[article.path];
    if (!base && !newGuides.has(article.path)) continue;
    const [, section, slug] = article.path.split("/");
    const { docs: [doc] } = await client.find({ collection: "articles", where: { section: { equals: section }, slug: { equals: slug } }, draft: true, req, depth: 1, limit: 1 });
    if (!doc && newGuides.has(article.path)) {
      const cover = media.get(article.image.src);
      if (!cover) throw new Error("Missing published cover for " + slug);
      changed.push((stageGuides ? "Stage " : "Schedule ") + article.path + " for " + article.published);
      if (apply) await client.create({ collection: "articles", req, context, data: {
        title: article.title, section, slug, topic: article.topic, description: article.description, published: article.published + "T00:00:00.000Z",
        cover, coverAlt: article.image.alt, introduction: article.introduction, product: article.product, enquiry: article.enquiry,
        sections: article.sections.map(s => sectionData(s, media)), _status: stageGuides ? "draft" : "published"
      } });
      continue;
    }
    if (!doc || doc._status !== "published") { preserved.push(slug + " / existing draft or withdrawn record"); continue; }
    if (!base) continue;
    const current = asArticle(doc);
    if (!current) throw new Error("Could not read published article " + slug);
    const patch = updates(current, base.fields, article, slug);
    const rows = doc.sections.map(row => ({ ...row, figure: typeof row.figure === "object" ? row.figure?.id : row.figure }));
    let sectionsChanged = false;
    for (const [anchor, previous] of Object.entries(base.sections)) {
      const next = article.sections.find(s => s.id === anchor);
      const i = rows.findIndex(s => s.anchor === anchor);
      if (!previous) {
        if (i === -1) { rows.push(sectionData(next, media)); sectionsChanged = true; }
        continue;
      }
      if (i === -1) { preserved.push(slug + " / removed section " + anchor); continue; }
      const delta = updates(current.sections.find(s => s.id === anchor), previous, next, slug + "/" + anchor);
      if (!Object.keys(delta).length) continue;
      const encoded = sectionData(next, media);
      for (const key of Object.keys(delta)) {
        if (key === "figure") Object.assign(rows[i], { figure: encoded.figure, figureAlt: encoded.figureAlt, caption: encoded.caption });
        else rows[i][key] = encoded[key];
      }
      sectionsChanged = true;
    }
    if (sectionsChanged) patch.sections = rows;
    if (!Object.keys(patch).length) continue;
    changed.push("Update " + article.path);
    if (apply) await client.update({ collection: "articles", id: doc.id, req, context, data: { ...patch, _status: "published" } });
  }
}

try {
  if (await client.kv.get(marker)) console.log("Search content release already applied.");
  else {
    const transactionID = await client.db.beginTransaction({ isolationLevel: "serializable" });
    if (!transactionID) throw new Error("The content release needs a database transaction.");
    try {
      if (publishStaged) await publishStagedGuides({ transactionID });
      else await release({ transactionID });
      if (apply) {
        await client.db.upsert({
          collection: "payload-kv", where: { key: { equals: marker } }, data: { key: marker, data: true },
          req: { transactionID }, joins: false, returning: false
        });
        await client.db.commitTransaction(transactionID);
      } else await client.db.rollbackTransaction(transactionID);
    } catch (error) {
      await client.db.rollbackTransaction(transactionID);
      throw error;
    }
    console.log(apply ? "Applied" : "Dry run", changed);
    console.log("Preserved editor differences", preserved);
  }
} finally { await client.destroy(); }
process.exit(0);
