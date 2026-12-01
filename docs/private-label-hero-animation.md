# Private label bottle animation

The editable Blender scene, complete-scene MP4 and PNG and packed font licences live in `output/bottle-animation/`. The website renders the bottle, glass grain, glow and lettering from that scene. The gradient background and four callouts are website layers so their placement can adapt to the viewport.

## Regenerate the website assets

Run these commands from the repository root with Blender and the project's npm dependencies installed.

```sh
blender --background --disable-autoexec \
  "output/bottle-animation/Basenote Bottle Animation.blend" \
  --python-exit-code 1 --python scripts/prepare-private-label-hero.py -- --mode frames
node scripts/encode-private-label-hero.mjs
node scripts/generate-private-label-posters.mjs
```

Blender renders 3200 × 1800 RGB PNG masters and writes normalized anchor and crop-center coordinates in `/private/tmp/basenote-bottle-work/masters-3200/`. Animation frames 2 through 242 evaluate the original scene at times 1, 1.5, 2, through 121. The 121 original poses occupy the even website indices. The website hides the scene's background and callout collections and uses the authored camera, materials and compositor.

The renderer skips existing PNGs to resume an interrupted run. For an edited scene, use a fresh directory with `--mode frames --output /path/to/masters`, then pass that directory to the Node encoder. The encoder derives each tier's uncompressed RGBA reference from the master, recovering the existing glow coverage from the black render. It resizes once for the smaller tiers. Each sheet trims transparent margins and includes a gutter around each crop. Before publishing the manifest, the encoder decodes every written WebP, reconstructs the full canvas for every pose and checks all RGBA bytes against the reference.

The outputs are the closed and exploded lossless posters at each density, content-hashed sheets under `public/media/private-label/hero/sheets/`, and `data/private-label-hero-motion.json`. The manifest records the source dimensions, all 241 sets of anchors and mobile centers, the crop and atlas offsets, and the sheet dimensions and filenames. The 1280- and 1920-pixel tiers carry up to four poses per sheet. The 3200-pixel tier carries up to two to limit decode memory. When replacing artwork, remove superseded hashed sheets after verifying the new manifest.

The compact phone posters come from the 685 × 880 rectangle at (480, 78) in `bottle-open-1920.webp`. The poster generator exports 360-, 480- and 685-pixel AVIF and WebP files. Small screens up to 2× density receive the 480-pixel AVIF inline. The other phone sizes use responsive files, and the sheets start loading on the first scroll.

Use `--mode preview` or `--mode draft` to render the complete original scene with background and callouts. `--mode build` prepares an edited scene from the original supplier file and requires Source Serif 4 and Lexend Deca in the scratch directory. The committed edited scene already contains the fonts.

## Browser behavior

The figure selects the smallest available tier that covers its projected artwork width at the current device pixel ratio. Scroll selects the nearest authored pose. The loader gives the first sheet and distant jumps priority. During continuous scrolling it prefetches in the direction of travel and keeps recently shown sheets for reversal. The 3200-pixel tier decodes in up to four browser workers. Decoded sheets and reservations share a 64 MiB budget at 1280 and 1920 pixels, or 112 MiB at 3200 pixels. The last displayed sheet can stay alive during a cold jump or density change. In-flight browser decoding and the bottle-sized canvas also use memory.

A single animation-frame callback paints the bottle and projects its SVG leaders and HTML labels from the same pose. During a continuous gesture it can show the newest requested pose that has finished decoding. A cold jump holds the last sharp pose until the requested sheet is ready. A required sheet failure releases the pin and reveals the exploded poster with all callouts. Desktop pins as the copy fades. Mobile scrubs in document flow. Reduced motion uses the exploded still immediately. The responsive poster loader serves the generated WebPs directly. The CMS exposes the marketing copy while the media, crop coordinates and projections stay fixed to the scene.

Run `node --import tsx --test lib/hero-frame-sequence.test.ts`, `npm run lint` and `npm run build`. In browsers, check forward and reverse scrubbing, cold jumps, physical pixel density changes, pin release, keyboard focus, hash navigation, required-sheet failure and initial and live reduced motion.
