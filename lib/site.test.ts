import assert from "node:assert/strict";
import test from "node:test";
import { alpacArticle } from "@/data/site-content";
import { createPageMetadata } from "@/lib/site";

test("another article sharing the ALPAC cover gets its JPEG and keeps its own alt text", () => {
  const cover = { ...alpacArticle.image, alt: "The cover selected for the website guide" };
  const metadata = createPageMetadata({ ...alpacArticle, path: "/blogs/website-guide", image: cover });
  const expected = [{ url: "/media/private-label/portfolio/alpac.jpg", width: 1080, height: 1080, alt: cover.alt }];

  assert.deepEqual(metadata.openGraph?.images, expected);
  assert.deepEqual(metadata.twitter?.images, expected);
});

test("replacing a cover in the CMS updates both previews to the selected image", () => {
  const cover = { src: "/api/media/file/new-cover.png", width: 900, height: 600, alt: "New cover" };
  const metadata = createPageMetadata({ ...alpacArticle, image: cover });
  const expected = [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }];

  assert.deepEqual(metadata.openGraph?.images, expected);
  assert.deepEqual(metadata.twitter?.images, expected);
});
