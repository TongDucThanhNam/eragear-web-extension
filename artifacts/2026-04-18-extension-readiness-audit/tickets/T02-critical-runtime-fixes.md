---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T02
producer: team-architect
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/04-execution-plan.md
consumers:
  - assigned executor
  - team-validator
freshness_rule: valid-for-this-session
---
# Ticket T02

## Objective
- Eliminate the critical runtime failures and harden AI-site request/stream handling without changing the permission model in this ticket.

## Assigned agent
team-heavy

## Estimated complexity
- 85

## Estimated risk
- 78

## Routing rationale
- This ticket spans the React content-script tree, background request routing, and multi-provider DOM adapters. It is high-blast-radius, multi-module, and directly affects user-visible failures.

## Context
### Goal
- Ship the highest-priority repo-side runtime fixes first so AI requests no longer destroy Cyborg state, concurrent requests no longer misroute, and AI-site adapters fail less silently.

### In-scope findings
- E01 — destructive Cyborg re-render
- E02 — `useState` used as `useEffect`
- E03 — background singleton race
- E04 — no selector fallback / silent DOM adapter failure
- E05 — DeepSeek role detection by index parity
- E06 — Claude role detection via `data-is-streaming`
- E07 — MutationObserver scoped to `document.body`
- E21 — deprecated `document.execCommand("insertText")`
- E24 — duplicate `onMessage` listeners / missing cleanup in Cyborg bootstrap

### Files likely touched
- `src/entrypoints/cyborg.content.tsx`
- `src/entrypoints/background.ts`
- `src/entrypoints/ai-sites.content.ts`
- `src/utils/ai-site-handler.ts`
- `src/constants/ai-sites.ts`
- `src/utils/extension-protocol.ts` only if a small message-shape clarification is required

### Implementation notes
- Consolidate Cyborg message handling into one persistent React tree. After initial mount, no runtime message path should replace the root with `root.render(<AppWrapper ...>)`.
- Resolve current repo reality, not just the audit snapshot: `App` already handles `AI_RESPONSE`, but old `main()` listeners and `AppWrapper` still exist. Remove duplication cleanly.
- Replace the module-level `originTabId` singleton with request-carried routing data. Preferred direction: preserve existing `originTabId` from `CMD_REQUEST_AI`, pass it through `ASK_AI`/`AI_STREAM_CHUNK`/return flow, and route responses using that data instead of shared mutable state.
- Narrow DOM observation to provider-specific conversation roots or known message containers; do not keep the whole-page `document.body` observer if a narrower target is available.
- Replace deprecated text insertion with a non-deprecated input/contenteditable update path that still triggers framework listeners.
- Add explicit failure signaling when required selectors are missing; do not preserve "silent false" behavior if a provider UI no longer matches.
- Keep this ticket out of permission/injection redesign; T04 owns that.

### Validation requirements
- Builds must still pass for Chrome and Firefox.
- Critical anti-patterns and singleton state must be absent from the codebase after the patch.
- Runtime message flow must remain compatible with existing `CMD_REQUEST_AI` senders.

### Done criteria
- Cyborg UI state is preserved across AI response completion.
- No `useState(() => setState(...))` anti-pattern remains.
- No module-level singleton `originTabId` remains in background routing.
- Claude/DeepSeek extraction logic is no longer based on the audited brittle heuristics.
- AI-site submission/streaming code surfaces failure explicitly when selectors are unavailable.

## Relevant repo context
- path: `src/entrypoints/cyborg.content.tsx`
  why_it_matters: Contains E01, E02, and E24 in one file; current file also shows partially duplicated message-flow logic that must be unified.
- path: `src/entrypoints/background.ts`
  why_it_matters: Owns E03; current routing is anchored on a single module-level `originTabId`.
- path: `src/entrypoints/ai-sites.content.ts`
  why_it_matters: Forwards `ASK_AI` and emits `AI_STREAM_CHUNK`; any request-scoped routing fix must stay compatible here.
- path: `src/utils/ai-site-handler.ts`
  why_it_matters: Owns E05, E06, E07, E21 and most DOM interaction behavior.
- path: `src/constants/ai-sites.ts`
  why_it_matters: Selector fallback inventory lives here; hardening should stay centralized.
- path: `src/components/QuickAI.tsx`, `src/components/AIHub.tsx`, `src/entrypoints/page-copilot.content.tsx`
  why_it_matters: Existing callers already pass `originTabId`; T02 should preserve that contract and avoid widening edits into these files.

## Allowed files
- `src/entrypoints/cyborg.content.tsx`
- `src/entrypoints/background.ts`
- `src/entrypoints/ai-sites.content.ts`
- `src/utils/ai-site-handler.ts`
- `src/constants/ai-sites.ts`
- `src/utils/extension-protocol.ts`

## Files to avoid
- `wxt.config.ts`
- `src/entrypoints/content.ts`
- `src/entrypoints/page-copilot.content.tsx`
- `src/entrypoints/popup/App.tsx`
- `src/components/CyborgSettingsMode.tsx`
- `package.json`
- lockfiles
- test/config/docs files

## Constraints / invariants
- Preserve existing Chrome and Firefox build viability.
- Do not add network calls, analytics, or server dependencies.
- Do not redesign permissions or broad-page injection here.
- Preserve existing caller contract for `CMD_REQUEST_AI`; if message fields are extended, maintain backward compatibility inside allowed files.
- Keep AI provider support limited to current providers; do not introduce new providers or feature scope.

## Acceptance criteria
- `src/entrypoints/cyborg.content.tsx` mounts one root and no longer re-renders the entire app tree in response to `AI_RESPONSE` or `CYBORG_TOGGLE_HIGHLIGHTER`.
- Duplicate/unscoped runtime listeners in Cyborg bootstrap are removed or fully cleaned up.
- `src/entrypoints/background.ts` no longer uses a shared singleton `originTabId`.
- Response/return routing is request-scoped enough to avoid cross-tab overwrite of concurrent requests.
- `src/utils/ai-site-handler.ts` no longer uses `document.execCommand("insertText")`.
- Claude and DeepSeek extraction no longer rely on the audited fragile role heuristics.
- Streaming observer scope is narrowed away from full-page `document.body` when a provider-specific root is available.
- Missing critical selectors now produce explicit failure behavior instead of silent no-op.
- `bun run compile`, `bun run build`, and `bun run build:firefox` pass.

## Validation commands
- `bun run compile`
- `bun run build`
- `bun run build:firefox`
- `rg -n 'root\.render\(<AppWrapper|let originTabId|document\.execCommand\("insertText"' src/entrypoints/cyborg.content.tsx src/entrypoints/background.ts src/utils/ai-site-handler.ts`

## Expected output
- worker output artifact
- repo diff limited to allowed files
- validation evidence showing successful compile/builds and removal of the audited anti-patterns

## Dependency
- none

## Execution mode
PARALLEL

## Stop conditions
- need file outside allowed files
- ticket context contradicts repo reality
- validation command unavailable in a way that invalidates acceptance

## Blockers
- none
