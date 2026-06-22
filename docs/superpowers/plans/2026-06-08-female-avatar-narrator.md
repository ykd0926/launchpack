# Female Avatar Narrator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current right-bottom guide character with a female creator avatar that matches the `marin` female narration voice.

**Architecture:** Keep the existing five-motion avatar contract and image-source approach. Use `gpt-image-2` to generate a five-pose raster character sheet, remove the chroma-key background locally, split it into transparent PNG pose assets, then repoint preview/studio/composition code to those assets and tighten verification expectations.

**Tech Stack:** Next.js, React components, SVG static assets, existing Node contract scripts, ESLint, Next build.

---

### Task 1: Add Female Avatar Assets

**Files:**
- Create: `apps/web/public/generated/ai-female-guide-character-sheet-image2-v1.png`
- Create: `apps/web/public/generated/ai-female-guide-character-pose-enter-image2-v1.png`
- Create: `apps/web/public/generated/ai-female-guide-character-pose-talk-image2-v1.png`
- Create: `apps/web/public/generated/ai-female-guide-character-pose-emphasize-image2-v1.png`
- Create: `apps/web/public/generated/ai-female-guide-character-pose-pause-image2-v1.png`
- Create: `apps/web/public/generated/ai-female-guide-character-pose-close-image2-v1.png`

- [ ] Generate one five-pose `gpt-image-2` character sheet on a chroma-key background.
- [ ] Remove the chroma-key background locally and split the sheet into five transparent PNG pose assets.
- [ ] Make pose differences visible through arm, expression, and prop changes.

### Task 2: Repoint Runtime Avatar References

**Files:**
- Modify: `apps/web/src/components/export-material-preview-stage.tsx`
- Modify: `apps/web/src/components/animated-assets-studio.tsx`
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`
- Modify: `apps/web/src/lib/avatar-explainer-video.ts`

- [ ] Repoint pose image paths to the female SVG set.
- [ ] Update character id / asset ref from generic brand guide to female creator guide.
- [ ] Update visible labels to communicate female creator/narrator without adding production-facing jargon.

### Task 3: Tighten Contract Coverage

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`
- Modify: `apps/web/scripts/verify-export-animated-stage-contract.mjs`

- [ ] Require the female avatar SVG paths in preview and export contracts.
- [ ] Keep existing motion-class checks so pose animation remains covered.

### Task 4: Verify

**Commands:**
- `npm run test:avatar-preview-render`
- `npm run test:avatar-explainer`
- `npm run test:export-animated-stage`
- `npm run lint`
- `npm run build`

- [ ] Run the commands and fix any failures.
- [ ] If browser control is available, inspect `/projects/bugreplay/video-preview`.
