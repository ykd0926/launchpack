# Scene Visual Diversity Video Cut Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each generated video scene a different design mechanism so the finished cut no longer feels like six copies of the same page.

**Architecture:** Keep the existing consumer composition generator and insert scene-specific overlay primitives in `apps/web/src/lib/avatar-explainer-composition.ts`. Add contract tokens in the existing preview render verifier so future edits preserve scene diversity.

**Tech Stack:** Next.js, TypeScript template HTML, CSS keyframes, existing Node contract scripts, ESLint, Next build.

---

### Task 1: Contract First

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] Require `visual-diversity-system`.
- [ ] Require `kinetic-ruler`, `macro-scan-band`, `sketch-proof-path`, `swipe-reveal-divider`, `flow-scroll-path`, and `receipt-burst`.
- [ ] Run `npm run test:avatar-preview-render`.
- [ ] Expected before implementation: FAIL because the new scene mechanism tokens are not present.

### Task 2: Add Scene Mechanism Markup

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Add opening kinetic ruler markup.
- [ ] Add texture macro scan markup.
- [ ] Add proof sketch path markup.
- [ ] Add compare swipe reveal markup.
- [ ] Add routine flow-scroll path markup.
- [ ] Add save receipt-burst markup.

### Task 3: Add Distinct Motion Styles

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [ ] Add CSS and keyframes for ruler sweep, scan band, sketch draw, swipe reveal, flow node scroll, and receipt burst.
- [ ] Keep existing image-safe containment and subtitle safe-zone behavior.
- [ ] Keep the guide character secondary to the active scene mechanism.

### Task 4: Verify

**Commands:**
- `cd apps/web; npm run test:avatar-preview-render`
- `cd apps/web; npm run test:avatar-explainer`
- `cd apps/web; npm run lint`
- `cd apps/web; npm run build`

- [ ] Request `http://127.0.0.1:3000/projects/bugreplay/video-preview` and confirm the returned HTML includes all visual-diversity tokens.
