import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const directory = new URL("../public/media/private-label/hero/", import.meta.url);
const source = new URL("bottle-open-1920.webp", directory);
const crop = { left: 480, top: 78, width: 685, height: 880 };

for (const width of [360, 480, 685]) {
  const image = sharp(fileURLToPath(source)).extract(crop).resize({ width });
  const avif = await image.clone().avif({ quality: width === 480 ? 40 : 43, effort: 6, chromaSubsampling: "4:2:0" }).toBuffer();
  await writeFile(new URL(`bottle-open-mobile-${width}.avif`, directory), avif);
  await image.webp({ quality: width === 480 ? 76 : 78, effort: 6, alphaQuality: 92 })
    .toFile(fileURLToPath(new URL(`bottle-open-mobile-${width}.webp`, directory)));
  if (width === 480) {
    const data = "data:image/avif;base64," + avif.toString("base64");
    await writeFile(new URL("../data/private-label-mobile-poster.json", import.meta.url), JSON.stringify(data) + "\n");
  }
}
