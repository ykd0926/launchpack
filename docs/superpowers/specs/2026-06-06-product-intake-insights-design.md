# Product Intake Insights Design

## Goal

Add a visible product-understanding layer between uploaded product materials and the platform material pack.

The current frontstage already shows polished Xiaohongshu/Douyin previews, an avatar explainer, and assisted distribution. The weakest product moment is earlier: after materials are imported, users can see summaries and forms, but they cannot clearly see what the system understood before it generates the pack.

This feature should make the chain feel real:

1. Product materials are imported or edited.
2. The app derives a product-understanding snapshot.
3. The user sees what will drive the platform material pack.
4. The existing truth model, compile, review, export, feedback, submitted, and publishReceipt flow remains unchanged.

## Product Boundary

This is not a generic AI writing surface and not a freeform strategy report.

The first version is a deterministic read model compiled from existing project state. It must not add a new persistence schema, attempt schema, connector schema, or connector job ledger.

Internal concepts may remain in code and contract tests, but customer-facing final material previews must still avoid production-side language such as truth model, compiler, submitted, publishReceipt, or render package.

## User Need

When a user uploads a product brief, website, README, comparison note, or local document, they need immediate confidence that the product has been understood correctly.

The user should be able to answer:

1. What did the system understand about my product?
2. Which customer problem and use scene will the material pack focus on?
3. Which proof or product details can safely support the content?
4. What information is still missing before the generated assets become stronger?

## Chosen Approach

Build a pure compiler layer named `product-intake-insights`.

It receives the existing `FirstSliceProject` and returns a compact `ProductIntakeInsights` object. The object can be rendered on `/projects/[projectId]/sources` and `/projects/[projectId]/assets`.

The first version should use existing fields only:

1. `sources`
2. `sourceImportDrafts`
3. `derivedTruth`
4. `claims`
5. `evidence`
6. `audienceProfiles`
7. `competitorAnchors`
8. `assetOutputs`
9. `reviewIssues`

## Output Contract

`ProductIntakeInsights` should include:

1. `summaryLine`: one sentence describing the current product understanding.
2. `sourceCoverage[]`: source cards for product page, product document, founder note, comparison, and visual candidates.
3. `customerSignals[]`: customer-facing signals such as audience, pain point, use moment, hero benefit, and objection.
4. `proofSignals[]`: support points that can justify claims in the material pack.
5. `materialPlan[]`: platform-oriented output suggestions such as Xiaohongshu cover, graphic cards, Douyin hook, comparison post, and FAQ.
6. `missingInputs[]`: practical missing details that would improve the generated assets.
7. `readiness`: compact status with ready count, missing count, and a plain-language label.

## UI Placement

### Sources Page

Place the insight panel immediately after the fast-lane card.

The panel should answer: "导入后，系统现在理解了什么？"

It should show:

1. A product-understanding summary.
2. Three to five extracted customer signals.
3. The strongest proof or product details.
4. Missing details that should be supplemented before generating the pack.
5. A clear note that saving still writes through the existing source review path.

### Assets Page

Add a smaller "素材生成依据" panel near the top of the workbench.

It should answer: "这些素材为什么会这样生成？"

It should show:

1. The selected hero benefit.
2. The main customer scene.
3. The proof anchors behind the preview.
4. The next missing input if any.

This panel should be progressive-disclosure friendly and should not crowd the visual preview.

## Copy Rules

Use plain product language:

1. "已理解的产品重点"
2. "适合先讲给谁听"
3. "可以支撑的细节"
4. "还建议补充"
5. "将用于生成素材包"

Avoid operator or engineering copy in user-facing panels:

1. Do not say "compiler".
2. Do not say "truth model" in final preview surfaces.
3. Do not say "schema".
4. Do not say "prompt".
5. Do not imply automatic publishing.

## Missing Input Rules

The first version should surface only practical gaps:

1. No product usage scene.
2. No audience or target persona.
3. No proof detail, ingredient, feature detail, or quote.
4. No comparison anchor.
5. No visual candidate or product image hint.
6. Existing review issues still block or weaken export.

The gaps should be worded as helpful next actions, not warnings.

## Data Flow

```mermaid
flowchart LR
  A["Imported or edited product materials"] --> B["Existing project state"]
  B --> C["Product intake insights read model"]
  C --> D["Sources page insight panel"]
  C --> E["Assets workbench rationale panel"]
  B --> F["Existing truth model and asset compilers"]
  F --> G["Platform material pack"]
```

## Acceptance Criteria

1. A new read-model module compiles `ProductIntakeInsights` from `FirstSliceProject`.
2. `/projects/[projectId]/sources` renders a visible insight panel after the fast-lane card.
3. `/projects/[projectId]/assets` renders a compact rationale panel that links the preview back to product understanding.
4. The feature does not add persisted project fields.
5. The feature does not bypass source review or directly generate final copy from unreviewed drafts.
6. Contract tests guard the module, page markers, and forbidden language.
7. `npm run lint` and `npm run build` pass.
8. Browser QA confirms the panels appear on the BugReplay demo route and no customer-facing final preview regresses into internal process language.

## Implementation Slices

### Slice 1: Read Model

Create `apps/web/src/lib/product-intake-insights.ts`.

Compile a deterministic summary from the existing project. Prefer derived truth and current project fields. Fall back to source summaries only when structured fields are empty.

### Slice 2: Sources Panel

Add a small presentational component or inline section in `SourceEditor`.

It should receive `project`, call the read model, and render the full insight snapshot.

### Slice 3: Assets Rationale

Render the compact version near the top of the material workbench.

It should make the generated pack feel explainable without turning the workbench back into an internal audit page.

### Slice 4: Verification

Add a contract script such as `verify-product-intake-insights-contract.mjs`.

Run:

1. `npm run test:source-fast-lane`
2. New product-intake-insights contract
3. `npm run test:animated-assets-studio`
4. `npm run test:platform-preview`
5. `npm run lint`
6. `npm run build`

## Risks

The first deterministic version may feel less magical than a model-backed extractor. That is acceptable for this slice because the goal is to make the product chain visible and reliable first. A later model-backed extraction step can reuse the same output contract.

The panel must stay concise. If it becomes a long audit report, it will hurt the simplified user experience.
