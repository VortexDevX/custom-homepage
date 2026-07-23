import {
  coerceSettings,
  createDefaultSettings,
  getTodayKey,
  normalizeNavigationUrl,
  resolveForeground,
  resolveSearchTarget,
} from "./settings";
import { describe, expect, it } from "vitest";

describe("settings safety and migration", () => {
  it("creates independent defaults for every caller", () => {
    const first = createDefaultSettings();
    const second = createDefaultSettings();
    first.quickLinks[0]!.name = "Changed";

    expect(second.quickLinks[0]!.name).toBe("GitHub");
    expect(first.intention.date).toBe(getTodayKey());
  });

  it("migrates legacy shortcuts to immediate Alt-key links", () => {
    const migrated = coerceSettings({
      clock: { format: "12h", showSeconds: true },
      visuals: { bgType: "image", bgSource: "https://example.com/bg.jpg" },
      shortcuts: [
        {
          id: "docs",
          name: "Docs",
          url: "docs.example.com",
          key: "d",
        },
      ],
    });

    expect(migrated.clock).toEqual({ format: "12h", showSeconds: true });
    expect(migrated.background.source).toBe("https://example.com/bg.jpg");
    expect(migrated.quickLinks[0]).toMatchObject({
      name: "Docs",
      url: "https://docs.example.com/",
      shortcutKey: "D",
    });
  });

  it("clamps visual controls and drops unsafe background schemes", () => {
    const safe = coerceSettings({
      background: {
        kind: "image",
        source: "javascript:alert(1)",
        veilStrength: 900,
        focalX: -50,
        brightness: 5,
        blur: 999,
      },
    });

    expect(safe.background).toMatchObject({
      kind: "preset",
      source: "",
      localMedia: false,
      veilStrength: 100,
      focalX: 0,
      brightness: 40,
      blur: 24,
    });
  });

  it("keeps the app usable when saved data is corrupt or incomplete", () => {
    expect(coerceSettings(null).quickLinks.length).toBeGreaterThan(0);
    expect(
      coerceSettings({ schemaVersion: 999, quickLinks: "wrong" }).schemaVersion,
    ).toBe(3);
  });
});

describe("navigation resolution", () => {
  it("normalizes hostnames and rejects executable schemes", () => {
    const normalized = normalizeNavigationUrl("example.com/docs");
    expect(normalized.ok && normalized.url.toString()).toBe(
      "https://example.com/docs",
    );
    expect(normalizeNavigationUrl("data:text/html,bad")).toEqual({
      ok: false,
      error: "Only HTTP and HTTPS links are supported.",
    });
  });

  it("distinguishes direct URLs from provider searches", () => {
    const direct = resolveSearchTarget("localhost:3000/demo", "google");
    const search = resolveSearchTarget("field notes", "duckduckgo");

    expect(direct.ok && direct.url.toString()).toBe(
      "https://localhost:3000/demo",
    );
    expect(search.ok && search.url.toString()).toBe(
      "https://duckduckgo.com/?q=field%20notes",
    );
  });
});

describe("adaptive foreground", () => {
  it("uses sampled tone in auto and respects explicit overrides", () => {
    const background = createDefaultSettings().background;

    expect(
      resolveForeground({
        ...background,
        detectedTone: "light",
        foreground: "auto",
      }),
    ).toBe("dark");
    expect(
      resolveForeground({
        ...background,
        detectedTone: "dark",
        foreground: "dark",
      }),
    ).toBe("dark");
  });
});
