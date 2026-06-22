# Semantic Effect Video Cut Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bind the video preview effects to product truth, proof, comparison, scenario, and CTA content so the cut does not feel like decorative PPT animation.

**Architecture:** Keep the current HTML composition and add a semantic layer with durable class names. Reuse existing runtime labels such as `video.hookLine`, `heroLabel`, `proofLabel`, and `video.subtitleLines` so the effects explain the compiled asset rather than hard-coded production notes.

**Tech Stack:** Next.js app, TypeScript template composition, Node contract verifier, CSS animations.

---

### Task 1: Add Failing Contract Checks

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Add semantic effect expectations**

Insert checks for these tokens after the existing `receipt-burst` contract item:

```js
{
  file: "src/lib/avatar-explainer-composition.ts",
  expected: "semantic-effect-system",
  note: "semantic effect system marker",
},
{
  file: "src/lib/avatar-explainer-composition.ts",
  expected: "truth-bound-callout",
  note: "effects explain truth-model content",
},
{
  file: "src/lib/avatar-explainer-composition.ts",
  expected: "effect-anchor",
  note: "effects visually anchor to material details",
}
```

- [ ] **Step 2: Run contract to verify it fails**

Run: `npm run test:avatar-preview-render`

Expected: FAIL because `semantic-effect-system` is not in `avatar-explainer-composition.ts`.

### Task 2: Implement Semantic Effect Layer

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] **Step 1: Mark the composition**

Change the consumer cut canvas to include:

```html
<div class="v2-canvas visual-diversity-system semantic-effect-system">
```

- [ ] **Step 2: Add scene-bound callouts and anchors**

Add `truth-bound-callout` and `effect-anchor` elements to opening, texture, proof, compare, routine, and save scenes. Bind text to `video.hookLine`, `heroLabel`, `proofLabel`, and `video.subtitleLines`.

- [ ] **Step 3: Add CSS for semantic motion**

Add styles and keyframes for `truth-bound-callout`, `effect-anchor`, and the scene-specific semantic classes. Keep callouts compact so the material remains dominant.

- [ ] **Step 4: Run contract to verify it passes**

Run: `npm run test:avatar-preview-render`

Expected: PASS with all semantic markers found.

### Task 3: Verify Runtime Safety

**Files:**
- Verify: `apps/web/src/lib/avatar-explainer-composition.ts`
- Verify: `apps/web/app/projects/[projectId]/video-preview/page.tsx`

- [ ] **Step 1: Run avatar compiler contract**

Run: `npm run test:avatar-explainer`

Expected: PASS.

- [ ] **Step 2: Run lint and build**

Run: `npm run lint`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Check served preview HTML**

Request `http://127.0.0.1:3000/projects/bugreplay/video-preview` and confirm the HTML contains `avatar-explainer-preview`, `semantic-effect-system`, and `truth-bound-callout`.
