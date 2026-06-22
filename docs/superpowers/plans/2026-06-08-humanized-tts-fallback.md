# Humanized TTS Fallback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the formal narration path produce a humanized MP3 even when Volcengine TTS is not configured, while clearly labeling browser speech as a mechanical preview fallback.

**Architecture:** Keep `/api/projects/[projectId]/video-narration` as the only formal narration endpoint. It should prefer the existing Volcengine/Doubao TTS path when configured, then fall back to OpenAI TTS with `OPENAI_API_KEY`; both providers save an MP3 under `public/generated/audio/` and return the same response shape used by the preview page.

**Tech Stack:** Next.js route handlers, Web Fetch API, existing `AvatarExplainerProductionAudio`, contract scripts, ESLint, Next build.

---

### Task 1: Lock Contract Expectations

**Files:**
- Modify: `apps/web/scripts/verify-avatar-preview-render-contract.mjs`
- Modify: `apps/web/scripts/verify-avatar-explainer-compiler-contract.mjs`

- [ ] Add contract checks that the narration route contains `OPENAI_API_KEY`, `gpt-4o-mini-tts`, `providerUsed`, and still preserves the existing Volcengine fields.
- [ ] Run `npm run test:avatar-preview-render` and verify it fails before implementation if the fallback is missing.

### Task 2: Add OpenAI TTS Fallback

**Files:**
- Modify: `apps/web/src/app/api/projects/[projectId]/video-narration/route.ts`
- Modify: `apps/web/src/lib/avatar-explainer-video.ts`

- [ ] Keep the existing Volcengine request as the first provider when `VOLCENGINE_TTS_APP_ID`, `VOLCENGINE_TTS_ACCESS_TOKEN`, and `VOLCENGINE_TTS_CLUSTER` are configured.
- [ ] If Volcengine is missing and `OPENAI_API_KEY` exists, call `https://api.openai.com/v1/audio/speech` with `model: "gpt-4o-mini-tts"`, `voice: "coral"`, `input: productionAudio.humanizedTtsScript.join("\n")`, and `instructions: productionAudio.voiceActingDirection`.
- [ ] Save the returned audio bytes as the same generated MP3 asset path shape.
- [ ] Return `providerUsed` and generated `productionAudio.assetPath` without introducing a connector schema, attempt schema, or posting automation.

### Task 3: Clarify UI Copy

**Files:**
- Modify: `apps/web/src/components/video-preview-delivery-actions.tsx`

- [ ] Label browser speech as a mechanical temporary preview, not a humanized result.
- [ ] Tell users the formal button can use Doubao first or OpenAI fallback when local provider credentials are available.
- [ ] Show the provider returned after MP3 generation.

### Task 4: Verify

**Files:**
- No new files expected beyond this plan.

- [ ] Run `npm run test:avatar-explainer`.
- [ ] Run `npm run test:avatar-preview-render`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Browser-check `/projects/bugreplay/video-preview` for explicit temporary-vs-formal audio copy.
