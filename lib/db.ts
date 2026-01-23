import { set, get, del } from "idb-keyval";

export const DB_KEYS = {
  BACKGROUND_MEDIA: "custom-bg-media",
};

/**
 * Saves a file blob to IndexedDB and returns a success boolean.
 */
export async function saveMedia(file: File | Blob): Promise<boolean> {
  try {
    await set(DB_KEYS.BACKGROUND_MEDIA, file);
    return true;
  } catch (error) {
    console.error("Failed to save media to DB:", error);
    return false;
  }
}

/**
 * Retrieves the stored media blob from IndexedDB.
 */
export async function getMedia(): Promise<Blob | undefined> {
  try {
    return await get(DB_KEYS.BACKGROUND_MEDIA);
  } catch (error) {
    console.error("Failed to get media from DB:", error);
    return undefined;
  }
}

/**
 * Clears the stored media from IndexedDB.
 */
export async function clearMedia(): Promise<void> {
  await del(DB_KEYS.BACKGROUND_MEDIA);
}
