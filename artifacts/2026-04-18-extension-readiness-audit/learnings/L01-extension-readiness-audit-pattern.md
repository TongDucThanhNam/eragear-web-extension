---
artifact_type: learning
session_id: 2026-04-18-extension-readiness-audit
task_id: L01
producer: team-curator
status: PASS
created_at: 2026-04-18T00:00:00Z
source_commit: CURRENT
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/01-triage-report.md
  - artifacts/2026-04-18-extension-readiness-audit/03-explorer-report.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T01-full-readiness-audit.md
  - artifacts/2026-04-18-extension-readiness-audit/validation/T01-validation.md
consumers:
  - orchestrator
freshness_rule: reusable-until-better-pattern-emerges
---
# Extension-Readiness Audit — Reusable Pattern

## Trigger Pattern
When the task is: **"Should I install / ship / submit this browser extension?"**
→ Route to `team-heavy` with `needs_explorer: YES`, `requires_human_decision: YES`.
→ This is a validation/review task, not a code-change task. Do not route to `team-builder`.

## Recommended Audit Checklist

### Phase 1 — Critical Runtime Path (explorer)
- [ ] Background message router singleton state (concurrent request handling)
- [ ] Content script React root lifecycle (state destruction on re-render)
- [ ] `useState` used as `useEffect` anti-pattern
- [ ] Error classifier coverage (`isContextInvalidatedError`, `isNoReceiverError`)
- [ ] WXT lifecycle hooks (`ctx.onInvalidated()`) cleanup coverage

### Phase 2 — DOM-Scraping Fragility (explorer)
- [ ] Hardcoded CSS selectors in all AI adapters (no fallback, no version-gating)
- [ ] MutationObserver scope (document.body vs scoped element)
- [ ] Role-detection logic (index-parity is fragile; use DOM structure)
- [ ] Streaming observer cleanup on all exit paths

### Phase 3 — Permission & Privacy Surface (reviewer)
- [ ] `<all_urls>` justification — is it scoped to only the entrypoint that needs it?
- [ ] Shadow DOM isolation for injected React roots
- [ ] Privacy policy URL placeholder (store rejection risk)
- [ ] No server communication confirmed (zero fetch/XMLHttpRequest/WebSocket)

### Phase 4 — Quality Gates (reviewer)
- [ ] Test framework presence (zero test files = high risk)
- [ ] Linting configuration (ESLint/Prettier)
- [ ] CHANGELOG accuracy (Unreleased vs actually released features)
- [ ] Mixed-language UI (locale consistency)

### Phase 5 — Store Readiness (reviewer)
- [ ] Privacy policy hosted at public URL
- [ ] Developer accounts created (Chrome Web Store, Firefox Add-ons)
- [ ] Screenshots generated (5 per store minimum)
- [ ] LICENSE file present
- [ ] `.env` in `.gitignore` (secret-leak pattern audit)

### Phase 6 — Build Verification (all)
- [ ] `bun run build` / `bun run build:firefox` clean
- [ ] `bun run compile` (TypeScript) zero errors
- [ ] Manifest permissions match actual usage
- [ ] Icon set complete (16/32/48/96/128 PNG)

## Routing Lesson
**Extension readiness = multi-dimensional validation**: A single-pass review cannot cover code quality + runtime robustness + UX + privacy + store readiness simultaneously. Use `team-heavy` with parallel phases:
- `team-explorer` → code quality and runtime paths
- `team-heavy reviewer` → UX, docs, privacy, store readiness
- Synthesize only after both complete

**Routing signal from triage**: High `complexity_score` (multi-provider, DOM scraping, cross-browser) + no existing test coverage + recent release = strong signal for `team-heavy` over shallow `team-builder` direct.

**Human decision gate is warranted** when the verdict has reputational or user-trust implications. The team can produce evidence and recommendation; human ratifies the final install/submit decision.

## Confidence / Sample-Size Caveat
**n=1** — This pattern is synthesized from a single extension-readiness audit of Eragear Web Copilot v1.0.1. Generalizability to other extensions (especially non-WXT, non-React, or non-DOM-scraping architectures) is **untested**.

**HIGH confidence** that the checklist items are necessary, but **MEDIUM confidence** that the list is complete. DOM-scraping brittleness, singleton race conditions, and React root lifecycle bugs are likely recurring patterns across browser extensions with similar architectures.

**Recommended refinement**: Apply this pattern to 2-3 more extension audits before promoting to `agent-memory/patterns/`. If the same failure modes appear, promote. If new categories of failure emerge, expand the checklist.
