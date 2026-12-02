# Private label bottle animation

The editable Blender scene, complete-scene MP4 and PNG and packed font licences live in `output/bottle-animation/`. The website renders the bottle, glass grain, glow and lettering from that scene. The gradient background and four callouts are website layers so their placement can adapt to the viewport.

## Regenerate the website assets

Run these commands from the repository root with Blender, FFmpeg with the libx264 encoder, and the project's npm dependencies installed.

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

The compact phone posters come from the 685 × 880 rectangle at (480, 78) in `bottle-open-1920.webp`. The poster generator exports 360-, 480- and 685-pixel AVIF and WebP files. Small screens up to 2× density receive the 480-pixel AVIF inline. The other phone sizes use responsive files. The phone keeps this poster visible until the first scroll.

Use `--mode preview` or `--mode draft` to render the complete original scene with background and callouts. `--mode build` prepares an edited scene from the original supplier file and requires Source Serif 4 and Lexend Deca in the scratch directory. The committed edited scene already contains the fonts.

## Browser behavior

The figure selects the smallest tier that covers its projected artwork width at the current pixel density. Each tier includes two silent H.264 clips. The small clip contains every fourth Blender pose, giving it 61 positions across the entire scroll. The complete clip contains all 241 poses. Both store the trimmed bottle at the selected resolution. Their filenames, sample stride and frame rate live in the same manifest as the lossless sheets. To rebuild only the clips from the committed sheets, run `node scripts/encode-private-label-motion.mjs`.

The player fetches the small clip as the hero approaches the viewport. It also fetches the complete clip on desktop, or on the first scroll on a phone. Each download runs independently of which pose the user requests. A paused video element seeks inside each downloaded file, including the first sample before the poster is hidden. The player finishes an in-flight seek before starting the next one and draws the current bottle and its four callouts in the same display callback. Where supported, the complete clip keeps up to 12 recently displayed native frames for immediate reversals, with a 24 MiB RGBA-equivalent cap. The drawing buffer restores glow coverage from the clip’s red channel. A WebGL fragment shader applies the matte when drawing. A 2D canvas can perform the same conversion on devices without WebGL. Desktop pins as the copy fades. Mobile scrolls in document flow.

After the pose settles for 350 ms, the player can replace it with the matching lossless WebP. It keeps up to two decoded detail sheets. A failed detail request leaves motion available. Either clip can carry the animation if the other fails. Clips load only while the page is visible, and any that stalled while it was hidden are requested again when it returns. When neither can play on a visible page, the hero releases its pin and shows the exploded still. Reduced motion uses that still immediately. The CMS exposes the marketing copy while the media, crops and camera projections stay fixed to the scene.

Run `node --import tsx --test lib/hero-frame-sequence.test.ts`, `npm run lint` and `npm run build`. In Chrome and Safari, start scrolling on a cold page before the full clip finishes. Check reversals, the transition to lossless detail, pin release, keyboard focus and live reduced-motion changes. Delay or block the complete clip to exercise the smaller clip independently.
