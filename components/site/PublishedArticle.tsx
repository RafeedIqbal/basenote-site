import { notFound } from "next/navigation";
import { findArticle, isDraftPreview } from "@/lib/cms/public";
import { createPageMetadata } from "@/lib/site";
import JournalArticlePage from "./JournalArticlePage";

type Params = Promise<{ slug: string }>;
export function articleRoute(section: "blogs" | "case-studies") {
  async function read(params: Params) {
    const { slug } = await params;
    return await findArticle("/" + section + "/" + slug) ?? notFound();
  }
  return {
    metadata: async ({ params }: { params: Params }) => {
      const result = createPageMetadata(await read(params));
      return await isDraftPreview() ? { ...result, robots: { index: false, follow: false } } : result;
    },
    page: async ({ params }: { params: Params }) => <JournalArticlePage article={await read(params)} />
  };
}
