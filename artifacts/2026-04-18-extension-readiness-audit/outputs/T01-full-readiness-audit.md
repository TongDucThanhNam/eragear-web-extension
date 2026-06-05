---
artifact_type: audit_output
session_id: 2026-04-18-extension-readiness-audit
task_id: T01
producer: team-heavy
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: c94b8011ffa5ce83df40283395c989c427aa155d
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/00-brief.md
  - artifacts/2026-04-18-extension-readiness-audit/01-triage-report.md
  - artifacts/2026-04-18-extension-readiness-audit/03-explorer-report.md
  - artifacts/2026-04-18-extension-readiness-audit/tickets/T01-full-readiness-audit.md
consumers:
  - orchestrator
  - team-validator
freshness_rule: valid-for-this-session
---

# Extension Readiness Audit — Eragear Web Copilot v1.0.1

---

## Executive Summary

Eragear Web Copilot v1.0.1 is a **structurally well-engineered** browser extension with a genuinely privacy-first architecture and a distinctive user experience. The codebase compiles cleanly, builds successfully for both Chrome MV3 and Firefox MV2, and demonstrates competent use of modern tooling (WXT, React 19, TypeScript strict, TailwindCSS).

However, the extension carries **significant latent risks** that prevent an unconditional install recommendation:

1. **A destructive re-render bug** in Cyborg Mode that destroys user state when AI responses arrive.
2. **A singleton race condition** in the background script that misroutes responses under concurrent use.
3. **Inherent DOM-scraping fragility** with no fallback or detection mechanism across all 5 AI adapters.
4. **Zero automated tests** — the entire quality gate is manual.
5. **Incomplete store readiness** — placeholder URLs, missing screenshots, uncreated developer accounts.
6. **Mixed language UI** — Vietnamese text in English-first interface.
7. **`.env` tracked in git** — secret leak risk pattern established.

The extension is **not ready for broad public distribution** today, but is close. A focused sprint addressing the top issues would make it store-ready.

---

## Verdict

**CONDITIONALLY_INSTALLABLE**

The extension can be installed and used by technically-inclined early adopters who understand its limitations (especially DOM-scraping fragility). It should **not** be submitted to Chrome Web Store or Firefox Add-ons until the prioritized fixes below are addressed.

---

## Confidence

| Dimension | Confidence | Reason |
|---|---|---|
| Code quality assessment | **HIGH** | Full source read of all critical paths; TypeScript compiles clean |
| Runtime robustness assessment | **MEDIUM** | No runtime tests performed; MutationObserver behavior on live AI sites not verified |
| Permission/privacy assessment | **HIGH** | Manifest and all content scripts fully reviewed; no server communication found |
| Store readiness assessment | **HIGH** | Documentation fully reviewed; placeholder gaps confirmed |
| UX/onboarding assessment | **MEDIUM** | Popup UI code reviewed but not rendered; no user testing data |
| Overall audit confidence | **75%** | Static analysis is thorough; dynamic/runtime verification was not possible |

---

## What Is Already Good

### Architecture & Code Quality
- **Clean WXT + React + TypeScript architecture.** Project structure follows WXT conventions. Separation of concerns is reasonable (constants, utils, components, entrypoints).
- **Zero TypeScript compilation errors.** `tsc --noEmit` passes clean (verified).
- **Both builds succeed.** Chrome MV3 and Firefox MV2 build without errors in ~5 seconds each (verified).
- **Type-safe message protocol.** `extension-protocol.ts` provides runtime validators (`isSearchResults`, `isReadPayload`, `isWindowSearchRequest`) with proper type narrowing. This is above-average for a browser extension.
- **Proper error classifiers.** `extension-errors.ts` handles `isNoReceiverError` and `isContextInvalidatedError` correctly and uses them consistently across content scripts and background.
- **WXT lifecycle hooks used correctly.** Content scripts use `ctx.onInvalidated()` for cleanup (bridge, content, google, ai-sites, google_overlay). This prevents orphaned listeners.
- **Type-safe storage wrapper.** `ai-site-storage.ts` provides a generic `StorageItem<T>` class with `getValue`, `setValue`, `watch`, and `remove` — properly typed with fallback defaults.
- **DOMPurify sanitization.** The markdown converter sanitizes HTML with an explicit allowlist before Turndown conversion. Base64 images and `javascript:` links are filtered.

### Privacy & Security
- **Genuinely client-side only.** Exhaustive review of all source files confirms: zero fetch/XMLHttpRequest calls, zero WebSocket connections, zero remote code loading, zero analytics. All data flows are browser-internal (tabs.sendMessage, window.postMessage).
- **Human-in-the-Loop by design.** Auto-submit is off by default; user must explicitly trigger actions.
- **No credential handling.** The extension never touches AI provider credentials. It operates on the user's existing authenticated sessions.
- **Well-documented privacy policy.** `PRIVACY_POLICY.md` is thorough, covering data handling, permissions, third-party interactions, and security.

### User Experience
- **Distinctive "Studygram" design system.** Custom fonts (Pacifico, Mali, Patrick), sticky note effects, washi tape decorations. This is genuinely unique among browser extensions.
- **Comprehensive README.** Mermaid sequence diagrams, architecture explanation, feature descriptions, development guide. Above-average documentation.
- **Cross-browser support.** Chrome MV3 + Firefox MV2 with proper browser-specific configuration.
- **Keyboard shortcuts.** `Ctrl+Shift+E` for popup, `Ctrl+Shift+X` for stop auto-sync.

### Build & Tooling
- **Fast builds.** ~5 seconds for production build, 1.65 MB total output.
- **Proper icon set.** 16/32/48/96/128 PNG icons present.
- **Vietnamese documentation available.** `docs/vi-VN/README.md`.

---

## Major Risks / Deficiencies

### CRITICAL — Destructive Re-render Bug in Cyborg Mode
**File:** `src/entrypoints/cyborg.content.tsx`, lines 308-318

```typescript
// Line 312-313: When AI_RESPONSE with done:true arrives:
if (done) {
  root.render(<AppWrapper provider={provider} text={text} />);
}
```

`root.render(<AppWrapper ...>)` **completely replaces** the existing `<App />` component tree. This destroys:
- All user state (highlighter state, sticky note content, streaming content)
- All accumulated highlighted text
- The entire Cyborg Mode UI

The user's sticky note content and highlights simply vanish when an AI response completes. This is a **user-facing data loss bug**.

**Severity:** CRITICAL — user loses accumulated work on every AI response completion.

### CRITICAL — Race Condition in Background Script
**File:** `src/entrypoints/background.ts`, line 14

```typescript
// Module-level singleton:
let originTabId: number | null = null;
```

`originTabId` is a single module-level variable shared across all requests. If Tab A sends `CMD_REQUEST_AI` and then Tab B sends `CMD_REQUEST_AI` before A's response completes, Tab B's `originTabId` overwrites A's. All subsequent `AI_STREAM_CHUNK` and `RETURN_TO_ORIGIN_TAB` messages are sent to Tab B instead of Tab A.

**Severity:** HIGH — incorrect behavior under concurrent use, which is a realistic scenario for power users.

### HIGH — `useState` Used as `useEffect` in AppWrapper
**File:** `src/entrypoints/cyborg.content.tsx`, line 343

```typescript
useState(() => {
  if (provider && text) {
    setNotificationState({ ... });
  }
});
```

`useState` with a function argument is an **initializer**, not a side effect. Calling `setNotificationState` inside a `useState` initializer is a React anti-pattern that can cause unexpected render behavior. This should be `useEffect`.

**Severity:** MEDIUM — may cause double-renders or inconsistent state in React strict mode.

### HIGH — DOM Adapter Fragility with No Detection
**Files:** `src/constants/ai-sites.ts`, `src/utils/ai-site-handler.ts`

All 5 AI adapters hardcode CSS selectors:
- ChatGPT: `#prompt-textarea`, `button[type="submit"]`, `[data-message-author-role]`
- Claude: `[data-is-streaming]`, `[contenteditable='true']`
- Gemini: `rich-textarea`, `button[aria-label='Send message']`, `[data-test-id^='conversation-turn-']`
- Grok: `button[type='submit']`, `[data-testid='message']`
- DeepSeek: `textarea`, `.markdown-body`

There is **no fallback**, **no version detection**, **no broken-selector detection**, and **no user-facing error message** when selectors fail. The extension silently does nothing.

Additionally:
- **DeepSeek** uses `index % 2 === 0` to determine user vs assistant role — breaks if DeepSeek inserts system messages or non-alternating content.
- **Claude** treats `data-is-streaming="false"` as user and everything else (including `true`) as assistant — during streaming, both could be classified as assistant.
- The `MutationObserver` in `setupStreamingObserver` observes `document.body` with `{ childList: true, subtree: true, characterData: true }` — fires on **every** DOM mutation on the entire page.

**Severity:** HIGH — any UI update by OpenAI/Anthropic/Google/xAI/DeepSeek breaks the extension without warning.

### HIGH — No Automated Tests
- Zero test files (`*.test.ts`, `*.spec.ts`)
- Zero test frameworks (no vitest, jest, mocha, playwright)
- Zero linting configuration (no `.eslintrc`)
- Zero CI/CD configuration
- Quality gates are entirely manual

The `FINAL_CHECKLIST.md` testing section has **zero checked items** for BYOM testing, Cyborg testing, and cross-browser testing.

**Severity:** HIGH — any code change risks introducing regressions with no automated detection.

### MEDIUM — Overbroad Permissions
**File:** `wxt.config.ts`, lines 34-44

```typescript
host_permissions: [
  ...ERAGEAR_APP_HOST_MATCHES,
  ...GOOGLE_SEARCH_HOST_MATCHES,
  "*://chatgpt.com/*",
  "*://chat.openai.com/*",
  "*://claude.ai/*",
  "*://gemini.google.com/*",
  "*://grok.x.ai/*",
  "*://chat.deepseek.com/*",
  "<all_urls>",  // ← This line
],
```

`<all_urls>` is declared for `cyborg.content.tsx` (and `page-copilot`), but it grants access to **every website** the user visits. Additionally, `content.ts` runs on `*://*/*` (another all-urls pattern) for content extraction.

Cyborg Mode injects a React root (`#eragear-cyborg-root`) directly into `document.body` without Shadow DOM isolation on **every page**. This could conflict with websites using similar IDs or cause layout issues.

The privacy policy does not mention `<all_urls>` or explain why Cyborg Mode needs access to all pages.

**Severity:** MEDIUM — store reviewers may flag this; privacy-conscious users will notice.

### MEDIUM — `.env` Tracked in Git
The `.env` file containing `ERAGEAR_API_KEY=your_api_key_here` is tracked in git (confirmed via `git ls-files`). While the value is a placeholder, this establishes a pattern where secrets can be committed. The `.gitignore` does not exclude `.env`.

The `ERAGEAR_API_KEY` variable does not appear to be used anywhere in the codebase — it appears to be dead configuration.

**Severity:** MEDIUM — secret leak risk pattern; dead configuration is confusing.

### MEDIUM — Mixed Language UI
- `QuickAI.tsx` placeholder: "Nhập câu hỏi hoặc nội dung cần xử lý..." (Vietnamese)
- `google_overlay.content.tsx` labels: "Lưu kết quả", "Đang gửi...", "Đã lưu!", "Lỗi rồi", "Tìm thấy kết quả tìm kiếm" (Vietnamese)
- Extension manifest description: English
- README: English

An English-speaking user installing this extension will encounter Vietnamese text in the Quick AI input and Google overlay.

**Severity:** MEDIUM — confusing for non-Vietnamese users; likely to result in negative store reviews.

### MEDIUM — Incomplete Store Readiness
- `PRIVACY_POLICY.md`: "GitHub Repository URL - to be added" (line 87)
- `CHANGELOG.md`: v1.0.0 date "2026-02-XX" (line 95)
- `STORE_SUBMISSION_GUIDE.md`: "[INSERT YOUR PRIVACY POLICY URL]", "[INSERT GITHUB REPOSITORY URL]"
- `FINAL_CHECKLIST.md`: Developer accounts uncreated, screenshots untaken, privacy policy unhosted
- CHANGELOG lists "Streaming responses with typing animation" as Unreleased — but the feature exists in code. Creates confusion about what's actually released.
- No `LICENSE` file

**Severity:** MEDIUM — would result in store rejection or reviewer questions.

### LOW — Deprecated API Usage
**File:** `src/utils/ai-site-handler.ts`, line 26

```typescript
document.execCommand("insertText", false, prompt);
```

`document.execCommand` is deprecated. While it still works, future browser versions may remove it. The code has a fallback (`innerText`/`value` assignment), but the fallback alone may not trigger React's synthetic event system.

### LOW — WXT Deprecation Warning
Build output shows:
```
WARN  InlineConfig#runner is deprecated, use InlineConfig#webExt instead.
```
Non-blocking but should be updated.

---

## Evidence Log

| # | File | Lines | Finding | Severity |
|---|---|---|---|---|
| E01 | `src/entrypoints/cyborg.content.tsx` | 312-313 | `root.render(<AppWrapper>)` replaces `<App/>` — destroys user state | CRITICAL |
| E02 | `src/entrypoints/cyborg.content.tsx` | 343 | `useState(() => { setNotificationState(...) })` — anti-pattern | HIGH |
| E03 | `src/entrypoints/background.ts` | 14 | Singleton `originTabId` — race condition under concurrent requests | CRITICAL |
| E04 | `src/constants/ai-sites.ts` | 11-76 | All 5 adapters hardcode DOM selectors with no fallback | HIGH |
| E05 | `src/utils/ai-site-handler.ts` | 337-340 | DeepSeek: `index % 2 === 0` for role detection | HIGH |
| E06 | `src/utils/ai-site-handler.ts` | 282-283 | Claude: `data-is-streaming="false"` = user, else = assistant | HIGH |
| E07 | `src/utils/ai-site-handler.ts` | 217-221 | MutationObserver on `document.body` — fires on every DOM change | MEDIUM |
| E08 | `package.json` | 7-16 | Zero test scripts, zero test dependencies | HIGH |
| E09 | glob `**/*.test.{ts,tsx}` | — | Zero test files found | HIGH |
| E10 | glob `**/.eslintrc*` | — | Zero lint config found | MEDIUM |
| E11 | `wxt.config.ts` | 43 | `<all_urls>` host permission declared | MEDIUM |
| E12 | `src/entrypoints/cyborg.content.tsx` | 301-303 | React root injected into `document.body` without Shadow DOM | MEDIUM |
| E13 | `.env` | 2 | `ERAGEAR_API_KEY` tracked in git, not gitignored | MEDIUM |
| E14 | `.gitignore` | 1-28 | `.env` not excluded | MEDIUM |
| E15 | `src/components/QuickAI.tsx` | 109 | Vietnamese placeholder text | MEDIUM |
| E16 | `src/entrypoints/google_overlay.content.tsx` | 52-57 | Vietnamese UI labels | MEDIUM |
| E17 | `PRIVACY_POLICY.md` | 87 | "GitHub Repository URL - to be added" | MEDIUM |
| E18 | `CHANGELOG.md` | 95 | v1.0.0 date "2026-02-XX" placeholder | LOW |
| E19 | `CHANGELOG.md` | 12 | Streaming listed as Unreleased but code exists | MEDIUM |
| E20 | `FINAL_CHECKLIST.md` | 189-204 | All store readiness items unchecked | MEDIUM |
| E21 | `src/utils/ai-site-handler.ts` | 26 | `document.execCommand` deprecated API | LOW |
| E22 | glob `**/{vitest,jest}*` | — | Zero test framework configs found | HIGH |
| E23 | `src/entrypoints/content.ts` | 10 | Matches `*://*/*` — runs on every page | LOW |
| E24 | `src/entrypoints/cyborg.content.tsx` | 308-324 | Two separate `onMessage` listeners in `main()` with no invalidation cleanup | MEDIUM |

---

## Build / Verification Results

| Check | Command | Status | Details |
|---|---|---|---|
| TypeScript compilation | `bun run compile` | **PASS** | Zero errors |
| Chrome MV3 build | `bun run build` | **PASS** | 1.65 MB, 4.991s |
| Firefox MV2 build | `bun run build:firefox` | **PASS** | 1.65 MB, 4.623s |
| Unit tests | N/A | **NOT_RUN** | No test framework exists |
| Linting | N/A | **NOT_RUN** | No ESLint config exists |
| Runtime testing | N/A | **NOT_RUN** | No browser environment available |
| Manifest validation | Manual review of `.output/chrome-mv3/manifest.json` | **PASS** | Icons, permissions, content scripts, background worker all present |
| Icon completeness | `public/icon/*.png` | **PASS** | 16/32/48/96/128 all present |

---

## User Install Recommendation

### For Technical Early Adopters
**Install with caveats.** The extension is safe from a privacy perspective (no data collection, no server communication). The core BYOM feature (Quick AI) works in principle if the AI provider UIs haven't changed since the code was written. Cyborg Mode has a known state-loss bug. Expect breakage when AI providers update their UIs.

### For General Users
**Do not install yet.** The extension needs the critical bug fixes and store readiness items addressed first. The mixed language UI and missing onboarding will confuse non-technical users.

### For Store Submission
**Do not submit yet.** Privacy policy URL is unhosted, developer accounts are uncreated, screenshots are missing, and the Vietnamese UI text needs localization. Chrome and Firefox reviewers will flag the `<all_urls>` permission and placeholder URLs.

---

## Prioritized Fixes Before Broader Distribution

### Priority 1 — Must Fix Before Any Distribution (Blockers)
1. **Fix Cyborg destructive re-render** (E01): Route AI responses through App state instead of replacing the entire component tree. Use message passing into the existing `<App />` component rather than `root.render(<AppWrapper>)`.
2. **Fix background race condition** (E03): Replace singleton `originTabId` with a `Map<provider, originTabId>` or include `originTabId` in the `AI_STREAM_CHUNK` message itself.
3. **Fix `useState` as `useEffect`** (E02): Replace `useState(() => { ... })` with `useEffect(() => { ... }, [provider, text])`.

### Priority 2 — Must Fix Before Store Submission
4. **Localize UI** (E15, E16): Add i18n support or replace Vietnamese text with English defaults.
5. **Host privacy policy** (E17): Upload `PRIVACY_POLICY.md` to a public URL (e.g., `eragear.app/privacy` or GitHub Pages).
6. **Fill CHANGELOG placeholders** (E18, E19): Set v1.0.0 date, move streaming to released or remove the Unreleased marker.
7. **Add `.env` to `.gitignore`** (E13, E14): Remove `.env` from git tracking and add it to `.gitignore`. Remove or document the unused `ERAGEAR_API_KEY`.
8. **Reduce `<all_urls>` scope** (E11, E12): Consider making Cyborg Mode opt-in per-site, or use `activeTab` + user gesture instead of blanket `<all_urls>`. At minimum, add Shadow DOM isolation for injected elements.
9. **Create store assets** (E20): Developer accounts, screenshots (5 per store), privacy policy URL, LICENSE file.

### Priority 3 — Should Fix Before v1.1
10. **Add DOM selector health check**: When `setupStreamingObserver` or `submitPromptWithText` fails to find expected elements, show a user-visible warning: "ChatGPT UI may have changed. Please update the extension."
11. **Add minimum test coverage**: Start with unit tests for `extension-protocol.ts` validators and `google-search.ts` scraper. Then add integration tests for the background message router.
12. **Fix MutationObserver performance** (E07): Scope the observer to the chat container element instead of `document.body`.
13. **Fix DeepSeek role detection** (E05): Use DOM structure or data attributes to distinguish user/assistant instead of index parity.
14. **Fix Claude role detection** (E06): Use a more reliable selector for message role detection.
15. **Add ESLint + Prettier**: Establish code quality enforcement.
16. **Fix WXT deprecation warning** (E21): Update `runner` to `webExt` in `wxt.config.ts`.

---

## Limitations of This Audit

1. **No runtime testing was performed.** DOM selectors were verified against code only, not against live AI provider websites. ChatGPT, Claude, Gemini, Grok, or DeepSeek may have updated their UIs since the code was written, rendering selectors broken.
2. **No browser environment available.** Extension behavior (popup rendering, content script injection, streaming) was assessed from source code only.
3. **No concurrent access testing.** The background race condition (E03) is identified from code analysis; its real-world frequency depends on user behavior.
4. **No security audit tooling.** This is a manual code review, not an automated vulnerability scan. No CSP evaluation, no dependency vulnerability check (`npm audit` / `bun audit`).
5. **No dependency audit.** Third-party packages (React 19, Turndown, DOMPurify, Prettier, WXT) were not assessed for vulnerabilities.
6. **No performance profiling.** Bundle size (1.65 MB) and MutationObserver performance impact were noted but not measured in practice.
7. **AI provider Terms of Service compliance not assessed.** DOM-scraping of AI provider interfaces may violate their ToS. This is a legal question outside the scope of this technical audit.
8. **Vietnamese documentation (`docs/vi-VN/README.md`) was not fully reviewed.**