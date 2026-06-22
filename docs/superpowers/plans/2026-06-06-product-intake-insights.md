# Product Intake Insights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a visible product-understanding layer that explains what the app understood from product materials before generating the platform material pack.

**Architecture:** Create one deterministic read-model module that compiles `ProductIntakeInsights` from existing `FirstSliceProject` state. Render the full insight panel on the source review page and a compact rationale panel on the assets workbench without adding persisted project fields or bypassing source review.

**Tech Stack:** Next.js App Router, React 19, TypeScript, existing `apps/web` project state and contract-script verification.

---

## File Structure

- Create: `apps/web/src/lib/product-intake-insights.ts`
  - Responsibility: pure read model from `FirstSliceProject` to `ProductIntakeInsights`.
- Modify: `apps/web/src/components/source-editor.tsx`
  - Responsibility: render the full source-stage insight panel inside the existing source review form.
- Modify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`
  - Responsibility: render a compact rationale panel before `AnimatedAssetsStudio`.
- Create: `apps/web/scripts/verify-product-intake-insights-contract.mjs`
  - Responsibility: contract-check module shape, page markers, package script, and forbidden customer-facing language.
- Modify: `apps/web/package.json`
  - Responsibility: add `test:product-intake-insights`.
- Modify after verification: `.github/state/memory/session-handoff.md`
  - Responsibility: record durable session handoff only after implementation and verification pass.

This workspace is not a git repository, so commit steps are intentionally skipped. Use file diffs and verification output instead.

---

### Task 1: Add Failing Contract Test And Package Script

**Files:**
- Create: `apps/web/scripts/verify-product-intake-insights-contract.mjs`
- Modify: `apps/web/package.json`

- [ ] **Step 1: Create the failing contract script**

Create `apps/web/scripts/verify-product-intake-insights-contract.mjs` with this content:

```javascript
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  const fullPath = join(root, path);

  if (!existsSync(fullPath)) {
    throw new Error(`${path} does not exist`);
  }

  return readFileSync(fullPath, "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const moduleChecks = [
  ["export interface ProductIntakeInsights", "insight output contract"],
  ["export function buildProductIntakeInsights", "insight read-model compiler"],
  ["summaryLine", "summary line field"],
  ["sourceCoverage", "source coverage field"],
  ["customerSignals", "customer signals field"],
  ["proofSignals", "proof signals field"],
  ["materialPlan", "material plan field"],
  ["missingInputs", "missing inputs field"],
  ["readiness", "readiness field"],
];

for (const [expected, note] of moduleChecks) {
  assertContains("src/lib/product-intake-insights.ts", expected, note);
}

const sourceEditorChecks = [
  ['data-product-intake-insights="sources"', "sources insight panel marker"],
  ["已理解的产品重点", "plain-language product understanding title"],
  ["适合先讲给谁听", "customer signal copy"],
  ["可以支撑的细节", "proof signal copy"],
  ["还建议补充", "missing input copy"],
  ["buildProductIntakeInsights(project)", "sources page consumes read model"],
];

for (const [expected, note] of sourceEditorChecks) {
  assertContains("src/components/source-editor.tsx", expected, note);
}

const assetsPageChecks = [
  ['data-product-intake-insights="assets"', "assets rationale panel marker"],
  ["素材生成依据", "assets rationale title"],
  ["这些素材会围绕", "assets rationale explanation"],
  ["buildProductIntakeInsights(project)", "assets page consumes read model"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

const forbiddenUserCopy = [
  "新 schema",
  "attempt schema",
  "connector schema",
  "publishReceipt",
  "submitted",
  "compiler",
  "prompt",
];

for (const term of forbiddenUserCopy) {
  assertNotContains("src/components/source-editor.tsx", term, "operator-facing copy in source insight panel");
  assertNotContains("src/app/projects/[projectId]/assets/page.tsx", term, "operator-facing copy in assets insight panel");
}

assertContains("package.json", '"test:product-intake-insights"', "package script");

console.log("product intake insights contract verified");
```

- [ ] **Step 2: Add the npm script**

In `apps/web/package.json`, add this line in the `scripts` object after `test:source-fast-lane`:

```json
"test:product-intake-insights": "node scripts/verify-product-intake-insights-contract.mjs",
```

- [ ] **Step 3: Run the new test to verify it fails**

Run:

```powershell
npm run test:product-intake-insights
```

Expected: FAIL because `src/lib/product-intake-insights.ts` does not exist yet.

---

### Task 2: Implement The Product Intake Insights Read Model

**Files:**
- Create: `apps/web/src/lib/product-intake-insights.ts`
- Test: `apps/web/scripts/verify-product-intake-insights-contract.mjs`

- [ ] **Step 1: Create the read model module**

Create `apps/web/src/lib/product-intake-insights.ts` with this content:

```typescript
import type { FirstSliceProject, SourceType } from "./first-slice-project";

export interface ProductIntakeInsightItem {
  label: string;
  value: string;
  status: "ready" | "missing" | "draft";
}

export interface ProductIntakeInsights {
  summaryLine: string;
  sourceCoverage: ProductIntakeInsightItem[];
  customerSignals: ProductIntakeInsightItem[];
  proofSignals: ProductIntakeInsightItem[];
  materialPlan: ProductIntakeInsightItem[];
  missingInputs: ProductIntakeInsightItem[];
  readiness: {
    readyCount: number;
    missingCount: number;
    label: string;
  };
}

function cleanText(value?: string | null) {
  return (value ?? "").trim().replace(/\s+/g, " ");
}

function uniqueValues(values: string[], maxCount: number) {
  return Array.from(new Set(values.map(cleanText).filter(Boolean))).slice(0, maxCount);
}

function getSource(project: FirstSliceProject, sourceType: SourceType) {
  return project.sources.find((source) => source.sourceType === sourceType);
}

function getDraftCount(project: FirstSliceProject) {
  return project.sourceImportDrafts.length;
}

function item(label: string, value: string, status: ProductIntakeInsightItem["status"]): ProductIntakeInsightItem {
  return {
    label,
    value,
    status,
  };
}

function buildSourceCoverage(project: FirstSliceProject) {
  const website = getSource(project, "website");
  const readme = getSource(project, "readme");
  const founderNote = getSource(project, "founder_note");
  const comparison = getSource(project, "competitor_page");
  const visualCount = project.screenshotCandidates.filter((candidate) => cleanText(candidate)).length;
  const draftCount = getDraftCount(project);

  return [
    item("产品页面", website?.summary ? "已整理官网或产品页信息" : "还可以补充官网、详情页或商品链接", website?.summary ? "ready" : "missing"),
    item("产品文档", readme?.summary ? "已整理产品介绍、brief 或说明文档" : "还可以补充产品 brief、README 或卖点文档", readme?.summary ? "ready" : "missing"),
    item("品牌补充", founderNote?.summary ? "已整理品牌故事或人工补充说明" : "还可以补充品牌口吻、适用边界或创始人备注", founderNote?.summary ? "ready" : "missing"),
    item("对比信息", comparison?.summary ? "已整理竞品或普通替代方案的对比点" : "还可以补充普通同类产品的使用差异", comparison?.summary ? "ready" : "missing"),
    item("视觉线索", visualCount > 0 ? `已有 ${visualCount} 条图片或画面线索` : "还可以补充产品图、使用图或截图线索", visualCount > 0 ? "ready" : "missing"),
    item("待审核导入", draftCount > 0 ? `还有 ${draftCount} 条导入草稿待确认` : "当前没有待确认导入草稿", draftCount > 0 ? "draft" : "ready"),
  ];
}

function buildCustomerSignals(project: FirstSliceProject) {
  const audience = project.audienceProfiles[0];
  const heroClaim = project.claims[0]?.statement;
  const painPoint = audience?.painPoints[0];
  const objection = audience?.objections[0];
  const useScene = project.screenshotCandidates[0];

  return [
    item("主推人群", audience?.name ? audience.name : "还需要明确优先讲给哪类用户", audience?.name ? "ready" : "missing"),
    item("核心需求", audience?.jobToBeDone ? audience.jobToBeDone : "还需要明确用户想完成的任务", audience?.jobToBeDone ? "ready" : "missing"),
    item("首要卖点", heroClaim ? heroClaim : "还需要补充一句最想让用户记住的卖点", heroClaim ? "ready" : "missing"),
    item("真实困扰", painPoint ? painPoint : "还需要补充用户为什么会在意这个产品", painPoint ? "ready" : "missing"),
    item("购买顾虑", objection ? objection : "还可以补充用户下单前会担心什么", objection ? "ready" : "missing"),
    item("使用场景", useScene ? useScene : "还可以补充通勤、户外、妆前或其他真实使用场景", useScene ? "ready" : "missing"),
  ];
}

function buildProofSignals(project: FirstSliceProject) {
  const evidenceQuotes = uniqueValues(project.evidence.map((evidence) => evidence.quoteText), 3);
  const claimSummaries = uniqueValues(project.claims.map((claim) => claim.sourceSummary), 2);
  const comparisonNote = cleanText(project.competitorAnchors[0]?.note);
  const sourceSummaries = uniqueValues(project.sources.map((source) => source.summary), 2);

  return uniqueValues([...evidenceQuotes, ...claimSummaries, comparisonNote, ...sourceSummaries], 5).map((value, index) =>
    item(index === 0 ? "强支撑点" : "可用细节", value, "ready"),
  );
}

function buildMaterialPlan(project: FirstSliceProject) {
  const plans = project.assetOutputs.slice(0, 4).map((asset) =>
    item(asset.targetChannel || "平台素材", `${asset.title} · ${asset.body[0] ?? asset.cta}`, asset.reviewStatus === "approved" ? "ready" : "draft"),
  );

  if (plans.length > 0) {
    return plans;
  }

  return [
    item("小红书图文", "先生成封面、正文、标签和收藏引导", "draft"),
    item("抖音视频", "先生成开头钩子、讲解分镜和字幕节奏", "draft"),
  ];
}

function buildMissingInputs(project: FirstSliceProject, sourceCoverage: ProductIntakeInsightItem[], customerSignals: ProductIntakeInsightItem[], proofSignals: ProductIntakeInsightItem[]) {
  const gaps = [
    ...sourceCoverage.filter((entry) => entry.status === "missing").map((entry) => entry.value),
    ...customerSignals.filter((entry) => entry.status === "missing").map((entry) => entry.value),
  ];

  if (proofSignals.length === 0) {
    gaps.push("还建议补充成分、功能、用户反馈或真实使用细节");
  }

  const openIssueCount = project.reviewIssues.filter((issue) => issue.resolutionStatus === "open").length;

  if (openIssueCount > 0) {
    gaps.push(`还有 ${openIssueCount} 条素材审核建议可以继续处理`);
  }

  return uniqueValues(gaps, 5).map((value) => item("建议补充", value, "missing"));
}

function buildReadiness(sourceCoverage: ProductIntakeInsightItem[], customerSignals: ProductIntakeInsightItem[], proofSignals: ProductIntakeInsightItem[], missingInputs: ProductIntakeInsightItem[]) {
  const readyCount = [...sourceCoverage, ...customerSignals, ...proofSignals].filter((entry) => entry.status === "ready").length;
  const missingCount = missingInputs.length;
  const label = missingCount === 0 ? "产品信息已经比较完整" : readyCount >= 8 ? "可以先生成，再补强细节" : "建议先补齐关键产品信息";

  return {
    readyCount,
    missingCount,
    label,
  };
}

export function buildProductIntakeInsights(project: FirstSliceProject): ProductIntakeInsights {
  const sourceCoverage = buildSourceCoverage(project);
  const customerSignals = buildCustomerSignals(project);
  const proofSignals = buildProofSignals(project);
  const materialPlan = buildMaterialPlan(project);
  const missingInputs = buildMissingInputs(project, sourceCoverage, customerSignals, proofSignals);
  const readiness = buildReadiness(sourceCoverage, customerSignals, proofSignals, missingInputs);
  const topAudience = customerSignals.find((signal) => signal.label === "主推人群" && signal.status === "ready")?.value;
  const topBenefit = customerSignals.find((signal) => signal.label === "首要卖点" && signal.status === "ready")?.value;

  return {
    summaryLine:
      topAudience && topBenefit
        ? `当前会优先把「${topBenefit}」讲给「${topAudience}」。`
        : "当前已经整理出一版产品理解，可以继续补充资料让素材更准确。",
    sourceCoverage,
    customerSignals,
    proofSignals,
    materialPlan,
    missingInputs,
    readiness,
  };
}
```

- [ ] **Step 2: Run the contract test**

Run:

```powershell
npm run test:product-intake-insights
```

Expected: still FAIL because the UI markers are not wired yet.

---

### Task 3: Render Full Insight Panel On Sources Page

**Files:**
- Modify: `apps/web/src/components/source-editor.tsx`
- Test: `apps/web/scripts/verify-product-intake-insights-contract.mjs`

- [ ] **Step 1: Import the read model**

At the top of `apps/web/src/components/source-editor.tsx`, after the `FirstSliceProject` import, add:

```tsx
import { buildProductIntakeInsights, type ProductIntakeInsightItem } from "@/lib/product-intake-insights";
```

- [ ] **Step 2: Add small rendering helpers before `SourceEditor`**

Add this code before `export function SourceEditor`:

```tsx
function InsightPill({ entry }: { entry: ProductIntakeInsightItem }) {
  const tone =
    entry.status === "ready"
      ? "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]"
      : entry.status === "draft"
        ? "border-[var(--signal)]/25 bg-[var(--signal)]/10 text-[var(--signal)]"
        : "border-[var(--accent)]/20 bg-[var(--accent)]/8 text-[var(--accent)]";

  return (
    <div className={`rounded-[16px] border px-4 py-3 ${tone}`}>
      <p className="text-xs font-semibold">{entry.label}</p>
      <p className="mt-1 text-sm leading-6 text-[var(--ink)]">{entry.value}</p>
    </div>
  );
}
```

- [ ] **Step 3: Build insights inside `SourceEditor`**

After the state declarations and before `pendingImportDraftEntries`, add:

```tsx
  const intakeInsights = buildProductIntakeInsights(project);
```

- [ ] **Step 4: Render the panel after the fast-lane section**

After the closing `</section>` for `data-source-review-fast-lane="draft-review"`, insert:

```tsx
      <section
        data-product-intake-insights="sources"
        className="panel xl:col-span-2 rounded-[28px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
              产品理解快照
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[var(--ink)]">已理解的产品重点</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
              {intakeInsights.summaryLine}
            </p>
          </div>
          <div className="rounded-[20px] border border-[var(--border)] bg-white/75 px-5 py-4 text-sm text-[var(--ink)]">
            <span className="block text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">准备度</span>
            <span className="mt-2 block text-xl font-semibold text-[var(--accent)]">
              {intakeInsights.readiness.label}
            </span>
            <span className="mt-1 block text-xs leading-6 text-[var(--ink-soft)]">
              {intakeInsights.readiness.readyCount} 个信息点可用，{intakeInsights.readiness.missingCount} 个建议补充
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">适合先讲给谁听</h3>
            <div className="mt-3 grid gap-3">
              {intakeInsights.customerSignals.slice(0, 4).map((entry) => (
                <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">可以支撑的细节</h3>
            <div className="mt-3 grid gap-3">
              {(intakeInsights.proofSignals.length > 0
                ? intakeInsights.proofSignals.slice(0, 4)
                : [intakeInsights.sourceCoverage[0], intakeInsights.sourceCoverage[1]]
              ).map((entry) => (
                <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">还建议补充</h3>
            <div className="mt-3 grid gap-3">
              {(intakeInsights.missingInputs.length > 0
                ? intakeInsights.missingInputs
                : [{ label: "下一步", value: "可以直接保存并生成素材包", status: "ready" as const }]
              )
                .slice(0, 4)
                .map((entry) => (
                  <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
                ))}
            </div>
          </div>
        </div>

        <p className="mt-5 rounded-[18px] bg-[var(--paper)] px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
          保存后仍会走来源材料审核路径，再将这些产品重点用于生成素材包。
        </p>
      </section>
```

- [ ] **Step 5: Run the contract test**

Run:

```powershell
npm run test:product-intake-insights
```

Expected: FAIL only if the assets page panel is still missing.

---

### Task 4: Render Compact Rationale Panel On Assets Page

**Files:**
- Modify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`
- Test: `apps/web/scripts/verify-product-intake-insights-contract.mjs`

- [ ] **Step 1: Import the read model**

In `apps/web/src/app/projects/[projectId]/assets/page.tsx`, add:

```tsx
import { buildProductIntakeInsights } from "@/lib/product-intake-insights";
```

- [ ] **Step 2: Build insights in the page function**

After `const materialPreview = buildPlatformMaterialPreview(...)`, add:

```tsx
  const intakeInsights = buildProductIntakeInsights(project);
  const primaryCustomerSignal = intakeInsights.customerSignals.find((signal) => signal.status === "ready");
  const primaryProofSignal = intakeInsights.proofSignals[0];
  const primaryMissingInput = intakeInsights.missingInputs[0];
```

- [ ] **Step 3: Render a compact panel before the preview studio**

Inside `<main>`, after the header and before `<div data-material-preview-source="truth-model">`, insert:

```tsx
          <section
            data-product-intake-insights="assets"
            className="mt-4 grid gap-3 rounded-[28px] border border-[var(--border)] bg-white/68 p-4 shadow-[0_18px_45px_rgba(80,48,20,0.06)] backdrop-blur xl:grid-cols-[1fr_1fr_1fr]"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">素材生成依据</p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">这些素材会围绕产品重点展开</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{intakeInsights.summaryLine}</p>
            </div>
            <div className="rounded-[18px] bg-[var(--paper)] px-4 py-3">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">先讲给谁听</p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink)]">
                {primaryCustomerSignal?.value ?? "继续补充人群和使用场景后，素材会更准确。"}
              </p>
            </div>
            <div className="rounded-[18px] bg-[var(--paper)] px-4 py-3">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">
                {primaryProofSignal ? "可以支撑的细节" : "还建议补充"}
              </p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink)]">
                {primaryProofSignal?.value ?? primaryMissingInput?.value ?? "可以补充更多产品细节，让素材更像真实种草内容。"}
              </p>
            </div>
          </section>
```

- [ ] **Step 4: Run the contract test**

Run:

```powershell
npm run test:product-intake-insights
```

Expected: PASS with `product intake insights contract verified`.

---

### Task 5: Run Existing Focused Contracts

**Files:**
- No code edits.

- [ ] **Step 1: Verify source fast lane still works**

Run:

```powershell
npm run test:source-fast-lane
```

Expected: PASS with `source review fast lane contract verified`.

- [ ] **Step 2: Verify animated assets studio still works**

Run:

```powershell
npm run test:animated-assets-studio
```

Expected: PASS with `animated assets studio contract verified`.

- [ ] **Step 3: Verify platform preview still works**

Run:

```powershell
npm run test:platform-preview
```

Expected: PASS with `platform material preview contract verified`.

- [ ] **Step 4: Verify customer-facing copy remains clean**

Run:

```powershell
npm run test:platform-copy
```

Expected: PASS with `platform viral copy contract verified`.

---

### Task 6: Lint, Build, And Browser QA

**Files:**
- No code edits unless verification fails.

- [ ] **Step 1: Run lint**

Run:

```powershell
npm run lint
```

Expected: exit code 0.

- [ ] **Step 2: Run production build**

Run:

```powershell
npm run build
```

Expected: exit code 0 and `✓ Compiled successfully`.

- [ ] **Step 3: Browser QA sources page**

Open:

```text
http://localhost:3000/projects/bugreplay/sources
```

Expected visible text:

```text
已理解的产品重点
适合先讲给谁听
可以支撑的细节
还建议补充
```

- [ ] **Step 4: Browser QA assets page**

Open:

```text
http://localhost:3000/projects/bugreplay/assets
```

Expected visible text:

```text
素材生成依据
这些素材会围绕
先讲给谁听
```

- [ ] **Step 5: Browser QA final preview copy boundary**

Open:

```text
http://localhost:3000/projects/bugreplay/video-preview
```

Expected: no customer-facing final preview text contains:

```text
Truth Model
compiler
submitted
publishReceipt
Render Package
composition HTML
```

---

### Task 7: Update Session Handoff

**Files:**
- Modify: `.github/state/memory/session-handoff.md`

- [ ] **Step 1: Add a concise session bullet**

Append this bullet near the recent frontstage updates:

```markdown
- A deterministic product-intake-insights read model now explains what the app understood from uploaded product materials before generating the platform material pack. `/projects/[projectId]/sources` shows the full product-understanding snapshot, `/projects/[projectId]/assets` shows a compact material rationale panel, and the feature reuses existing project state without adding a persistence schema or bypassing source review. Verification passed with product-intake-insights, source-fast-lane, animated-assets-studio, platform-preview, platform-copy, lint, production build, and browser QA.
```

- [ ] **Step 2: Re-run the new contract**

Run:

```powershell
npm run test:product-intake-insights
```

Expected: PASS.

---

## Self-Review

Spec coverage:

- The read-model module is covered by Task 2.
- The sources page full panel is covered by Task 3.
- The assets page rationale panel is covered by Task 4.
- No persisted project fields are added in any task.
- Source review is not bypassed; Task 3 copy explicitly says saving still goes through the source review path.
- Contract, lint, build, and browser QA are covered by Tasks 1, 5, and 6.

Placeholder scan:

- The plan contains no unfinished placeholders, vague test instructions, or missing implementation details.

Type consistency:

- `ProductIntakeInsights`, `ProductIntakeInsightItem`, and `buildProductIntakeInsights(project)` are defined in Task 2 and consumed in Tasks 3 and 4.
