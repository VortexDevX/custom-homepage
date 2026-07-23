# TabStart 2 remake blueprint

> **Implementation status — 2026-07-23:** the dependable web core is now built
> in the existing Next.js stack: adaptive backgrounds, shared state, search,
> command palette, quick links, intention, timer, backup/recovery, responsive
> settings, and automated tests. The WXT/Manifest V3 sections below remain the
> next distribution phase, not current capability.

## Product thesis

**Working name:** TabStart 2 — Quiet Command Center  
**Core promise:** Open a calm page. Find, launch, capture, or resume anything in seconds.  
**Product stance:** local-first, no account required, no feed, no ads, no surveillance, no mandatory AI.

Existing alternatives already compete on widget quantity. TabStart should compete on state design:

1. **Quiet state** gives time, date, one intention, and atmosphere.
2. **Command state** appears on `/`, `Space`, click, or touch and handles search, links, bookmarks, actions, and calculations.
3. **Focus state** temporarily reduces the page to one task and timer.

This prevents the usual customizable-dashboard failure: every enabled feature fighting for permanent screen space.

## Design direction

### Aesthetic

**Field journal × instrument panel**

- Editorial warmth: paper/ink typography, deliberate negative space, human phrasing
- Instrument precision: day-progress line, tabular time, compact status labels, visible keyboard contracts
- No purple SaaS gradient, generic glass-card grid, or permanent sidebar

### Differentiation anchor

The clock sits on a horizontal **dayline** showing elapsed daylight/day progress. It is both the main visual signature and useful orientation. Removing the logo should still leave a recognizable TabStart screen.

### DFII

| Dimension | Score | Reason |
|---|---:|---|
| Aesthetic impact | 4/5 | Dayline and editorial composition are memorable without visual noise |
| Context fit | 5/5 | Calm-to-command transition matches new-tab behavior |
| Implementation feasibility | 4/5 | CSS and small React state machines are sufficient |
| Performance safety | 5/5 | No canvas, 3D, heavy shader, or mandatory network media |
| Consistency risk | 3/5 | Requires disciplined type and spacing tokens |
| **DFII** | **15** | Execute |

### Design system snapshot

- **Display:** Fraunces Variable, bundled locally; warm, expressive clock and greeting
- **UI/body:** Manrope Variable, bundled locally; compact, readable controls
- **Data/keys:** IBM Plex Mono, bundled locally; tabular numerals and shortcuts
- **Ink:** `#171812`
- **Paper:** `#F1EBDD`
- **Lichen accent:** `#D7FF64`
- **Rust accent for destructive/error only:** `#D46B4D`
- **Spacing rhythm:** 4, 8, 12, 18, 24, 36, 56, 84
- **Motion:** one 220 ms command-shelf reveal, small press feedback, no ambient animation except dayline progression
- **Radius:** 6 px controls, 12 px panels, one 24 px command shelf; no universal pills

Production must bundle fonts and icons. No runtime font CDN belongs in the extension.

## Primary screen

### Desktop composition

```text
┌──────────────────────────────────────────────────────────────────┐
│ TABSTART / QUIET                    Quiet  Command   Settings     │
│                                                                  │
│ Thursday 23 July        09:31                                  38%│
│ ────────────────────────●──────────────────────────────────────── │
│                         What are you here to do?                  │
│                         [ Search or run a command           / ]   │
│                                                                  │
│                         GitHub  Mail  Calendar  Drive  +          │
│                                                                  │
│                         TODAY                    RETURN TO         │
│                         Finish redesign brief    Closed tab…      │
│                         25:00 Start focus         Workspace…       │
│                                                                  │
│ Local weather · cached              Data stays on this device    │
└──────────────────────────────────────────────────────────────────┘
```

Quiet mode removes the command shelf, links, Today, and Return sections. Time, dayline, date, intention, and visible controls remain.

### Mobile composition

- Visible 44 × 44 settings control in header
- Clock and dayline first
- Full-width command field
- Horizontally scrollable quick links with keyboard shortcuts hidden
- Today and Return become stacked disclosure rows
- Settings opens as a full-height bottom sheet
- No fixed desktop sidebar

## Feature contract

### Release 1 — dependable core

| Feature | Working definition |
|---|---|
| Onboarding | Three steps: choose search provider, add/import links, choose visual mode; skippable |
| Search/URL bar | Detect URL vs query; provider templates; safe protocol allowlist; submit on Enter |
| Command palette | Search links/actions; keyboard and touch; arrow navigation; Escape closes; focus restored |
| Quick links | Add/edit/delete/reorder/group; favicon fallback; new/current tab choice; conflict-free shortcuts |
| Quiet/Command modes | One persistent preference; command mode always one action away |
| Daily intention | One editable local item with completion and daily rollover |
| Focus timer | 25/5 defaults, configurable, pause/resume/reset, optional notification permission |
| Clock/date/dayline | Locale-aware, 12/24-hour, seconds optional, week/day progress optional |
| Backgrounds | Curated gradients, solid colors, validated local image/video, safe URL import |
| Settings | Searchable sections, responsive sheet, immediate preview with Apply/Undo |
| Backup | Versioned JSON export/import with preview and validation |
| Recovery | Error boundary, reset only affected feature, last-known-good settings |
| Offline | Shell, local media, links, intention, and timer work with no network |

### Release 1.1 — useful network features

| Feature | Rules |
|---|---|
| Weather | Off by default; manual city first; geolocation optional; cached; last-updated and provider attribution visible |
| Search suggestions | Off by default; explain provider requests; debounce and cancel stale calls |
| Background sources | Provider-specific allowlist, attribution, caching, and graceful fallback |

Open-Meteo is viable for a free non-commercial build without an API key, but attribution is required and the free service has limits/no uptime guarantee. Keep a provider adapter so commercial distribution can switch plans or self-host.

### Release 1.2 — extension-enhanced browser tools

Each capability is opt-in and requests its permission only when enabled.

| Capability | Permission | UX |
|---|---|---|
| Search bookmarks | `bookmarks` | Explain “read and change bookmarks” warning before browser prompt |
| Frequent sites | `topSites` | Read-only grid; user can disable or pin selected results |
| Recently closed | `sessions` | Show last five; explicit Restore action |
| Sync small settings | `storage` | Sync preferences and link metadata only |

Do not request `history`, broad host access, or `tabs` for the initial product.

### Later, only after usage evidence

- Link workspaces that open a reviewed group of tabs
- Local calculator and unit conversion in command palette
- Multiple named layouts
- Localization
- Optional custom CSS with safe reset
- Extension side panel for persistent tasks

### Explicit non-goals

- News/social feed
- Account system in first release
- Cloud note service
- Remote analytics by default
- Generative AI panel
- Plugin marketplace
- Team collaboration

## Architecture

### Recommended stack

- **WXT + React + TypeScript + Vite** for Chrome, Edge, and Firefox extension builds
- **Manifest V3** for Chromium targets
- **Tailwind CSS v4 or plain token CSS**, but keep the visual system in CSS variables
- **Zod** for persisted schemas, import validation, and migrations
- **idb-keyval** behind a repository for binary media
- **Vitest + React Testing Library** for state/components
- **Playwright** for new-tab, keyboard, storage, and responsive flows

WXT currently supports browser-targeted builds and MV2/MV3 variants from one codebase. It should be an implementation tool, not a runtime dependency users feel.

### Proposed structure

```text
apps/
  extension/
    entrypoints/
      newtab/
      background.ts
    public/
      fonts/
      icons/
      themes/
    wxt.config.ts
  web-demo/
    src/
packages/
  core/
    commands/
    links/
    timer/
    weather/
    settings/
  platform/
    browser-adapter.ts
    web-adapter.ts
  storage/
    schema.ts
    migrations/
    settings-store.ts
    media-repository.ts
  ui/
    tokens.css
    components/
tests/
  e2e/
  fixtures/
```

If a monorepo feels excessive during implementation, keep these boundaries inside one WXT app first. Preserve the adapters and feature folders.

### State model

One application store owns state. Components never call independent localStorage hooks.

```ts
type AppState = {
  schemaVersion: 1;
  mode: "quiet" | "command";
  appearance: AppearanceSettings;
  clock: ClockSettings;
  search: SearchSettings;
  links: LinkGroup[];
  intention: DailyIntention | null;
  timer: TimerSettings;
  weather: WeatherSettings;
  permissions: PermissionPreferences;
};
```

Store rules:

1. Load defaults synchronously.
2. Hydrate validated persisted state.
3. Migrate sequentially.
4. Publish one reactive state snapshot.
5. Debounce durable writes.
6. Listen to `browser.storage.onChanged`.
7. Keep media outside the JSON settings object.
8. Export a versioned, validated backup.

### Storage allocation

| Data | Storage |
|---|---|
| Theme, mode, clock, search, link metadata | `browser.storage.sync` when enabled, otherwise local |
| Tasks/intention/timer state | `browser.storage.local` |
| Background blobs | IndexedDB |
| Temporary command state | memory/session storage |
| Weather cache | local storage with timestamp and expiry |

Chrome documents roughly 100 KB for sync storage with an 8 KB per-item limit and roughly 10 MB for local storage. Do not put images, videos, or sensitive data in sync storage.

## Safety contracts

### URL handling

- Parse before save or navigation.
- Permit `https:` and `http:` by default.
- Permit custom protocols only through an explicit advanced allowlist.
- Normalize display values separately from navigation values.
- Never render a draft URL through an image component.
- Add load timeout, last-good fallback, inline error, and retry.

### Media handling

- Check actual type, not only extension.
- Decode before committing.
- Enforce configurable image/video size limits.
- Store one active asset plus metadata.
- Replace atomically; delete old blob only after new blob succeeds.
- Revoke every object URL at ownership boundary.
- Show quota failure and preserve existing background.

### Permissions

- Core new tab: only `storage`.
- Bookmarks, top sites, sessions, geolocation, and notifications: optional and feature-triggered.
- Explain value and browser warning before requesting.
- Product stays useful when every optional permission is declined.

## Interaction rules

- `/` opens command palette unless focus is already in an editor.
- `Space` opens command mode only when the address bar has yielded focus and page body is active.
- Custom shortcuts require a modifier by default (`Alt+G`, not bare `G`).
- Escape closes the topmost layer.
- Enter activates the selected command.
- Arrow keys move selection.
- Focus never lands behind an open sheet/dialog.
- All actions remain available by pointer and touch.
- Destructive actions support Undo.

## Quality gates

### Functional

- New shortcut works immediately, before reload.
- Import/export round-trip is lossless.
- Corrupt or old settings migrate or recover without blank page.
- Invalid URL never crashes or replaces last good state.
- Denied storage/media/permission operations show recoverable errors.
- Timer survives reload using timestamps, not interval counts.
- Offline start opens with the full core experience.

### Accessibility

- WCAG 2.2 AA contrast
- Full keyboard operation
- Visible focus
- Correct dialog/sheet semantics
- Reduced-motion support
- 200% zoom without clipped controls
- Screen-reader names for every icon/control
- Date/time announcements do not update every second

### Responsive

Test at minimum:

- 390 × 844 touch
- 768 × 1024 tablet
- 1366 × 768 laptop
- 1440 × 900 desktop
- 2560 × 1440 wide display

### Performance budgets

- No blocking network request for first render
- No layout shift from clock or font loading
- Locally bundled subset fonts
- Lazy-load settings and optional feature code
- Pause video when tab is hidden
- Respect reduced motion and data-saving preferences
- Warm new-tab interaction ready under 300 ms on a normal desktop target
- Initial extension JS budget: 180 KB gzip, reviewed with bundle analysis

## Delivery plan

### Phase 0 — freeze and test the current behavior

- Preserve current app on a legacy branch/tag
- Add browser tests reproducing the three P0 bugs
- Capture current storage fixtures for migration tests

### Phase 1 — extension foundation

- Scaffold WXT React app
- Add platform adapter, schema, migrations, reactive store, error boundary
- Build Chrome/Edge/Firefox packages
- Add CI lint/type/unit/build gates

### Phase 2 — core interaction

- Implement dayline design
- Implement search/command palette and quick links
- Implement responsive settings sheet
- Implement validated media pipeline and import/export

### Phase 3 — focus features

- Daily intention
- Focus timer
- Quiet/Command modes
- Optional cached weather

### Phase 4 — browser powers

- Optional bookmarks, top sites, and recently closed adapters
- Permission education screens
- Cross-browser compatibility fallbacks

### Phase 5 — release proof

- Playwright extension flows
- Accessibility audit
- Bundle/performance report
- Privacy policy and permission rationale
- Store listing assets and signed packages

## Definition of done

Remake is done only when:

- All P0/P1 findings in `PROJECT_AUDIT.md` are closed or explicitly waived.
- Lint, typecheck, unit, build, and browser tests pass.
- Chrome/Edge and Firefox packages install and replace New Tab.
- Core works offline.
- Optional permissions are requested only at feature use.
- Invalid inputs cannot blank/crash the page.
- Mobile settings are fully usable.
- Fresh-add shortcuts work immediately.
- A versioned backup imports into a clean profile.
- Dependency audit has no unreviewed high/critical direct findings.

## Research basis

- Chrome requires a bundled extension page for New Tab overrides and recommends keeping it quick and small: <https://developer.chrome.com/docs/extensions/develop/ui/override-chrome-pages>
- Firefox/WebExtensions use `chrome_url_overrides.newtab`: <https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/chrome_url_overrides>
- Chrome extension storage quotas and behavior: <https://developer.chrome.com/docs/extensions/reference/api/storage/>
- Chrome recommends optional permissions for non-core features: <https://developer.chrome.com/docs/extensions/develop/security-privacy/user-privacy>
- WXT browser/build support: <https://wxt.dev/>
- Open-Meteo usage and attribution terms: <https://open-meteo.com/en/pricing>
- Category references: <https://tabliss.io/>, <https://bonjourr.fr/>, <https://muetab.com/>, <https://www.momentumdash.com/>
