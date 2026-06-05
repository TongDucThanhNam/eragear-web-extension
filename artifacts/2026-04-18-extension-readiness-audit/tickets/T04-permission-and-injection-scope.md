---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T04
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
# Ticket T04

## Objective
- Apply the approved `activeTab` + explicit user-gesture permission direction, remove unnecessary blanket page scope, isolate arbitrary-page UI injection, and align permission-facing repo docs with actual behavior.

## Assigned agent
team-heavy

## Estimated complexity
- 88

## Estimated risk
- 82

## Routing rationale
- This is a cross-cutting WXT/browser-extension architecture change spanning manifest configuration, popup-triggered flows, broad-page content-script strategy, and injected UI isolation across Chrome and Firefox.

## Context
### Goal
- Reduce or replace blanket page access in the repo without regressing the core user-triggered flows that still need arbitrary-page access.

### In-scope findings
- E11 — overbroad `<all_urls>` permission
- E12 — Cyborg UI injected into `document.body` without Shadow DOM isolation
- E23 — `content.ts` matches `*://*/*`
- E26 — WXT `runner` deprecation warning

### Files likely touched
- `wxt.config.ts`
- `src/entrypoints/content.ts`
- `src/entrypoints/cyborg.content.tsx`
- `src/entrypoints/page-copilot.content.tsx`
- `src/entrypoints/popup/App.tsx`
- `src/components/CyborgSettingsMode.tsx`
- `src/constants/hosts.ts` only if host scoping/constants need refactor
- optional small helper for user-gesture activation under `src/utils/`
- `PRIVACY_POLICY.md`
- `STORE_SUBMISSION_GUIDE.md`

### Implementation notes
- Follow the approved direction exactly: use `activeTab` plus explicit user gesture for arbitrary-page features instead of keeping blanket `<all_urls>` access.
- Reuse existing popup-open behavior as the natural user gesture for clipper/extraction flow; do not keep passive all-pages extraction if a user-triggered injection path can replace it.
- Broad-page UI surfaces that remain must use isolated mounting (Shadow DOM or WXT shadow-root UI helper), not raw `document.body.appendChild(...)` without isolation.
- Preserve host-scoped AI provider integrations and Google search integration; the permission reduction is for arbitrary-page features, not for provider-specific content scripts already tied to explicit domains.
- If Page Copilot lacks a low-risk explicit activation path in current UX, prefer disabling/gating it for this pass over keeping always-on `<all_urls>` injection.
- Update permission explanations in repo docs to match the implemented model, but do not invent final hosted URLs or public repo URLs.
- Clear the WXT `runner` deprecation while editing manifest config.

### Validation requirements
- No `<all_urls>` remains in manifest config after the change.
- No passive `*://*/*`/`<all_urls>` content-script strategy remains for arbitrary-page features unless the ticket must stop.
- Chrome and Firefox builds must still pass.

### Done criteria
- Blanket host permission is removed.
- Arbitrary-page clipper/cyborg/page-copilot behavior is user-gesture-gated or disabled if no safe gated path exists.
- Remaining arbitrary-page injected UI is isolated.
- Permission-facing docs describe the new model truthfully without pretending external follow-up is complete.

## Relevant repo context
- path: `wxt.config.ts`
  why_it_matters: Declares `<all_urls>` and still uses deprecated `runner`.
- path: `src/entrypoints/cyborg.content.tsx`
  why_it_matters: Currently matches `<all_urls>` and mounts a raw root element onto `document.body`.
- path: `src/entrypoints/page-copilot.content.tsx`
  why_it_matters: Also matches `<all_urls>`; must be gated, constrained, or disabled for this pass.
- path: `src/entrypoints/content.ts`
  why_it_matters: Currently matches `*://*/*`; this is the audited broad extraction surface.
- path: `src/entrypoints/popup/App.tsx`
  why_it_matters: Popup initialization already represents an explicit user gesture and currently requests content extraction on open.
- path: `src/components/CyborgSettingsMode.tsx`
  why_it_matters: Current toggle assumes the target tab already has a resident Cyborg content script.
- path: `PRIVACY_POLICY.md` + `STORE_SUBMISSION_GUIDE.md`
  why_it_matters: Permission narrative must match actual repo behavior after scope reduction.

## Allowed files
- `wxt.config.ts`
- `src/entrypoints/content.ts`
- `src/entrypoints/cyborg.content.tsx`
- `src/entrypoints/page-copilot.content.tsx`
- `src/entrypoints/popup/App.tsx`
- `src/components/CyborgSettingsMode.tsx`
- `src/constants/hosts.ts`
- `src/utils/active-tab*.ts`
- `src/utils/*injection*.ts`
- `PRIVACY_POLICY.md`
- `STORE_SUBMISSION_GUIDE.md`

## Files to avoid
- `package.json`
- lockfiles
- `.gitignore`
- `.env`
- `CHANGELOG.md`
- `FINAL_CHECKLIST.md`
- `src/entrypoints/background.ts`
- `src/entrypoints/ai-sites.content.ts`
- `src/utils/ai-site-handler.ts`
- `src/components/QuickAI.tsx`
- `src/entrypoints/google_overlay.content.tsx`
- test files/config owned by T03

## Constraints / invariants
- Must preserve Chrome and Firefox build success.
- Must not reintroduce blanket `<all_urls>` access as the "fix."
- Must preserve core popup-triggered clipping behavior or explicitly disable only the non-essential broad-page overlay that lacks a safe activation path.
- Must not fabricate hosted privacy-policy URLs, public repo URLs, store accounts, or screenshots.
- T04 must build on T02's stabilized `cyborg.content.tsx`; do not overwrite T02 runtime fixes.

## Acceptance criteria
- `wxt.config.ts` no longer contains `<all_urls>`.
- `wxt.config.ts` no longer uses deprecated `runner`.
- Arbitrary-page features are moved to an explicit user-gesture model or safely disabled if they cannot be gated in this pass.
- `src/entrypoints/content.ts` is no longer a passive `matches: ["*://*/*"]` content script without explicit user-gesture control.
- `src/entrypoints/cyborg.content.tsx` no longer relies on a raw unisolated body mount for arbitrary-page UI.
- `PRIVACY_POLICY.md` and/or `STORE_SUBMISSION_GUIDE.md` describe the actual permission model implemented in repo, without inventing final public URLs.
- `bun run compile`, `bun run build`, and `bun run build:firefox` pass.

## Validation commands
- `bun run compile`
- `bun run build`
- `bun run build:firefox`
- `rg -n '<all_urls>|matches:\s*\["\*://\*/\*"\]|runner:' wxt.config.ts src/entrypoints`
- `rg -n 'activeTab' wxt.config.ts PRIVACY_POLICY.md STORE_SUBMISSION_GUIDE.md`

## Expected output
- worker output artifact
- repo diff limited to allowed files
- validation evidence showing permission-scope reduction and successful Chrome/Firefox builds

## Dependency
- T02

## Execution mode
SERIALIZE

## Stop conditions
- need file outside allowed files
- ticket context contradicts repo reality
- validation command unavailable in a way that invalidates acceptance

## Blockers
- none
