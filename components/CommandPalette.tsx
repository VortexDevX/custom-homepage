"use client";

import { QuickLink } from "@/lib/settings";
import {
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface CommandPaletteProps {
  open: boolean;
  links: QuickLink[];
  onClose: () => void;
  onSearch: (query: string) => void;
  onLaunchLink: (link: QuickLink) => void;
  onToggleQuiet: () => void;
  onToggleFocus: () => void;
  onOpenSettings: () => void;
}

interface Command {
  id: string;
  glyph: string;
  label: string;
  detail: string;
  keywords: string;
  run: () => void;
}

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export default function CommandPalette({
  open,
  links,
  onClose,
  onSearch,
  onLaunchLink,
  onToggleQuiet,
  onToggleFocus,
  onOpenSettings,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const commands = useMemo<Command[]>(
    () => [
      {
        id: "search",
        glyph: "↗",
        label: "Search the web",
        detail: "Use selected search provider",
        keywords: "search web query",
        run: () => {
          onClose();
          onSearch(query);
        },
      },
      {
        id: "quiet",
        glyph: "Q",
        label: "Toggle Quiet mode",
        detail: "Hide tools until needed",
        keywords: "quiet calm mode",
        run: () => {
          onClose();
          onToggleQuiet();
        },
      },
      {
        id: "focus",
        glyph: "25",
        label: "Start or pause focus",
        detail: "Control local focus timer",
        keywords: "timer focus pomodoro",
        run: () => {
          onClose();
          onToggleFocus();
        },
      },
      {
        id: "settings",
        glyph: "◎",
        label: "Open settings",
        detail: "Background, links, and preferences",
        keywords: "settings background appearance links",
        run: () => {
          onClose();
          onOpenSettings();
        },
      },
      ...links.map(
        (link): Command => ({
          id: `link-${link.id}`,
          glyph: link.name.slice(0, 1).toUpperCase(),
          label: `Open ${link.name}`,
          detail: link.url,
          keywords: `${link.name} ${link.url}`,
          run: () => {
            onClose();
            onLaunchLink(link);
          },
        }),
      ),
    ],
    [
      links,
      onClose,
      onLaunchLink,
      onOpenSettings,
      onSearch,
      onToggleFocus,
      onToggleQuiet,
      query,
    ],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter((command) =>
      `${command.label} ${command.detail} ${command.keywords}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    inputRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    );
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (filtered[0]) {
      filtered[0].run();
      return;
    }
    if (query.trim()) {
      onClose();
      onSearch(query);
    }
  };

  return (
    <div className="modal-layer">
      <button
        className="modal-backdrop"
        type="button"
        aria-label="Close command palette"
        onClick={onClose}
        tabIndex={-1}
      />
      <section
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-palette-title"
        ref={panelRef}
        onKeyDown={handlePanelKeyDown}
      >
        <h2 id="command-palette-title" className="sr-only">
          Command palette
        </h2>
        <label className="sr-only" htmlFor="command-query">
          Search commands
        </label>
        <input
          id="command-query"
          ref={inputRef}
          className="palette-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleInputKeyDown}
          autoComplete="off"
          placeholder="Run a command…"
        />
        <div className="palette-results">
          {filtered.map((command) => (
            <button
              className="palette-command"
              type="button"
              key={command.id}
              onClick={command.run}
            >
              <span className="command-glyph" aria-hidden="true">
                {command.glyph}
              </span>
              <span className="palette-command-copy">
                <strong>{command.label}</strong>
                <span>{command.detail}</span>
              </span>
              <span className="command-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <button
              className="palette-empty"
              type="button"
              onClick={() => {
                onClose();
                onSearch(query);
              }}
            >
              Search web for “{query}”
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
