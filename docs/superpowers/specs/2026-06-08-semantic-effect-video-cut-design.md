# Semantic Effect Video Cut Design

## Goal

Make the video preview feel closer to high-retention short videos by turning decorative effects into content-bound visual explanations.

The viewer should understand why each animation exists:

- Opening effects connect the viewer problem to the main benefit.
- Macro scan effects point to the texture or product detail being explained.
- Proof path effects connect proof labels to visible product evidence.
- Comparison effects explain the before/after difference.
- Scenario flow effects show usage situations instead of abstract steps.
- Final burst effects explain why the viewer should save or act.

## Product Boundary

This remains part of the fixed product chain:

`product materials -> truth model -> launch distribution pack`

The video preview is not a generic editing surface. It is one compiled launch asset generated from the truth model and platform standards.

## Implementation Shape

The existing consumer cut in `apps/web/src/lib/avatar-explainer-composition.ts` keeps its scene structure and image assets. This change adds a semantic effect layer inside the same HTML composition:

- `semantic-effect-system` marks the composition as using meaning-bound effects.
- `truth-bound-callout` labels the product truth that an effect is explaining.
- `effect-anchor` visually pins the effect to the material area it refers to.
- Scene-specific classes ensure each major scene has a different explanatory motion pattern.

## Acceptance Criteria

- Every major scene has at least one effect that references a truth-model or script-derived label.
- Existing visual diversity effects are preserved, but each one gains semantic context.
- Contract verification fails if the semantic effect system markers are removed.
- The browser preview page still serves the avatar explainer composition.

## Out Of Scope

- No new publish, connector, feedback, or attempt schema.
- No new video renderer pipeline.
- No dependency on live Douyin pages or external video scraping.
