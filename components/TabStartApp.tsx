"use client";

import AdaptiveBackground from "@/components/AdaptiveBackground";
import CommandPalette from "@/components/CommandPalette";
import SettingsPanel, {
  SettingsSection,
} from "@/components/SettingsPanel";
import {
  QuickLink,
  RecentLaunch,
  SETTINGS_KEY,
  getDisplayHost,
  getTodayKey,
  resolveForeground,
  resolveSearchTarget,
} from "@/lib/settings";
import { useAppSettings } from "@/lib/settings-store";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

function formatClock(date: Date, format: "12h" | "24h") {
  let hours = date.getHours();
  if (format === "12h") hours = hours % 12 || 12;
  return {
    time: `${String(hours).padStart(2, "0")}:${String(
      date.getMinutes(),
    ).padStart(2, "0")}`,
    seconds: String(date.getSeconds()).padStart(2, "0"),
  };
}

function getWeekNumber(date: Date): number {
  const first = new Date(date.getFullYear(), 0, 1);
  const elapsedDays = Math.floor((date.getTime() - first.getTime()) / 86400000);
  return Math.ceil((elapsedDays + first.getDay() + 1) / 7);
}

function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 6) return "Room is quiet. Keep next move small.";
  if (hour < 12) return "Morning has room left. Choose next move deliberately.";
  if (hour < 18) return "Day is moving. Return to what matters.";
  return "Close loops worth carrying into tomorrow.";
}

function formatRelativeTime(timestamp: number, now: number): string {
  const minutes = Math.max(1, Math.round((now - timestamp) / 60000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  return `${hours}h`;
}

export default function TabStartApp() {
  const {
    settings,
    setSettings,
    hydrated,
    storageError,
  } = useAppSettings();
  // A deterministic first value keeps the server and browser trees identical.
  // The live clock replaces it immediately after hydration.
  const [now, setNow] = useState(() => new Date(0));
  const [timeReady, setTimeReady] = useState(false);
  const [query, setQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] =
    useState<SettingsSection>("background");
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const firstTick = window.setTimeout(() => {
      setNow(new Date());
      setTimeReady(true);
    }, 0);
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(firstTick);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!hydrated) return;
    const today = getTodayKey();
    if (settings.intention.date === today) return;
    setSettings((current) => ({
      ...current,
      intention: {
        date: today,
        text: current.intention.text || "Choose one thing worth finishing",
        completed: false,
      },
    }));
  }, [
    hydrated,
    setSettings,
    settings.intention.date,
  ]);

  const focusRemaining = useMemo(() => {
    if (!settings.focus.running || !settings.focus.endsAt) {
      return settings.focus.remainingSeconds;
    }
    return Math.max(
      0,
      Math.ceil((settings.focus.endsAt - now.getTime()) / 1000),
    );
  }, [now, settings.focus]);

  useEffect(() => {
    if (!settings.focus.running || focusRemaining > 0) return;
    setSettings((current) => ({
      ...current,
      focus: {
        ...current.focus,
        running: false,
        endsAt: null,
        remainingSeconds: 0,
      },
    }));
    const noticeTimer = window.setTimeout(
      () => setNotice("Focus session complete."),
      0,
    );
    return () => window.clearTimeout(noticeTimer);
  }, [focusRemaining, setSettings, settings.focus.running]);

  const addRecent = useCallback(
    (title: string, url: string) => {
      const recent: RecentLaunch = {
        id: crypto.randomUUID(),
        title,
        url,
        openedAt: Date.now(),
      };
      setSettings((current) => {
        const next = {
          ...current,
          recentLaunches: [
            recent,
            ...current.recentLaunches.filter((item) => item.url !== url),
          ].slice(0, 5),
        };
        try {
          window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        } catch {
          // Store provider reports persistence errors without blocking navigation.
        }
        return next;
      });
    },
    [setSettings],
  );

  const navigate = useCallback(
    (url: URL, title: string) => {
      addRecent(title, url.toString());
      if (settings.search.target === "new") {
        window.open(url.toString(), "_blank", "noopener,noreferrer");
      } else {
        window.location.assign(url.toString());
      }
    },
    [addRecent, settings.search.target],
  );

  const runSearch = useCallback(
    (value: string) => {
      const resolved = resolveSearchTarget(value, settings.search.provider);
      if (!resolved.ok) {
        setSearchError(resolved.error);
        return;
      }
      setSearchError(null);
      setQuery("");
      navigate(
        resolved.url,
        value.trim() || getDisplayHost(resolved.url.toString()),
      );
    },
    [navigate, settings.search.provider],
  );

  const launchLink = useCallback(
    (link: QuickLink) => {
      const resolved = resolveSearchTarget(link.url, settings.search.provider);
      if (!resolved.ok) {
        setNotice(`Could not open ${link.name}: ${resolved.error}`);
        return;
      }
      navigate(resolved.url, link.name);
    },
    [navigate, settings.search.provider],
  );

  const toggleFocus = useCallback(() => {
    setSettings((current) => {
      if (current.focus.running && current.focus.endsAt) {
        const remaining = Math.max(
          0,
          Math.ceil((current.focus.endsAt - Date.now()) / 1000),
        );
        return {
          ...current,
          focus: {
            ...current.focus,
            running: false,
            endsAt: null,
            remainingSeconds: remaining,
          },
        };
      }

      const remaining =
        current.focus.remainingSeconds > 0
          ? current.focus.remainingSeconds
          : current.focus.durationMinutes * 60;
      return {
        ...current,
        focus: {
          ...current.focus,
          running: true,
          remainingSeconds: remaining,
          endsAt: Date.now() + remaining * 1000,
        },
      };
    });
  }, [setSettings]);

  const resetFocus = () => {
    setSettings((current) => ({
      ...current,
      focus: {
        ...current.focus,
        running: false,
        endsAt: null,
        remainingSeconds: current.focus.durationMinutes * 60,
      },
    }));
  };

  const openSettings = useCallback((section: SettingsSection) => {
    setSettingsSection(section);
    setSettingsOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "Escape") {
        setPaletteOpen(false);
        setSettingsOpen(false);
        return;
      }

      if (
        event.key === "/" &&
        !editing &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !editing
      ) {
        const link = settings.quickLinks.find(
          (item) =>
            item.shortcutKey?.toLowerCase() === event.key.toLowerCase(),
        );
        if (link) {
          event.preventDefault();
          launchLink(link);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [launchLink, settings.quickLinks]);

  const clock = formatClock(now, settings.clock.format);
  const secondsIntoDay =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dayProgress = (secondsIntoDay / 86400) * 100;
  const dateLabel = `${new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now)} · week ${getWeekNumber(now)}`;
  const scheme = resolveForeground(settings.background);
  const focusMinutes = Math.floor(focusRemaining / 60);
  const focusSeconds = focusRemaining % 60;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runSearch(query);
  };

  return (
    <div
      className={`tabstart-shell mode-${settings.mode}`}
      data-scheme={scheme}
      data-hydrated={hydrated}
      data-time-ready={timeReady}
    >
      <AdaptiveBackground
        settings={settings.background}
        onErrorChange={setBackgroundError}
      />

      <header className="topbar">
        <a className="brand" href="#main-content" aria-label="TabStart home">
          <span className="brand-mark" aria-hidden="true">
            T
          </span>
          <span className="brand-name">TabStart / Field 02</span>
        </a>

        <div className="mode-switch" aria-label="Display mode">
          {(["quiet", "command"] as const).map((mode) => (
            <button
              type="button"
              className="mode-button"
              aria-pressed={settings.mode === mode}
              key={mode}
              onClick={() =>
                setSettings((current) => ({ ...current, mode }))
              }
            >
              {mode === "quiet" ? "Quiet" : "Command"}
            </button>
          ))}
        </div>

        <div className="top-actions">
          <button
            className="text-button command-trigger"
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
          >
            Command <span aria-hidden="true">/</span>
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={() => openSettings("background")}
            aria-label="Open settings"
            title="Settings"
          >
            <span aria-hidden="true">◎</span>
          </button>
        </div>
      </header>

      <main className="stage" id="main-content">
        <section className="time-field" aria-labelledby="date-label">
          <p className="eyebrow" id="date-label">
            {dateLabel}
          </p>
          <p className="clock" aria-label={`Current time ${clock.time}`}>
            <span>{clock.time}</span>
            {settings.clock.showSeconds && (
              <span className="seconds" aria-hidden="true">
                {clock.seconds}
              </span>
            )}
          </p>
          <div className="dayline-wrap" aria-label="Day progress">
            <div className="dayline" aria-hidden="true">
              <span
                className="dayline-fill"
                style={{ width: `${dayProgress}%` }}
              />
            </div>
            <div className="dayline-labels">
              <span>00:00</span>
              <span>{Math.round(dayProgress)}% of day</span>
              <span>24:00</span>
            </div>
          </div>
          <p className="quiet-note">{getGreeting(now)}</p>
        </section>

        <section className="command-field" aria-labelledby="command-title">
          <div className="command-content">
            <div className="command-intro">
              <h1 className="command-title" id="command-title">
                What are you here to do?
              </h1>
              <p className="command-caption">
                Search, open, resume, or capture. No feed between you and next
                move.
              </p>
            </div>

            <form className="search-form" role="search" onSubmit={handleSubmit}>
              <div className="search-shell">
                <span className="provider" aria-hidden="true">
                  Web / {settings.search.provider}
                </span>
                <label className="sr-only" htmlFor="search-input">
                  Search the web or enter a URL
                </label>
                <input
                  className="search-input"
                  id="search-input"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    if (searchError) setSearchError(null);
                  }}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Search, paste a URL, or type a command…"
                  aria-describedby={searchError ? "search-error" : undefined}
                />
                <span className="keycap" aria-hidden="true">
                  /
                </span>
              </div>
              {searchError && (
                <p className="field-error" id="search-error">
                  {searchError}
                </p>
              )}
            </form>

            <nav className="quick-links" aria-label="Quick links">
              {settings.quickLinks.slice(0, 5).map((link) => (
                <button
                  className="quick-link"
                  type="button"
                  key={link.id}
                  onClick={() => launchLink(link)}
                >
                  <span className="link-mark" aria-hidden="true">
                    {link.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="link-copy">
                    <span className="link-name">{link.name}</span>
                    <span className="link-key">
                      {link.shortcutKey
                        ? `Alt ${link.shortcutKey}`
                        : getDisplayHost(link.url)}
                    </span>
                  </span>
                </button>
              ))}
              <button
                className="quick-link add-quick-link"
                type="button"
                onClick={() => openSettings("links")}
              >
                <span className="link-mark" aria-hidden="true">
                  +
                </span>
                <span className="link-copy">
                  <span className="link-name">New link</span>
                  <span className="link-key">Local</span>
                </span>
              </button>
            </nav>

            <div className="work-shelf">
              <article className="work-card">
                <div className="card-head">
                  <p className="card-label">Today / one thing</p>
                  <p className="card-meta">
                    {settings.intention.completed ? "Complete" : "Open"}
                  </p>
                </div>
                <div className="intention-row">
                  <button
                    className="intention-check"
                    type="button"
                    aria-label={
                      settings.intention.completed
                        ? "Mark daily intention incomplete"
                        : "Mark daily intention complete"
                    }
                    aria-pressed={settings.intention.completed}
                    onClick={() =>
                      setSettings((current) => ({
                        ...current,
                        intention: {
                          ...current.intention,
                          completed: !current.intention.completed,
                        },
                      }))
                    }
                  >
                    <span aria-hidden="true">✓</span>
                  </button>
                  <label className="sr-only" htmlFor="intention-input">
                    Daily intention
                  </label>
                  <input
                    id="intention-input"
                    className="intention-input"
                    data-complete={settings.intention.completed}
                    value={settings.intention.text}
                    maxLength={160}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        intention: {
                          ...current.intention,
                          text: event.target.value,
                        },
                      }))
                    }
                  />
                </div>
                <div className="timer-row">
                  <span className="timer-readout" aria-label="Focus time remaining">
                    {String(focusMinutes).padStart(2, "0")}:
                    {String(focusSeconds).padStart(2, "0")}
                  </span>
                  <div className="timer-controls">
                    <button
                      className="timer-button primary"
                      type="button"
                      onClick={toggleFocus}
                    >
                      {settings.focus.running
                        ? "Pause"
                        : focusRemaining <
                            settings.focus.durationMinutes * 60
                          ? "Resume"
                          : "Start focus"}
                    </button>
                    <button
                      className="timer-button"
                      type="button"
                      onClick={resetFocus}
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </article>

              <article className="work-card">
                <div className="card-head">
                  <p className="card-label">Return to</p>
                  <p className="card-meta">Local recent</p>
                </div>
                {settings.recentLaunches.length > 0 ? (
                  <div className="return-list">
                    {settings.recentLaunches.slice(0, 3).map((item) => (
                      <button
                        className="return-item"
                        type="button"
                        key={item.id}
                        onClick={() =>
                          launchLink({
                            id: item.id,
                            name: item.title,
                            url: item.url,
                          })
                        }
                      >
                        <span className="return-dot" aria-hidden="true" />
                        <span className="return-copy">
                          <span className="return-name">{item.title}</span>
                          <span className="return-host">
                            {getDisplayHost(item.url)}
                          </span>
                        </span>
                        <span className="return-time">
                          {formatRelativeTime(item.openedAt, now.getTime())}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <strong>Nothing to resume yet.</strong>
                    <span>Links opened through TabStart appear here.</span>
                  </div>
                )}
              </article>
            </div>
          </div>
          <div className="quiet-message">
            <span>Press / when web is needed.</span>
            <strong>Until then, keep room quiet.</strong>
          </div>
        </section>
      </main>

      <footer className="statusbar">
        <div className="status-cluster">
          <span>
            <span className="live-dot" aria-hidden="true" />
            Local first
          </span>
          <span>{settings.background.kind} background</span>
        </div>
        <div className="status-cluster status-health">
          <span>Core works offline</span>
          <span>No account</span>
          <span>No feed</span>
        </div>
      </footer>

      {(storageError || backgroundError) && (
        <div className="persistent-notice" role="status">
          {storageError ?? backgroundError}
        </div>
      )}
      {notice && (
        <div className="toast" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      {paletteOpen && (
        <CommandPalette
          open
          links={settings.quickLinks}
          onClose={() => setPaletteOpen(false)}
          onSearch={runSearch}
          onLaunchLink={launchLink}
          onToggleQuiet={() =>
            setSettings((current) => ({
              ...current,
              mode: current.mode === "quiet" ? "command" : "quiet",
            }))
          }
          onToggleFocus={toggleFocus}
          onOpenSettings={() => openSettings("background")}
        />
      )}

      <SettingsPanel
        open={settingsOpen}
        activeSection={settingsSection}
        onSectionChange={setSettingsSection}
        onClose={() => setSettingsOpen(false)}
        onNotice={setNotice}
      />
    </div>
  );
}
