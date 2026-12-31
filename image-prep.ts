// Client-side image optimization aligned with pages/api/manage.ts limits:
// - Next.js API route bodyParser.sizeLimit: "4mb" (4,194,304 bytes)
// - Server cumulative decoded binary bytes per save: 2,900,000 bytes (2.9 MB decimal)
// - Server sharp limitInputPixels: 25,000,000 px, min side: 200 px
// - Server allowed formats: jpeg, png, still webp (pages <= 1)
// - Server output variants: 480 px and 1600 px WebP (withoutEnlargement: true)

export const SERVER_BODY_LIMIT = 4 * 1024 * 1024;
export const SERVER_TOTAL_BYTES = 2_900_000;
// Keep 100 KB margin below 2,900,000 decoded bytes so base64 (~3.73 MB) + JSON fits safely under 4mb.
export const SAFE_TOTAL_BYTES = 2_800_000;
export const MAX_INPUT_PIXELS = 25_000_000;
export const MIN_SIDE = 200;
export const MAX_VARIANT_SIDE = 1600;
export const MAX_PHOTOS_PER_PRODUCT = 6;
export const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type PreparedPhoto = {
  file: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  originalBytes: number;
  originalWidth: number;
  originalHeight: number;
  optimized: boolean;
};

export function estimateDecodedBytes(base64: string): number {
  const len = base64.length;
  if (!len) return 0;
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((len * 3) / 4) - padding);
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return (bytes / 1_000_000).toFixed(2) + " MB";
  if (bytes >= 1_000) return Math.round(bytes / 1_000) + " KB";
  return bytes + " B";
}

export function isAnimatedWebPBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 16) return false;
  const ascii = (start: number, len: number) =>
    String.fromCharCode(...bytes.slice(start, start + len));
  if (ascii(0, 4) !== "RIFF" || ascii(8, 4) !== "WEBP") return false;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunk = ascii(offset, 4);
    const size =
      bytes[offset + 4] |
      (bytes[offset + 5] << 8) |
      (bytes[offset + 6] << 16) |
      (bytes[offset + 7] << 24);
    if (chunk === "ANIM") return true;
    if (chunk === "VP8X" && offset + 9 <= bytes.length) {
      // Extended WebP header flags byte: bit 1 (0x02) signals animation.
      if ((bytes[offset + 8] & 0x02) !== 0) return true;
    }
    if (size < 0) break;
    offset += 8 + size + (size & 1);
  }
  return false;
}

export function computeTargetSize(
  width: number,
  height: number,
  maxSide: number,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function shouldOptimizeImage(
  byteSize: number,
  width: number,
  height: number,
  targetBytes: number,
): boolean {
  return byteSize > targetBytes || width * height > MAX_INPUT_PIXELS;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Image processing cancelled.", "AbortError");
  }
}

function blobToBase64(blob: Blob, signal?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const onAbort = () => {
      reader.abort();
      reject(new DOMException("Image processing cancelled.", "AbortError"));
    };
    if (signal?.aborted) return onAbort();
    signal?.addEventListener("abort", onAbort, { once: true });
    reader.onerror = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new Error("Unable to read image data."));
    };
    reader.onload = () => {
      signal?.removeEventListener("abort", onAbort);
      const dataUrl = String(reader.result || "");
      const idx = dataUrl.indexOf(",");
      if (idx === -1) return reject(new Error("Unable to encode image."));
      resolve(dataUrl.slice(idx + 1));
    };
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mime: string): Blob {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

type DecodedSource = {
  width: number;
  height: number;
  draw: (
    ctx: CanvasRenderingContext2D,
    targetW: number,
    targetH: number,
  ) => void;
  close: () => void;
};

async function decodeImage(
  blob: Blob,
  signal?: AbortSignal,
): Promise<DecodedSource> {
  throwIfAborted(signal);
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob, {
        imageOrientation: "from-image",
      });
      throwIfAborted(signal);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        close: () => bitmap.close(),
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      // Fall through to HTMLImageElement decoder for broader compatibility.
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      const onAbort = () => {
        el.src = "";
        reject(new DOMException("Image processing cancelled.", "AbortError"));
      };
      if (signal?.aborted) return onAbort();
      signal?.addEventListener("abort", onAbort, { once: true });
      el.onload = () => {
        signal?.removeEventListener("abort", onAbort);
        resolve(el);
      };
      el.onerror = () => {
        signal?.removeEventListener("abort", onAbort);
        reject(new Error("Could not decode this photo."));
      };
      el.src = url;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      close: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

async function compressSourceToBudget(
  source: DecodedSource,
  targetBytes: number,
  originalBytes: number,
  signal?: AbortSignal,
): Promise<PreparedPhoto> {
  const longest = Math.max(source.width, source.height);
  const pixelSafeMaxSide =
    source.width * source.height > MAX_INPUT_PIXELS
      ? Math.floor(
          longest * Math.sqrt((MAX_INPUT_PIXELS * 0.92) / (source.width * source.height)),
        )
      : longest;
  const startSide = Math.min(MAX_VARIANT_SIDE, pixelSafeMaxSide);
  const sideCandidates = [startSide, 1440, 1280, 1080, 900, 720, 560, 480].filter(
    (s, i, arr) => s <= startSide && arr.indexOf(s) === i,
  );
  const qualities = [0.92, 0.88, 0.82, 0.76, 0.7, 0.62, 0.54];

  const canvas = document.createElement("canvas");
  let bestBlob: Blob | null = null;
  let bestW = source.width;
  let bestH = source.height;

  for (const maxSide of sideCandidates) {
    const { width: targetW, height: targetH } = computeTargetSize(
      source.width,
      source.height,
      maxSide,
    );
    if (Math.min(targetW, targetH) < MIN_SIDE) break;

    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Browser image processing is unavailable.");
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    source.draw(ctx, targetW, targetH);

    // Prefer WebP; fall back to JPEG with white matte if canvas doesn't emit WebP.
    let targetMime: "image/webp" | "image/jpeg" = "image/webp";
    for (const q of qualities) {
      throwIfAborted(signal);
      let blob = await encodeCanvas(canvas, targetMime, q);
      if (targetMime === "image/webp" && (!blob || blob.type !== "image/webp")) {
        targetMime = "image/jpeg";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
        source.draw(ctx, targetW, targetH);
        blob = await encodeCanvas(canvas, targetMime, q);
      }
      if (!blob || !blob.size) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
        bestW = targetW;
        bestH = targetH;
      }
      if (blob.size <= targetBytes) {
        const file = await blobToBase64(blob, signal);
        return {
          file,
          mime: blob.type,
          bytes: blob.size,
          width: targetW,
          height: targetH,
          originalBytes,
          originalWidth: source.width,
          originalHeight: source.height,
          optimized: true,
        };
      }
    }
  }

  if (!bestBlob || bestBlob.size > targetBytes) {
    throw new Error(
      `Could not reduce this photo below ${formatBytes(targetBytes)} while keeping it sharp (minimum ${MIN_SIDE} px). Try a smaller photo or save fewer photos at once.`,
    );
  }
  const file = await blobToBase64(bestBlob, signal);
  return {
    file,
    mime: bestBlob.type,
    bytes: bestBlob.size,
    width: bestW,
    height: bestH,
    originalBytes,
    originalWidth: source.width,
    originalHeight: source.height,
    optimized: true,
  };
}

export async function prepareImageForUpload(
  input: File,
  opts: { targetBytes?: number; signal?: AbortSignal } = {},
): Promise<PreparedPhoto> {
  const targetBytes = opts.targetBytes ?? SAFE_TOTAL_BYTES;
  throwIfAborted(opts.signal);

  if (!(ALLOWED_TYPES as readonly string[]).includes(input.type)) {
    throw new Error("Unsupported file type. Choose a JPEG, PNG or WebP photo.");
  }
  if (!input.size) {
    throw new Error("Selected file is empty.");
  }
  if (input.type === "image/webp") {
    const headerBuf = await input.slice(0, 65_536).arrayBuffer();
    throwIfAborted(opts.signal);
    if (isAnimatedWebPBytes(new Uint8Array(headerBuf))) {
      throw new Error(
        "Animated WebP images are not supported. Choose a still JPEG, PNG or WebP photo.",
      );
    }
  }

  const source = await decodeImage(input, opts.signal);
  try {
    const { width, height } = source;
    if (!width || !height || Math.min(width, height) < MIN_SIDE) {
      throw new Error(
        `Image is too small (${width || 0} × ${height || 0} px). Minimum side is ${MIN_SIDE} px.`,
      );
    }

    if (!shouldOptimizeImage(input.size, width, height, targetBytes)) {
      const file = await blobToBase64(input, opts.signal);
      return {
        file,
        mime: input.type,
        bytes: input.size,
        width,
        height,
        originalBytes: input.size,
        originalWidth: width,
        originalHeight: height,
        optimized: false,
      };
    }

    return await compressSourceToBudget(source, targetBytes, input.size, opts.signal);
  } finally {
    source.close();
  }
}

export async function rebalancePhotosForBudget<
  T extends {
    key?: string;
    file?: string;
    mime?: string;
    bytes?: number;
    width?: number;
    height?: number;
    originalBytes?: number;
    originalWidth?: number;
    originalHeight?: number;
    optimized?: boolean;
  },
>(
  photos: T[],
  safeTotalBytes = SAFE_TOTAL_BYTES,
  signal?: AbortSignal,
): Promise<T[]> {
  const newIndices = photos
    .map((p, idx) => (p.file ? idx : -1))
    .filter((idx) => idx >= 0);
  if (!newIndices.length) return photos;

  const sizeOf = (p: T) => p.bytes ?? estimateDecodedBytes(p.file || "");
  let total = newIndices.reduce((sum, idx) => sum + sizeOf(photos[idx]), 0);
  if (total <= safeTotalBytes) return photos;

  // Give already-small images priority to stay untouched; shrink larger images first.
  const sorted = [...newIndices].sort(
    (a, b) => sizeOf(photos[a]) - sizeOf(photos[b]),
  );
  let remainingBudget = safeTotalBytes;
  const targets = new Map<number, number>();
  for (let i = 0; i < sorted.length; i++) {
    const idx = sorted[i];
    const left = sorted.length - i;
    const share = Math.floor(remainingBudget / left);
    const sz = sizeOf(photos[idx]);
    if (sz <= share) {
      targets.set(idx, sz);
      remainingBudget -= sz;
    } else {
      targets.set(idx, share);
      remainingBudget -= share;
    }
  }

  const next = photos.slice();
  for (const idx of sorted) {
    throwIfAborted(signal);
    const item = next[idx];
    const target = targets.get(idx) ?? 0;
    if (!item.file || sizeOf(item) <= target) continue;
    const blob = base64ToBlob(item.file, item.mime || "image/jpeg");
    const source = await decodeImage(blob, signal);
    try {
      const prepared = await compressSourceToBudget(
        source,
        target,
        item.originalBytes ?? sizeOf(item),
        signal,
      );
      next[idx] = {
        ...item,
        file: prepared.file,
        mime: prepared.mime,
        bytes: prepared.bytes,
        width: prepared.width,
        height: prepared.height,
        originalBytes: item.originalBytes ?? prepared.originalBytes,
        originalWidth: item.originalWidth ?? prepared.originalWidth,
        originalHeight: item.originalHeight ?? prepared.originalHeight,
        optimized: true,
      };
    } finally {
      source.close();
    }
  }

  total = newIndices.reduce((sum, idx) => sum + sizeOf(next[idx]), 0);
  if (total > SERVER_TOTAL_BYTES) {
    throw new Error(
      `Combined new photos (${formatBytes(total)}) still exceed the ${formatBytes(SERVER_TOTAL_BYTES)} save limit. Save in smaller batches.`,
    );
  }
  return next;
}
