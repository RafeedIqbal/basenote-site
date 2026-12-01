import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import { HeroFrameSequence, selectHeroTier, type HeroFrame, type HeroTier } from "./hero-frame-sequence.js";

const count = 241;
function makeTier(width: number, posesPerSheet: number, sheetSize = 100): HeroTier {
  const sheets = Array.from({ length: Math.ceil(count / posesPerSheet) }, (_, i) => ({
    file: width + "/" + i + ".webp", width: sheetSize, height: sheetSize,
    poses: Array.from({ length: Math.min(posesPerSheet, count - i * posesPerSheet) }, (_, j) => ({
      left: i, top: j, x: j * 10, y: 0, width: 8, height: 8,
    })),
  }));
  return { width, posesPerSheet, sheets };
}

function setup(t: TestContext, size = 100) {
  const tiers = [makeTier(1280, 4, size), makeTier(1920, 4, size), makeTier(3200, 2, size)];
  const pending: { key: string; signal: AbortSignal; resolve: (response: Response) => void }[] = [];
  const bitmaps: { key: string; closed: number }[] = [];
  const paints: { index: number; frame: HeroFrame }[] = [];
  const callbacks = new Map<number, FrameRequestCallback>();
  const original = {
    fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap,
    requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame,
  };
  let nextRaf = 0;
  let blocked = "";
  let release: (() => void) | undefined;
  let errors = 0;
  globalThis.fetch = (async (url, init) => {
    const key = String(url).replace("/sheets/", "");
    return new Promise<Response>((resolve) => pending.push({ key, signal: init!.signal as AbortSignal, resolve }));
  }) as typeof fetch;
  globalThis.createImageBitmap = (async (blob: Blob) => {
    const key = await blob.text();
    if (key === blocked) await new Promise<void>((done) => { release = done; });
    const bitmap = { key, closed: 0 };
    bitmaps.push(bitmap);
    return { width: size, height: size, close: () => bitmap.closed++ };
  }) as typeof createImageBitmap;
  globalThis.requestAnimationFrame = (cb) => { callbacks.set(++nextRaf, cb); return nextRaf; };
  globalThis.cancelAnimationFrame = (id) => { callbacks.delete(id); };
  const sequence = new HeroFrameSequence("/sheets", count, tiers[0], (index, frame) => paints.push({ index, frame }),
    () => { errors++; sequence.dispose(); });
  t.after(() => { sequence.dispose(); Object.assign(globalThis, original); });
  const respond = async (key: string, status = 200) => {
    const i = pending.findIndex((request) => request.key === key && !request.signal.aborted);
    assert.ok(i >= 0, "Expected a live request for " + key);
    pending.splice(i, 1)[0].resolve(new Response(key, { status }));
    await setImmediate();
  };
  const tick = () => {
    const requests = [...callbacks.values()];
    callbacks.clear();
    for (const draw of requests) draw(16.7);
  };
  return { tiers, sequence, pending, bitmaps, paints, tick, respond, errors: () => errors,
    block: (key: string) => { blocked = key; }, release: () => { assert.ok(release); release(); } };
}

test("density selection covers the projected artwork, including the zoomed mobile crop", () => {
  const tiers = [makeTier(1280, 4), makeTier(1920, 4), makeTier(3200, 2)];
  assert.equal(selectHeroTier(tiers, 1280, 1), tiers[0]);
  assert.equal(selectHeroTier(tiers, 634, 3), tiers[1]);
  assert.equal(selectHeroTier(tiers, 1440, 2), tiers[2]);
  assert.equal(selectHeroTier(tiers, 1600, 3), tiers[2]);
});

test("whole poses from a decoded sheet paint once per refresh in either direction", async (t) => {
  const h = setup(t);
  h.sequence.request(40.1);
  assert.equal(h.pending.length, 0);
  h.sequence.setActive(true);
  assert.deepEqual(h.pending.map((r) => r.key), ["1280/10.webp"]);
  await h.respond("1280/10.webp");
  assert.ok(h.pending.some((r) => r.key === "1280/11.webp"));
  assert.equal(h.paints.length, 0);
  h.sequence.request(41.1);
  h.sequence.request(41.5);
  h.tick();
  assert.equal(h.paints.length, 1);
  assert.deepEqual(h.paints[0].frame.crop, h.tiers[0].sheets[10].poses[2]);
  h.sequence.request(42.24);
  h.tick();
  assert.equal(h.paints.length, 1);
  h.sequence.request(40.49);
  h.tick();
  assert.deepEqual(h.paints.map((p) => p.index), [42, 40]);
  assert.equal(h.paints[0].frame.image, h.paints[1].frame.image);
});

test("a cold jump holds the sharp frame, aborts distant work and selects the latest target", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  await h.respond("1280/0.webp");
  h.tick();
  const stale = h.pending.find((r) => r.key === "1280/1.webp")!;
  h.sequence.request(500);
  assert.ok(stale.signal.aborted);
  assert.deepEqual(h.pending.filter((r) => !r.signal.aborted).map((r) => r.key), ["1280/60.webp"]);
  stale.resolve(new Response(stale.key));
  await setImmediate();
  h.tick();
  assert.deepEqual(h.paints.map((p) => p.index), [0]);
  await h.respond("1280/60.webp");
  h.tick();
  assert.equal(h.paints.at(-1)?.index, 240);
  h.sequence.request(-10);
  h.tick();
  assert.equal(h.paints.at(-1)?.index, 0);
  assert.equal(h.bitmaps.filter((b) => b.key === "1280/0.webp").length, 1);
});

test("a density change retains a drawable old pose until its new tier is ready", async (t) => {
  const h = setup(t);
  h.sequence.request(48);
  h.sequence.setActive(true);
  await h.respond("1280/12.webp");
  h.tick();
  h.sequence.setTier(h.tiers[2]);
  h.tick();
  assert.equal(h.paints.at(-1)?.frame.sourceWidth, 1280);
  assert.equal(h.bitmaps[0].closed, 0);
  await h.respond("3200/24.webp");
  h.tick();
  assert.equal(h.paints.at(-1)?.frame.sourceWidth, 3200);
  assert.equal(h.bitmaps[0].closed, 1);
});

test("a late sheet can advance a continuous gesture but cannot move it back after a jump", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  await h.respond("1280/0.webp");
  h.tick();
  for (const index of [4, 5, 7, 8, 9]) h.sequence.request(index);
  await h.respond("1280/1.webp");
  h.tick();
  assert.equal(h.paints.at(-1)?.index, 7);
  h.sequence.request(144);
  h.tick();
  assert.equal(h.paints.at(-1)?.index, 7);
  await h.respond("1280/36.webp");
  h.tick();
  assert.equal(h.paints.at(-1)?.index, 144);
});

test("reversal loads the nearby backward poses and retains a bounded window", async (t) => {
  const h = setup(t, 2048); // Each decoded test sheet accounts for 16 MiB.
  h.sequence.setActive(true);
  for (const index of [80, 76, 72, 68, 64]) {
    h.sequence.request(index);
    while (h.pending.some((r) => !r.signal.aborted)) {
      await h.respond(h.pending.find((r) => !r.signal.aborted)!.key);
    }
    h.tick();
    assert.ok(h.bitmaps.filter((bitmap) => !bitmap.closed).length <= 4);
  }
  assert.ok(h.bitmaps.some((b) => b.key === "1280/15.webp" && !b.closed));
  h.sequence.setActive(false);
  h.sequence.request(200);
  assert.equal(h.pending.filter((r) => !r.signal.aborted).length, 0);
  h.sequence.setActive(true);
  assert.ok(h.pending.some((r) => r.key === "1280/50.webp" && !r.signal.aborted));
});

test("a failed speculative sheet preserves motion until that sheet is required", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  await h.respond("1280/0.webp");
  await h.respond("1280/1.webp", 404);
  h.tick();
  assert.equal(h.errors(), 0);
  h.sequence.request(4);
  assert.equal(h.errors(), 1);
  assert.ok(h.pending.every((r) => r.signal.aborted));
});

test("short high-density reversals reuse the recently displayed sheets", async (t) => {
  const h = setup(t, 1800);
  h.sequence.setTier(h.tiers[2]);
  h.sequence.request(144);
  h.sequence.setActive(true);
  let warmed = 0;
  for (let pass = 0; pass < 4; pass++) {
    for (const pose of [144, 146, 148, 146, 144, 142]) {
      h.sequence.request(pose);
      while (h.pending.some((r) => !r.signal.aborted)) {
        await h.respond(h.pending.find((r) => !r.signal.aborted)!.key);
      }
      h.tick();
      assert.equal(h.paints.at(-1)?.index, pose);
    }
    const decodes = h.bitmaps.filter((b) => [71, 72, 73, 74].some((i) => b.key === "3200/" + i + ".webp")).length;
    if (pass === 0) warmed = decodes;
    else assert.equal(decodes, warmed, "Reversing across the warm poses must not decode them again");
  }
});

test("route teardown closes a late decode and cancels pending paints", async (t) => {
  const h = setup(t);
  h.sequence.setActive(true);
  await h.respond("1280/0.webp");
  h.block("1280/1.webp");
  await h.respond("1280/1.webp");
  h.sequence.dispose();
  h.release();
  await setImmediate();
  h.tick();
  assert.equal(h.paints.length, 0);
  assert.ok(h.bitmaps.every((b) => b.closed === 1));
  assert.ok(h.pending.every((r) => r.signal.aborted));
});
