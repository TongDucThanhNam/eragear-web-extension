---
artifact_type: worker_output
session_id: 2026-04-18-extension-readiness-audit
task_id: T04
producer: team-heavy
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/tickets/T04-permission-and-injection-scope.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T02-output.md
consumers:
  - orchestrator
  - team-validator
freshness_rule: valid-for-this-session
---

# Worker Output — T04 Permission and Injection Scope

## Summary

All four in-scope findings (E11, E12, E23, E26) have been addressed within the allowed file set. The extension no longer requests blanket `<all_urls>` or `*://*/*` host permissions. All three arbitrary-page content scripts (content extraction, cyborg UI, page copilot) have been converted to `registration: "runtime"` — they are built by WXT but NOT auto-injected via the manifest, and are only injected on demand when the user explicitly triggers them (popup open for clipper, toggle click for cyborg). Page Copilot is gated/disabled pending a future user-gesture activation path. Cyborg UI now uses Shadow DOM isolation instead of raw `document.body.appendChild`. The deprecated WXT `runner` config has been removed. Permission-facing docs (PRIVACY_POLICY.md, STORE_SUBMISSION_GUIDE.md) have been updated to truthfully describe the new `activeTab` + `scripting` user-gesture model.

A hidden coupling was discovered and resolved: WXT auto-generates `host_permissions` and `web_accessible_resources` entries from content script `matches` even when `registration: "runtime"` is set. A build-time manifest hook in `wxt.config.ts` strips these broad patterns from the generated manifest.

## Files changed

| File | Summary |
|------|---------|
| `wxt.config.ts` | Removed `<all_urls>` from `host_permissions`; removed deprecated `runner` config block; added `scripting` permission; added `build:manifestGenerated` hook to strip WXT-auto-generated broad host_permissions (`<all_urls>`, `*://*/*`) and WAR entries with `<all_urls>` matches from the final manifest |
| `src/entrypoints/content.ts` | Added `registration: "runtime"` — content extraction script no longer auto-injected passively on every page; injected on demand by popup via `browser.scripting.executeScript` |
| `src/entrypoints/cyborg.content.tsx` | Added `registration: "runtime"` and `cssInjectionMode: "ui"`; replaced raw `document.body.appendChild` mount with WXT `createShadowRootUi` for full Shadow DOM isolation; added re-injection guard via `eragear-cyborg-mounted` element check; imported `createShadowRootUi` from `wxt/utils/content-script-ui/shadow-root`; preserved T02's single-React-tree and stateRef patterns |
| `src/entrypoints/page-copilot.content.tsx` | Added `registration: "runtime"` — gated/disabled for this pass since no safe user-gesture activation path exists in the current UX; added explanatory comment |
| `src/entrypoints/popup/App.tsx` | `requestContentExtraction()` now injects `content-scripts/content.js` on demand via `browser.scripting.executeScript` before sending `CMD_EXTRACT_CONTENT` message; handles injection failures gracefully (restricted pages, already-injected) |
| `src/components/CyborgSettingsMode.tsx` | Added `browser` import from `wxt/browser`; `toggleHighlighter()` now injects `content-scripts/cyborg.js` on demand via `browser.scripting.executeScript` before sending `CYBORG_TOGGLE_HIGHLIGHTER` message; handles injection failures gracefully |
| `PRIVACY_POLICY.md` | Updated date to 2026-04-18; rewrote Section 4 to describe `activeTab` + `scripting` + domain-scoped host permissions model; explicitly states no blanket `<all_urls>` is used; documents each permission and each host permission scope |
| `STORE_SUBMISSION_GUIDE.md` | Updated permissions bullet in store listing description; rewrote permissions justification template for store reviewers to describe `activeTab` + `scripting` model and domain-scoped-only host permissions |

## Findings addressed

| Finding | Description | Resolution |
|---------|-------------|------------|
| E11 | Overbroad `<all_urls>` permission | Removed from `host_permissions` in wxt.config.ts; build-time manifest hook strips auto-generated broad patterns from runtime content scripts |
| E12 | Cyborg UI injected into `document.body` without Shadow DOM isolation | Replaced with WXT `createShadowRootUi` + `cssInjectionMode: "ui"` for full Shadow DOM isolation; added re-injection guard |
| E23 | `content.ts` matches `*://*/*` (passive all-pages extraction) | Converted to `registration: "runtime"`; no longer in manifest `content_scripts`; injected on demand by popup via `scripting.executeScript` |
| E26 | WXT `runner` deprecation warning | Removed deprecated `runner` config block from wxt.config.ts entirely |

## Validation results

| Command / Check | Status | Summary |
|-----------------|--------|---------|
| `bun run compile` | ✅ PASS | TypeScript compilation succeeds with no errors |
| `bun run build` | ✅ PASS | Chrome MV3 production build succeeds |
| `bun run build:firefox` | ✅ PASS | Firefox MV2 production build succeeds |
| Manifest `<all_urls>` / `*://*/*` audit (Chrome) | ✅ PASS | No `<all_urls>` or `*://*/*` in `host_permissions` or `content_scripts` |
| Manifest `<all_urls>` / `*://*/*` audit (Firefox) | ✅ PASS | No `<all_urls>` or `*://*/*` in `permissions` or `content_scripts` |
| `runner:` check in wxt.config.ts | ✅ PASS | No `runner:` key present (only appears in hook filter logic as a string literal being compared) |
| `activeTab` in permissions docs | ✅ PASS | Present in wxt.config.ts permissions, PRIVACY_POLICY.md Section 4, STORE_SUBMISSION_GUIDE.md permissions section |
| WAR `<all_urls>` audit | ✅ PASS | `web_accessible_resources` contains only google_overlay.css scoped to google.com domains; no `<all_urls>` WAR entries |

### Manifest evidence (Chrome MV3)

- **permissions**: `["activeTab", "tabs", "storage", "scripting"]`
- **host_permissions**: Domain-scoped only — eragear.app, localhost, google.com/search, chatgpt.com, claude.ai, gemini.google.com, grok.x.ai, chat.deepseek.com
- **content_scripts**: 3 entries — AI providers (6 domains), eragear bridge (2 patterns), google search (2 patterns) — no broad-pattern entries
- **web_accessible_resources**: 1 entry — google_overlay.css scoped to google.com only

### Manifest evidence (Firefox MV2)

- **permissions**: Same domain-scoped set merged into MV2 permissions array format; no broad patterns
- **content_scripts**: Same 3 domain-scoped entries
- **web_accessible_resources**: google_overlay.css only (string format for MV2)

## Acceptance criteria verification

| Criterion | Status |
|-----------|-------|
| `wxt.config.ts` no longer contains `<all_urls>` | ✅ PASS |
| `wxt.config.ts` no longer uses deprecated `runner` | ✅ PASS |
| Arbitrary-page features moved to explicit user-gesture model or disabled | ✅ PASS |
| `content.ts` no longer passive `matches: ["*://*/*"]` | ✅ PASS — `registration: "runtime"` prevents manifest registration |
| `cyborg.content.tsx` no longer raw unisolated body mount | ✅ PASS — uses `createShadowRootUi` with Shadow DOM |
| Permission-facing docs describe actual model without inventing URLs | ✅ PASS |
| `bun run compile` passes | ✅ PASS |
| `bun run build` passes | ✅ PASS |
| `bun run build:firefox` passes | ✅ PASS |

## Residual risks / limitations

- **Page Copilot disabled**: The page copilot overlay is gated via `registration: "runtime"` with no injection path in this pass. A future ticket should add a user-gesture activation path (e.g., a button in the popup to activate page copilot on the current page).
- **Timing of programmatic injection**: A 100–150ms `setTimeout` bridges between `executeScript` and `sendMessage`. In extremely slow environments this may be insufficient. A more robust approach would have the injected script signal readiness via `browser.runtime.sendMessage`, but that requires changes to `background.ts` (outside allowed files).
- **WXT auto-generated host_permissions coupling**: The manifest hook in `wxt.config.ts` filters out broad patterns that WXT auto-generates from content script `matches` even with `registration: "runtime"`. If WXT changes its output format in a future version, this hook may need updating. The hook includes comments explaining its purpose and the patterns it targets.
- **Firefox `scripting` API compatibility**: Firefox supports `browser.scripting.executeScript` since v102+. The project targets `strict_min_version: 128.0`, so this is confirmed compatible.
- **Re-injection handling**: Cyborg uses `getElementById("eragear-cyborg-mounted")` guard to prevent double-mounting. Content extraction script (`content.ts`) re-registers its listener on re-injection, which is harmless since the WXT context invalidation cleanup handles the old listener.
- **No invented public URLs**: PRIVACY_POLICY.md and STORE_SUBMISSION_GUIDE.md retain existing `[URL]` / `[INSERT ...]` placeholders. No fabricated hosted URLs, repo URLs, store accounts, or screenshots were added.

## Recommended next consumer

- **orchestrator** → All T04 acceptance criteria pass; proceed to validation and/or integration.
- **team-validator** → Verify acceptance criteria independently; focus on manifest cleanliness and runtime behavior of the on-demand injection flows.