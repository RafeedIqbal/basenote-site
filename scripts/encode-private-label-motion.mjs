import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const fps = 30;
const stride = 4;

function encoder(file, width, height, quality, keyInterval) {
  const proc = spawn("ffmpeg", [
    "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", `${width}x${height}`,
    "-framerate", String(fps), "-i", "pipe:0", "-an", "-c:v", "libx264", "-preset", "fast", "-threads", "4",
    "-crf", String(quality), "-g", String(keyInterval), "-keyint_min", String(keyInterval), "-sc_threshold", "0",
    "-bf", "0", "-vf", "scale=out_color_matrix=bt709", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
    "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", "-movflags", "+faststart", file,
  ], { stdio: ["pipe", "ignore", "inherit"] });
  // Report an encoder failure even when it exits before the final write.
  const finished = once(proc, "close").then(([code]) => {
    if (code !== 0) throw new Error(`FFmpeg exited with ${code}`);
  });
  void finished.catch(() => {});
  proc.stdin.on("error", () => {}); // The pending write reports a broken pipe to its caller.
  return { proc, finished, write: (frame) => new Promise((resolve, reject) => {
    proc.stdin.write(frame, (err) => err ? reject(err) : resolve());
  }) };
}

export async function encodeMotionClips(tier, sheetDir) {
  const poses = tier.sheets.flatMap((sheet) => sheet.poses);
  const even = (n) => Math.ceil(n / 2) * 2;
  const width = even(Math.max(...poses.map((p) => p.width)));
  const height = even(Math.max(...poses.map((p) => p.height)));
  const scratch = await mkdtemp(path.join(tmpdir(), "basenote-motion-"));
  const files = ["overview.mp4", "complete.mp4"].map((file) => path.join(scratch, file));
  const encoders = [encoder(files[0], width, height, 25, 16), encoder(files[1], width, height, 21, 12)];
  try {
    let index = 0;
    for (const sheet of tier.sheets) {
      // The authored red channel carries glow coverage. Matting on black also
      // keeps transparent margins inexpensive for the motion codec.
      const { data, info } = await sharp(path.join(sheetDir, sheet.file))
        .flatten({ background: "#000" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const p of sheet.poses) {
        const frame = Buffer.alloc(width * height * 3);
        for (let y = 0; y < p.height; y++) {
          const start = ((p.y + y) * info.width + p.x) * 3;
          data.copy(frame, y * width * 3, start, start + p.width * 3);
        }
        await encoders[1].write(frame);
        if (index % stride === 0 || index === poses.length - 1) await encoders[0].write(frame);
        index++;
      }
    }
    for (const { proc } of encoders) proc.stdin.end();
    await Promise.all(encoders.map((e) => e.finished));
    const [overview, complete] = await Promise.all(files.map(async (file) => {
      const bytes = await readFile(file);
      const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
      const name = `${tier.width}/${path.basename(file, ".mp4")}-${hash}.mp4`;
      await writeFile(path.join(sheetDir, name), bytes);
      return name;
    }));
    return { fps, stride, overview, complete };
  } finally {
    for (const { proc } of encoders) if (proc.exitCode === null) proc.kill();
    await rm(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const manifest = path.join(root, "data/private-label-hero-motion.json");
  const motion = JSON.parse(await readFile(manifest, "utf8"));
  for (const tier of motion.tiers) {
    tier.clips = await encodeMotionClips(tier, path.join(root, "public/media/private-label/hero/sheets"));
  }
  await writeFile(manifest + ".tmp", JSON.stringify(motion) + "\n");
  await rename(manifest + ".tmp", manifest);
}
