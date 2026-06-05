---
artifact_type: triage_report
session_id: 2026-04-18-extension-readiness-audit
task_id: triage-002
producer: team-triage
status: ACTIVE
created_at: 2026-04-18T00:00:00Z
source_commit: c94b8011ffa5ce83df40283395c989c427aa155d
based_on:
  - artifacts/2026-04-18-extension-readiness-audit/00-brief-remediation.md
  - artifacts/2026-04-18-extension-readiness-audit/outputs/T01-full-readiness-audit.md
  - artifacts/2026-04-18-extension-readiness-audit/validation/T01-validation.md
consumers:
  - orchestrator
freshness_rule: valid-for-this-session
---

# Triage Report — Remediation Pass

## Request class
Bug-fix + store-readiness remediation sprint targeting all 24 validated audit findings (E01–E24) from T01-full-readiness-audit.

---

## Summary

The T01 audit identified **24 findings**: 2 CRITICAL (user data loss + response misrouting), 6 HIGH, 13 MEDIUM, 3 LOW. The validation confirmed the audit is substantively complete (85/100, PASS). The remediation scope is large but well-bounded — no new unknowns are expected since the audit already mapped every finding to specific files and lines.

**Bottom line:** Two CRITICAL bugs must be fixed before any distribution. The rest are sequenced into three tiers (blockers before store, blockers before v1.1). Approximately 60% of findings are repo-fixable with appropriate architectural scaffolding; ~40% require either external action or architect-level planning first.

---

## Scores

| Score | Value | Rationale |
|---|---|---|
| **complexity_score** | 62/100 | Mix of surgical single-file fixes (E02, E13), medium multi-file changes (E01, E03), and structural setup (test framework, permissions architecture). Not extremely complex overall — the codebase is well-structured. |
| **risk_score** | 45/100 | Two CRITICAL bugs carry real user-data-loss risk. Medium-severity findings (permissions, mixed-language UI) risk store rejection. Risk is elevated by zero test coverage — every code change is an uncontrolled experiment. |
| **novelty_score** | 20/100 | All findings are well-understood browser-extension patterns: DOM-scraping fragility, MV3 service-worker singleton race, React anti-patterns, permission overbreadth. No novel technical territory. |
| **confidence_score** | 88/100 | Audit is validated, findings are file/line-specific, and the scope is fully enumerated. Confidence is slightly reduced because no runtime verification was possible for DOM adapter behaviors. |

---

## Historical priors used

| artifact | signal | impact_on_route |
|---|---|---|
| `T01-full-readiness-audit.md` | 2 CRITICAL findings (E01, E03) identified with specific code evidence; 6 HIGH findings; zero test framework explicitly flagged | Confirms priority is correctly set on E01, E03, E02 as first sprint items |
| `T01-validation.md` | regression_safety_score 65/100 — zero test coverage is structural gap | Test framework setup (E08/E22) must be included in pipeline; without it, all fixes are unverified |
| `T01-validation.md` | triage_calibration: WELL-CALIBRATED — risk 40, complexity 55 matched findings | No adjustment to estimated effort needed |
| Prior audit routing patterns | DOM fragility + test absence = high-underestimation risk | Allow extra slack for DOM adapter fallback work; test framework is prerequisite for safe DOM work |

---

## Light repo signals

| path_or_pattern | why_it_matters |
|---|---|
| `src/entrypoints/cyborg.content.tsx` lines 308-324 | E01 (root.render destructive) + E02 (useState anti-pattern) + E24 (double onMessage) all in same file — single atomic fix possible |
| `src/entrypoints/background.ts` line 14 | E03 singleton race condition — single file, surgical fix (singleton → Map) |
| `src/constants/ai-sites.ts` + `src/utils/ai-site-handler.ts` | E04/E05/E06/E07 all DOM adapter related — these can be addressed together once fallback pattern is designed |
| `.env` tracked + `.gitignore` | E13/E14 — trivial repo hygiene fix, no blast radius |
| `wxt.config.ts` line 43 `<all_urls>` | E11/E12 — permission overbreadth requires architect; has store-review implications |
| `package.json` scripts | E08/E09/E22 — zero test infrastructure; needs architect to choose (vitest) and scaffold |

---

## Routing recommendation

| flag | value | rationale |
|---|---|---|
| **needs_vault_context** | NO | All 24 findings are already documented in validated audit with file/line citations. Vault would add latency for no actionable gain. |
| **needs_explorer** | NO (with caveat) | Findings are already precisely located. E01 does involve a component-tree refactoring that could benefit from confirmatory mapping, but the audit's line-level citations are sufficient for a competent team-builder to proceed. Skip explorer to avoid delay on Priority 1 items. |
| **needs_architect** | YES | Three items require architect-level design before team-builder can execute safely: (1) E01/E03 — new state-routing + Map-based tab tracking design; (2) E08/E22 — test framework choice + CI pipeline design; (3) E11/E12 — permission model + Shadow DOM isolation strategy. |
| **initial_executor** | team-heavy | The architect phase and the trivial hygiene items (E13/E14, E18/E19) can run in parallel. team-heavy is appropriate for the architect work and for orchestrating which team-builder tasks are unblocked. |
| **requires_human_decision** | YES | E17 (privacy policy hosting) and E20 store account creation require external action (actual URLs, actual accounts). These are explicitly out-of-scope for repo-only fixes. Human must decide who owns hosting and which store to target first. |

---

## Rationale

**Why team-heavy for initial execution:** The Priority 1 fixes (E01, E03, E02) all touch React component state management and a singleton service-worker pattern. These are architecturally sensitive — wrong fixes could introduce new bugs. The architect should design the correct state-flow pattern before team-builder implements. Meanwhile, the trivially safe items (E13/E14, E18/E19) can be started immediately in parallel.

**Why not needs_explorer:** The T01 audit already provides file/line-level evidence for all findings. Additional exploration would delay Priority 1 fixes without materially changing the fix approach. The risk of re-reading the same code is not worth the latency cost.

**Why needs_architect before test infrastructure:** Adding vitest without an architect-designed plan for what to test, how to run tests in CI, and what the coverage gate should be would be premature. The test framework should be scaffolded with at least a minimal plan (protocol validators + background router as first tests, per the audit's recommendation).

---

## Recommended pipeline

```
PHASE 1 (Architect + Trivial Hygiene — parallel)
  ├─ Architect: Design E01/E03 fix approach (state-routing for cyborg, Map-based tab tracking for background)
  ├─ Architect: Design E08/E22 test framework (vitest chosen, test file locations, CI gate)
  ├─ Architect: Design E11/E12 permission model (activeTab vs all_urls, Shadow DOM strategy)
  └─ team-builder: Fix E13/E14 (.env from git, add to .gitignore)
  └─ team-builder: Fix E18/E19 (CHANGELOG date, move streaming to released)

PHASE 2 (Priority 1 — unblocked after E01/E03 design)
  ├─ team-builder: Fix E01 (cyborg re-render — route AI responses through App state)
  ├─ team-builder: Fix E03 (background race — singleton → Map<provider, tabId>)
  └─ team-builder: Fix E02 (useState → useEffect in cyborg.content.tsx)

PHASE 3 (Priority 2 — can overlap with Phase 2)
  ├─ team-builder: Fix E15/E16 (Vietnamese UI text → English)
  ├─ team-builder: Fix E24 (double onMessage listener cleanup)
  ├─ team-builder: Scaffold E08/E22 test framework (vitest + first tests)
  └─ team-builder: Fix E21 (document.execCommand → synthetic event approach)
  └─ team-builder: Fix E07 (scope MutationObserver to chat container — low effort)

PHASE 4 (Priority 3 — DOM adapters, store prep)
  ├─ team-builder: Fix E04/E05/E06 (DOM selector fallback + role detection fixes)
  ├─ team-builder: Add E10 (ESLint + Prettier config)
  └─ team-builder: Fix E23 (content.ts scope reduction)
  └─ team-builder: Update E26 (WXT runner → webExt deprecation)

EXTERNAL (not in-pipeline — human decision required)
  └─ Human: E17 — host privacy policy at a public URL
  └─ Human: E20 — create Chrome Web Store + Firefox Add-ons developer accounts
  └─ Human: E20 — take store screenshots
```

---

## Implementation buckets

### Bucket A — Repo-fixable now (no architect needed, can start immediately)
| Finding | Description | effort |
|---|---|---|
| E13, E14 | Remove `.env` from git, add to `.gitignore` | Trivial — 5 min |
| E18, E19 | Fill CHANGELOG date placeholder, move streaming to released | Trivial — 5 min |
| E24 | Remove duplicate `onMessage` listener cleanup in cyborg `main()` | Low — 10 min |
| E21 | Replace `document.execCommand` fallback with proper synthetic event | Low — 15 min |

### Bucket B — Repo-fixable after architect designs approach
| Finding | Description | requires |
|---|---|---|
| E01 | Cyborg destructive re-render — route AI responses through App state | Architect: state-flow design |
| E03 | Background singleton race — replace with `Map<provider, tabId>` | Architect: message-routing design |
| E08, E22 | Zero test framework — scaffold vitest, CI, first tests | Architect: test plan + coverage gate |
| E11, E12 | `<all_urls>` overbreadth + Shadow DOM isolation | Architect: permission model design |

### Bucket C — Repo-fixable, straightforward (after Bucket B unblocks or in parallel)
| Finding | Description | effort |
|---|---|---|
| E02 | `useState(() => {...setState()})` → `useEffect` | Trivial — 5 min |
| E15, E16 | Vietnamese UI text → English | Low — 15 min |
| E07 | Scope MutationObserver from `document.body` to chat container | Medium — 30 min |
| E04, E05, E06 | DOM selector fallback + role detection fixes | Medium — 60–90 min |
| E10 | Add ESLint + Prettier config | Low — 20 min |
| E23 | Reduce `content.ts` scope from `*://*/*` to specific hosts | Low — 15 min |
| E26 | Fix WXT `runner` → `webExt` deprecation warning | Trivial — 5 min |

### Bucket D — External / human decision required (not in-pipeline)
| Finding | Description | blocker_type |
|---|---|---|
| E17 | Host privacy policy at a public URL | Requires actual hosting (GitHub Pages, eragear.app, etc.) — cannot be done in repo alone |
| E20 | Create Chrome Web Store + Firefox Add-ons developer accounts; take screenshots | Requires human to create accounts, log in, take screenshots, submit |

---

## Alternative routes

### Route A — Aggressive direct execution (skip architect for E01/E03)
**Approach:** Skip architect phase; team-builder proceeds directly on E01 and E03 based on audit's descriptions.
**Tradeoff:** Faster initial output, but risk of incorrect fix (wrong state-routing pattern chosen) leading to new bugs. The audit's code snippets describe the problem but not the solution architecture. Higher rework probability.
**Verdict:** Not recommended. E01 is a React component-tree replacement that needs careful state-flow design. E03 is a singleton-to-Map change that needs message-protocol review. Both benefit from architect review.

### Route B — Full sequential (architect all items first, then team-builder)
**Approach:** Architect designs E01, E03, E08, E11/E12 before any team-builder work starts.
**Tradeoff:** Maximum correctness, minimum rework. But Priority 1 items (E01, E03) are delayed by architecture work. The trivial fixes (E13/E14, E18/E19) are also unnecessarily blocked.
**Verdict:** Not recommended. Trivial hygiene items should start immediately in parallel with architect work.

### Route C — Parallel hygiene + architect, then team-builder (RECOMMENDED)
**Approach:** Trivial fixes (E13/E14, E18/E19) start now. Architect designs E01/E03/E08/E11 in parallel. Once architect is done, team-builder executes Priority 1 and continues to Priority 2/3.
**Tradeoff:** Best balance of speed and correctness. Hygiene items complete while architect works. Team-builder is unblocked with a clear design to implement.
**Verdict:** Recommended.

---

## Human decision gate

| reason | options |
|---|---|
| **E17 + E20 are fully external** — the repo cannot host a privacy policy URL or create store developer accounts. These are prerequisite for store submission but are outside the scope of any agent team's capability. | (a) User handles hosting/account creation outside the sprint; team-builder proceeds with everything else. (b) User wants these tracked as follow-up tickets only. |
| **E11/E12 permission model** — reducing `<all_urls>` to `activeTab` is the correct architectural direction, but it requires a user-gesture trigger for Cyborg Mode activation (e.g., clicking the extension icon). This changes the UX flow. User should confirm this is acceptable before architect finalizes the design. | (a) Approve activeTab + user-gesture model; (b) Request specific alternative permission justification for store reviewers. |
| **Store targeting priority** — E20 mentions both Chrome Web Store and Firefox Add-ons. These have different account requirements, screenshot specs, and review timelines. | (a) Chrome Web Store first (larger audience); (b) Firefox Add-ons first (simpler review); (c) Both simultaneously. |

---

## Failure risk signals

| Risk | Likelihood | Mitigation |
|---|---|---|
| E01 fix introduces new state-loss bug if state-flow is incorrectly designed | Medium | Architect must spec the fix before team-builder implements; test framework (E08) should cover this once available |
| DOM adapter fixes (E04/E05/E06) are brittle and may break again when AI providers update UI | High | These are inherently fragile — add selector health-check (Priority 3 item) as early warning; document as known limitation |
| Without test coverage, every fix is unverified — could introduce regressions in unrelated paths | High | E08/E22 (test framework) should be Priority 2 after the critical bugs; CI gate must be established before Phase 3 |
| `<all_urls>` permission may cause store rejection even after reduction to `activeTab` — depends on reviewer mood | Low-Medium | Architect should design a clear justification narrative; user may need to accept this as residual risk |
| Human decision gate delays pipeline if user is unresponsive on store targeting | Medium | Pipeline should start hygiene + architect work immediately while waiting for human decision |
| Scope creep — "FIX ALL" could expand to include items beyond 24 findings if user expects perfection | Medium | This triage report explicitly scopes 24 findings; anything new is out-of-scope unless explicitly added |

---

## Blockers

| Blocker | Resolution |
|---|---|
| **Human decision on E17/E20** (privacy policy hosting + store accounts) | User must decide before final store submission; does not block code fixes |
| **Architect must complete before E01/E03 team-builder execution** | Run in parallel with hygiene fixes; do not let this be the critical path for trivial items |
| **No test framework exists** (E08/E22) — all fixes are unverified until scaffolding is done | Architect should include test-plan in design; team-builder scaffolds vitest in Phase 3 |
| **No ESLint config** (E10) — code quality during remediation is unverified | Add ESLint + Prettier in Phase 3; runs alongside code fixes |