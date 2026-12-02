import { openHeroClip, type HeroClip } from "./hero-motion-clip";

type Crop = { left: number; top: number; width: number; height: number; x: number; y: number };
type Sheet = { file: string; width: number; height: number; poses: Crop[] };
type ClipKind = "overview" | "complete";
export type HeroTier = {
  width: number; posesPerSheet: number; sheets: Sheet[];
  clips: { fps: number; stride: number; overview: string; complete: string };
};
export type HeroFrame = {
  image: HTMLVideoElement | ImageBitmap | VideoFrame; crop: Crop; sourceWidth: number; source: "overview" | "motion" | "lossless";
};

export function selectHeroTier<T extends { width: number }>(tiers: T[], artworkWidth: number, pixelRatio: number) {
  return tiers.find((tier) => tier.width >= artworkWidth * pixelRatio) ?? tiers[tiers.length - 1];
}

async function openSheet(url: string, sheet: Sheet, signal: AbortSignal) {
  const response = await fetch(url, { signal, cache: "force-cache", priority: "low" });
  if (!response.ok) throw new Error("Bottle detail unavailable");
  const image = await createImageBitmap(await response.blob(), { premultiplyAlpha: "premultiply" });
  if (image.width !== sheet.width || image.height !== sheet.height || signal.aborted) {
    image.close();
    throw new Error("Bottle detail expired");
  }
  return image;
}

const media = { clip: openHeroClip, sheet: openSheet };

export class HeroFrameSequence {
  private lifetime = new AbortController();
  private readonly clips = new Map<ClipKind, HeroClip>();
  private readonly loading = new Set<ClipKind>();
  private readonly failed = new Set<ClipKind>();
  private readonly detail = new Map<number, ImageBitmap>();
  private detailTimer?: ReturnType<typeof setTimeout>;
  private detailRequest?: { index: number; controller: AbortController };
  private readonly failedDetail = new Set<number>();
  private seeking?: HeroClip;
  private ready?: { index: number; clip: HeroClip; kind: ClipKind };
  private shown?: { index: number; source: HeroFrame["source"]; width: number };
  private target = 0;
  private paintId = 0;
  private lastPaintTick: CSSNumberish | null = null;
  private active = false;
  private primed = false;
  private moved = false;
  private settled = false;
  private needsLayout = false;
  private disposed = false;

  constructor(
    private readonly basePath: string,
    private readonly count: number,
    private tier: HeroTier,
    private readonly onFrame: (index: number, frame: HeroFrame) => void,
    private readonly onError: () => void,
    private readonly load = media,
  ) {}

  // A phone can preload the small overview while its compact poster is still visible.
  prime() {
    if (this.disposed) return;
    this.primed = true;
    this.loadClip("overview");
  }

  setActive(active: boolean) {
    if (this.disposed || active === this.active) return;
    this.active = active;
    if (active) {
      if (this.failed.size === 2) { this.onError(); return; }
      this.prime();
      this.loadClip("complete");
      this.drive();
      this.waitForStill();
    } else {
      clearTimeout(this.detailTimer);
      this.stopDetail();
      cancelAnimationFrame(this.paintId);
      this.paintId = 0;
    }
  }

  // A hidden tab can stall decoding past a clip's deadline. Forget those
  // failures when the page returns so the bottle gets a fresh attempt.
  retry() {
    if (this.disposed) return;
    this.failed.clear();
    this.failedDetail.clear();
    if (this.primed) this.prime();
    if (this.active) {
      this.loadClip("complete");
      this.drive();
    }
  }

  setTier(tier: HeroTier) {
    if (this.disposed || tier === this.tier) return;
    this.release();
    this.lifetime = new AbortController();
    this.tier = tier;
    this.needsLayout = true;
    if (this.primed) this.prime();
    if (this.active) {
      this.loadClip("complete");
      this.waitForStill();
    }
  }

  request(index: number) {
    const next = Math.max(0, Math.min(this.count - 1, Math.round(index)));
    if (this.disposed || next === this.target) return;
    this.target = next;
    this.moved = true;
    if (this.detailRequest && this.detailRequest.index !== this.sheetIndex) this.stopDetail();
    this.waitForStill();
    this.drive();
  }

  redraw() {
    this.needsLayout = true;
    this.drive();
  }

  private get sheetIndex() { return Math.floor(this.target / this.tier.posesPerSheet); }

  private loadClip(kind: ClipKind) {
    if (this.loading.has(kind) || this.clips.has(kind) || this.failed.has(kind)) return;
    const generation = this.lifetime.signal;
    const controller = new AbortController();
    const stop = () => controller.abort();
    const deadline = setTimeout(stop, kind === "overview" ? 20000 : 60000);
    generation.addEventListener("abort", stop, { once: true });
    this.loading.add(kind);
    void this.load.clip(this.basePath + "/" + this.tier.clips[kind], this.tier.clips.fps, controller.signal,
      kind === "overview" ? "high" : "low", kind === "complete").then((clip) => {
      if (generation.aborted || controller.signal.aborted) {
        clip.close();
        if (!generation.aborted) this.failClip(kind);
        return;
      }
      this.clips.set(kind, clip);
      this.drive();
      this.loadDetail();
    }, () => {
      if (!generation.aborted) this.failClip(kind);
    }).finally(() => {
      clearTimeout(deadline);
      if (!generation.aborted) this.loading.delete(kind);
      // Keep the generation listener for seeks on a loaded clip until teardown.
      if (!this.clips.has(kind) || generation.aborted) generation.removeEventListener("abort", stop);
    });
  }

  private failClip(kind: ClipKind) {
    this.failed.add(kind);
    this.clips.get(kind)?.close();
    this.clips.delete(kind);
    if (this.ready?.kind === kind) this.ready = undefined;
    if (this.failed.size === 2 && this.active) this.onError();
    else {
      this.drive();
      this.loadDetail();
    }
  }

  private drive() {
    if (this.disposed || !this.active || this.paintId) return;
    if (this.detail.has(this.sheetIndex)) {
      if (this.shouldPaint(this.target, "lossless")) this.schedulePaint();
      return;
    }
    const kind = this.clips.has("complete") ? "complete" : "overview";
    const clip = this.clips.get(kind);
    if (!clip || this.seeking) return;
    const stride = kind === "complete" ? 1 : this.tier.clips.stride;
    const sample = Math.round(this.target / stride);
    const index = Math.min(this.count - 1, sample * stride);
    if (this.ready?.clip === clip && this.ready.index === index) {
      if (this.canPresent(index) && this.shouldPaint(index, kind === "complete" ? "motion" : "overview")) this.schedulePaint();
      return;
    }
    this.seeking = clip;
    const signal = this.lifetime.signal;
    void clip.seek(sample).then(() => {
      if (signal.aborted) return;
      this.seeking = undefined;
      this.ready = { index, clip, kind };
      if (this.active) this.schedulePaint();
    }, () => {
      if (signal.aborted) return;
      this.seeking = undefined;
      this.failClip(kind);
    });
  }

  private shouldPaint(index: number, source: HeroFrame["source"]) {
    return this.needsLayout || this.shown?.index !== index || this.shown.source !== source || this.shown.width !== this.tier.width;
  }

  private canPresent(index: number) {
    return !this.shown || Math.abs(index - this.target) <= Math.abs(this.shown.index - this.target);
  }

  private schedulePaint() {
    if (this.paintId) return;
    // A seek often completes just after a refresh. Draw immediately if this
    // display interval is unused, so decoding doesn't add a whole frame of lag.
    const tick = document.timeline.currentTime;
    if (tick !== null && tick !== this.lastPaintTick) {
      this.lastPaintTick = tick;
      this.present();
      return;
    }
    this.paintId = requestAnimationFrame(() => {
      this.paintId = 0;
      if (!this.active || this.disposed) return;
      this.lastPaintTick = document.timeline.currentTime;
      this.present();
    });
  }

  private present() {
    const still = this.detail.get(this.sheetIndex);
    const ready = this.ready;
    if (still) {
      this.paint(this.target, still, "lossless");
    } else if (ready && this.canPresent(ready.index)) {
      // Keep the closer visible pose when an earlier seek finishes after a reversal.
      this.paint(ready.index, ready.clip.image, ready.kind === "complete" ? "motion" : "overview");
    }
    this.drive();
  }

  private paint(index: number, image: HeroFrame["image"], source: HeroFrame["source"]) {
    if (!this.shouldPaint(index, source)) return;
    const perSheet = this.tier.posesPerSheet;
    const crop = this.tier.sheets[Math.floor(index / perSheet)].poses[index % perSheet];
    this.onFrame(index, { image, crop: source === "lossless" ? crop : { ...crop, x: 0, y: 0 }, sourceWidth: this.tier.width, source });
    this.shown = { index, source, width: this.tier.width };
    this.needsLayout = false;
  }

  private waitForStill() {
    clearTimeout(this.detailTimer);
    this.settled = false;
    if (this.active && this.moved) this.detailTimer = setTimeout(() => {
      this.settled = true;
      this.loadDetail();
    }, 350);
  }

  private loadDetail() {
    const index = this.sheetIndex;
    if (!this.active || !this.settled || this.disposed || this.detail.has(index) || this.detailRequest ||
        this.failedDetail.has(index) || (!this.clips.has("complete") && !this.failed.has("complete"))) return;
    const controller = new AbortController();
    const sheet = this.tier.sheets[index];
    this.detailRequest = { index, controller };
    void this.load.sheet(this.basePath + "/" + sheet.file, sheet, controller.signal).then((image) => {
      if (controller.signal.aborted) { image.close(); return; }
      this.detail.set(index, image);
      if (this.detail.size > 2) {
        const oldest = this.detail.keys().next().value!;
        this.detail.get(oldest)!.close();
        this.detail.delete(oldest);
      }
      this.drive();
    }, () => {
      if (!controller.signal.aborted) this.failedDetail.add(index);
    }).finally(() => {
      if (this.detailRequest?.controller === controller) this.detailRequest = undefined;
    });
  }

  private stopDetail() {
    this.detailRequest?.controller.abort();
    this.detailRequest = undefined;
  }

  private release() {
    this.lifetime.abort();
    clearTimeout(this.detailTimer);
    this.stopDetail();
    cancelAnimationFrame(this.paintId);
    this.paintId = 0;
    for (const clip of this.clips.values()) clip.close();
    for (const image of this.detail.values()) image.close();
    this.clips.clear();
    this.detail.clear();
    this.loading.clear();
    this.failed.clear();
    this.failedDetail.clear();
    this.ready = undefined;
    this.seeking = undefined;
  }

  dispose() {
    this.disposed = true;
    this.release();
  }
}
