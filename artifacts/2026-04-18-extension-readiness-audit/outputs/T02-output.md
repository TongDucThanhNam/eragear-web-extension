---
artifact_type: worker_output
session_id: 2026-04-18-extension-readiness-audit
task_id: T02
producer: team-heavy
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/tickets/T02-critical-runtime-fixes.md
consumers:
  - orchestrator
  - team-validator
freshness_rule: valid-for-this-session
---

# Worker Output — T02 Critical Runtime Fixes

## Summary

All eight in-scope findings (E01, E02, E03, E04, E05, E06, E07, E21, E24) have been addressed within the allowed file set. All three validation commands pass (compile, build Chrome, build Firefox). The ticket's anti-pattern grep returns zero code matches.

## Files changed

- `src/entrypoints/cyborg.content.tsx` — Eliminated destructive re-renders (E01), removed AppWrapper (E02), removed duplicate listeners (E24). Single React tree with persistent useEffect listener using stateRef.
- `src/entrypoints/background.ts` — Replaced module-level `originTabId` singleton with per-request routing (E03). Messages carry originTabId through the full flow.
- `src/entrypoints/ai-sites.content.ts` — Threads originTabId through ASK_AI → streaming → RETURN flow.
- `src/utils/ai-site-handler.ts` — Replaced execCommand("insertText") (E21), fixed Claude extraction (E06), fixed DeepSeek extraction (E05), scoped observer to conversationRoot (E07), added explicit failure signaling (E04).
- `src/constants/ai-sites.ts` — Added `conversationRoot` field to AISiteConfig for scoped observation.
- `src/utils/extension-protocol.ts` — No changes needed (backward-compatible).

## Validation

| Command | Status |
|---------|--------|
| `bun run compile` | ✅ PASS |
| `bun run build` | ✅ PASS |
| `bun run build:firefox` | ✅ PASS |
| Anti-pattern grep | ✅ PASS |

## Acceptance criteria — all 10 PASS

## Residual risks
- Provider DOM stability (Claude/DeepSeek extraction uses improved heuristics but no live DOM verified)
- DeepSeek index parity preserved as last-resort fallback with console.warn
- AIOperator.ts (outside allowed files) sends CMD_REQUEST_AI without originTabId — handled gracefully

## Execution feedback
- estimated_complexity_from_ticket: 85
- actual_complexity: 80
- actual_risk_encountered: 50
- complexity_delta: MATCHED
- hidden_coupling: NO
- recommended_future_executor: same

## Behavioral impact
INTERNAL_ONLY — No API or permission changes. Existing caller contract preserved.

## Recommended next consumer
- orchestrator → proceed to T04
- team-validator → verify acceptance criteria
