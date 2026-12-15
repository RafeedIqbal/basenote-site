import { publicArticles, sitemapPages } from "@/lib/cms/public";
import { createLlmsText } from "@/data/llms";

export const dynamic = "force-dynamic";

export async function GET() {
  const [pages, articles] = await Promise.all([sitemapPages(), publicArticles()]);
  return new Response(createLlmsText([...pages, ...articles]), {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}
