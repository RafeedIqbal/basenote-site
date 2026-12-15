import { isDeepStrictEqual } from "node:util";
import type { Article, Page } from "@/cms/payload-types";
import type { JournalArticle } from "@/data/site-editorial";
import { validatePage, type TextValues } from "@/lib/cms/fields";

type Change = { field: string; before: string | null; after: string | null };
type Plan<T> = { changes: Change[]; review: string[]; update?: T };
type PageBaseline = Record<string, string | null>;
type GuideBaseline = {
  anchor: string;
  paragraph: string;
  description?: string;
  link?: { href: string; label: string };
};

export function skipReason(record?: Pick<Page, "_status"> & { published?: string }) {
  if (!record) return "Missing record";
  if (record._status !== "published") return "Draft or withdrawn record";
  if ("published" in record && !(Date.parse(record.published ?? "") <= Date.now())) return "Scheduled or undated article";
}

// A link, FAQ or other indexed row is one editorial unit. Guard unchanged siblings too.
function groupOf(field: string) {
  return /\.(href|label|question|answer)$|\.\d+\.[^.]+$/.test(field)
    ? field.slice(0, field.lastIndexOf("."))
    : field;
}

export function planPage(template: object, baseline: PageBaseline, copy: Page["copy"]): Plan<{ copy: TextValues }> {
  if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.values(copy).some(value => typeof value !== "string")) {
    return { changes: [], review: ["Invalid stored copy"] };
  }
  const current = copy as TextValues;
  const target = validatePage(template, {});
  const next = { ...current };
  const changes: Change[] = [];
  const review: string[] = [];
  const blocked = new Set<string>();
  for (const [field, expected] of Object.entries(baseline)) {
    const before = current[field] ?? null;
    const after = target[field] ?? null;
    if (before !== expected && before !== after) {
      blocked.add(groupOf(field));
      review.push(field);
    }
  }
  for (const field of Object.keys(baseline)) {
    const before = current[field] ?? null;
    const after = target[field] ?? null;
    if (before === after || blocked.has(groupOf(field))) continue;
    if (after === null) delete next[field];
    else next[field] = after;
    changes.push({ field, before, after });
  }

  // The collection's beforeChange hook fills absent fields and strips unknown keys.
  // Never let it silently drop a retired editor field or change an unlisted value.
  let normalized: TextValues;
  try {
    normalized = validatePage(template, next);
  } catch (error) {
    return { changes: [], review: [...review, error instanceof Error ? error.message : "Invalid page fields"] };
  }
  if (!isDeepStrictEqual(normalized, next)) {
    const unexpected = [...new Set([...Object.keys(next), ...Object.keys(normalized)])].filter(key => next[key] !== normalized[key]);
    return { changes: [], review: [...review, "Skipped page to preserve fields " + unexpected.join(", ")] };
  }
  return { changes, review, update: changes.length ? { copy: next } : undefined };
}

type GuideCopy = Pick<Article, "sections" | "description">;

export function planGuide(target: JournalArticle, baseline: GuideBaseline, current: GuideCopy): Plan<Partial<GuideCopy>> {
  const { anchor, link } = baseline;
  const desired = target.sections.find(section => section.id === anchor);
  if (!desired?.paragraphs[0]) throw new Error("Missing target paragraph for " + target.path);

  const changes: Change[] = [];
  const review: string[] = [];
  const update: Partial<GuideCopy> = {};
  const sections = structuredClone(current.sections);
  const rows = sections.filter(row => row.anchor === anchor);
  if (rows.length !== 1) return { changes, review: ["Missing or duplicate section " + anchor] };

  const row = rows[0];
  // Preserve paragraph separators, inline whitespace and all unrelated sections.
  const parts = row.paragraphs.split(/(\r?\n\s*\r?\n)/);
  const paragraph = desired.paragraphs[0];
  const matches = parts.filter(text => text === baseline.paragraph || text === paragraph);
  const field = "sections." + anchor;
  if (matches.length !== 1) review.push(field + ".paragraphs");
  else if (matches[0] !== paragraph) {
    parts[parts.indexOf(baseline.paragraph)] = paragraph;
    const after = parts.join("");
    changes.push({ field: field + ".paragraphs", before: row.paragraphs, after });
    row.paragraphs = after;
    update.sections = sections;
  }

  if (link) {
    const label = desired.links?.find(item => item.href === link.href)?.label;
    if (!label) throw new Error("Missing target link for " + target.path);
    const links = row.links?.filter(item => item.href === link.href) ?? [];
    const name = field + ".links[" + link.href + "].label";
    if (links.length !== 1 || ![link.label, label].includes(links[0].label)) review.push(name);
    else if (links[0].label !== label) {
      changes.push({ field: name, before: links[0].label, after: label });
      links[0].label = label;
      update.sections = sections;
    }
  }

  if (baseline.description && current.description !== target.description) {
    if (current.description !== baseline.description) review.push("description");
    else {
      changes.push({ field: "description", before: current.description, after: target.description });
      update.description = target.description;
    }
  }
  return { changes, review, update: changes.length ? update : undefined };
}
