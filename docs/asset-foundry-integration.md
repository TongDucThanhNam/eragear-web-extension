# Eragear Asset Foundry Integration

This document maps the existing TongDucThanhNam GitHub projects into one coherent system:

```text
AI quota window
  -> capture useful context
  -> run an AI session / agent workflow
  -> checkpoint the session
  -> harvest reusable assets
  -> store/index/search/export them
  -> reuse them in later work
  -> publish selected outputs as digital properties
```

The goal is not to create another generic AI agent. The goal is to convert temporary AI assistance into durable engineering capital: notes, playbooks, components, prompts, datasets, evaluators, project galleries, and reusable workflows.

## Existing repos as system components

### 1. `eragear-web-extension` — browser bridge and capture surface

Current role: client-side bridge between browsing context and Eragear/AI tabs.

Use it as the capture layer:

```text
web page / search page / AI tab
  -> extension extracts clean content and metadata
  -> extension sends payload to Eragear app or AI provider tab
  -> user stays human-in-the-loop
```

Near-term additions:

- Add an `Asset Capture` mode beside current clipping/research modes.
- Add an `AI Run Handoff` command that captures the current prompt/response/session summary.
- Add an `Asset Candidate` payload format:

```ts
type AssetCandidate = {
  title: string;
  type:
    | "concept"
    | "playbook"
    | "component"
    | "rubric"
    | "case_study"
    | "dataset"
    | "digital_property";
  sourceUrl?: string;
  sourceTitle?: string;
  reason: string;
  rawContent: string;
  createdAt: string;
};
```

Why this repo matters: it already owns the browser context, extraction UX, provider tab bridge, and human-in-the-loop boundary.

### 2. `link-saver` — durable asset store and knowledge inbox

Current role: active knowledge inbox with a loop close to `save -> extract -> archive -> read -> search/recall -> export`.

Use it as the storage/indexing layer:

```text
AssetCandidate
  -> Link Saver item
  -> extraction / archive snapshot
  -> tags / collections
  -> asset maturity metadata
  -> Markdown / JSON / llms.md export
```

Recommended model extension:

```ts
type AssetMetadata = {
  assetType:
    | "knowledge"
    | "playbook"
    | "code"
    | "design"
    | "data"
    | "evaluation"
    | "case_study"
    | "digital_property";
  status: "raw" | "distilled" | "verified" | "packaged" | "reused" | "productized";
  maturity: 0 | 1 | 2 | 3 | 4 | 5;
  sourceRunId?: string;
  relatedRepo?: string;
  verificationPath?: string;
};
```

Do not start by building a separate vault product. Link Saver is already close to the correct primitive.

### 3. `ai-chatbot-tree` — session graph, context replay, and quota-window memory

Current role: Conversation Tree SSOT with projection recipes and branching.

Use it as the AI session state layer:

```text
AI run
  -> tree node per user/assistant/tool step
  -> projection recipe = selected context pack
  -> branch = alternative approach
  -> export = checkpoint/handoff for next quota window
```

The most valuable integration is not chat UI. It is quota-safe continuity:

```text
quota depleted
  -> export projection recipe + selected nodes
  -> write handoff
  -> resume next quota window without replaying the whole conversation
```

Recommended additions:

- `Export as Handoff.md`
- `Export as Asset Candidates.md`
- `Export as Context Pack.json`
- `Mark node as reusable asset`
- `Promote branch to playbook/case study`

### 4. `portfolio`, `TongDucThanhNam.github.io`, `about-me` — distribution surfaces

Current role: public identity / portfolio / project presentation.

Use them as distribution layers:

```text
verified asset
  -> case study
  -> gallery entry
  -> live demo
  -> write-up
  -> CV/project proof
```

The public surface should not show raw AI logs. It should show refined digital properties:

- project galleries
- interaction studies
- implementation notes
- benchmark pages
- reusable templates
- case studies

### 5. `shiki-codeblock` and UI-heavy repos — presentation primitives

Use smaller UI/code repos as component assets:

```text
codeblock rendering
  -> documentation pages
  -> generated case studies
  -> agent output gallery
  -> devtool landing pages
```

These are not standalone businesses yet. They are reusable modules inside the asset system.

## System architecture

```text
[Browser / AI tabs]
    |
    v
[eragear-web-extension]
    - capture page
    - capture search result
    - capture AI response
    - send to Eragear / Link Saver
    |
    v
[link-saver]
    - archive raw source
    - extract readable Markdown
    - classify asset
    - track maturity/status
    - export llms.md / Markdown / JSON
    |
    v
[ai-chatbot-tree]
    - session graph
    - branch alternatives
    - projection recipe
    - resume/handoff context
    |
    v
[portfolio / public gallery]
    - selected digital properties
    - case studies
    - proof of work
```

## MVP: one vertical slice

Implement only one flow first:

```text
Web page or AI response
  -> capture as AssetCandidate in eragear-web-extension
  -> save to Link Saver inbox
  -> mark as raw asset
  -> export selected item as Markdown note
  -> manually add to portfolio/gallery when verified
```

Do not build multi-agent automation until this vertical slice is boring and reliable.

## MVP payload contract

```ts
type EragearAssetCaptureMessage = {
  type: "ERAGEAR_CAPTURE_ASSET";
  data: {
    title: string;
    url?: string;
    sourceKind: "web_page" | "search_result" | "ai_response" | "repo" | "manual";
    content: string;
    metadata: Record<string, string>;
    assetCandidates: AssetCandidate[];
  };
};
```

## Asset lifecycle

```text
raw
  -> distilled
  -> verified
  -> packaged
  -> reused
  -> productized
```

Rules:

- `raw`: AI said it, or the extension captured it.
- `distilled`: human/agent rewrote it into a reusable note or artifact.
- `verified`: used in a real repo/run, or checked by test/build/rubric.
- `packaged`: turned into component/template/playbook/export.
- `reused`: applied at least twice.
- `productized`: exposed as public page, template, paid asset, or feature.

## Asset types

```text
knowledge        concept note, mechanism, decision rule
playbook         repeatable workflow / SOP
code             script, CLI, parser, generator
design           component, layout, motion recipe
data             dataset, registry, benchmark corpus
evaluation       rubric, checklist, test suite
case_study       concrete run with before/after and failure modes
digital_property gallery, public page, template pack, dataset/API
```

## First implementation tasks

### `eragear-web-extension`

1. Add `AssetCandidate` and `ERAGEAR_CAPTURE_ASSET` types to the extension protocol.
2. Add popup action: `Capture as Asset`.
3. Add AI tab action: `Capture AI Response as Asset Candidate`.
4. Add payload serializer from current `ReadPayload` into `AssetCandidate`.
5. Add opt-in export target: copy Markdown / send to Eragear app / send to Link Saver.

### `link-saver`

1. Add asset metadata to item tags/collections first; avoid schema change until UX is proven.
2. Add collection presets:
   - `Asset/Raw`
   - `Asset/Playbook`
   - `Asset/Rubric`
   - `Asset/Case Study`
   - `Asset/Digital Property`
3. Add `llms.md` export variant optimized for future AI context packs.
4. Add a maturity checklist in docs before implementing database changes.

### `ai-chatbot-tree`

1. Add export format: `Handoff.md`.
2. Add export format: `Asset Candidates.md`.
3. Add projection recipe export as `ContextPack.json`.
4. Add node annotation: `reusable_asset_candidate`.

### public portfolio/gallery

1. Add `Digital Properties` section.
2. Show only verified/productized outputs.
3. For each item, include:
   - source/inspiration
   - what was built
   - mechanism
   - stack
   - what was learned
   - link to demo/source

## Non-goals

Do not implement these first:

- autonomous multi-agent scheduler
- full quota broker
- separate database for asset vault
- auto-publishing
- auto-email/outreach
- fully automated monetization

The immediate goal is durable asset capture, not autonomy.

## Engineering principle

```text
Use AI for ambiguity.
Use extension for capture.
Use Link Saver for storage.
Use AI Chatbot Tree for session continuity.
Use portfolio/gallery for distribution.
```

If a quota window produces no reusable asset, it failed the asset loop even if it produced a useful one-off answer.
