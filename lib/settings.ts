export const SETTINGS_KEY = "tabstart:settings";
export const LEGACY_SETTINGS_KEY = "zenParams";
export const SCHEMA_VERSION = 3;

export type DisplayMode = "quiet" | "command";
export type MediaKind = "preset" | "image" | "video";
export type PresetId =
  | "field-dusk"
  | "blue-hour"
  | "moss-light"
  | "paper-sun";
export type ForegroundMode = "auto" | "light" | "dark";
export type BackgroundTone = "dark" | "light" | "mixed";
export type VeilProfile = "adaptive" | "soft" | "cinematic" | "minimal";
export type SearchProvider = "google" | "duckduckgo" | "bing" | "startpage";
export type NavigationTarget = "current" | "new";

export interface BackgroundSettings {
  kind: MediaKind;
  preset: PresetId;
  source: string;
  localMedia: boolean;
  mediaVersion: number;
  detectedTone: BackgroundTone;
  foreground: ForegroundMode;
  veilProfile: VeilProfile;
  veilStrength: number;
  focalX: number;
  focalY: number;
  brightness: number;
  saturation: number;
  blur: number;
}

export interface ClockSettings {
  format: "12h" | "24h";
  showSeconds: boolean;
}

export interface SearchSettings {
  provider: SearchProvider;
  target: NavigationTarget;
}

export interface QuickLink {
  id: string;
  name: string;
  url: string;
  shortcutKey?: string;
}

export interface DailyIntention {
  date: string;
  text: string;
  completed: boolean;
}

export interface FocusSettings {
  durationMinutes: number;
  remainingSeconds: number;
  running: boolean;
  endsAt: number | null;
}

export interface RecentLaunch {
  id: string;
  title: string;
  url: string;
  openedAt: number;
}

export interface AppSettings {
  schemaVersion: number;
  mode: DisplayMode;
  background: BackgroundSettings;
  clock: ClockSettings;
  search: SearchSettings;
  quickLinks: QuickLink[];
  intention: DailyIntention;
  focus: FocusSettings;
  recentLaunches: RecentLaunch[];
}

const DEFAULT_SETTINGS: AppSettings = {
  schemaVersion: SCHEMA_VERSION,
  mode: "command",
  background: {
    kind: "preset",
    preset: "field-dusk",
    source: "",
    localMedia: false,
    mediaVersion: 0,
    detectedTone: "dark",
    foreground: "auto",
    veilProfile: "adaptive",
    veilStrength: 64,
    focalX: 50,
    focalY: 50,
    brightness: 90,
    saturation: 92,
    blur: 0,
  },
  clock: {
    format: "24h",
    showSeconds: false,
  },
  search: {
    provider: "google",
    target: "current",
  },
  quickLinks: [
    {
      id: "github",
      name: "GitHub",
      url: "https://github.com",
      shortcutKey: "G",
    },
    {
      id: "mail",
      name: "Mail",
      url: "https://mail.google.com",
      shortcutKey: "M",
    },
    {
      id: "calendar",
      name: "Calendar",
      url: "https://calendar.google.com",
      shortcutKey: "C",
    },
    {
      id: "drive",
      name: "Drive",
      url: "https://drive.google.com",
      shortcutKey: "D",
    },
  ],
  intention: {
    date: "",
    text: "Choose one thing worth finishing",
    completed: false,
  },
  focus: {
    durationMinutes: 25,
    remainingSeconds: 25 * 60,
    running: false,
    endsAt: null,
  },
  recentLaunches: [],
};

const PRESETS: readonly PresetId[] = [
  "field-dusk",
  "blue-hour",
  "moss-light",
  "paper-sun",
];
const TONES: readonly BackgroundTone[] = ["dark", "light", "mixed"];
const FOREGROUNDS: readonly ForegroundMode[] = ["auto", "light", "dark"];
const VEILS: readonly VeilProfile[] = [
  "adaptive",
  "soft",
  "cinematic",
  "minimal",
];
const PROVIDERS: readonly SearchProvider[] = [
  "google",
  "duckduckgo",
  "bing",
  "startpage",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string, maxLength = 500): string {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function asEnum<T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && options.includes(value as T)
    ? (value as T)
    : fallback;
}

function cloneDefaults(): AppSettings {
  return JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as AppSettings;
}

export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDefaultSettings(): AppSettings {
  const settings = cloneDefaults();
  settings.intention.date = getTodayKey();
  return settings;
}

function normalizeShortcutKey(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const key = value.trim().toUpperCase();
  return /^[A-Z0-9]$/.test(key) ? key : undefined;
}

function coerceQuickLinks(value: unknown, fallback: QuickLink[]): QuickLink[] {
  if (!Array.isArray(value)) return fallback;

  const links = value
    .slice(0, 24)
    .map((item, index): QuickLink | null => {
      if (!isRecord(item)) return null;
      const normalized = normalizeNavigationUrl(asString(item.url, ""));
      if (!normalized.ok) return null;
      return {
        id:
          asString(item.id, "", 80) ||
          `link-${index}-${normalized.url.hostname}`,
        name:
          asString(item.name, "", 80) ||
          getDisplayHost(normalized.url.toString()),
        url: normalized.url.toString(),
        shortcutKey: normalizeShortcutKey(
          item.shortcutKey ?? item.key,
        ),
      };
    })
    .filter((item): item is QuickLink => item !== null);

  return links.length > 0 ? links : fallback;
}

function coerceRecentLaunches(value: unknown): RecentLaunch[] {
  if (!Array.isArray(value)) return [];

  return value
    .slice(0, 8)
    .map((item, index): RecentLaunch | null => {
      if (!isRecord(item)) return null;
      const normalized = normalizeNavigationUrl(asString(item.url, ""));
      if (!normalized.ok) return null;
      return {
        id: asString(item.id, "", 80) || `recent-${index}`,
        title:
          asString(item.title, "", 100) ||
          getDisplayHost(normalized.url.toString()),
        url: normalized.url.toString(),
        openedAt: asNumber(item.openedAt, Date.now(), 0, Number.MAX_SAFE_INTEGER),
      };
    })
    .filter((item): item is RecentLaunch => item !== null);
}

function migrateLegacy(raw: Record<string, unknown>): AppSettings {
  const defaults = createDefaultSettings();
  const legacyClock = isRecord(raw.clock) ? raw.clock : {};
  const legacyVisuals = isRecord(raw.visuals) ? raw.visuals : {};
  const legacySource = asString(legacyVisuals.bgSource, "");
  const hasRecoverableSource =
    legacySource.length > 0 && !legacySource.startsWith("blob:");
  const hasLocalMedia = typeof legacyVisuals.bgLocalFileId === "string";

  defaults.clock.format = asEnum(
    legacyClock.format,
    ["12h", "24h"] as const,
    defaults.clock.format,
  );
  defaults.clock.showSeconds = asBoolean(
    legacyClock.showSeconds,
    defaults.clock.showSeconds,
  );
  defaults.background.kind = hasLocalMedia
    ? asEnum(
        legacyVisuals.bgType,
        ["image", "video"] as const,
        "image",
      )
    : hasRecoverableSource
      ? "image"
      : "preset";
  defaults.background.source = hasRecoverableSource ? legacySource : "";
  defaults.background.localMedia = hasLocalMedia;
  defaults.background.mediaVersion = hasLocalMedia ? Date.now() : 0;
  defaults.background.veilStrength = asNumber(
    legacyVisuals.overlayOpacity,
    defaults.background.veilStrength,
    0,
    100,
  );
  defaults.quickLinks = coerceQuickLinks(
    raw.shortcuts,
    defaults.quickLinks,
  );

  return defaults;
}

export function coerceSettings(raw: unknown): AppSettings {
  if (!isRecord(raw)) return createDefaultSettings();

  if (!("background" in raw) && ("visuals" in raw || "shortcuts" in raw)) {
    return migrateLegacy(raw);
  }

  const defaults = createDefaultSettings();
  const background = isRecord(raw.background) ? raw.background : {};
  const clock = isRecord(raw.clock) ? raw.clock : {};
  const search = isRecord(raw.search) ? raw.search : {};
  const intention = isRecord(raw.intention) ? raw.intention : {};
  const focus = isRecord(raw.focus) ? raw.focus : {};
  const durationMinutes = asNumber(
    focus.durationMinutes,
    defaults.focus.durationMinutes,
    1,
    180,
  );
  const requestedKind = asEnum(
    background.kind,
    ["preset", "image", "video"] as const,
    defaults.background.kind,
  );
  const localMedia = asBoolean(
    background.localMedia,
    defaults.background.localMedia,
  );
  const requestedSource = asString(background.source, "", 2_000);
  const checkedSource = requestedSource
    ? normalizeNavigationUrl(requestedSource)
    : null;
  const source =
    checkedSource?.ok && requestedKind !== "preset"
      ? checkedSource.url.toString()
      : "";
  const kind =
    requestedKind === "preset" || localMedia || source
      ? requestedKind
      : "preset";

  return {
    schemaVersion: SCHEMA_VERSION,
    mode: asEnum(raw.mode, ["quiet", "command"] as const, defaults.mode),
    background: {
      kind,
      preset: asEnum(
        background.preset,
        PRESETS,
        defaults.background.preset,
      ),
      source,
      localMedia: kind === "preset" ? false : localMedia,
      mediaVersion: asNumber(
        background.mediaVersion,
        defaults.background.mediaVersion,
        0,
        Number.MAX_SAFE_INTEGER,
      ),
      detectedTone: asEnum(
        background.detectedTone,
        TONES,
        defaults.background.detectedTone,
      ),
      foreground: asEnum(
        background.foreground,
        FOREGROUNDS,
        defaults.background.foreground,
      ),
      veilProfile: asEnum(
        background.veilProfile,
        VEILS,
        defaults.background.veilProfile,
      ),
      veilStrength: asNumber(
        background.veilStrength,
        defaults.background.veilStrength,
        0,
        100,
      ),
      focalX: asNumber(
        background.focalX,
        defaults.background.focalX,
        0,
        100,
      ),
      focalY: asNumber(
        background.focalY,
        defaults.background.focalY,
        0,
        100,
      ),
      brightness: asNumber(
        background.brightness,
        defaults.background.brightness,
        40,
        120,
      ),
      saturation: asNumber(
        background.saturation,
        defaults.background.saturation,
        0,
        180,
      ),
      blur: asNumber(
        background.blur,
        defaults.background.blur,
        0,
        24,
      ),
    },
    clock: {
      format: asEnum(
        clock.format,
        ["12h", "24h"] as const,
        defaults.clock.format,
      ),
      showSeconds: asBoolean(
        clock.showSeconds,
        defaults.clock.showSeconds,
      ),
    },
    search: {
      provider: asEnum(
        search.provider,
        PROVIDERS,
        defaults.search.provider,
      ),
      target: asEnum(
        search.target,
        ["current", "new"] as const,
        defaults.search.target,
      ),
    },
    quickLinks: coerceQuickLinks(raw.quickLinks, defaults.quickLinks),
    intention: {
      date: asString(intention.date, getTodayKey(), 10),
      text: asString(
        intention.text,
        defaults.intention.text,
        160,
      ),
      completed: asBoolean(
        intention.completed,
        defaults.intention.completed,
      ),
    },
    focus: {
      durationMinutes,
      remainingSeconds: asNumber(
        focus.remainingSeconds,
        durationMinutes * 60,
        0,
        180 * 60,
      ),
      running: asBoolean(focus.running, false),
      endsAt:
        typeof focus.endsAt === "number" && Number.isFinite(focus.endsAt)
          ? focus.endsAt
          : null,
    },
    recentLaunches: coerceRecentLaunches(raw.recentLaunches),
  };
}

export type UrlValidationResult =
  | { ok: true; url: URL }
  | { ok: false; error: string };

export function normalizeNavigationUrl(input: string): UrlValidationResult {
  const value = input.trim();
  if (!value) return { ok: false, error: "Enter a URL." };

  const hasExplicitScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
  const isLocalhostWithPort =
    /^(localhost|127(?:\.\d{1,3}){3}|\[::1\]):\d+/i.test(value);
  const candidate =
    hasExplicitScheme && !isLocalhostWithPort
      ? value
      : `https://${value}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { ok: false, error: "Only HTTP and HTTPS links are supported." };
    }
    if (!url.hostname) {
      return { ok: false, error: "URL needs a hostname." };
    }
    return { ok: true, url };
  } catch {
    return { ok: false, error: "Enter a valid URL." };
  }
}

function looksLikeUrl(value: string): boolean {
  return (
    /^https?:\/\//i.test(value) ||
    /^(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?([/?#].*)?$/i.test(value)
  );
}

export function resolveSearchTarget(
  input: string,
  provider: SearchProvider,
): UrlValidationResult {
  const value = input.trim();
  if (!value) return { ok: false, error: "Type a search or URL." };

  if (looksLikeUrl(value)) return normalizeNavigationUrl(value);

  const query = encodeURIComponent(value);
  const providers: Record<SearchProvider, string> = {
    google: `https://www.google.com/search?q=${query}`,
    duckduckgo: `https://duckduckgo.com/?q=${query}`,
    bing: `https://www.bing.com/search?q=${query}`,
    startpage: `https://www.startpage.com/sp/search?query=${query}`,
  };
  return { ok: true, url: new URL(providers[provider]) };
}

export function getDisplayHost(url: string): string {
  const normalized = normalizeNavigationUrl(url);
  if (!normalized.ok) return url;
  return normalized.url.hostname.replace(/^www\./, "");
}

export function resolveForeground(
  settings: BackgroundSettings,
): "light" | "dark" {
  if (settings.foreground !== "auto") return settings.foreground;
  return settings.detectedTone === "light" ? "dark" : "light";
}
