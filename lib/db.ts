import { set, get, del } from "idb-keyval";

export const DB_KEYS = {
  BACKGROUND_MEDIA: "tabstart-background-media",
};

export interface StoredMedia {
  blob: Blob;
  name: string;
  type: string;
  size: number;
  updatedAt: number;
}

export async function saveMedia(file: File): Promise<StoredMedia> {
  const media: StoredMedia = {
    blob: file,
    name: file.name,
    type: file.type,
    size: file.size,
    updatedAt: Date.now(),
  };
  await set(DB_KEYS.BACKGROUND_MEDIA, media);
  return media;
}

export async function getMedia(): Promise<StoredMedia | undefined> {
  const stored = await get<StoredMedia | Blob>(DB_KEYS.BACKGROUND_MEDIA);
  if (!stored) return undefined;

  if (stored instanceof Blob) {
    return {
      blob: stored,
      name: "Migrated background",
      type: stored.type,
      size: stored.size,
      updatedAt: Date.now(),
    };
  }

  return stored;
}

export async function clearMedia(): Promise<void> {
  await del(DB_KEYS.BACKGROUND_MEDIA);
}
