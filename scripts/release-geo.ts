import { isDeepStrictEqual } from "node:util";
import { getPayload } from "payload";
import config from "../payload.config";
import { isPageKey, pageTemplates } from "@/data/cms-pages";
import { starterArticle, alchemyArticle } from "@/data/site-editorial";
import baseline from "./geo-content-baseline.json" with { type: "json" };
import { planGuide, planPage, skipReason } from "./geo-content";

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== "--apply")) throw new Error("Expected no options or --apply.");
const apply = args[0] === "--apply";
if (!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET) throw new Error("Supply the target CMS database and secret.");

const client = await getPayload({ config });
const context = { seed: true };
const results = [];
try {
  const transactionID = await client.db.beginTransaction({ isolationLevel: "serializable" });
  if (!transactionID) throw new Error("A serializable database transaction is required.");
  const req = { transactionID };
  try {
    // Select the latest revision, including drafts, before considering any write.
    for (const [key, previous] of Object.entries(baseline.pages)) {
      if (!isPageKey(key)) throw new Error("Unknown page " + key);
      const { docs: [doc] } = await client.find({
        collection: "pages", where: { key: { equals: key } }, draft: true, depth: 0, limit: 1, req
      });
      const skip = skipReason(doc);
      if (skip) {
        results.push({ key, skip });
        continue;
      }
      const { changes, review, update } = planPage(pageTemplates[key], previous, doc.copy);
      results.push({ key, changes, review });
      if (!apply || !update) continue;
      const saved = await client.update({ collection: "pages", id: doc.id, data: update, depth: 0, req, context });
      if (saved._status !== "published" || !isDeepStrictEqual(saved.copy, update.copy)) {
        throw new Error("Unexpected page changes for " + key);
      }
    }

    for (const [path, previous] of Object.entries(baseline.articles)) {
      const target = [starterArticle, alchemyArticle].find(item => item.path === path);
      if (!target) throw new Error("Unexpected guide " + path);
      const slug = path.split("/")[2];
      const { docs: [doc] } = await client.find({
        collection: "articles", where: { section: { equals: "blogs" }, slug: { equals: slug } },
        draft: true, depth: 0, limit: 1, req
      });
      const skip = skipReason(doc);
      if (skip) {
        results.push({ path, skip });
        continue;
      }
      const { changes, review, update } = planGuide(target, previous, doc);
      results.push({ path, changes, review });
      if (!apply || !update) continue;
      const saved = await client.update({ collection: "articles", id: doc.id, data: update, depth: 0, req, context });
      if (!isDeepStrictEqual(saved, { ...doc, ...update, updatedAt: saved.updatedAt })) {
        throw new Error("Unexpected article changes for " + path);
      }
    }

    if (apply) await client.db.commitTransaction(transactionID);
    else await client.db.rollbackTransaction(transactionID);
  } catch (error) {
    await client.db.rollbackTransaction(transactionID);
    throw error;
  }
  // A piped preview can exceed the stdout buffer. Flush it before exiting.
  const report = JSON.stringify({ mode: apply ? "applied" : "preview", results }, null, 2);
  await new Promise<void>((resolve, reject) => {
    process.stdout.write(report + "\n", error => error ? reject(error) : resolve());
  });
} finally {
  await client.destroy();
}
process.exit(0);
