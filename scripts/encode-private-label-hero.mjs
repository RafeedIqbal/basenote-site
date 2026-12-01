import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { encodeMotionClips } from "./encode-private-label-motion.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.resolve(process.argv[2] ?? "/private/tmp/basenote-bottle-work/masters-3200");
const destination = path.join(root, "public/media/private-label/hero");
const webp = { lossless: true, exact: true, effort: 4 };
const motion = JSON.parse(await readFile(path.join(source, "motion.json"), "utf8"));
const count = motion.frames.length;
const files = (await readdir(source)).filter((name) => /^pose-\d{4}\.png$/.test(name)).sort();
if (motion.width !== 3200 || motion.height !== 1800 || count !== 241 || files.length !== count ||
    files.some((name, index) => name !== "pose-" + String(index + 2).padStart(4, "0") + ".png")) {
  throw new Error("Expected 241 camera samples and complete 3200px Blender renders pose-0002 through pose-0242.");
}

async function makeReference(index, width) {
  const input = sharp(path.join(source, files[index]));
  const metadata = await input.metadata();
  if (metadata.width !== motion.width || metadata.height !== motion.height) throw new Error("Incorrect master size: " + files[index]);
  const { data, info } = await input.resize({ width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  let xmin = width, ymin = info.height, xmax = -1, ymax = -1;
  // Preserve the black-render glow's original coverage and low-alpha colours.
  // The spatial resample is the only filter. The 3200px tier is native size.
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = y * width + x;
      const p = pixel * info.channels;
      const a = Math.max(data[p], data[p + 1], data[p + 2]);
      if (a <= 6) continue;
      const out = pixel * 4;
      rgba[out + 3] = Math.round((a - 6) * 255 / 249);
      rgba[out] = a < 20 ? 255 : Math.round(data[p] * 255 / a);
      rgba[out + 1] = a < 20 ? 173 : Math.round(data[p + 1] * 255 / a);
      rgba[out + 2] = a < 20 ? 104 : Math.round(data[p + 2] * 255 / a);
      xmin = Math.min(xmin, x); xmax = Math.max(xmax, x);
      ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
    }
  }
  if (xmax < 0) throw new Error("Empty bottle render: " + files[index]);
  return { rgba, width, height: info.height, crop: { left: xmin, top: ymin, width: xmax - xmin + 1, height: ymax - ymin + 1 } };
}

function copyRect(input, stride, left, top, output, outputStride, x, y, width, height) {
  for (let row = 0; row < height; row++) {
    const start = ((top + row) * stride + left) * 4;
    input.copy(output, ((y + row) * outputStride + x) * 4, start, start + width * 4);
  }
}

async function encodeSheet(tier, start, references) {
  // A transparent gutter keeps adjacent poses out of the canvas's sampling footprint.
  const slotWidth = Math.max(...references.map((ref) => ref.crop.width)) + 2;
  const slotHeight = Math.max(...references.map((ref) => ref.crop.height)) + 2;
  const columns = Math.min(2, references.length);
  const width = slotWidth * columns;
  const height = slotHeight * Math.ceil(references.length / columns);
  const pixels = Buffer.alloc(width * height * 4);
  const poses = references.map(({ rgba, width: stride, crop }, i) => {
    const x = (i % columns) * slotWidth + 1;
    const y = Math.floor(i / columns) * slotHeight + 1;
    copyRect(rgba, stride, crop.left, crop.top, pixels, width, x, y, crop.width, crop.height);
    return { ...crop, x, y };
  });
  const encoded = await sharp(pixels, { raw: { width, height, channels: 4 } }).webp(webp).toBuffer();
  const hash = createHash("sha256").update(encoded).digest("hex").slice(0, 12);
  const file = String(tier) + "/" + String(start).padStart(3, "0") + "-" + hash + ".webp";
  const target = path.join(destination, "sheets", file);
  await writeFile(target, encoded);
  // Decode the actual deliverable and reconstruct the entire source canvas,
  // including transparent pixels outside each crop. Compare every RGBA byte.
  const decoded = await sharp(target).ensureAlpha().raw().toBuffer();
  for (const [i, pose] of poses.entries()) {
    const ref = references[i];
    const restored = Buffer.alloc(ref.rgba.length);
    copyRect(decoded, width, pose.x, pose.y, restored, ref.width, pose.left, pose.top, pose.width, pose.height);
    if (!restored.equals(ref.rgba)) throw new Error("Pixel mismatch in " + file + " at pose " + (start + i));
  }
  return { file, width, height, poses };
}

const tiers = [];
for (const width of [1280, 1920, 3200]) {
  // Use pairs on the densest displays to bound single-sheet decode memory.
  const posesPerSheet = width === 3200 ? 2 : 4;
  await mkdir(path.join(destination, "sheets", String(width)), { recursive: true });
  const sheets = [];
  for (let start = 0; start < count; start += posesPerSheet) {
    const references = [];
    for (let i = start; i < Math.min(count, start + posesPerSheet); i++) {
      const ref = await makeReference(i, width);
      references.push(ref);
      if (i === 0 || i === count - 1) {
        const suffix = width === motion.width ? "" : "-" + width;
        const poster = path.join(destination, "bottle-" + (i === 0 ? "closed" : "open") + suffix + ".webp");
        await sharp(ref.rgba, { raw: { width, height: ref.height, channels: 4 } }).webp(webp).toFile(poster);
        if (!(await sharp(poster).ensureAlpha().raw().toBuffer()).equals(ref.rgba)) throw new Error("Pixel mismatch in " + poster);
      }
    }
    sheets.push(await encodeSheet(width, start, references));
  }
  const tier = { width, posesPerSheet, sheets };
  tier.clips = await encodeMotionClips(tier, path.join(destination, "sheets"));
  tiers.push(tier);
  console.log(width + "px: verified all " + count + " poses in " + sheets.length + " lossless sheets.");
}
const manifest = path.join(root, "data/private-label-hero-motion.json");
await writeFile(manifest + ".tmp", JSON.stringify({ ...motion, tiers }) + "\n");
await rename(manifest + ".tmp", manifest);
