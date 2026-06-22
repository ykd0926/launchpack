# Avatar Explainer Compiler Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the first real backend compiler middle layer so imported project materials can produce derived truth fields, a fixed avatar-explainer video object, and exportable preview data without adding new attempt or connector schemas.

**Architecture:** Keep persistence unchanged and add a derived compiler layer on top of `FirstSliceProject`. New focused lib modules will derive product/video fields from existing project state, then `first-slice-project.ts` will include the compiled object in the export bundle and preview surfaces. UI changes stay minimal and only consume compiled data; execution and feedback continue to reuse `submitted`, `feedbackEvents`, and `publishReceipt`.

**Tech Stack:** Next.js 16, TypeScript, existing file-backed project store, node contract scripts, React server components.

---

### Task 1: Lock the Contract With a Failing Test

**Files:**
- Create: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`
- Modify: `apps/web/package.json`
- Test: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] **Step 1: Write the failing contract test**

Add a source-contract script that checks for:
- a derived truth field compiler module
- an avatar explainer compiler module
- export bundle wiring for `compiledObjects`
- assets/export pages consuming compiled video data instead of only hardcoded script arrays

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:avatar-explainer`  
Expected: FAIL because the new module paths, script name, and export bundle fields do not exist yet.

- [ ] **Step 3: Add the package script**

Add `"test:avatar-explainer": "node scripts/verify-avatar-explainer-compiler-contract.mjs"` to `apps/web/package.json`.

- [ ] **Step 4: Re-run test to confirm the failure is about missing implementation**

Run: `npm run test:avatar-explainer`  
Expected: FAIL with specific missing contract strings, not with a missing npm script.

### Task 2: Add Derived Truth Field Compiler

**Files:**
- Create: `apps/web/src/lib/derived-product-truth.ts`
- Test: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] **Step 1: Define the derived field contract**

Create a focused module that exports a derived object shape with:
- `productCategory`
- `heroBenefit`
- `supportingBenefits`
- `targetPersona`
- `usageMoments`
- `ingredientAnchors`
- `proofPoints`
- `riskClaims`
- `visualAnchors`
- `ctaTarget`

- [ ] **Step 2: Implement minimal deterministic derivation**

Derive values from existing `FirstSliceProject` fields:
- `claims`
- `audienceProfiles`
- `sources`
- `evidences`
- `competitorAnchors`
- `screenshotCandidates`
- `primaryCta`

Keep it rule-based and deterministic for the first slice.

- [ ] **Step 3: Keep the module independent**

Do not mutate project state and do not write files. This module should be a pure compiler input/output helper.

- [ ] **Step 4: Re-run the contract test**

Run: `npm run test:avatar-explainer`  
Expected: FAIL later on video/export wiring, but pass the derived-truth module checks.

### Task 3: Add Avatar Explainer Compiler

**Files:**
- Create: `apps/web/src/lib/avatar-explainer-video.ts`
- Test: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] **Step 1: Define the compiled video object**

Export a deterministic compiler that returns:
- `videoTitle`
- `hookLine`
- `durationSeconds`
- `voiceoverScript`
- `subtitleLines`
- `avatarCue`
- `visualAssetBindings`
- `reviewFlags`
- `renderPackage`
- `scenes`

- [ ] **Step 2: Implement the fixed 6-scene structure**

Compile these scenes:
1. Hook
2. Pain Point
3. Product Mechanism
4. Use Scenario
5. Proof / Trust
6. CTA

Each scene must include:
- `id`
- `type`
- `durationSeconds`
- `headline`
- `supportLines`
- `voiceover`
- `visualInstruction`
- `assetRefs`
- `subtitle`
- `avatarMotion`

- [ ] **Step 3: Add lightweight review flags**

Generate warnings for:
- missing hero benefit
- missing visual anchors
- missing proof points
- missing CTA target

- [ ] **Step 4: Re-run the contract test**

Run: `npm run test:avatar-explainer`  
Expected: FAIL later on bundle/page wiring, but pass the compiler module checks.

### Task 4: Wire the Compiler Into Export Bundle

**Files:**
- Modify: `apps/web/src/lib/first-slice-project.ts`
- Test: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] **Step 1: Import the new compiler modules**

Wire the derived truth compiler and avatar explainer compiler into `buildExportBundle`.

- [ ] **Step 2: Add `compiledObjects` to the export bundle**

Include a stable object such as:
- `derivedTruth`
- `xiaohongshuGraphicNote` placeholder/bridge object if needed
- `avatarExplainerVideo`
- `faqCarryPage` bridge object if needed

At minimum this slice must expose `derivedTruth` and `avatarExplainerVideo` in exported JSON.

- [ ] **Step 3: Preserve current schema boundaries**

Do not change feedback persistence shape, attempt shape, or connector shape.

- [ ] **Step 4: Re-run the contract test**

Run: `npm run test:avatar-explainer`  
Expected: FAIL only on preview page consumption if bundle wiring is correct.

### Task 5: Replace Hardcoded Video Preview Consumption

**Files:**
- Modify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`
- Modify: `apps/web/src/app/projects/[projectId]/export/page.tsx`
- Test: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] **Step 1: Read compiled video data from project/export bundle**

Stop relying only on the hardcoded `videoScript` array. Consume the compiled video scenes or voiceover lines for preview text.

- [ ] **Step 2: Keep the current UI shape**

Do not redesign the page in this slice. Only make the content project-derived:
- scene lines
- hook line
- CTA line
- video label copy

- [ ] **Step 3: Re-run the contract test**

Run: `npm run test:avatar-explainer`  
Expected: PASS.

### Task 6: Full Verification

**Files:**
- Verify only

- [ ] **Step 1: Run the new contract test**

Run: `npm run test:avatar-explainer`

- [ ] **Step 2: Run existing contract tests**

Run:
- `npm run test:execution-receipt`
- `npm run test:platform-materials`
- `npm run test:preview-studio`
- `npm run test:two-screen-flow`
- `npm run test:guided-distribution`

- [ ] **Step 3: Run lint and build**

Run:
- `npm run lint`
- `npm run build`

- [ ] **Step 4: Summarize remaining gap**

Call out that this slice produces the compiler object and preview wiring, but not final MP4 rendering yet.
