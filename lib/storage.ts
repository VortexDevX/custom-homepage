"use client";

import { useState, useEffect } from "react";

const SCHEMA_VERSION = 2; // Bumped version for revamp

export interface ClockSettings {
  position:
    | "center"
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right"
    | "custom";
  customX?: number; // Percentage 0-100
  customY?: number; // Percentage 0-100
  format: "12h" | "24h";
  showSeconds: boolean;
  showDate: boolean;
  size: "sm" | "md" | "lg" | "xl" | "xxl";
  font: "inter" | "roboto" | "sans";
  weight: "light" | "normal" | "bold";
}

export interface VisualSettings {
  bgType: "image" | "video";
  bgSource: string; // URL or DataURI (for small files)
  bgLocalFileId?: string; // Potential future use for IndexedDB reference
  overlayOpacity: number; // 0-100
  overlayColor: string; // Hex
  accentColor: string; // Hex
  textColor: string; // Hex
}

export interface Shortcut {
  id: string;
  key: string;
  url: string;
}

export interface AppSettings {
  schemaVersion: number;
  clock: ClockSettings;
  visuals: VisualSettings;
  shortcuts: Shortcut[];
}

const defaultSettings: AppSettings = {
  schemaVersion: SCHEMA_VERSION,
  clock: {
    position: "center",
    format: "24h",
    showSeconds: false,
    showDate: true,
    size: "xl",
    font: "inter",
    weight: "bold",
  },
  visuals: {
    bgType: "image",
    bgSource: "", // Empty means default gradient or placeholder
    overlayOpacity: 20,
    overlayColor: "#000000",
    accentColor: "#ffffff",
    textColor: "#ffffff",
  },
  shortcuts: [],
};

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        // Merge with default settings to ensure new keys (like shortcuts) exist
        if (
          typeof initialValue === "object" &&
          initialValue !== null &&
          typeof parsed === "object" &&
          parsed !== null
        ) {
          setStoredValue({ ...initialValue, ...parsed });
        } else {
          setStoredValue(parsed);
        }
      }
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);

      if (isClient) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  };

  return [storedValue, setValue];
}

export function useAppSettings() {
  return useLocalStorage<AppSettings>("zenParams", defaultSettings);
}
