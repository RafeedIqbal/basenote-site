type Crop = { left: number; top: number; width: number; height: number; x: number; y: number };
type Sheet = { file: string; width: number; height: number; poses: Crop[] };
export type HeroTier = { width: number; posesPerSheet: number; sheets: Sheet[] };
export type HeroFrame = { image: ImageBitmap; crop: Crop; sourceWidth: number };

export function selectHeroTier(tiers: HeroTier[], artworkWidth: number, pixelRatio: number) {
  const required = artworkWidth * pixelRatio;
  return tiers.find((tier) => tier.width >= required) ?? tiers[tiers.length - 1];
}

export class HeroFrameSequence {
  private readonly decoded = new Map<number, ImageBitmap>();
  private readonly visited = new Set<number>();
  private readonly pending = new Map<number, AbortController>();
  private readonly failed = new Set<number>();
  private readonly idleWorkers: Worker[] = [];
  private workersAvailable = typeof Worker !== "undefined";
  private wanted: number[] = [];
  private recentTargets: number[] = [];
  private target = 0;
  private direction = 1;
  private stepsInDirection = 0;
  private shown: { index: number; frame: HeroFrame } | null = null;
  private active = false;
  private disposed = false;
  private paintId = 0;
  private needsLayout = false;

  constructor(
    private readonly basePath: string,
    private readonly count: number,
    private tier: HeroTier,
    private readonly onFrame: (index: number, frame: HeroFrame) => void,
    private readonly onError: () => void,
  ) {}

  private get sheetIndex() {
    return Math.floor(this.target / this.tier.posesPerSheet);
  }

  private get cacheBudget() {
    return (this.tier.width === 3200 ? 112 : 64) * 1024 * 1024;
  }

  request(index: number) {
    const next = Math.max(0, Math.min(this.count - 1, Math.round(index)));
    if (this.disposed || next === this.target) return;
    const distance = next - this.target;
    if (Math.sign(distance) !== this.direction || Math.abs(distance) > this.tier.posesPerSheet * 2) {
      this.recentTargets.length = 0;
    }
    this.recentTargets.push(next);
    if (this.recentTargets.length > 12) this.recentTargets.shift();
    const previousSheet = this.sheetIndex;
    this.target = next;
    if (previousSheet !== this.sheetIndex) {
      const step = this.sheetIndex - previousSheet;
      this.stepsInDirection = step === this.direction ? this.stepsInDirection + 1 : 1;
      this.direction = Math.sign(step);
      if (this.active) this.updateWindow();
    }
    if (!this.active) return;
    this.schedulePaint();
  }

  setActive(active: boolean) {
    if (this.disposed || active === this.active) return;
    this.active = active;
    if (active) {
      this.updateWindow();
      if (this.decoded.has(this.sheetIndex)) this.schedulePaint();
    } else {
      this.cancelPending();
    }
  }

  setTier(tier: HeroTier) {
    if (this.disposed || this.tier === tier) return;
    this.cancelPending();
    this.releaseWorkers();
    this.clearCache();
    this.recentTargets.length = 0;
    this.failed.clear();
    this.tier = tier;
    if (this.active) this.updateWindow();
    this.redraw();
  }

  redraw() {
    if (this.disposed) return;
    this.needsLayout = true;
    if (this.shown || this.decoded.has(this.sheetIndex)) this.schedulePaint();
  }

  private schedulePaint() {
    if (this.paintId || this.disposed) return;
    this.paintId = requestAnimationFrame(() => {
      this.paintId = 0;
      // If decoding trails a continuous gesture, an already requested pose may
      // finish first. A jump or reversal discards the previous gesture's targets.
      const index = this.decoded.has(this.sheetIndex) ? this.target : this.recentTargets.findLast((pose) =>
        (!this.shown || (pose - this.shown.index) * this.direction > 0)
        && this.decoded.has(Math.floor(pose / this.tier.posesPerSheet)));
      const sheet = index === undefined ? this.sheetIndex : Math.floor(index / this.tier.posesPerSheet);
      const image = this.decoded.get(sheet);
      if (this.active && index !== undefined && image && (this.shown?.index !== index || this.shown.frame.image !== image)) {
        const previous = this.shown?.frame.image;
        const crop = this.tier.sheets[sheet].poses[index % this.tier.posesPerSheet];
        this.shown = { index, frame: { image, crop, sourceWidth: this.tier.width } };
        this.visited.add(sheet);
        this.decoded.delete(sheet);
        this.decoded.set(sheet, image);
        this.onFrame(index, this.shown.frame);
        if (previous && previous !== image && ![...this.decoded.values()].includes(previous)) previous.close();
      } else if (this.needsLayout && this.shown) {
        this.onFrame(this.shown.index, this.shown.frame);
      }
      this.needsLayout = false;
      this.pump();
    });
  }

  private updateWindow() {
    const current = this.sheetIndex;
    const wanted: number[] = [];
    let bytes = 0;
    // The largest sheets take multiple refreshes to decode. Start one farther
    // ahead while the nearer ones are already in flight.
    let offsets = [0, 1, -1, 2, 3];
    if (this.stepsInDirection >= 2) {
      offsets = this.tier.width === 3200 ? [0, 3, 1, 4, 2, -1, 5, -2, 6] : [0, 1, -1, 2, 3, -2, 4];
    }
    for (const offset of offsets) {
      const index = current + this.direction * offset;
      const sheet = this.tier.sheets[index];
      if (!sheet) continue;
      const size = sheet.width * sheet.height * 4;
      if (offset && bytes + size > this.cacheBudget) continue;
      wanted.push(index);
      bytes += size;
    }
    this.wanted = wanted;
    for (const [index, controller] of this.pending) {
      if (!wanted.includes(index) && Math.abs(index - current) > 2 &&
          !this.recentTargets.some((pose) => Math.floor(pose / this.tier.posesPerSheet) === index)) {
        this.pending.delete(index);
        controller.abort();
      }
    }
    this.pump();
  }

  private reserve(index: number) {
    const bytes = (key: number) => this.tier.sheets[key].width * this.tier.sheets[key].height * 4;
    let total = bytes(index);
    for (const key of this.decoded.keys()) total += bytes(key);
    for (const key of this.pending.keys()) total += bytes(key);
    if (total <= this.cacheBudget) return true;

    // Prefer unused prefetches, then the least recently shown sheet. A short
    // reversal must not evict a recently drawn pose just to speculate ahead.
    const victims = [...this.decoded.keys()].filter((key) => !this.wanted.includes(key))
      .sort((a, b) => Number(this.visited.has(a)) - Number(this.visited.has(b)));
    for (const key of victims) {
      if (index !== this.sheetIndex && this.visited.has(key) && this.stepsInDirection < 4) continue;
      const bitmap = this.decoded.get(key)!;
      this.decoded.delete(key);
      this.visited.delete(key);
      if (bitmap !== this.shown?.frame.image) bitmap.close();
      total -= bytes(key);
      if (total <= this.cacheBudget) return true;
    }
    return false;
  }

  private pump() {
    if (!this.active || this.disposed) return;
    if (this.failed.has(this.sheetIndex)) {
      this.onError();
      return;
    }
    // Give a missing on-screen sheet the connection before starting new prefetches.
    const targets = this.decoded.has(this.sheetIndex) || this.stepsInDirection >= 2 ? this.wanted : [this.sheetIndex];
    for (const index of targets) {
      if (this.pending.size >= (this.tier.width === 3200 ? 4 : 3)) break;
      if (this.decoded.has(index) || this.pending.has(index) || this.failed.has(index)) continue;
      if (!this.reserve(index)) continue;
      const controller = new AbortController();
      this.pending.set(index, controller);
      void this.load(index, this.tier.sheets[index], controller);
    }
  }

  private async load(index: number, sheet: Sheet, controller: AbortController) {
    const { signal } = controller;
    let awaitingPaint = false;
    try {
      const response = await fetch(this.basePath + "/" + sheet.file, {
        signal, cache: "force-cache", priority: index === this.sheetIndex ? "high" : "low",
      });
      if (!response.ok) throw new Error("Hero sheet unavailable");
      const blob = await response.blob();
      if (signal.aborted) return;
      const image = await this.decodeSheet(blob, signal);
      if (signal.aborted) {
        image.close();
        return;
      }
      if (image.width !== sheet.width || image.height !== sheet.height) {
        image.close();
        throw new Error("Invalid hero sheet dimensions");
      }
      this.decoded.set(index, image);
      awaitingPaint = index !== this.sheetIndex && this.recentTargets.some((pose) => Math.floor(pose / this.tier.posesPerSheet) === index);
      if (index === this.sheetIndex || awaitingPaint) this.schedulePaint();
    } catch {
      if (!signal.aborted) this.failed.add(index);
    } finally {
      if (this.pending.get(index) === controller) {
        this.pending.delete(index);
        if (!awaitingPaint) this.pump();
      }
    }
  }

  private async decodeSheet(blob: Blob, signal: AbortSignal): Promise<ImageBitmap> {
    if (this.tier.width !== 3200 || !this.workersAvailable) return createImageBitmap(blob);
    try {
      return await new Promise<ImageBitmap>((resolve, reject) => {
        const worker = this.idleWorkers.pop() ?? new Worker(new URL("./hero-sheet.worker.ts", import.meta.url));
        const cleanup = () => {
          signal.removeEventListener("abort", fail);
          worker.onmessage = null;
          worker.onerror = null;
        };
        const fail = () => {
          cleanup();
          worker.terminate();
          reject(new Error("Hero sheet worker stopped"));
        };
        worker.onmessage = ({ data }: MessageEvent<ImageBitmap | null>) => {
          if (!data) {
            fail();
            return;
          }
          cleanup();
          this.idleWorkers.push(worker);
          resolve(data);
        };
        worker.onerror = fail;
        signal.addEventListener("abort", fail, { once: true });
        try {
          worker.postMessage(blob);
        } catch {
          fail();
        }
      });
    } catch (error) {
      if (signal.aborted) throw error;
      this.workersAvailable = false;
      this.releaseWorkers();
      return createImageBitmap(blob);
    }
  }

  private releaseWorkers() {
    for (const worker of this.idleWorkers) worker.terminate();
    this.idleWorkers.length = 0;
  }

  private cancelPending() {
    for (const controller of this.pending.values()) controller.abort();
    this.pending.clear();
  }

  private clearCache() {
    for (const image of this.decoded.values()) {
      if (image !== this.shown?.frame.image) image.close();
    }
    this.decoded.clear();
    this.visited.clear();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.paintId);
    this.cancelPending();
    this.releaseWorkers();
    this.clearCache();
    this.shown?.frame.image.close();
    this.shown = null;
  }
}
