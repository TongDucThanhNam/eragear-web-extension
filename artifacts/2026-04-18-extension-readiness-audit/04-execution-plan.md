---
artifact_type: execution_plan
session_id: 2026-04-18-extension-readiness-audit
task_id: plan-001
producer: team-architect
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/00-brief-remediation.md
  - artifacts/2026-04-18-extension-readiness-audit/01-triage-remediation-report.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T01-full-readiness-audit.md
  - artifacts/2026-04-18-extension-readiness-audit/validation/T01-validation.md
consumers:
  - orchestrator
  - team-builder
  - team-heavy
freshness_rule: valid-for-this-session
---
# Execution Plan

## Objective
- Implement the repo-fixable readiness findings that most directly move the extension from conditionally installable toward broadly installable/store-ready, while explicitly leaving external submission work as follow-up only.

## Inputs used
- artifacts/2026-04-18-extension-readiness-audit/00-brief-remediation.md
- artifacts/2026-04-18-extension-readiness-audit/01-triage-remediation-report.md
- artifacts/2026-04-18-extension-readiness-audit/outputs/T01-full-readiness-audit.md
- artifacts/2026-04-18-extension-readiness-audit/validation/T01-validation.md

## Plan summary
- Ticket T02 addresses the highest-risk runtime failures and the AI-site DOM/runtime hardening work that is still repo-fixable: E01, E02, E03, E04, E05, E06, E07, E21, E24.
- Ticket T03 addresses quality gates, hygiene, localized copy cleanup, and repo-side documentation corrections: E08, E09, E10, E13, E14, E15, E16, E18, E19, E22.
- Ticket T04 applies the approved permission direction (`activeTab` + explicit user gesture), removes/reduces blanket injection scope, hardens arbitrary-page UI isolation, and clears the WXT deprecation: E11, E12, E23, E26.
- External follow-up is intentionally not ticketed for implementation in this repo pass: E17 privacy-policy hosting, E20 store accounts, E20 screenshots, and any placeholder replacement that requires a real public URL not derivable from repo context.

## Ticket matrix
- T02 | owner: team-heavy | mode: PARALLEL | depends_on: none
- T03 | owner: team-builder | mode: PARALLEL | depends_on: none
- T04 | owner: team-heavy | mode: SERIALIZE | depends_on: T02

## Serialization rules
- T02 and T04 both touch `src/entrypoints/cyborg.content.tsx`; T04 must start from the stabilized runtime state produced by T02.
- T04 must also treat T02's background/message-routing behavior as the settled contract and must not redesign that flow.
- T03 is intentionally file-isolated from T02/T04 and can run in parallel.

## Risks / unknowns
- Live AI-provider DOMs were not runtime-verified in the audit environment; T02 can harden selectors and failure behavior, but cannot prove long-term provider stability.
- Current repo reality already shows partial overlap inside `src/entrypoints/cyborg.content.tsx` (state-driven `AI_RESPONSE` handling exists alongside older `root.render(<AppWrapper ...>)` logic). Workers must resolve current file reality, not just audit line numbers.
- T04 is cross-browser sensitive because it changes broad-page injection behavior in a WXT project that builds for Chrome and Firefox.
- Public URL placeholders in repo docs cannot be truthfully finalized without external hosting/account decisions.

## Blockers
- none
