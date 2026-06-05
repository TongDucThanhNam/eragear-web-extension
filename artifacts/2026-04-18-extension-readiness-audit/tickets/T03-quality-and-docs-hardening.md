---
artifact_type: ticket
session_id: 2026-04-18-extension-readiness-audit
task_id: T03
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
# Ticket T03

## Objective
- Add minimum quality gates, clean repo hygiene, normalize audited user-facing copy, and correct repo-side release/docs drift without inventing external submission facts.

## Assigned agent
team-builder

## Estimated complexity
- 58

## Estimated risk
- 34

## Routing rationale
- This work is broad but straightforward: tooling/config, docs, copy cleanup, and hygiene with low architectural ambiguity and low runtime blast radius.

## Context
### Goal
- Make remediation safer to execute and easier to validate by introducing a small but real quality gate, removing tracked-env risk, and correcting obvious documentation/UI inconsistencies.

### In-scope findings
- E08 — no automated tests
- E09 — zero test files
- E10 — no lint config
- E13 — `.env` tracked
- E14 — `.gitignore` missing `.env`
- E15 — Vietnamese Quick AI strings
- E16 — Vietnamese Google overlay strings
- E18 — placeholder CHANGELOG date
- E19 — streaming listed as unreleased despite shipping in code
- E22 — no test framework

### Files likely touched
- `package.json`
- `bun.lock`
- `package-lock.json`
- `tsconfig.json` only if test/lint wiring needs it
- new lint/test config files at repo root
- new test files under `tests/`
- `.github/workflows/`
- `.gitignore`
- `.env` removal from tracking and optional `.env.example`
- `src/components/QuickAI.tsx`
- `src/entrypoints/google_overlay.content.tsx`
- `CHANGELOG.md`
- `FINAL_CHECKLIST.md`

### Implementation notes
- Add a minimal, repo-native test/lint setup only; do not overbuild. First tests should target pure logic already called out in the audit: `extension-protocol` validators and `google-search` scraping helpers.
- Add package scripts so validation can be run non-interactively.
- If new dependencies are added, keep existing lockfiles in sync; do not introduce pnpm or yarn.
- Remove tracked `.env` from version control and ignore local env files. If a sample file is still useful, preserve it as `.env.example` with placeholder-only content.
- Convert audited Vietnamese strings in QuickAI and Google overlay to English-first copy.
- Correct changelog drift and update checklist language so repo-complete items are separated from still-external follow-up.
- Do not invent hosted URLs, store accounts, screenshots, or license/legal choices.

### Validation requirements
- Lint and tests must run locally via package scripts.
- Test coverage must be real, not empty scaffolding.
- `.env` must no longer be tracked.
- User-facing strings in touched UI files must be English-first.

### Done criteria
- `test` and `lint` scripts exist and pass.
- At least two focused unit test files exist and pass.
- `.env` is ignored and no longer tracked.
- Audited mixed-language copy is corrected in the allowed UI files.
- CHANGELOG and FINAL_CHECKLIST no longer present repo-side release drift as unresolved.

## Relevant repo context
- path: `package.json`
  why_it_matters: Currently has no test or lint scripts and no test dependencies.
- path: `tsconfig.json`
  why_it_matters: Very small config; test tooling should avoid breaking WXT inheritance.
- path: `src/utils/extension-protocol.ts`
  why_it_matters: Audit and validation both call this out as a good candidate for first unit tests.
- path: `src/utils/google-search.ts`
  why_it_matters: Pure DOM parsing helper; good low-risk first test target.
- path: `.gitignore` + `.env`
  why_it_matters: E13/E14 are trivial but important hygiene fixes.
- path: `src/components/QuickAI.tsx`
  why_it_matters: Contains audited Vietnamese placeholder/action strings.
- path: `src/entrypoints/google_overlay.content.tsx`
  why_it_matters: Contains audited Vietnamese status/body strings.
- path: `CHANGELOG.md` + `FINAL_CHECKLIST.md`
  why_it_matters: Repo docs currently drift from shipped reality and from the approved "external follow-up only" stance.

## Allowed files
- `package.json`
- `bun.lock`
- `package-lock.json`
- `tsconfig.json`
- `eslint.config.*`
- `.eslintrc*`
- `prettier.config.*`
- `.prettierrc*`
- `.prettierignore`
- `vitest.config.*`
- `tests/**/*`
- `.github/workflows/*`
- `.gitignore`
- `.env`
- `.env.example`
- `src/components/QuickAI.tsx`
- `src/entrypoints/google_overlay.content.tsx`
- `CHANGELOG.md`
- `FINAL_CHECKLIST.md`

## Files to avoid
- `wxt.config.ts`
- `src/entrypoints/background.ts`
- `src/entrypoints/cyborg.content.tsx`
- `src/entrypoints/ai-sites.content.ts`
- `src/utils/ai-site-handler.ts`
- `src/entrypoints/content.ts`
- `src/entrypoints/page-copilot.content.tsx`
- `src/entrypoints/popup/App.tsx`
- `PRIVACY_POLICY.md`
- `STORE_SUBMISSION_GUIDE.md`

## Constraints / invariants
- No runtime permission-model changes in this ticket.
- Tests must not require live browsers, live AI providers, or network access.
- Keep configuration minimal and repo-native.
- Do not fabricate external submission readiness; keep external items explicitly external.
- Do not change files outside the allowed list just to widen copy cleanup.

## Acceptance criteria
- Minimal automated test framework is added and runnable from `package.json`.
- Minimal lint configuration is added and runnable from `package.json`.
- At least two non-empty passing tests exist for pure logic (`extension-protocol` and `google-search` or equivalent allowed-file targets).
- `.env` is removed from git tracking and `.gitignore` excludes local env files.
- Audited Vietnamese strings in `QuickAI.tsx` and `google_overlay.content.tsx` are replaced with English-first strings.
- `CHANGELOG.md` no longer contains the `2026-02-XX` placeholder and no longer lists shipped streaming behavior as unreleased.
- `FINAL_CHECKLIST.md` clearly leaves privacy-policy hosting, store accounts, and screenshots as external follow-up.
- `bun run compile`, `bun run lint`, `bun run test`, `bun run build`, and `bun run build:firefox` pass.

## Validation commands
- `bun run compile`
- `bun run lint`
- `bun run test`
- `bun run build`
- `bun run build:firefox`
- `git ls-files ".env"`
- `rg -n 'Nhập câu hỏi|Đang phản hồi|Đang kết nối|Gửi yêu cầu|Xóa|Lưu kết quả|Đang gửi|Đã lưu|Lỗi rồi|Tìm thấy kết quả tìm kiếm' src/components/QuickAI.tsx src/entrypoints/google_overlay.content.tsx`

## Expected output
- worker output artifact
- repo diff limited to allowed files
- validation evidence for lint/test/build success and `.env` no-longer-tracked state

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
