# Dynamic Consumer Video Cut Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the default generated video preview so it feels like a dynamic short-form consumer cut, not a static PPT-style card sequence.

**Architecture:** Keep `buildAvatarExplainerCompositionHtml` pointed at the current consumer cut. Add scene-specific visual layers inside `apps/web/src/lib/avatar-explainer-composition.ts`, then require those layers in the avatar preview render contract. Do not change runtime schemas or product truth data contracts.

**Tech Stack:** Next.js, TypeScript template composition HTML, CSS keyframes, existing Node contract scripts, ESLint, Next build.

---

### Task 1: Contract First

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] Add contract checks for `scene-atmosphere`, `atmosphere-opening`, `atmosphere-texture`, `atmosphere-proof`, `atmosphere-compare`, `atmosphere-routine`, and `atmosphere-save`.
- [ ] Add contract checks for `cut-flash`, `lens-sweep`, `sticker-pop`, `impact-burst`, `camera-push`, and `parallax-drift`.
- [ ] Run `npm run test:avatar-preview-render` from `apps/web`.
- [ ] Expected result before implementation: FAIL because the new motion tokens do not exist yet.

### Task 2: Add Dynamic Scene Layers

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Insert six `scene-atmosphere` layers inside `.v2-canvas`, one per consumer scene.
- [ ] Insert global `cut-flash`, `lens-sweep`, `impact-burst`, and sticker elements above backgrounds and below key product content.
- [ ] Keep the existing product image paths and image-2 female guide pose paths unchanged.
- [ ] Add CSS rules that make only the active scene atmosphere visible during its scene window.

### Task 3: Strengthen Motion

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Add camera push and parallax drift to product shots and proof cards.
- [ ] Add scene-specific sticker pop timing for hook, texture, proof, compare, routine, and save moments.
- [ ] Add stronger transition beats through flash, sweep, and burst keyframes.
- [ ] Keep text density low; do not add production-facing copy.

### Task 4: Verify

**Commands:**
- `cd apps/web; npm run test:avatar-preview-render`
- `cd apps/web; npm run test:avatar-explainer`
- `cd apps/web; npm run lint`
- `cd apps/web; npm run build`

- [ ] Run all commands and fix failures.
- [ ] If the dev server is running, request `http://127.0.0.1:3000/projects/bugreplay/video-preview` and confirm the returned HTML includes `scene-atmosphere`, `cut-flash`, `lens-sweep`, `sticker-pop`, and `ai-female-guide-character-pose-talk-image2-v1.png`.
- [ ] Note that this workspace is not a git repository, so no commit command is available here.
