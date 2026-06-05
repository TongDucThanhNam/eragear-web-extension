---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T05
producer: orchestrator
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/validation/remediation-validation.md
  - artifacts/2026-04-18-extension-readiness-audit/03b-lint-explorer-report.md
consumers:
  - team-heavy
  - team-validator
freshness_rule: valid-for-this-session
---

# Ticket T05 — Focused Lint Cleanup

## Goal
Resolve the remaining repo-side lint blocker without undoing the validated T02/T04 runtime and permission fixes.

## In-scope sources
- remediation-validation identified lint as the only remaining internal blocker
- explorer-002 mapped the minimal affected file set and risk hotspots

## Allowed files
- src/components/AIHub.tsx
- src/components/ClipboardBoard.tsx
- src/entrypoints/cyborg.content.tsx
- src/utils/ai-site-handler.ts
- src/entrypoints/auto-sync.content.ts
- src/entrypoints/byom.content.ts
- src/entrypoints/page-copilot.content.tsx

## Constraints
- Mechanical lint cleanup only.
- Do not revert or redesign T02 runtime fixes.
- Do not revert or redesign T04 permission/runtime-registration/shadow-root fixes.
- Preserve behavior while removing lint errors.
- Warnings are acceptable; lint errors are not.

## Validation requirements
- bun run lint
- bun run compile
- bun run build
- bun run build:firefox

## Done criteria
- bun run lint exits successfully with zero errors
- compile/build/build:firefox still pass
- no files outside allowed set changed
- runtime/permission behavior from T02/T04 remains intact
