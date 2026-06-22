# Scene Visual Diversity Video Cut Design

## Goal

Make the generated video feel like a sequence of distinct short-form design moments, not six pages using the same flash-and-image template.

## Approved Direction

Keep the current `douyin-consumer-cut-v3` output, but give each consumer scene its own visual mechanism. The video should still use product materials and truth-model copy, while the scene design changes from one beat to the next.

## Scene Mechanisms

- Opening: kinetic progress ruler with a moving handle and percent callouts.
- Texture: macro magnifier with a scan band and zoomed material crop.
- Proof: hand-drawn annotation path with pulsing proof dots.
- Compare: swipe reveal stage with a draggable divider and split proof.
- Routine: phone/flow scroll with path nodes, like a user-flow recording.
- Save: receipt/collect burst with checkmarks and confetti ticks.

## Scope

- Modify `apps/web/src/lib/avatar-explainer-composition.ts`.
- Modify `apps/web/scripts/verify-avatar-preview-render-contract.mjs`.
- Preserve product materials -> truth model -> launch distribution pack.
- Do not add schemas, connectors, posting automation, or external attempt models.

## Verification

Contract checks must require visual-diversity tokens for all six mechanisms. Run avatar preview render contract, avatar compiler contract, lint, build, and served HTML checks for the new tokens.
