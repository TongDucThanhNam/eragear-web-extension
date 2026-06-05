---
artifact_type: explorer_report
session_id: 2026-04-18-extension-readiness-audit
task_id: explorer-001
producer: team-explorer
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: c94b8011ffa5ce83df40283395c989c427aa155d
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/00-brief.md
  - artifacts/2026-04-18-extension-readiness-audit/01-triage-report.md
consumers:
  - orchestrator
  - team-heavy
freshness_rule: valid-for-this-session
---
# Explorer Report

## Objective interpreted
Assess Eragear Web Copilot extension (v1.0.1) for install-worthiness. Focus on:
1. Extension architecture and critical runtime paths
2. AI adapter / content script / background worker relationships
3. Permissions and privacy-relevant surfaces
4. User-facing surfaces (popup/options/onboarding/docs/store assets)
5. Quality signals (tests, build config, linting, release docs)
6. High-risk files or subsystems requiring deep audit

## Entry paths
- `src/entrypoints/background.ts`:
  why_it_matters: Central message router; handles CMD_REQUEST_AI, AI_STREAM_CHUNK, CMD_SEARCH, CMD_FORWARD_SEARCH_RESULTS. All inter-tab AI communication flows through here.
- `src/entrypoints/popup/App.tsx`:
  why_it_matters: Primary user interface; dispatches extraction requests and renders ClipperMode/QuickAI/GoogleSearchMode/AISettingsMode/CyborgSettingsMode/AIHub
- `src/entrypoints/ai-sites.content.ts`:
  why_it_matters: Injects into 5 AI provider domains; handles ASK_AI action and streaming observer setup
- `src/entrypoints/byom.content.ts`:
  why_it_matters: BYOM-specific content script for AI tab integration; separate from ai-sites.content.ts
- `src/entrypoints/cyborg.content.tsx`:
  why_it_matters: `<all_urls>` content script; React root injection for Cyborg Mode (highlighter, sticky notes, AI stamps)

## Relevant files and modules
- path: `wxt.config.ts`
  role: Manifest and permissions configuration
  confidence: HIGH

- path: `src/entrypoints/background.ts`
  role: Service worker / background message router
  confidence: HIGH

- path: `src/utils/ai-site-handler.ts`
  role: Core DOM injection logic for all 5 AI providers (submitPromptWithText, detectAndSubmitPrompt, setupStreamingObserver, extractConversation)
  confidence: HIGH

- path: `src/utils/ai-adapters/ChatGPTAdapter.ts`
  role: ChatGPT-specific DOM selectors and response extraction via MutationObserver
  confidence: HIGH

- path: `src/constants/ai-sites.ts`
  role: AISiteConfig for all 5 providers (ChatGPT, Claude, Gemini, Grok, DeepSeek) with input/submit/message selectors and extractStrategy
  confidence: HIGH

- path: `src/utils/markdown-converter.ts`
  role: Content extraction (parseWebpageToMarkdown), DOMPurify sanitization, Turndown conversion, Prettier formatting
  confidence: HIGH

- path: `src/entrypoints/content.ts`
  role: Generic content script matching `*://*/*`; handles CMD_EXTRACT_CONTENT for the clipper
  confidence: HIGH

- path: `src/entrypoints/cyborg.content.tsx`
  role: Full-page React injection (`#eragear-cyborg-root`) into every page; manages highlighter, floating sticky note, AI notifications, template manager, clipboard board
  confidence: HIGH

- path: `src/entrypoints/google.content.ts` and `src/entrypoints/google_overlay.content.tsx`
  role: Google Search scraping and overlay UI
  confidence: MEDIUM

- path: `src/entrypoints/bridge.content.ts`
  role: Web app to extension bridge
  confidence: MEDIUM

- path: `src/utils/extension-protocol.ts`
  role: Message type definitions and validation helpers (isNonEmptyString, isSearchResults, buildReadPayload)
  confidence: HIGH

- path: `src/utils/extension-errors.ts`
  role: Error classifiers (isNoReceiverError, isContextInvalidatedError)
  confidence: HIGH

- path: `package.json`
  role: Dependencies (React 19, Turndown, DOMPurify, Prettier); devDeps (WXT 0.20.6, TypeScript 5.9); NO test framework
  confidence: HIGH

- path: `PRIVACY_POLICY.md`
  role: Privacy documentation; GitHub URL is placeholder "[to be added]"
  confidence: HIGH

- path: `CHANGELOG.md`
  role: Release history; "Streaming responses with typing animation" marked under Unreleased; v1.0.0 has placeholder date "2026-02-XX"
  confidence: HIGH

- path: `README.md` and `docs/vi-VN/README.md`
  role: User-facing documentation and onboarding
  confidence: MEDIUM

- path: `STORE_SUBMISSION_GUIDE.md`, `PUBLISHING_GUIDE.md`, `FINAL_CHECKLIST.md`
  role: Store submission preparation
  confidence: MEDIUM

- path: `src/components/QuickAI.tsx`
  role: Quick AI user interface in popup; streams responses from AI tabs
  confidence: MEDIUM

- path: `src/components/ClipperMode.tsx`
  role: Primary content clipping UI
  confidence: MEDIUM

- path: `public/icon/*.png`
  role: Extension icons (16, 32, 48, 96, 128)
  confidence: MEDIUM

## Suspected change surface

### DOM-Scraping Fragility (CRITICAL)
All 5 AI adapters rely on DOM selectors that can break with provider UI updates:
- `ChatGPTAdapter.ts`: `#prompt-textarea`, `button[type="submit"]`, `button[aria-label="Stop generating"]`, `[data-message-author-role]`
- `ClaudeAdapter.ts`: `[data-is-streaming]`, `[contenteditable='true']`
- `GeminiAdapter.ts`: `rich-textarea`, `button[aria-label='Send message']`, `[data-test-id='conversation-turn-1']`
- `GrokAdapter.ts`: `button[type="submit"]`, `[data-testid='message']`
- `DeepSeekAdapter.ts`: `textarea`, `.markdown-body`

MutationObserver-based streaming detection depends on UI state indicators (`.generating`, `[data-is-streaming="true"]`, `button[aria-label="Stop generating"]`). Any provider UI refresh can silently break functionality.

### Permission Surface (HIGH)
- `wxt.config.ts` host_permissions include `<all_urls>` which appears only in `cyborg.content.tsx` but is declared globally
- 5 specific AI provider domains + Google Search domains + Eragear domains
- `tabs`, `activeTab`, `storage` API permissions

### Streaming Implementation (MEDIUM - flagged as Unreleased)
CHANGELOG lists "Streaming responses with typing animation" under Unreleased, but the code in `ChatGPTAdapter.ts` and `byom.content.ts` implements streaming via MutationObserver with 60-second timeout. Actual streaming quality is unclear.

### Content Injection Attack Surface (MEDIUM)
`cyborg.content.tsx` matches `<all_urls>` and injects a React root (`#eragear-cyborg-root`) into every page. While it only activates on user toggle, it adds DOM elements to all pages.

## Boundaries / files to avoid
- `.opencode/` — internal tooling, not part of extension
- `node_modules/` — dependencies only
- `.output/` and `.wxt/` — build artifacts
- `modules/` — WXT modules directory (empty or config only)

## Validation surface
- command_or_check: `bun run build` and `bun run build:firefox`
  why: Verify production build succeeds without errors

- command_or_check: `bun run compile` (TypeScript check)
  why: Verify no TypeScript errors

- command_or_check: Review manifest.json in `.output/chrome-mv3/manifest.json`
  why: Verify permissions, host_permissions, and entrypoints match intent

- command_or_check: Manual DOM selector verification on live AI provider sites
  why: ChatGPT/Claude/Gemini UI may have changed since code was written

- command_or_check: Test Quick AI streaming on all 5 providers
  why: CHANGELOG marks streaming as Unreleased

- command_or_check: Review PRIVACY_POLICY.md GitHub URL placeholder
  why: "[to be added]" is a store rejection risk

- command_or_check: Review CHANGELOG.md v1.0.0 placeholder date
  why: "2026-02-XX" is unprofessional for a released product

- command_or_check: Test Cyborg Mode on various third-party sites
  why: `<all_urls>` injection may cause site breakage or conflicts

## Triage calibration
- complexity_assessment: MATCHED — triage estimated 55/100; confirmed multi-provider DOM integration, streaming, cross-browser support
- risk_assessment: MATCHED — triage estimated 40/100; DOM fragility and `<all_urls>` are confirmed risk factors; no test suite is a quality risk
- suggested_executor: team-heavy — validation requires parallel code quality review (team-explorer), UX/documentation review, and risk assessment
- rationale: The extension is structurally clean (WXT, React, TypeScript strict) but the DOM-scraping approach is inherently fragile. No automated tests exist. Quality gates are entirely manual.

## Risks / unknowns

### Known High Risks
1. **DOM Selector Brittleness** — All 5 AI adapters hardcode DOM selectors that break on provider UI updates. No version-gating or fallback selectors. No mechanism to detect broken selectors.
2. **No Test Coverage** — `package.json` shows zero test scripts. Any regression is undetected until user complaint.
3. **`<all_urls>` Permission** — Declared globally but only used by `cyborg.content.tsx`. May trigger store reviewer scrutiny.
4. **Streaming Marked Unreleased** — CHANGELOG indicates streaming is not fully complete, but the feature appears to function in code.
5. **Recent Release (v1.0.1)** — Only ~2 months old; undiscovered bugs likely exist; limited field validation.

### Unknowns Requiring Deep Audit
1. Does the MutationObserver in `ai-site-handler.ts` properly clean up on all exit paths (navigation, tab close, extension reload)?
2. Is the 60-second timeout in `ChatGPTAdapter.extractResponse` sufficient for long responses?
3. Does the streaming observer in `byom.content.ts` handle concurrent requests correctly?
4. Is `isNoReceiverError` / `isContextInvalidatedError` properly handling all disconnection scenarios?
5. Does `cyborg.content.tsx` conflict with sites that also use `#eragear-cyborg-root` or similar React root IDs?
6. Are there race conditions in `background.ts` when multiple AI requests are made simultaneously?
7. Does `markdown-converter.ts` handle malicious pages with deeply nested or specifically crafted HTML?

### Missing Quality Gates
1. **No test framework** (Vitest, Jest, Playwright, etc.)
2. **No ESLint / Prettier enforcement** (`.eslintrc*` absent)
3. **No E2E/UI testing** of the popup flow
4. **No API contract testing** for extension message protocol
5. **No fuzzing** of markdown converter with malformed HTML

## Blockers
- none — task is actionable; codebase is accessible and reviewable

## Recommended audit entrypoints (priority order)

### Phase 1: Critical Runtime Path Audit (team-explorer / team-heavy)
1. **`src/utils/ai-site-handler.ts`** — Start here. All 5 adapters delegate to this. Audit: MutationObserver cleanup, streaming timeout handling, error propagation, concurrent request handling.
2. **`src/entrypoints/background.ts`** — Second priority. Central router. Audit: originTabId state management, concurrent CMD_REQUEST_AI handling, error handling completeness, tab cleanup.
3. **`src/entrypoints/byom.content.ts`** — BYOM-specific flow. Audit: streaming observer lifecycle, timeout handling, response extraction correctness.
4. **`src/entrypoints/ai-sites.content.ts`** — AI site integration. Audit: streamCleanup lifecycle, humanApprove mode, auto-submit timing.
5. **`src/entrypoints/cyborg.content.tsx`** — `<all_urls>` injection. Audit: React root lifecycle, state management bugs visible in AppWrapper, message listener cleanup.

### Phase 2: Content Extraction & Privacy Audit (team-heavy reviewer)
1. **`src/utils/markdown-converter.ts`** — DOMPurify config, Turndown rules, edge cases (malformed HTML, deeply nested structures).
2. **`wxt.config.ts`** — Permission justification for each host_permission. Is `<all_urls>` only for Cyborg?
3. **`PRIVACY_POLICY.md`** — GitHub URL placeholder is a red flag for store submission.
4. **`src/constants/ai-sites.ts`** — Verify all selectors are accurate for current AI provider UIs.

### Phase 3: Quality & Documentation Audit (team-heavy reviewer)
1. **`package.json`** — Confirm no test framework; flag as risk.
2. **`CHANGELOG.md`** — v1.0.0 date "2026-02-XX" and streaming under Unreleased need resolution.
3. **`FINAL_CHECKLIST.md`** — Many TODOs remain (store accounts, screenshots, privacy policy hosting).
4. **`README.md`** — Accuracy check: does it match actual functionality?

### Phase 4: Build & Store Readiness Audit
1. Run `bun run build` and `bun run build:firefox` — verify clean builds.
2. Inspect `.output/chrome-mv3/manifest.json` permissions.
3. Verify icons exist in `public/icon/`.
4. Confirm store screenshots are not yet generated (risk: extension may not have required visuals).