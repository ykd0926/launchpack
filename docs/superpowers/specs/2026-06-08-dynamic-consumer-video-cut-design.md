# Dynamic Consumer Video Cut Design

## Goal

Make the generated video preview feel like a short-form consumer ad cut instead of a static presentation. The finished material should show visual energy, scene-to-scene contrast, and product-led motion while staying anchored to the product truth model.

## Approved Direction

Use the existing `douyin-consumer-cut-v3` composition as the default finished video surface and upgrade its visual language. Each scene gets its own atmosphere layer, foreground motion, cut flash, sticker bursts, and product camera movement. Keep the five image-2 female guide poses and current humanized narration path.

## Scope

- Upgrade the video composition inside `apps/web/src/lib/avatar-explainer-composition.ts`.
- Preserve the current data flow: product materials -> truth model -> launch distribution pack.
- Do not add a video schema, connector schema, attempt schema, or external posting automation.
- Keep the existing real product image slots and avatar asset paths.
- Add contract checks that prove the finished cut contains scene-specific background and motion layers.

## Scene Language

The cut should move through six distinct moments: hook, texture/pain point, handheld proof, comparison proof, daily routine, and save cue. Backgrounds should not all look the same. Motion should include camera push, parallax drift, quick flash cuts, speed lines, sticker pops, lens sweeps, and stronger guide-character beat changes.

## Verification

Run `npm run test:avatar-preview-render`, `npm run test:avatar-explainer`, `npm run lint`, and `npm run build` from `apps/web`. If local browser automation is available, inspect `/projects/bugreplay/video-preview`; otherwise verify the served HTML contains the new motion and background tokens.
