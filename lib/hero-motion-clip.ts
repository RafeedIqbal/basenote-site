export type HeroClip = {
  image: HTMLVideoElement;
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

export async function openHeroClip(url: string, fps: number, signal: AbortSignal, priority: RequestPriority): Promise<HeroClip> {
  const video = document.createElement("video");
  if (!video.canPlayType("video/mp4")) throw new Error("H.264 unavailable");
  const response = await fetch(url, { signal, priority, cache: "force-cache" });
  if (!response.ok) throw new Error("Bottle motion unavailable");
  const blob = await response.blob();
  signal.throwIfAborted();
  const src = URL.createObjectURL(blob);
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const close = () => {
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
  let at = 0;
  return {
    image: video, close,
    async seek(sample) {
      if (sample === at) return;
      // Seek inside the sample. At an exact timestamp some decoders round to its predecessor.
      await mediaEvent(video, "seeked", signal, () => { video.currentTime = (sample + 0.25) / fps; });
      at = sample;
    },
  };
}
