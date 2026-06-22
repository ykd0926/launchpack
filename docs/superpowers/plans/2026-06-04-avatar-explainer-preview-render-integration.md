# Avatar Explainer Preview Render Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the compiled avatar explainer video object into a HyperFrames-compatible composition preview that the app can open directly, while keeping the system render-ready for later MP4 export.

**Architecture:** Keep the current derived truth + avatar video compiler as the source of truth, then add a pure composition generator that emits a standalone HyperFrames-style HTML document from the compiled render package. Expose that document through a small preview route and link to it from the existing assets/export surfaces. Do not add new persistence layers or rendering jobs in this slice.

**Tech Stack:** Next.js 16 app routes, TypeScript, existing compiledObjects bundle, HyperFrames-compatible HTML conventions, existing design tokens from `DESIGN.md`.

---

### Task 1: Add a Failing Contract Test

**Files:**
- Create: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`
- Modify: `apps/web/package.json`
- Test: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Write the failing contract test**

Check for:
- a composition generator module
- a preview route/page
- `compositionHtml` or equivalent output in the render package
- assets/export page links to the preview surface

- [ ] **Step 2: Add the npm script**

Add `"test:avatar-preview-render": "node scripts/verify-avatar-preview-render-contract.mjs"` to `apps/web/package.json`.

- [ ] **Step 3: Run test to verify it fails**

Run: `npm run test:avatar-preview-render`  
Expected: FAIL on missing generator/route/link wiring.

### Task 2: Generate HyperFrames-Compatible Composition HTML

**Files:**
- Create: `apps/web/src/lib/avatar-explainer-composition.ts`
- Modify: `apps/web/src/lib/avatar-explainer-video.ts`
- Test: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Define a composition generator**

Export a pure function that accepts:
- project id/name
- derived truth
- avatar explainer video

Return a deterministic standalone HTML document string with:
- top-level `data-composition-id`
- `data-width="1080"` / `data-height="1920"`
- scene blocks
- avatar block anchored bottom-right
- inline style and timeline scaffolding

- [ ] **Step 2: Use project visual identity**

Pull colors/typographic assumptions from the repo design direction already in use:
- ink / paper / orange action color
- editorial warm background
- strong scene headlines

- [ ] **Step 3: Add composition output to the compiled object**

Augment `renderPackage` with preview-friendly fields such as:
- `compositionHtml`
- `previewTitle`
- `previewPath` or route helper metadata

- [ ] **Step 4: Re-run contract test**

Run: `npm run test:avatar-preview-render`  
Expected: FAIL later on route/link wiring, but pass composition generator checks.

### Task 3: Add a Preview Route

**Files:**
- Create: `apps/web/src/app/projects/[projectId]/video-preview/page.tsx`
- Optionally create: `apps/web/src/app/api/projects/[projectId]/avatar-video/route.ts`
- Test: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Render the composition HTML**

Create a route/page that loads the project export bundle and serves the compiled composition HTML directly.

- [ ] **Step 2: Keep it minimal and reliable**

Do not add playback controls, render queues, or file persistence. This slice is only about a real preview surface.

- [ ] **Step 3: Re-run contract test**

Run: `npm run test:avatar-preview-render`  
Expected: FAIL only on assets/export page links if route works.

### Task 4: Link the Preview From Existing Surfaces

**Files:**
- Modify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`
- Modify: `apps/web/src/app/projects/[projectId]/export/page.tsx`
- Test: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Add preview entry points**

Link both pages to `/projects/[projectId]/video-preview`.

- [ ] **Step 2: Explain the state clearly**

Show this as:
- a real compiled video preview
- HyperFrames-compatible
- render-ready, but not yet final MP4

- [ ] **Step 3: Re-run contract test**

Run: `npm run test:avatar-preview-render`  
Expected: PASS.

### Task 5: Full Verification

**Files:**
- Verify only

- [ ] **Step 1: Run the new preview/render contract**

Run: `npm run test:avatar-preview-render`

- [ ] **Step 2: Re-run the compiler contract**

Run: `npm run test:avatar-explainer`

- [ ] **Step 3: Re-run existing app contracts**

Run:
- `npm run test:execution-receipt`
- `npm run test:platform-materials`
- `npm run test:preview-studio`
- `npm run test:two-screen-flow`
- `npm run test:guided-distribution`

- [ ] **Step 4: Run lint and build**

Run:
- `npm run lint`
- `npm run build`

- [ ] **Step 5: Document the remaining gap**

Call out that the system now has a real preview route and a HyperFrames-compatible composition, but still needs actual video rendering/export to MP4 in a future slice.
