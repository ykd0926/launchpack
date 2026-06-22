# China Creative Intelligence DB Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a China-first creative intelligence seed database and wire it into platform material generation.

**Architecture:** Use one focused TypeScript read-model module for MVP seed cases and pattern selection. Keep source collection as metadata only; do not add crawler behavior or change publish/writeback schemas.

**Tech Stack:** Next.js App Router, TypeScript, deterministic contract scripts, existing file-backed project runtime.

---

### Task 1: Contract First

**Files:**
- Create: `apps/web/scripts/verify-china-creative-intelligence-contract.mjs`
- Modify: `apps/web/package.json`

- [ ] Add a contract script that requires `china-creative-intelligence.ts`, Douyin/Xiaohongshu seed cases, source policy tokens, selector wiring in `platform-viral-copy.ts`, and visible evidence on `assets/page.tsx`.
- [ ] Run `npm run test:china-creative-intelligence`.
- [ ] Expected: fail because the module does not exist yet.

### Task 2: Seed Database And Selector

**Files:**
- Create: `apps/web/src/lib/china-creative-intelligence.ts`

- [ ] Define the domestic source, case, copy pattern, visual pattern, video timeline, and selected pattern types.
- [ ] Add at least one Douyin and one Xiaohongshu seed case.
- [ ] Export `selectChinaCreativePattern`.
- [ ] Ensure the selector returns performance signals and compliance guards.

### Task 3: Compiler Wiring

**Files:**
- Modify: `apps/web/src/lib/platform-viral-copy.ts`
- Modify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`

- [ ] Use `selectChinaCreativePattern` in Xiaohongshu copy generation.
- [ ] Use `selectChinaCreativePattern` in Douyin script generation.
- [ ] Render a compact “国内爆款模式依据” panel on the assets page.

### Task 4: Verification

**Files:**
- Verify: `apps/web/src/lib/china-creative-intelligence.ts`
- Verify: `apps/web/src/lib/platform-viral-copy.ts`
- Verify: `apps/web/src/app/projects/[projectId]/assets/page.tsx`

- [ ] Run `npm run test:china-creative-intelligence`.
- [ ] Run `npm run test:platform-copy`.
- [ ] Run `npm run test:avatar-explainer`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
