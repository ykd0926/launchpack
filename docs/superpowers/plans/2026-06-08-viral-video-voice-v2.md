# Viral Video Voice V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the default video-preview output with a consumer-facing short-video cut and make narration scripts more human, rhythmic, and TTS-friendly.

**Architecture:** Keep the product chain as `product materials -> truth model -> launch distribution pack`. Only the avatar explainer compiler changes: it should emit a viral-style consumer cut by default, while the existing AI-tool-demo composition remains available as an internal/demo style. TTS still uses the existing Volcengine/Doubao request path, but the generated `ttsScript` becomes short, segmented, and expressive.

**Tech Stack:** Next.js app router, TypeScript compiler helpers, static contract scripts, HyperFrames-compatible HTML composition, Volcengine TTS request payload.

---

### Task 1: Lock The Viral Video Contract

**Files:**
- Modify: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`

- [ ] **Step 1: Add positive contract checks**

Add required strings proving the compiler now emits the consumer short-video style:

```js
{
  file: "src/lib/avatar-explainer-video.ts",
  expected: "buildConsumerViralScenes",
  note: "consumer viral scene compiler",
}
```

Also require `consumerHookLine`, `humanizedTtsScript`, and `voiceActingDirection`.

- [ ] **Step 2: Add negative contract checks**

Ban producer-facing copy from default video output:

```js
["资料进来，素材包出去", "producer-facing workflow hook"],
["把产品资料放进来", "producer-facing workflow narration"],
["AI 素材演示片", "tool-demo title in consumer video"],
```

- [ ] **Step 3: Run failing tests**

Run: `npm run test:avatar-explainer && npm run test:avatar-preview-render`

Expected: tests fail before implementation because the old workflow hook and `workflowHookLine` are still present.

### Task 2: Build Consumer Viral Scene Compiler

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-video.ts`

- [ ] **Step 1: Add hook and scene helper functions**

Create helpers for compact, terminal-user copy:

```ts
function buildConsumerHookLine(sourceHookLine: string, truth: DerivedProductTruth) {
  if (isSunscreenProduct(sourceHookLine, truth)) {
    return "怕闷脸的先看这支";
  }

  return compactVideoLabel(sourceHookLine || truth.heroBenefit, "这个细节先看", 14);
}

function withBreath(value: string) {
  return value.replace(/。/g, "。\n").trim();
}
```

- [ ] **Step 2: Replace default active scenes**

Make `activeScenes` use `buildConsumerViralScenes(...)` instead of `workflowScenes`. Keep tool-demo code out of the default return object.

- [ ] **Step 3: Update duration and title**

Target 24-28 seconds, with scene durations around `2.4, 3.6, 4, 4.5, 4.5, 4.5, 3.5`. Set `videoTitle` and `previewTitle` to consumer-facing names such as `夏日防晒真实体验短视频`.

### Task 3: Humanize Narration And TTS Metadata

**Files:**
- Modify: `apps/web/src/lib/avatar-explainer-video.ts`
- Modify: `apps/web/src/app/api/projects/[projectId]/video-narration/route.ts`

- [ ] **Step 1: Extend production audio metadata**

Add fields:

```ts
voiceActingDirection: string;
humanizedTtsScript: string[];
silenceDurationMs: 180;
```

- [ ] **Step 2: Use humanized TTS script in the API**

Change video narration route from:

```ts
const text = video.renderPackage.ttsScript.join("\n");
```

to:

```ts
const text = productionAudio.humanizedTtsScript.join("\n");
```

Change `silence_duration` from the fixed `125` to `productionAudio.silenceDurationMs`.

- [ ] **Step 3: Keep cost/config safety**

Do not alter `confirmCost`, missing-env handling, byte-limit guard, provider error handling, or local MP3 writeback.

### Task 4: Verify And Browser QA

**Files:**
- Modify: `docs/superpowers/plans/2026-06-08-viral-video-voice-v2.md`

- [ ] **Step 1: Run targeted tests**

Run:

```bash
npm run test:avatar-explainer
npm run test:avatar-preview-render
npm run test:product-intro-hyperframe
npm run lint
```

- [ ] **Step 2: Run production build**

Run: `npm run build`

- [ ] **Step 3: Open video preview**

Open: `http://127.0.0.1:3000/projects/bugreplay/video-preview`

Verify the visible preview and copied script no longer use producer-facing phrases.

---

## Self-Review

- Spec coverage: covers the two user pain points, namely video not matching viral short-video style and narration sounding mechanical.
- Placeholder scan: no TODO/TBD placeholders.
- Type consistency: new audio fields are used by the route that already reads `productionAudio`.
- Scope control: this plan does not introduce a new connector schema, attempt schema, or generic video-generator product surface.
