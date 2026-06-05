---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T07
producer: orchestrator
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/03c-warning-explorer-report.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T06-output.md
consumers:
  - team-heavy
  - team-validator
freshness_rule: valid-for-this-session
---

# Ticket T07 — Final Warning Cleanup

## Goal
Make `bun run lint` exit successfully under the current `--max-warnings=0` script by removing the remaining 13 `no-explicit-any` warnings without regressing validated runtime behavior.

## Allowed files
- src/entrypoints/auto-sync.content.ts
- src/entrypoints/background.ts
- src/entrypoints/ai-copy-ui.content.tsx
- src/components/QuickAI.tsx
- src/components/HighlighterPen.tsx
- src/components/CyborgSettingsMode.tsx
- src/entrypoints/cyborg.content.tsx
- src/components/ClipboardBoard.tsx
- src/entrypoints/google_overlay.content.tsx
- src/constants/prompt-templates.ts

## Constraints
- Prefer code type-narrowing over config relaxation.
- Do not alter validated T02/T04 runtime behavior.
- Preserve user-visible behavior.
- Do not modify files outside the allowed list.

## Validation requirements
- bun run lint
- bun run compile
- bun run build
- bun run build:firefox

## Done criteria
- bun run lint exits successfully with zero errors and zero warnings
- compile/build/build:firefox still pass
- only allowed files changed
- runtime/permission behavior from T02/T04 remains intact