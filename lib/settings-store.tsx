"use client";

import {
  AppSettings,
  LEGACY_SETTINGS_KEY,
  SETTINGS_KEY,
  coerceSettings,
  createDefaultSettings,
} from "@/lib/settings";
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface SettingsContextValue {
  settings: AppSettings;
  setSettings: Dispatch<SetStateAction<AppSettings>>;
  hydrated: boolean;
  storageError: string | null;
  importSettings: (json: string) => { ok: true } | { ok: false; error: string };
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function readStoredSettings(): AppSettings {
  const current = window.localStorage.getItem(SETTINGS_KEY);
  if (current) return coerceSettings(JSON.parse(current));

  const legacy = window.localStorage.getItem(LEGACY_SETTINGS_KEY);
  if (legacy) return coerceSettings(JSON.parse(legacy));

  return createDefaultSettings();
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(createDefaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = readStoredSettings();
      setSettings(stored);
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(stored));
    } catch {
      setStorageError(
        "Saved settings were unreadable. TabStart loaded safe defaults.",
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setStorageError(null);
    } catch {
      setStorageError("Settings could not be saved in this browser.");
    }
  }, [hydrated, settings]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== SETTINGS_KEY || !event.newValue) return;
      try {
        setSettings(coerceSettings(JSON.parse(event.newValue)));
      } catch {
        setStorageError("Settings changed in another tab but were invalid.");
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const importSettings = useCallback((json: string) => {
    try {
      const parsed: unknown = JSON.parse(json);
      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed) ||
        !(
          "schemaVersion" in parsed ||
          "background" in parsed ||
          "visuals" in parsed
        )
      ) {
        return {
          ok: false,
          error: "This JSON is not a TabStart settings export.",
        } as const;
      }

      const imported = coerceSettings(parsed);
      setSettings({
        ...imported,
        background:
          imported.background.localMedia ||
          (imported.background.kind !== "preset" &&
            !imported.background.source)
            ? {
                ...imported.background,
                kind: "preset",
                source: "",
                localMedia: false,
                mediaVersion: Date.now(),
              }
            : imported.background,
      });
      return { ok: true } as const;
    } catch {
      return {
        ok: false,
        error: "This file is not valid TabStart settings JSON.",
      } as const;
    }
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(createDefaultSettings());
    window.localStorage.removeItem(LEGACY_SETTINGS_KEY);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      setSettings,
      hydrated,
      storageError,
      importSettings,
      resetSettings,
    }),
    [
      hydrated,
      importSettings,
      resetSettings,
      settings,
      storageError,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useAppSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useAppSettings must be used inside SettingsProvider");
  }
  return context;
}
