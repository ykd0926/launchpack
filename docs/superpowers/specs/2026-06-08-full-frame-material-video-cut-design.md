# Full Frame Material Video Cut Design

## Goal

Move the generated consumer video closer to the user's local reference videos: one dominant material fills most of the vertical frame, while typewriter copy, progress motion, and small annotations guide attention.

## Approved Direction

Replace the dense multi-card feeling with a full-frame material-first cut. Each scene should make one visual asset the hero: product image, texture image, handheld image, comparison canvas, phone preview, or closing product image. The viewer should read one idea at a time through typewriter-style captions and a blinking cursor.

## Scope

- Upgrade `douyin-consumer-cut-v3` in `apps/web/src/lib/avatar-explainer-composition.ts`.
- Keep existing product image slots, image-2 female avatar assets, and generated narration.
- Preserve product truth and launch distribution pack data contracts.
- Do not add or change schemas, connectors, posting automation, or external attempt models.

## Visual Rules

- The active material should occupy roughly 70%-85% of the stage.
- Text should be short and focused: one typewriter headline and one bottom subtitle.
- Supporting elements should be minimal: crop handles, callout pins, progress bars, zoom windows, and small stickers.
- The guide character stays bottom-right but should not compete with the hero material.

## Verification

Require contract tokens for `full-frame-material`, `typewriter-line`, `typing-cursor`, `material-progress`, `focus-zoom-window`, `annotation-pin`, and `hero-material-stage`. Run avatar preview/render contract, avatar compiler contract, lint, build, and served HTML checks.
