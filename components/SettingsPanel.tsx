"use client";

import { clearMedia, saveMedia } from "@/lib/db";
import {
  BackgroundTone,
  ForegroundMode,
  NavigationTarget,
  PresetId,
  SearchProvider,
  VeilProfile,
  normalizeNavigationUrl,
} from "@/lib/settings";
import { useAppSettings } from "@/lib/settings-store";
import {
  inferRemoteMediaKind,
  probeRemoteMedia,
  sampleImageTone,
  validateMediaFile,
  validateRemoteMediaUrl,
} from "@/lib/media";
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

export type SettingsSection =
  | "background"
  | "links"
  | "preferences"
  | "data";

interface SettingsPanelProps {
  open: boolean;
  activeSection: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  onClose: () => void;
  onNotice: (message: string) => void;
}

const SECTIONS: Array<{
  id: SettingsSection;
  label: string;
  index: string;
}> = [
  { id: "background", label: "Background", index: "01" },
  { id: "links", label: "Quick links", index: "02" },
  { id: "preferences", label: "Preferences", index: "03" },
  { id: "data", label: "Data & reset", index: "04" },
];

const PRESETS: Array<{
  id: PresetId;
  label: string;
  tone: BackgroundTone;
}> = [
  { id: "field-dusk", label: "Field dusk", tone: "dark" },
  { id: "blue-hour", label: "Blue hour", tone: "dark" },
  { id: "moss-light", label: "Moss light", tone: "light" },
  { id: "paper-sun", label: "Paper sun", tone: "light" },
];

const VEILS: Array<{
  id: VeilProfile;
  label: string;
  note: string;
}> = [
  {
    id: "adaptive",
    label: "Adaptive",
    note: "Strongest behind working areas",
  },
  { id: "soft", label: "Soft", note: "Gentle, even contrast" },
  { id: "cinematic", label: "Cinema", note: "Deep edges and canopy" },
  { id: "minimal", label: "Minimal", note: "Maximum image visibility" },
];

function focusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("hidden"));
}

function Slider({
  label,
  value,
  min,
  max,
  unit = "%",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="slider-field">
      <span className="slider-copy">
        <span>{label}</span>
        <output>{value}{unit}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export default function SettingsPanel({
  open,
  activeSection,
  onSectionChange,
  onClose,
  onNotice,
}: SettingsPanelProps) {
  const {
    settings,
    setSettings,
    importSettings,
    resetSettings,
  } = useAppSettings();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [remoteUrl, setRemoteUrl] = useState("");
  const [remoteKind, setRemoteKind] = useState<"image" | "video">("image");
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [backgroundBusy, setBackgroundBusy] = useState(false);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkKey, setLinkKey] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus(),
    );
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) setResetArmed(false);
  }, [open]);

  if (!open) return null;

  const updateBackground = (
    patch: Partial<typeof settings.background>,
  ) => {
    setSettings((current) => ({
      ...current,
      background: { ...current.background, ...patch },
    }));
  };

  const handleDialogKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = focusableElements(dialogRef.current);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  const choosePreset = async (preset: PresetId, tone: BackgroundTone) => {
    setBackgroundError(null);
    await clearMedia().catch(() => undefined);
    updateBackground({
      kind: "preset",
      preset,
      source: "",
      localMedia: false,
      mediaVersion: Date.now(),
      detectedTone: tone,
    });
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const validation = validateMediaFile(file);
    if (!validation.ok) {
      setBackgroundError(validation.error);
      return;
    }

    setBackgroundBusy(true);
    setBackgroundError(null);
    try {
      const tone =
        validation.kind === "image"
          ? await sampleImageTone(file)
          : "mixed";
      await saveMedia(file);
      updateBackground({
        kind: validation.kind,
        source: "",
        localMedia: true,
        mediaVersion: Date.now(),
        detectedTone: tone,
      });
      onNotice(`${file.name} is now your local background.`);
    } catch {
      setBackgroundError(
        "This browser could not store that file. Try a smaller image or video.",
      );
    } finally {
      setBackgroundBusy(false);
    }
  };

  const applyRemoteBackground = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const validation = validateRemoteMediaUrl(remoteUrl);
    if (!validation.ok) {
      setBackgroundError(validation.error);
      return;
    }

    const kind = inferRemoteMediaKind(validation.url, remoteKind);
    setBackgroundBusy(true);
    setBackgroundError(null);
    const probe = await probeRemoteMedia(validation.url, kind);
    if (!probe.ok) {
      setBackgroundError(
        `${probe.error} Check hotlink permissions or upload the file instead.`,
      );
      setBackgroundBusy(false);
      return;
    }

    await clearMedia().catch(() => undefined);
    updateBackground({
      kind,
      source: validation.url,
      localMedia: false,
      mediaVersion: Date.now(),
      detectedTone: "mixed",
    });
    setRemoteUrl("");
    setBackgroundBusy(false);
    onNotice("Remote background connected.");
  };

  const handleAddLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeNavigationUrl(linkUrl);
    const name = linkName.trim();
    const shortcut = linkKey.trim().toUpperCase();

    if (!name) {
      setLinkError("Give this link a short name.");
      return;
    }
    if (!normalized.ok) {
      setLinkError(normalized.error);
      return;
    }
    if (shortcut && !/^[A-Z0-9]$/.test(shortcut)) {
      setLinkError("Shortcut must be one letter or number.");
      return;
    }
    if (
      shortcut &&
      settings.quickLinks.some((link) => link.shortcutKey === shortcut)
    ) {
      setLinkError(`Alt ${shortcut} is already used.`);
      return;
    }
    if (settings.quickLinks.length >= 24) {
      setLinkError("TabStart supports up to 24 quick links.");
      return;
    }

    setSettings((current) => ({
      ...current,
      quickLinks: [
        ...current.quickLinks,
        {
          id: crypto.randomUUID(),
          name: name.slice(0, 80),
          url: normalized.url.toString(),
          shortcutKey: shortcut || undefined,
        },
      ],
    }));
    setLinkName("");
    setLinkUrl("");
    setLinkKey("");
    setLinkError(null);
    onNotice(`${name} added. It works immediately.`);
  };

  const exportSettings = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `tabstart-settings-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(href);
    onNotice("Settings exported. Local background files stay on this device.");
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > 1_000_000) {
      setDataError("Settings files must be smaller than 1 MB.");
      return;
    }
    const result = importSettings(await file.text());
    if (!result.ok) {
      setDataError(result.error);
      return;
    }
    setDataError(null);
    onNotice("Settings imported and checked.");
  };

  const handleReset = async () => {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    await clearMedia().catch(() => undefined);
    resetSettings();
    setResetArmed(false);
    setDataError(null);
    onNotice("TabStart reset to clean defaults.");
  };

  return (
    <div
      className="settings-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        ref={dialogRef}
        onKeyDown={handleDialogKeyDown}
      >
        <header className="settings-header">
          <div>
            <p className="eyebrow">Field controls / local</p>
            <h2 id="settings-title">Shape your start</h2>
          </div>
          <button
            className="icon-button settings-close"
            type="button"
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close settings"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="settings-layout">
          <nav className="settings-nav" aria-label="Settings sections">
            {SECTIONS.map((section) => (
              <button
                type="button"
                key={section.id}
                aria-current={
                  activeSection === section.id ? "page" : undefined
                }
                onClick={() => onSectionChange(section.id)}
              >
                <span>{section.index}</span>
                {section.label}
              </button>
            ))}
          </nav>

          <div className="settings-content">
            {activeSection === "background" && (
              <section
                className="settings-section"
                aria-labelledby="background-heading"
              >
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Background / adaptive field</p>
                    <h3 id="background-heading">Fits the image. Keeps the UI.</h3>
                  </div>
                  <span className="tone-badge">
                    Tone / {settings.background.detectedTone}
                  </span>
                </div>
                <p className="section-lede">
                  Your media sits below separate contrast veils. Controls change
                  the image, not the legibility of the work surface.
                </p>

                <div className="control-block">
                  <div className="control-head">
                    <strong>Built-in fields</strong>
                    <span>Zero network</span>
                  </div>
                  <div className="preset-grid">
                    {PRESETS.map((preset) => (
                      <button
                        className={`preset-card preset-swatch-${preset.id}`}
                        type="button"
                        key={preset.id}
                        aria-pressed={
                          settings.background.kind === "preset" &&
                          settings.background.preset === preset.id
                        }
                        onClick={() => void choosePreset(preset.id, preset.tone)}
                      >
                        <span className="preset-swatch" aria-hidden="true" />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="two-column-controls">
                  <div className="control-block">
                    <div className="control-head">
                      <strong>Upload from device</strong>
                      <span>Private / IndexedDB</span>
                    </div>
                    <p className="control-note">
                      Image tone is sampled locally. Nothing is uploaded.
                    </p>
                    <label className="file-button">
                      <input
                        type="file"
                        accept="image/avif,image/gif,image/jpeg,image/png,image/webp,video/mp4,video/ogg,video/webm"
                        onChange={(event) => void handleUpload(event)}
                        disabled={backgroundBusy}
                      />
                      <span>
                        {backgroundBusy ? "Reading file…" : "Choose image or video"}
                      </span>
                    </label>
                    <p className="field-hint">Images 20 MB · videos 80 MB max</p>
                  </div>

                  <form
                    className="control-block remote-form"
                    onSubmit={(event) => void applyRemoteBackground(event)}
                  >
                    <div className="control-head">
                      <strong>Use a media URL</strong>
                      <span>Hotlink aware</span>
                    </div>
                    <div className="inline-fields">
                      <label>
                        <span className="field-label">Type</span>
                        <select
                          value={remoteKind}
                          onChange={(event) =>
                            setRemoteKind(
                              event.target.value as "image" | "video",
                            )
                          }
                        >
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                      </label>
                      <label className="grow-field">
                        <span className="field-label">Direct URL</span>
                        <input
                          type="url"
                          value={remoteUrl}
                          placeholder="https://…/background.jpg"
                          onChange={(event) => {
                            setRemoteUrl(event.target.value);
                            setBackgroundError(null);
                          }}
                        />
                      </label>
                    </div>
                    <button
                      className="settings-action"
                      type="submit"
                      disabled={backgroundBusy}
                    >
                      {backgroundBusy ? "Checking media…" : "Test & use URL"}
                    </button>
                  </form>
                </div>

                {backgroundError && (
                  <p className="settings-error" role="alert">
                    {backgroundError}
                  </p>
                )}

                <div className="control-block">
                  <div className="control-head">
                    <strong>Contrast profile</strong>
                    <span>UI protection</span>
                  </div>
                  <div className="veil-grid">
                    {VEILS.map((veil) => (
                      <button
                        type="button"
                        key={veil.id}
                        aria-pressed={
                          settings.background.veilProfile === veil.id
                        }
                        onClick={() =>
                          updateBackground({ veilProfile: veil.id })
                        }
                      >
                        <strong>{veil.label}</strong>
                        <span>{veil.note}</span>
                      </button>
                    ))}
                  </div>
                  <label className="select-field">
                    <span>
                      Foreground
                      <small>
                        Auto switches ink for sampled light backgrounds.
                      </small>
                    </span>
                    <select
                      value={settings.background.foreground}
                      onChange={(event) =>
                        updateBackground({
                          foreground: event.target.value as ForegroundMode,
                        })
                      }
                    >
                      <option value="auto">Auto</option>
                      <option value="light">Always light</option>
                      <option value="dark">Always dark</option>
                    </select>
                  </label>
                </div>

                <div className="slider-grid control-block">
                  <Slider
                    label="Veil"
                    value={settings.background.veilStrength}
                    min={0}
                    max={100}
                    onChange={(veilStrength) =>
                      updateBackground({ veilStrength })
                    }
                  />
                  <Slider
                    label="Brightness"
                    value={settings.background.brightness}
                    min={40}
                    max={120}
                    onChange={(brightness) =>
                      updateBackground({ brightness })
                    }
                  />
                  <Slider
                    label="Saturation"
                    value={settings.background.saturation}
                    min={0}
                    max={180}
                    onChange={(saturation) =>
                      updateBackground({ saturation })
                    }
                  />
                  <Slider
                    label="Blur"
                    value={settings.background.blur}
                    min={0}
                    max={24}
                    unit="px"
                    onChange={(blur) => updateBackground({ blur })}
                  />
                  <Slider
                    label="Focal X"
                    value={settings.background.focalX}
                    min={0}
                    max={100}
                    onChange={(focalX) => updateBackground({ focalX })}
                  />
                  <Slider
                    label="Focal Y"
                    value={settings.background.focalY}
                    min={0}
                    max={100}
                    onChange={(focalY) => updateBackground({ focalY })}
                  />
                </div>
              </section>
            )}

            {activeSection === "links" && (
              <section
                className="settings-section"
                aria-labelledby="links-heading"
              >
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Quick links / local</p>
                    <h3 id="links-heading">Your launch row</h3>
                  </div>
                  <span className="tone-badge">
                    {settings.quickLinks.length} / 24
                  </span>
                </div>
                <p className="section-lede">
                  Shortcuts use Alt plus one key and start working as soon as
                  they are saved.
                </p>

                <div className="link-list">
                  {settings.quickLinks.map((link) => (
                    <div className="link-editor-row" key={link.id}>
                      <span className="link-editor-mark" aria-hidden="true">
                        {link.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="link-editor-copy">
                        <strong>{link.name}</strong>
                        <small>{link.url}</small>
                      </span>
                      <span className="shortcut-chip">
                        {link.shortcutKey ? `Alt ${link.shortcutKey}` : "No key"}
                      </span>
                      <button
                        className="remove-button"
                        type="button"
                        onClick={() =>
                          setSettings((current) => ({
                            ...current,
                            quickLinks: current.quickLinks.filter(
                              (item) => item.id !== link.id,
                            ),
                          }))
                        }
                        aria-label={`Remove ${link.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <form className="add-link-form" onSubmit={handleAddLink}>
                  <div className="control-head">
                    <strong>Add a link</strong>
                    <span>HTTPS recommended</span>
                  </div>
                  <div className="link-form-grid">
                    <label>
                      <span className="field-label">Name</span>
                      <input
                        value={linkName}
                        maxLength={80}
                        placeholder="Docs"
                        onChange={(event) => {
                          setLinkName(event.target.value);
                          setLinkError(null);
                        }}
                      />
                    </label>
                    <label className="grow-field">
                      <span className="field-label">URL</span>
                      <input
                        value={linkUrl}
                        inputMode="url"
                        placeholder="docs.example.com"
                        onChange={(event) => {
                          setLinkUrl(event.target.value);
                          setLinkError(null);
                        }}
                      />
                    </label>
                    <label>
                      <span className="field-label">Alt key</span>
                      <input
                        className="key-input"
                        value={linkKey}
                        maxLength={1}
                        placeholder="D"
                        onChange={(event) => {
                          setLinkKey(event.target.value.toUpperCase());
                          setLinkError(null);
                        }}
                      />
                    </label>
                  </div>
                  {linkError && (
                    <p className="settings-error" role="alert">
                      {linkError}
                    </p>
                  )}
                  <button className="settings-action" type="submit">
                    Add to launch row
                  </button>
                </form>
              </section>
            )}

            {activeSection === "preferences" && (
              <section
                className="settings-section"
                aria-labelledby="preferences-heading"
              >
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Behavior / no account</p>
                    <h3 id="preferences-heading">Make it yours</h3>
                  </div>
                </div>
                <div className="preference-list">
                  <label className="select-field">
                    <span>
                      Default view
                      <small>Quiet hides the working dashboard.</small>
                    </span>
                    <select
                      value={settings.mode}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          mode: event.target.value as "quiet" | "command",
                        }))
                      }
                    >
                      <option value="command">Command</option>
                      <option value="quiet">Quiet</option>
                    </select>
                  </label>
                  <label className="select-field">
                    <span>
                      Clock format
                      <small>Used by the large day clock.</small>
                    </span>
                    <select
                      value={settings.clock.format}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          clock: {
                            ...current.clock,
                            format: event.target.value as "12h" | "24h",
                          },
                        }))
                      }
                    >
                      <option value="24h">24 hour</option>
                      <option value="12h">12 hour</option>
                    </select>
                  </label>
                  <label className="switch-field">
                    <span>
                      Show seconds
                      <small>Add a live seconds counter beside the clock.</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.clock.showSeconds}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          clock: {
                            ...current.clock,
                            showSeconds: event.target.checked,
                          },
                        }))
                      }
                    />
                  </label>
                  <label className="select-field">
                    <span>
                      Search provider
                      <small>Used when the input is not a URL.</small>
                    </span>
                    <select
                      value={settings.search.provider}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          search: {
                            ...current.search,
                            provider: event.target.value as SearchProvider,
                          },
                        }))
                      }
                    >
                      <option value="google">Google</option>
                      <option value="duckduckgo">DuckDuckGo</option>
                      <option value="bing">Bing</option>
                      <option value="startpage">Startpage</option>
                    </select>
                  </label>
                  <label className="select-field">
                    <span>
                      Open results
                      <small>Also controls quick links and recents.</small>
                    </span>
                    <select
                      value={settings.search.target}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          search: {
                            ...current.search,
                            target: event.target.value as NavigationTarget,
                          },
                        }))
                      }
                    >
                      <option value="current">Current tab</option>
                      <option value="new">New tab</option>
                    </select>
                  </label>
                  <label className="number-field">
                    <span>
                      Focus length
                      <small>Changing this resets the current timer.</small>
                    </span>
                    <span className="number-control">
                      <input
                        type="number"
                        min={1}
                        max={180}
                        value={settings.focus.durationMinutes}
                        onChange={(event) => {
                          const durationMinutes = Math.min(
                            180,
                            Math.max(1, Number(event.target.value) || 1),
                          );
                          setSettings((current) => ({
                            ...current,
                            focus: {
                              durationMinutes,
                              remainingSeconds: durationMinutes * 60,
                              running: false,
                              endsAt: null,
                            },
                          }));
                        }}
                      />
                      <span>min</span>
                    </span>
                  </label>
                </div>
              </section>
            )}

            {activeSection === "data" && (
              <section
                className="settings-section"
                aria-labelledby="data-heading"
              >
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Portability / local-first</p>
                    <h3 id="data-heading">Own your setup</h3>
                  </div>
                </div>
                <p className="section-lede">
                  Preferences are stored in this browser. Exported JSON excludes
                  the local background file because it may be large or private.
                </p>

                <div className="data-card">
                  <div>
                    <strong>Export settings</strong>
                    <p>
                      Download links, preferences, and visual tuning as readable
                      JSON.
                    </p>
                  </div>
                  <button
                    className="settings-action"
                    type="button"
                    onClick={exportSettings}
                  >
                    Export JSON
                  </button>
                </div>
                <div className="data-card">
                  <div>
                    <strong>Import settings</strong>
                    <p>
                      Values are validated and clamped before they replace the
                      current setup.
                    </p>
                  </div>
                  <label className="file-button compact">
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(event) => void handleImport(event)}
                    />
                    <span>Choose JSON</span>
                  </label>
                </div>
                {dataError && (
                  <p className="settings-error" role="alert">
                    {dataError}
                  </p>
                )}
                <div className="data-card danger-card">
                  <div>
                    <strong>Reset this browser</strong>
                    <p>
                      Removes settings and the local background file. Press once
                      to arm, again to confirm.
                    </p>
                  </div>
                  <button
                    className="danger-button"
                    type="button"
                    onClick={() => void handleReset()}
                  >
                    {resetArmed ? "Confirm reset" : "Reset TabStart"}
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
