# TabStart 2

A local-first browser start page that stays quiet until you need a command
center. It combines an adaptive background system, search, quick links, a daily
intention, and a focus timer without accounts, feeds, or tracking.

## What changed

TabStart 2 is a full remake of the original single-clock page:

- **Adaptive custom backgrounds** — local images and videos, validated remote
  media, automatic image-tone sampling, light/dark ink switching, contrast
  veils, focal-point controls, brightness, saturation, and blur.
- **Quiet and Command modes** — keep the page atmospheric or reveal the full
  work surface.
- **Safe search and navigation** — URL detection, four search providers, and
  current/new-tab behavior.
- **Immediate quick links** — new links work without a reload and use explicit
  `Alt + key` shortcuts.
- **Command palette** — press `/` to search commands and links.
- **Daily intention and focus timer** — small, persistent tools instead of a
  widget wall.
- **Local recents** — only links opened through TabStart, stored on this device.
- **Responsive settings** — desktop control panel and a real mobile sheet with
  keyboard focus management.
- **Backup and recovery** — checked JSON import/export and a two-step reset.

## Why custom backgrounds remain readable

The background and the interface are separate systems:

1. Uploaded images are sampled locally as light, dark, or mixed.
2. Auto foreground chooses dark or light interface ink.
3. A global scrim normalizes extreme brightness.
4. Local contrast canopies protect the clock and command surface.
5. Translucent work surfaces preserve legibility over busy images.

The Background section lets you tune the veil, foreground, focal point,
brightness, saturation, and blur. Local media stays in IndexedDB and is never
uploaded by TabStart.

Supported files:

- Images: AVIF, GIF, JPG, PNG, WebP — up to 20 MB
- Videos: MP4, OGG, WebM — up to 80 MB

## Run locally

Requirements: a current Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a production check:

```bash
npm run build
npm run start
```

## Controls

| Action | Control |
|---|---|
| Open command palette | `/` |
| Open a quick link | `Alt + assigned key` |
| Close the top dialog | `Escape` |
| Switch visual state | Quiet / Command in the header |
| Customize background | Settings → Background |

Shortcuts are ignored while typing in an input or editor.

## Quality gates

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit
```

The browser suite uses Playwright and Chrome Stable. On Windows, a custom
executable can be supplied with:

```powershell
$env:PLAYWRIGHT_CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:e2e
```

## Storage and privacy

- Settings: browser `localStorage`
- Local background file: IndexedDB via `idb-keyval`
- Application backend: none
- Account: none
- Analytics: none
- Background upload: none

Exported settings intentionally exclude local image/video blobs.

## Project map

```text
app/                         Next.js shell and visual system
components/AdaptiveBackground.tsx
components/TabStartApp.tsx   Main interaction surface
components/SettingsPanel.tsx
components/CommandPalette.tsx
lib/settings.ts              Schema, migration, validation, navigation
lib/settings-store.tsx       One reactive settings owner
lib/media.ts                 Media validation, probing, tone sampling
lib/db.ts                    IndexedDB media repository
e2e/                         Browser journeys
```

The current deliverable is a web start page. Packaging it as a Chrome/Edge/
Firefox New Tab extension is the next distribution step, not a capability
claimed by this repository today.

See [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) for verified remediation and the
ranked remaining work. See [REMAKE_BLUEPRINT.md](./REMAKE_BLUEPRINT.md) for the
larger product direction.

## License

MIT — see [LICENSE](./LICENSE).
