import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import { HeroFrameSequence, selectHeroTier, type HeroFrame, type HeroTier } from "./hero-frame-sequence.js";
import { openHeroClip, type HeroClip } from "./hero-motion-clip.js";

function tier(width: number): HeroTier {
  return {
    width, posesPerSheet: 4,
    clips: { fps: 30, stride: 12, overview: width + "/overview.mp4", complete: width + "/complete.mp4" },
    sheets: Array.from({ length: 61 }, (_, i) => ({
      file: width + "/" + i + ".webp", width: 100, height: 100,
      poses: Array.from({ length: 4 }, (_, j) => ({ left: i, top: j, x: j * 10, y: 1, width: 10, height: 20 })),
    })),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

function setup(t: TestContext) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const raf = new Map<number, FrameRequestCallback>();
  let id = 0;
  let clock = 0;
  const browserDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", { configurable: true, value: { timeline: { get currentTime() { return clock; } } } });
  const original = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] as const;
  globalThis.requestAnimationFrame = (cb) => { raf.set(++id, cb); return id; };
  globalThis.cancelAnimationFrame = (n) => { raf.delete(n); };
  const render = () => { clock += 16.7; const list = [...raf.values()]; raf.clear(); for (const cb of list) cb(clock); };
  const tick = async () => { await setImmediate(); render(); await setImmediate(); };
  const clips: { url: string; signal: AbortSignal; task: ReturnType<typeof deferred<HeroClip>> }[] = [];
  const sheets: { url: string; signal: AbortSignal; task: ReturnType<typeof deferred<ImageBitmap>> }[] = [];
  const paints: { index: number; frame: HeroFrame }[] = [];
  let errors = 0;
  const sequence = new HeroFrameSequence("/sheets", 241, tier(1920), (index, frame) => paints.push({ index, frame }),
    () => { errors++; sequence.dispose(); }, {
      clip: (url, _fps, signal) => { const task = deferred<HeroClip>(); clips.push({ url, signal, task }); return task.promise; },
      sheet: (url, _sheet, signal) => { const task = deferred<ImageBitmap>(); sheets.push({ url, signal, task }); return task.promise; },
    });
  const movie = (clip = 0, slow = false) => {
    const seeks: number[] = [], held: ReturnType<typeof deferred<void>>[] = [];
    const handle = { closed: 0, seeks, held };
    clips[clip].task.resolve({
      image: {} as HTMLVideoElement, close: () => { handle.closed++; },
      seek: (sample) => {
        seeks.push(sample);
        if (!slow) return Promise.resolve();
        const job = deferred<void>(); held.push(job); return job.promise;
      },
    });
    return handle;
  };
  t.after(() => {
    sequence.dispose();
    [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = original;
    if (browserDocument) Object.defineProperty(globalThis, "document", browserDocument);
    else Reflect.deleteProperty(globalThis, "document");
  });
  return { sequence, clips, sheets, paints, tick, movie, errors: () => errors, raf };
}

test("selects full-density artwork including the zoomed phone crop", () => {
  const tiers = [1280, 1920, 3200].map(tier);
  assert.equal(selectHeroTier(tiers, 634, 3), tiers[1]);
  assert.equal(selectHeroTier(tiers, 1600, 2), tiers[2]);
  assert.equal(selectHeroTier(tiers, 1000, 1), tiers[0]);
});

test("the opening pose performs a real seek and a recent reversal reuses its native frame", async (t) => {
  const times: number[] = [];
  let released = 0;
  class Video extends EventTarget {
    src = "";
    videoWidth = 682;
    videoHeight = 998;
    canPlayType() { return "probably"; }
    load() { if (this.src) queueMicrotask(() => this.dispatchEvent(new Event("loadeddata"))); }
    removeAttribute() { this.src = ""; }
    set currentTime(time: number) {
      times.push(time);
      queueMicrotask(() => this.dispatchEvent(new Event("seeked")));
    }
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  const previousFrame = Object.getOwnPropertyDescriptor(globalThis, "VideoFrame");
  Object.defineProperty(globalThis, "document", { configurable: true, value: { createElement: () => new Video() } });
  class Frame { close() { released++; } }
  Object.defineProperty(globalThis, "VideoFrame", { configurable: true, value: Frame });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "document", previous);
    else Reflect.deleteProperty(globalThis, "document");
    if (previousFrame) Object.defineProperty(globalThis, "VideoFrame", previousFrame);
    else Reflect.deleteProperty(globalThis, "VideoFrame");
  });
  t.mock.method(globalThis, "fetch", async () => new Response(new Blob()));
  const clip = await openHeroClip("/motion.mp4", 30, new AbortController().signal, "low", true);
  try {
    await clip.seek(0);
    await clip.seek(0);
    await clip.seek(4);
    await clip.seek(0);
    assert.ok(clip.image instanceof Frame);
    assert.deepEqual(times, [0.25 / 30, 4.25 / 30]);
  } finally { clip.close(); }
  assert.equal(released, 2);
});

test("an untouched phone primes once and leaves its poster on screen", async (t) => {
  const h = setup(t);
  h.sequence.prime(); h.sequence.request(74); h.sequence.prime();
  h.movie(); await h.tick(); t.mock.timers.tick(500);
  assert.equal(h.clips.length, 1); assert.equal(h.paints.length, 0); assert.equal(h.sheets.length, 0);
  h.sequence.setActive(true); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 72); assert.equal(h.paints.at(-1)?.frame.source, "overview");
  assert.equal(h.clips.length, 2);
});

test("a cold continuous gesture and reversal cannot cancel or restart either clip", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  for (const n of [0, 24, 60, 100, 180, 216, 120, 48, 94]) { h.sequence.request(n); await h.tick(); }
  assert.equal(h.clips.length, 2);
  assert.ok(h.clips.every((c) => !c.signal.aborted));
  h.movie(); await h.tick(); assert.equal(h.paints.at(-1)?.index, 96);
  h.sequence.request(36); await h.tick(); assert.equal(h.paints.at(-1)?.index, 36);
  h.sequence.request(117); h.movie(1); await h.tick(); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 117); assert.equal(h.paints.at(-1)?.frame.source, "motion");
  assert.equal(h.sheets.length, 0);
});

test("coalesces input while seeking, paints once per refresh, and ignores a stale reversal", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  const fine = h.movie(1, true); await h.tick();
  fine.held[0].resolve(); await h.tick();
  assert.deepEqual(h.paints.map((p) => p.index), [0]);
  h.sequence.request(200); h.sequence.request(220); h.sequence.request(12);
  assert.deepEqual(fine.seeks, [0, 200]);
  fine.held[1].resolve(); await h.tick();
  assert.deepEqual(h.paints.map((p) => p.index), [0]);
  assert.equal(fine.seeks.at(-1), 12);
  fine.held[2].resolve(); await h.tick();
  assert.deepEqual(h.paints.map((p) => p.index), [0, 12]);
  assert.equal(h.raf.size, 0);
});

test("fetches one lossless sheet only after settling and reuses it for nearby reversals", async (t) => {
  const h = setup(t); h.sequence.setActive(true); h.movie(1); await h.tick();
  for (const n of [50, 72, 100, 62, 61]) { h.sequence.request(n); await h.tick(); t.mock.timers.tick(40); }
  assert.equal(h.sheets.length, 0);
  t.mock.timers.tick(350); assert.equal(h.sheets.length, 1);
  h.sheets[0].task.resolve({ close() {} } as ImageBitmap); await h.tick();
  assert.equal(h.paints.at(-1)?.frame.crop.x, 10); assert.equal(h.paints.at(-1)?.frame.source, "lossless");
  h.sequence.request(63); h.sequence.request(62); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 62); assert.equal(h.paints.at(-1)?.frame.crop.x, 20);
  assert.equal(h.sheets.length, 1);
});

test("a missing detail or complete clip leaves the overview interactive", async (t) => {
  const h = setup(t); h.sequence.setActive(true); h.movie(); h.clips[1].task.reject(Error("network"));
  h.sequence.request(120); await h.tick(); t.mock.timers.tick(350);
  h.sheets[0].task.reject(Error("missing")); await h.tick();
  h.sequence.request(240); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 240); assert.equal(h.errors(), 0);
});

test("decoder failure falls back to the other clip and total failure releases the hero", async (t) => {
  const h = setup(t); h.sequence.setActive(true); const fine = h.movie(1, true); await h.tick();
  fine.held[0].reject(Error("seek failed")); await h.tick();
  assert.equal(fine.closed, 1); assert.equal(h.errors(), 0);
  h.clips[0].task.reject(Error("network")); await h.tick(); assert.equal(h.errors(), 1);
});

test("tier changes ignore late downloads and reacquire the current pose", async (t) => {
  const h = setup(t); h.sequence.setActive(true); h.sequence.request(55); h.movie(1); await h.tick();
  h.sequence.setTier(tier(3200));
  const obsolete = h.movie(0); h.movie(3); await h.tick();
  assert.equal(obsolete.closed, 1); assert.equal(h.paints.at(-1)?.index, 55);
  assert.equal(h.paints.at(-1)?.frame.sourceWidth, 3200);
});

test("visibility pauses paints without throwing away downloads and disposal closes resources", async (t) => {
  const h = setup(t); h.sequence.setActive(true); h.sequence.setActive(false);
  const quick = h.movie(), fine = h.movie(1); h.sequence.request(144); await h.tick();
  assert.equal(h.paints.length, 0); h.sequence.setActive(true); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 144); assert.equal(h.clips.length, 2);
  t.mock.timers.tick(350);
  h.sequence.dispose();
  const bitmap = {closed: 0, close() { this.closed++; } };
  h.sheets[0].task.resolve(bitmap as unknown as ImageBitmap); await h.tick();
  assert.equal(bitmap.closed, 1); assert.equal(quick.closed, 1); assert.equal(fine.closed, 1);
  assert.ok(h.clips.every((c) => c.signal.aborted));
});

test("clips that stalled while the page was hidden load again on return", async (t) => {
  const h = setup(t); h.sequence.setActive(true); h.sequence.setActive(false);
  h.clips[0].task.reject(Error("stalled")); h.clips[1].task.reject(Error("stalled")); await h.tick();
  assert.equal(h.errors(), 0);
  h.sequence.retry(); h.sequence.setActive(true); await h.tick();
  assert.equal(h.errors(), 0); assert.equal(h.clips.length, 4);
  h.movie(2); await h.tick();
  assert.equal(h.paints.at(-1)?.index, 0);
});
