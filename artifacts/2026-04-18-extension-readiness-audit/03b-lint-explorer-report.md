---
artifact_type: explorer_report
session_id: 2026-04-18-extension-readiness-audit
task_id: explorer-002
producer: team-explorer
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: c94b8011ffa5ce83df40283395c989c427aa155d
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/validation/remediation-validation.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T02-output.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T03-output.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T04-output.md
consumers:
  - orchestrator
  - team-heavy
freshness_rule: valid-for-this-session
---
# Explorer Report — Lint Cleanup Blocker

## Summary

The remaining 34-lint-error blocker is a **routing failure**, not an executor failure. T03 (team-builder) was correctly scoped and correctly stopped when it encountered files outside its allowed list. The lint errors are pre-existing issues in files that were either (a) modified by T02/T04, (b) excluded from T03's scope, or (c) both.

The implicated files fall into two clusters:

| Cluster | Files | Error themes |
|---------|-------|--------------|
| **Vietnamese strings** | `AIHub.tsx`, `ClipboardBoard.tsx` | Hardcoded Vietnamese UI strings |
| **Type-safety / lint infrastructure** | `ai-site-handler.ts`, `cyborg.content.tsx`, `auto-sync.content.ts`, `byom.content.ts`, `page-copilot.content.tsx` | `any` types, `eslint-disable-line`, unused vars |

All 6 files are either (a) modified by T02/T04 work products or (b) deliberately excluded from T03 scope. No file requires architectural decisions — all fixes are mechanical lint-cleanup.

---

## File/Error Map

### `src/components/AIHub.tsx`
**Status**: Out-of-scope for T03. Contains pre-existing Vietnamese strings.
**Error types**: Vietnamese strings (5+ hardcoded UI labels in `TASK_TEMPLATES` and `MODE_OPTIONS`), unused/partial `TASK_TEMPLATES` entries, potential `useCallback` dependency issues.
** Vietnamese strings found (quick audit)**:
- Line 83: `"Tổng hợp insight đa nguồn"` (Research description)
- Line 89: `"Phân tích lỗi và fix chiến lược"` (Code/Debug description)
- Line 95: `"Soạn nội dung có cấu trúc"` (Writing description)
- Line 101: `"Dịch và giữ đúng ngữ điệu"` (Translate description)
- Line 107: `"Tóm tắt video dài với ngữ cảnh lớn"` (YouTube Summary description)
- Line 113: `"Lập luận từng bước rõ ràng"` (Math/Reasoning description)
- Line 527: `placeholder="Kéo thả stamp vào đây..."` (Vietnamese placeholder)
- Line 542: `loading ? "Đang xử lý..." : "Gửi yêu cầu"` (button text)
**Ownership**: This file was NOT touched by T02 or T04. Pure cleanup — moderate risk.
**Action**: Replace Vietnamese strings with English, review unused template entries.

---

### `src/components/ClipboardBoard.tsx`
**Status**: Out-of-scope for T03. Contains pre-existing Vietnamese strings.
**Error types**: Vietnamese strings (formatDate labels, button text, placeholders, empty-state text).
** Vietnamese strings found**:
- Line 64: `"Vừa xong"` (just now)
- Line 65: `phút trước` (minutes ago)
- Line 101: `title="Đóng"` (close)
- Line 111: `aria-label="Đóng"` (close)
- Line 122: `placeholder="Tìm kiếm..."` (search placeholder)
- Line 131: `"🗑️ Xóa hết"` (clear all button)
- Line 141-144: Empty state Vietnamese text (`"Chưa có mục nào..."`, etc.)
- Line 163: `title="Xóa"` (delete tooltip)
- Line 178: `"✏️ Chọn"` (select button)
- Line 190: `{filteredItems.length} mục` (items label)
- Line 199: `"📋 Copy tất cả"` (copy all button)
**Ownership**: This file was NOT touched by T02 or T04. Pure cleanup — low risk.
**Action**: Replace all Vietnamese strings with English equivalents.

---

### `src/entrypoints/cyborg.content.tsx`
**Status**: **Modified by T02 and T04**. Primary work product for both tickets.
**Error types**: `eslint-disable-line react-hooks/exhaustive-deps` comment (line 87), `any` type on `onSelectItem` callback (line 325: `onSelectItem={(item: any) => {...}}`), potential unused variables.
**Risk note**: This is the highest-risk file in the cleanup pass. T02 eliminated the destructive re-render and AppWrapper, replaced with a single React tree and stateRef pattern. T04 added `registration: "runtime"`, `cssInjectionMode: "ui"`, and Shadow DOM via `createShadowRootUi`. The `eslint-disable-line` was likely added to suppress the exhaustive-deps warning for the intentional empty deps array `[]` in the message listener useEffect — this is deliberate, not a bug, but needs either a justification comment or refactor to satisfy the linter.
**T02 changes**: Single React tree, stateRef for long-lived listener, removed AppWrapper, removed duplicate onMessage.
**T04 changes**: `registration: "runtime"`, `cssInjectionMode: "ui"`, `createShadowRootUi` instead of raw `document.body.appendChild`.
**Action**: Fix `any` type on `onSelectItem` callback, review eslint-disable-line justification, do NOT alter the stateRef/listener pattern or Shadow DOM structure.

---

### `src/utils/ai-site-handler.ts`
**Status**: **Modified by T02** (execCommand replacement, Claude/DeepSeek extraction hardening).
**Error types**: `any` types in multiple functions, potentially unused variables.
**T02 changes**: Replaced `document.execCommand("insertText")` with modern `InputEvent` approach, fixed Claude extraction (removed `data-is-streaming` dependency for role detection), fixed DeepSeek extraction (added structural role detection), scoped observer to `conversationRoot`, added explicit failure signaling.
**Risk note**: This file is under active use by T02's runtime fixes. Any lint changes here must preserve T02's behavioral guarantees. Do not alter the extraction strategies or `setElementText` implementation.
**Action**: Fix `any` types with proper interfaces. The `Message` interface exists at line 4 — use it. `AISiteConfig` and `AISiteSettings` are imported from `@/constants/ai-sites`.

---

### `src/entrypoints/auto-sync.content.ts`
**Status**: Out-of-scope for T03. Not modified by T02 or T04.
**Error types**: `any` type on `messages` array in `syncToEragear` (line 43: `messages: any[]`).
**Action**: Replace `any[]` with a typed array — likely `Message[]` from `@/utils/ai-site-handler` or an inline interface.

---

### `src/entrypoints/byom.content.ts`
**Status**: Out-of-scope for T03. Not modified by T02 or T04.
**Error types**: `any` type on request handling (`request: AskAIRequest` and `(request: any, _sender, sendResponse)`), likely some unused variables.
**Action**: Replace `any` with proper typing. `AskAIRequest` interface is defined at line 8.

---

### `src/entrypoints/page-copilot.content.tsx`
**Status**: **Modified by T04** (added `registration: "runtime"`, disabled).
**Error types**: Likely Vietnamese strings (STATUS_LABELS at lines 62-67: `"Gửi đi"`, `"Đang gửi..."`, `"Đã gửi!"`, `"Lỗi rồi"`), `any` types in `handleSendToAI` (line 120 prompt construction), `MutableRefObject<number | null>` parameter in `resetStatusAfter` (line 322).
**T04 changes**: Added `registration: "runtime"` and disabled the copilot. No behavioral changes to the component itself.
**Action**: Replace Vietnamese STATUS_LABELS with English. Fix `MutableRefObject` type reference (may need `React.MutableRefObject` import or a more permissive function signature).

## Risk Hotspots

### 🔴 HIGH RISK — `src/entrypoints/cyborg.content.tsx`
**Why**: This file is a work product of both T02 (critical runtime fixes) and T04 (permission/injection architecture). T02 eliminated the two most severe bugs in the extension (destructive re-render, singleton race). T04 implemented Shadow DOM isolation and `registration: "runtime"`. Any change here must not revert T02/T04 work.
**Specific caution**: 
- The `eslint-disable-line` comment at line 87 must be reviewed — it was likely added to suppress intentional useEffect deps deviation. The fix should either justify the deviation clearly or refactor to eliminate the need for the suppressant.
- Do not alter the `stateRef` pattern or the single persistent message listener.
- Do not touch the Shadow DOM mounting/unmounting logic.
- The `onSelectItem: any` at line 325 should be typed with the actual `ClipboardItem` interface (importable from `./ClipboardBoard`).

### 🟡 MEDIUM RISK — `src/utils/ai-site-handler.ts`
**Why**: T02 modified extraction logic here. The Claude and DeepSeek extraction strategies were reworked to eliminate `data-is-streaming` dependency and add structural role detection. Changes here could regress E05/E06 fixes.
**Specific caution**: 
- Only fix `any` types — do not alter extraction strategies or `setElementText`.
- The `Message` interface already exists (line 4). Use it consistently.

### 🟢 LOW RISK — `AIHub.tsx`, `ClipboardBoard.tsx`, `auto-sync.content.ts`, `byom.content.ts`
**Why**: These files were not touched by T02 or T04. Changes are purely mechanical (string replacement, type annotation).

## Recommended Cleanup Scope

**Minimal file set for lint pass (6 files)**:

| File | Change Types | Executor Risk |
|------|-------------|---------------|
| `src/components/AIHub.tsx` | Vietnamese strings, unused vars | LOW |
| `src/components/ClipboardBoard.tsx` | Vietnamese strings | LOW |
| `src/entrypoints/cyborg.content.tsx` | `any` type, eslint-disable-line | HIGH — T02/T04 work product |
| `src/utils/ai-site-handler.ts` | `any` types | MEDIUM — T02 extraction logic |
| `src/entrypoints/auto-sync.content.ts` | `any` type | LOW |
| `src/entrypoints/byom.content.ts` | `any` types | LOW |
| `src/entrypoints/page-copilot.content.tsx` | Vietnamese strings, `MutableRefObject` | MEDIUM — T04 work product |

**Total: 7 files, all mechanical fixes, no architectural changes required.**

## Recommended Executor and Validation Steps

### Executor: **team-heavy**

**Rationale**: 
- `cyborg.content.tsx` and `page-copilot.content.tsx` are T04 work products; team-heavy authored T04 and is the appropriate executor to modify it without risking regression.
- `ai-site-handler.ts` is a T02 work product with active runtime logic; team-heavy is best equipped to navigate the interaction between lint fixes and runtime correctness.
- The remaining files are low-risk but benefit from team-heavy's broader scope discipline.

**What to avoid**: team-builder is not appropriate here — T03 correctly stayed within its scope and cannot touch these files. Re-running T03 would waste effort and risk scope creep.

### Allowed file list for cleanup ticket:
```
src/components/AIHub.tsx
src/components/ClipboardBoard.tsx
src/entrypoints/cyborg.content.tsx
src/utils/ai-site-handler.ts
src/entrypoints/auto-sync.content.ts
src/entrypoints/byom.content.ts
src/entrypoints/page-copilot.content.tsx
```

### Validation steps:
1. `bun run lint` — must output zero errors (warnings acceptable)
2. `bun run compile` — must still pass (no regressions)
3. `bun run build` — must still pass (Chrome MV3)
4. `bun run build:firefox` — must still pass (Firefox MV2)

### Do NOT alter in this pass:
- Any T02 runtime logic (extraction strategies, `setElementText`, streaming observer)
- T04 permission model (`registration: "runtime"`, `createShadowRootUi`)
- The `stateRef` pattern in cyborg or any intentional useEffect deps deviation
- Any files not in the allowed list above