# Full Frame Material Video Cut Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the default generated video preview so the material dominates the frame and typewriter motion guides attention.

**Architecture:** Keep the existing consumer cut generator and add full-frame material layout primitives inside `apps/web/src/lib/avatar-explainer-composition.ts`. Tighten the existing preview render contract so future changes must preserve the full-frame material and typing-cue style.

**Tech Stack:** Next.js, TypeScript HTML templates, CSS keyframes, existing Node contract scripts, ESLint, Next build.

---

### Task 1: Contract First

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] Require `full-frame-material`, `hero-material-stage`, `typewriter-line`, `typing-cursor`, `material-progress`, `focus-zoom-window`, and `annotation-pin`.
- [ ] Run `npm run test:avatar-preview-render` from `apps/web`.
- [ ] Expected result before implementation: FAIL because the new full-frame material tokens are not present.

### Task 2: Add Full-Frame Material Structure

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Add `full-frame-material` and `hero-material-stage` wrappers to the six consumer scenes.
- [ ] Convert texture, handheld, phone, comparison, and save scenes from dense card layouts to one dominant material surface.
- [ ] Keep current product image paths and image-2 female guide asset paths.

### Task 3: Add Attention Motion

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Add `typewriter-line` and `typing-cursor` elements for focused headline copy.
- [ ] Add `material-progress`, `focus-zoom-window`, and `annotation-pin` overlays.
- [ ] Add CSS keyframes for typing reveal, cursor blink, progress advance, scroll/pan, zoom-window pop, and annotation pin pulse.

### Task 4: Verify

**Commands:**
- `cd apps/web; npm run test:avatar-preview-render`
- `cd apps/web; npm run test:avatar-explainer`
- `cd apps/web; npm run lint`
- `cd apps/web; npm run build`

- [ ] Run all commands and fix failures.
- [ ] Request `http://127.0.0.1:3000/projects/bugreplay/video-preview` and confirm the returned HTML includes `full-frame-material`, `typewriter-line`, `typing-cursor`, `material-progress`, `focus-zoom-window`, and the image-2 female avatar path.
