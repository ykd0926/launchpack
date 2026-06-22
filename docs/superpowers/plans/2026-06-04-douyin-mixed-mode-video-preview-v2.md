# Douyin Mixed-Mode Video Preview V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static avatar explainer preview with a Douyin-style mixed-mode preview that shows source material, compiler operation, generated asset galleries, mobile publish state, and a generated guide character.

**Architecture:** Keep the existing export bundle contract. Update only the composition HTML generator, the video preview route copy/frame, public character asset, and contract checks. The compiled object still lives under `compiledObjects.avatarExplainerVideo.renderPackage.compositionHtml`.

**Tech Stack:** Next.js App Router, TypeScript, generated HTML/CSS/GSAP-ready composition, local generated PNG overlay asset, existing contract scripts.

---

### Task 1: Add Character Overlay Asset

**Files:**
- Copy: `docs/generated/reference-analysis/douyin-202664-885683/character/ai-guide-character-v1-alpha.png`
- Create: `apps/web/public/generated/ai-guide-character-v1-alpha.png`

- [x] Copy the transparent character asset into the web public generated folder.
- [x] Confirm the asset path can be referenced as `/generated/ai-guide-character-v1-alpha.png` from iframe `srcDoc`.

### Task 2: Rewrite Composition Template

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-composition.ts`

- [x] Replace the static scene board with seven mixed-mode scenes: source hook, truth extraction, compiler run, Xiaohongshu gallery, Douyin storyboard, publish queue, final pack summary.
- [x] Add dark grid result-gallery styling, horizontal card strips, bottom subtitle band, cursor proof elements, and lower-right guide character overlay.
- [x] Register a deterministic timeline stub containing `mixed-mode-v2`, scene start times, and transition names.

### Task 3: Tighten Preview Route

**Files:**
- Modify: `apps/web/src/app/projects/[projectId]/video-preview/page.tsx`

- [x] Update the header and helper copy to describe the v2 mixed-mode preview.
- [x] Keep iframe `srcDoc={previewDocument}` and `data-video-preview-surface="avatar-explainer"`.
- [x] Keep the right-side timeline and review state readable.

### Task 4: Update Contract Test

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [x] Assert the composition contains `data-preview-style="douyin-mixed-mode-v2"`.
- [x] Assert the composition references `/generated/ai-guide-character-v1-alpha.png`.
- [x] Assert the page still renders via iframe `srcDoc`.

### Task 5: Verify

**Commands:**
- [x] `npm run test:avatar-preview-render`
- [x] `npm run test:avatar-explainer`
- [x] `npm run lint`
- [x] `npm run build`
