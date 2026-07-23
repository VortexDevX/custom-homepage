import { BackgroundTone, MediaKind } from "@/lib/settings";

const IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const VIDEO_TYPES = new Set([
  "video/mp4",
  "video/ogg",
  "video/webm",
]);
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

export type MediaValidationResult =
  | { ok: true; kind: "image" | "video" }
  | { ok: false; error: string };

export function validateMediaFile(file: File): MediaValidationResult {
  if (IMAGE_TYPES.has(file.type)) {
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Images must be 20 MB or smaller." };
    }
    return { ok: true, kind: "image" };
  }

  if (VIDEO_TYPES.has(file.type)) {
    if (file.size > MAX_VIDEO_BYTES) {
      return { ok: false, error: "Videos must be 80 MB or smaller." };
    }
    return { ok: true, kind: "video" };
  }

  return {
    ok: false,
    error: "Use AVIF, GIF, JPG, PNG, WebP, MP4, OGG, or WebM.",
  };
}

export function validateRemoteMediaUrl(
  input: string,
): { ok: true; url: string } | { ok: false; error: string } {
  const value = input.trim();
  if (!value) return { ok: false, error: "Enter a background URL." };

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { ok: false, error: "Background URL must use HTTP or HTTPS." };
    }
    return { ok: true, url: url.toString() };
  } catch {
    return { ok: false, error: "Enter a valid background URL." };
  }
}

export function inferRemoteMediaKind(
  url: string,
  requested: "image" | "video",
): Exclude<MediaKind, "preset"> {
  const pathname = new URL(url).pathname.toLowerCase();
  if (/\.(mp4|ogv|ogg|webm)$/.test(pathname)) return "video";
  if (/\.(avif|gif|jpe?g|png|webp)$/.test(pathname)) return "image";
  return requested;
}

export async function probeRemoteMedia(
  url: string,
  kind: "image" | "video",
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (kind === "image") {
    return new Promise((resolve) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve({ ok: true });
      image.onerror = () =>
        resolve({
          ok: false,
          error: "Browser could not load this image URL.",
        });
      image.src = url;
    });
  }

  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => resolve({ ok: true });
    video.onerror = () =>
      resolve({
        ok: false,
        error: "Browser could not load this video URL.",
      });
    video.src = url;
  });
}

export async function sampleImageTone(blob: Blob): Promise<BackgroundTone> {
  try {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      bitmap.close();
      return "mixed";
    }

    context.drawImage(bitmap, 0, 0, 32, 32);
    bitmap.close();
    const pixels = context.getImageData(0, 0, 32, 32).data;
    let total = 0;
    let squaredTotal = 0;
    let count = 0;

    for (let index = 0; index < pixels.length; index += 4) {
      const red = (pixels[index] ?? 0) / 255;
      const green = (pixels[index + 1] ?? 0) / 255;
      const blue = (pixels[index + 2] ?? 0) / 255;
      const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      total += luminance;
      squaredTotal += luminance * luminance;
      count += 1;
    }

    const mean = total / count;
    const variance = Math.max(0, squaredTotal / count - mean * mean);
    const deviation = Math.sqrt(variance);

    if (deviation > 0.2) return "mixed";
    if (mean > 0.64) return "light";
    if (mean < 0.38) return "dark";
    return "mixed";
  } catch {
    return "mixed";
  }
}
