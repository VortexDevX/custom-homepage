"use client";

import { useEffect } from "react";
import { useAppSettings } from "@/lib/storage";

export default function ShortcutListener() {
  const [settings] = useAppSettings();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input, textarea, or contenteditable
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Find matching shortcut (case insensitive)
      const shortcut = settings.shortcuts.find(
        (s) => s.key.toLowerCase() === e.key.toLowerCase(),
      );

      if (shortcut) {
        // Optional: Open in new tab vs same tab? Defaulting to same tab for "launcher" feel
        // Unless it has external protocol? Safe to assume window.open for now
        window.location.href = shortcut.url.startsWith("http")
          ? shortcut.url
          : `https://${shortcut.url}`;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [settings.shortcuts]);

  return null; // Invisible component
}
