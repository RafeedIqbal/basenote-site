self.onmessage = async ({ data }: MessageEvent<Blob>) => {
  try {
    const image = await createImageBitmap(data);
    self.postMessage(image, { transfer: [image] });
  } catch {
    self.postMessage(null);
  }
};

export {};
