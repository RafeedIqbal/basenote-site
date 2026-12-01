export type HeroClip = {
  image: HTMLVideoElement | VideoFrame;
  seek: (sample: number) => Promise<void>;
  close: () => void;
};

function mediaEvent(video: HTMLVideoElement, event: "loadeddata" | "seeked", signal: AbortSignal, change: () => void) {
  return new Promise<void>((resolve, reject) => {
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      video.removeEventListener(event, ready);
      video.removeEventListener("error", fail);
      signal.removeEventListener("abort", fail);
      if (ok) resolve();
      else reject(new Error("Bottle motion decoder stopped"));
    };
    const ready = () => finish(true);
    const fail = () => finish(false);
    const timer = setTimeout(fail, 4000);
    video.addEventListener(event, ready);
    video.addEventListener("error", fail);
    signal.addEventListener("abort", fail, { once: true });
    if (signal.aborted) return fail();
    try { change(); } catch { fail(); }
  });
}

export async function openHeroClip(url: string, fps: number, signal: AbortSignal, priority: RequestPriority, cacheReversals = false): Promise<HeroClip> {
  const video = document.createElement("video");
  if (!video.canPlayType("video/mp4")) throw new Error("H.264 unavailable");
  const response = await fetch(url, { signal, priority, cache: "force-cache" });
  if (!response.ok) throw new Error("Bottle motion unavailable");
  const blob = await response.blob();
  signal.throwIfAborted();
  const src = URL.createObjectURL(blob);
  const recent = new Map<number, VideoFrame>();
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const close = () => {
    for (const frame of recent.values()) frame.close();
    recent.clear();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(src);
  };
  try {
    await mediaEvent(video, "loadeddata", signal, () => { video.src = src; video.load(); });
  } catch (error) {
    close();
    throw error;
  }
  // Safari can fire loadeddata before the starting sample can be painted.
  // Seek explicitly even for the opening pose.
  let at = -1;
  let image: HTMLVideoElement | VideoFrame = video;
  // Retain native decoder frames for quick reversals. Budget as RGBA even
  // when the decoder holds a smaller YUV surface.
  let capacity = cacheReversals && typeof VideoFrame === "function"
    ? Math.min(12, Math.floor(24 * 1024 * 1024 / (video.videoWidth * video.videoHeight * 4)))
    : 0;
  return {
    get image() { return image; },
    close,
    async seek(sample) {
      if (sample === at) return;
      const cached = recent.get(sample);
      if (cached) {
        recent.delete(sample);
        recent.set(sample, cached);
        image = cached;
        at = sample;
        return;
      }
      // Seek inside the sample. At an exact timestamp some decoders round to its predecessor.
      await mediaEvent(video, "seeked", signal, () => { video.currentTime = (sample + 0.25) / fps; });
      image = video;
      at = sample;
      if (capacity) {
        if (recent.size === capacity) {
          const oldest = recent.keys().next().value!;
          recent.get(oldest)!.close();
          recent.delete(oldest);
        }
        try { recent.set(sample, new VideoFrame(video)); }
        catch { capacity = 0; }
      }
    },
  };
}
