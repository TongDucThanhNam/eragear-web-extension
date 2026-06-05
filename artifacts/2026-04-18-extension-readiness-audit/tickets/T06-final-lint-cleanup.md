---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T06
producer: orchestrator
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T05-output.md
consumers:
  - team-heavy
  - team-validator
freshness_rule: valid-for-this-session
---

# Ticket T06 — Final Lint Cleanup

## Goal
Remove the last remaining lint errors so `bun run lint` passes cleanly, while preserving the validated behavior from T02, T04, and T05.

## Allowed files
- src/components/CyborgSettingsMode.tsx
- src/components/HighlighterPen.tsx
- src/components/PromptTemplateManager.tsx
- src/components/QuickAI.tsx
- src/entrypoints/ai-copy-ui.content.tsx
- src/utils/ai-adapters/AIOperator.ts
- src/utils/ai-adapters/ClaudeAdapter.ts
- src/utils/ai-adapters/DeepSeekAdapter.ts
- src/utils/markdown-converter.ts

## Scope
Only address the specific remaining lint errors reported in T05:
- unused imports / variables
- prefer-const
- unused catch binding

## Constraints
- Mechanical lint cleanup only.
- Do not change runtime behavior.
- Do not alter validated routing/permission/runtime logic from earlier tickets.
- Warnings may remain if they are non-blocking; lint errors may not.

## Validation requirements
- bun run lint
- bun run compile
- bun run build
- bun run build:firefox

## Done criteria
- bun run lint exits successfully with zero errors
- compile/build/build:firefox still pass
- only allowed files changed