# TabStart 2 implementation audit

**Verified:** 2026-07-23  
**Scope:** source, storage paths, responsive UI, dependency tree, unit tests,
production build, and Playwright journeys in desktop Chrome and Pixel 7 sizing

## Verdict

The original page has been replaced with a dependable local-first start page.
The three release-blocking defects from the first audit are closed:

- Invalid background values no longer crash the client.
- Newly added shortcuts work immediately.
- Settings are visible and usable on touch/mobile layouts.

The product now has a coherent visual identity, one state owner, validated
storage, safe navigation, adaptive custom backgrounds, and automated regression
coverage. It is ready for local/hosted use. It is not yet packaged as a browser
extension.

## Current scorecard

| Area | Before | Now | Evidence |
|---|---:|---:|---|
| Product completeness | 2/10 | 8/10 | Search, palette, links, intention, timer, recents, backup, backgrounds |
| Reliability | 4/10 | 9/10 | Validated inputs, fallback media, schema coercion, shared store |
| Desktop UX | 4/10 | 9/10 | Field-journal command center, stable contrast layers |
| Mobile UX | 1/10 | 9/10 | Full-height responsive settings sheet tested at Pixel 7 size |
| Accessibility | 2/10 | 8/10 | Dialog semantics, focus trap/restore, labels, skip target, reduced motion |
| Maintainability | 4/10 | 9/10 | Smaller dependency set, typed feature boundaries, tests |
| Dependency health | 3/10 | 10/10 | `npm audit` reports zero vulnerabilities |
| Test readiness | 0/10 | 9/10 | 7 unit tests plus 3 targeted browser journeys |

## Remediation record

| Original finding | Resolution | Status |
|---|---|---|
| Invalid background crashes page | Draft validation, protocol allowlist, media probe, native media fallback | Closed |
| Shortcut stale until reload | One `SettingsProvider` owns and publishes settings | Closed |
| Mobile settings unusable | Visible 42 px trigger and 94dvh bottom sheet with horizontal section nav | Closed |
| Schema version not migrated | Versioned coercion, legacy migration, clamping, corrupt-data defaults | Closed |
| Bare-key shortcut hijacking | Explicit `Alt + key`, conflict checks, editing guard | Closed |
| Vulnerable dependency tree | Next updated, unused packages removed, patched transitive overrides | Closed |
| Unrestricted image optimizer | Remote media loads client-side after validation; no optimizer proxy | Closed |
| Inaccessible modal | Labeled modal dialog, Escape, trap, initial focus, restoration, backdrop close | Closed |
| Dead/unreachable settings | Old layout/theme fields and dead dependencies removed | Closed |
| Weak media lifecycle | MIME/size checks, IndexedDB metadata, object URL cleanup, recoverable fallback | Closed |
| Lint failures | Zero errors and warnings | Closed |
| Stale metadata/docs | Accurate title, description, icon, README, and controls | Closed |
| No test safety net | Vitest and Playwright gates added | Closed |

## Adaptive-background contract

```text
custom image/video
  → type and size validation
  → image tone sample (light / dark / mixed)
  → automatic foreground scheme
  → global scrim
  → localized clock and command canopies
  → translucent work surfaces
  → edge vignette and optional grain
```

If local media is missing or remote media stops loading, TabStart keeps the UI
alive on the selected built-in field and reports a recoverable notice.

## Verification record

| Check | Result |
|---|---|
| `npm run lint` | Pass, 0 findings |
| `npm run typecheck` | Pass |
| `npm test` | Pass, 7/7 |
| `npm run build` | Pass, static `/` route |
| `npm audit` | Pass, 0 vulnerabilities |
| Desktop custom-background journey | Pass |
| Bright image tone → dark ink | Pass |
| Local background survives reload | Pass |
| New `Alt + key` link works immediately | Pass |
| Invalid remote scheme stays in dialog | Pass |
| Pixel 7 settings sheet | Pass |
| Console/page errors in main journey | None |

## Ranked remaining work

### P1 — next distribution milestone

1. **Package as an actual New Tab extension.** Add Manifest V3 packaging,
   install instructions, Chrome/Edge proof, and Firefox proof.
2. **Add quick-link editing and drag/keyboard reordering.** Delete/add works;
   editing currently means recreate.
3. **Add an application error boundary.** Feature-level failures are handled,
   but a completely unexpected React error should offer safe reset.

### P2 — useful refinements

4. Add arrow-key active selection to the command palette.
5. Add optional video poster selection or manual tone choice; video currently
   defaults to the safe mixed-tone scheme.
6. Add a validated import preview/diff before replacing settings.
7. Add 200% zoom and screen-reader automation to the browser gate.

### P3 — only after real usage

8. Optional bookmarks/recently-closed adapters with permission education.
9. Named link workspaces.
10. Optional weather with caching and visible provider attribution.

No feed, account, mandatory AI, or surveillance analytics are recommended.
