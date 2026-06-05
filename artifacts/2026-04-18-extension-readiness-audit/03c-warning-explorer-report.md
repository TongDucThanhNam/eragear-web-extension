---
artifact_type: explorer_report
session_id: 2026-04-18-extension-readiness-audit
task_id: explorer-003
producer: team-explorer
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: c94b8011ffa5ce83df40283395c989c427aa155d
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T06-output.md
consumers:
  - orchestrator
  - team-heavy
freshness_rule: valid-for-this-session
---
# Explorer Report — Final Lint Blocker

## Summary

After T06 cleanup, `bun run lint` reports **0 errors, 13 warnings** — all `@typescript-eslint/no-explicit-any`. The command exits non-zero only because of `--max-warnings=0` combined with these pre-existing type-wideness warnings. All 13 warnings are in validated runtime code touched by T02 (AI copy overlay) and T04 (Cyborg mode, Google overlay, auto-sync). Resolving them requires **non-mechanical type narrowing** — not just removing dead code.

## Warning Map

All 13 warnings are explicit `any` type annotations. The source is ESLint rule `@typescript-eslint/no-explicit-any: warn` in `eslint.config.mjs:17`.

| # | File | Line | Expression | Category |
|---|------|------|------------|----------|
| 1 | `src/entrypoints/auto-sync.content.ts` | 36 | `messages: any[]` parameter | WXT/browser message |
| 2 | `src/entrypoints/background.ts` | 203 | `changeInfo: any` listener param | Chrome API |
| 3 | `src/entrypoints/ai-copy-ui.content.tsx` | 29 | `ctx: any` content script ctx | WXT framework |
| 4 | `src/components/QuickAI.tsx` | 29 | `message: any` runtime listener | browser API |
| 5 | `src/components/HighlighterPen.tsx` | 71 | `result as any` storage cast | browser storage |
| 6 | `src/components/CyborgSettingsMode.tsx` | 6 | `mode: any` prop callback | React prop |
| 7 | `src/entrypoints/cyborg.content.tsx` | 49 | `message: any` runtime listener | browser API |
| 8 | `src/entrypoints/cyborg.content.tsx` | 321 | `item: any` onSelectItem prop | React prop |
| 9 | `src/components/ClipboardBoard.tsx` | 28 | `result as any` storage cast | browser storage |
| 10 | `src/components/ClipboardBoard.tsx` | 35 | `changes as any` storage listener | browser storage |
| 11 | `src/entrypoints/google_overlay.content.tsx` | 20 | `ctx: any` content script ctx | WXT framework |
| 12 | `src/constants/prompt-templates.ts` | 249 | `category as any` cast | custom type assertion |
| 13 | `src/constants/prompt-templates.ts` | 250 | `provider as any` cast | custom type assertion |

## Risk Hotspots

### T02/T04 Shared Files (HIGH RISK — typing changes could affect validated behavior)

| File | Warnings | Why Risky |
|------|----------|-----------|
| `src/entrypoints/cyborg.content.tsx` | #7, #8 | T04 primary. Message listener drives state machine; `item: any` flows into clipboard selection |
| `src/components/ClipboardBoard.tsx` | #9, #10 | T04. Both storage-cast `any` usages read/write `clipboardItems` — core T04 data path |
| `src/components/HighlighterPen.tsx` | #5 | T04. Writes `clipboardItems` to storage — shares data path with ClipboardBoard |
| `src/components/CyborgSettingsMode.tsx` | #6 | T04. `setMode` prop drives Cyborg/Copilot routing between T02 and T04 views |

### T02-Only Files (MEDIUM RISK)

| File | Warnings | Why Risky |
|------|----------|-----------|
| `src/entrypoints/ai-copy-ui.content.tsx` | #3 | T02. WXT `ctx` used with `createShadowRootUi` — framework-typed, breaking changes unlikely |
| `src/entrypoints/google_overlay.content.tsx` | #11 | T02/T04 shared. Same WXT pattern as ai-copy-ui |

### Isolated Files (LOW RISK — typing changes unlikely to affect T02/T04)

| File | Warnings | Why Safer |
|------|----------|-----------|
| `src/constants/prompt-templates.ts` | #12, #13 | User-created template fallback cast; only affects custom template creation |
| `src/entrypoints/auto-sync.content.ts` | #1 | Message-type `any` from browser.runtime — safe if message shape doesn't change |
| `src/entrypoints/background.ts` | #2 | Chrome `tabs.onUpdated` callback — internal use, unlikely to regress T02/T04 |
| `src/components/QuickAI.tsx` | #4 | Runtime message listener — isolated from T02/T04 clipboard/overlay flows |

## Recommended Cleanup Scope

### Option A: Config adjustment (SAFE, instant)

Change `eslint.config.mjs:17` from `'warn'` to `'error'` for `no-explicit-any`. This makes the 13 warnings become errors but does not require code changes. However, this inverts the goal — the remaining blocker is that `--max-warnings=0` causes non-zero exit with warnings present. Making them errors just makes the problem more explicit.

### Option B: Code fix — minimal safe scope (5 files, 5 warnings)

Target only isolated/low-risk warnings where `any` can be replaced with known types:

| File | Line | Fix Approach |
|------|------|--------------|
| `src/constants/prompt-templates.ts` | 249-250 | Replace `as any` with `as string` — category/provider are already `string` params |
| `src/entrypoints/auto-sync.content.ts` | 36 | Define `interface ChatMessage { role: string; content: string }` and use `ChatMessage[]` |
| `src/components/QuickAI.tsx` | 29 | Define `interface AIResponseMessage { action: string; provider?: string; text?: string; done?: boolean; streaming?: boolean }` |
| `src/entrypoints/background.ts` | 203 | Type `changeInfo` as `{ status?: string }` — only `status` property is accessed |
| `src/components/CyborgSettingsMode.tsx` | 6 | Replace with `setMode: (mode: "clipper" | "quick-ai") => void` — the two valid modes based on lines 51 and 142 |

### Option C: Full code fix — all 13 warnings

All warnings can be resolved with type narrowing. However, 8 of 13 are in T02/T04 shared files and represent potential behavioral surface area. A full fix should be validated against T02 and T04 runtime tests after implementation.

## Recommended Executor and Validation Steps

**Recommended executor:** `team-heavy` (requires type analysis and potential behavioral regression awareness)

**Validation pipeline:**
1. `bun run lint` — must exit 0 with zero warnings
2. `bun run compile` — must pass TypeScript compilation
3. `bun run build` — must produce Chrome MV3 artifact
4. `bun run build:firefox` — must produce Firefox MV2 artifact
5. **Runtime smoke test** (manual or e2e):
   - T02: Open chatgpt.com, verify AI copy overlay mounts and copies conversation
   - T04: Enable Cyborg mode, verify clipboard board and highlighter pen work end-to-end

## Blockers

- None identified for Option B (config or 5-file safe scope)
- Full Option C (all 13) requires T02/T04 regression testing to confirm typing changes don't break runtime message handling or storage data flows
