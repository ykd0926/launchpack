---
name: generate-design-board
description: 'Use when generating a visual concept, screen mockup brief, promo image prompt, or design board grounded in DESIGN.md. Keywords: design board, mockup, gpt-image2, visual direction, screenshot concept.'
argument-hint: 'Describe the screen, flow, or promo visual'
---

# Generate Design Board

## When To Use

- New screen direction
- Landing page or product page visual concept
- Promo visual or screenshot storyboard
- Fast mockup generation via GPT image model

## Procedure

1. Read DESIGN.md and the relevant product docs.
2. Write a structured brief using the [design brief template](./assets/design-brief-template.md).
3. If an image artifact is useful, run [generate-design-image.ps1](./scripts/generate-design-image.ps1).
4. Save the approved direction or prompt logic in .github/state/memory/design-notes.md.

## Guardrails

- Do not generate generic AI SaaS hero art.
- Make every visual choice support a concrete product object or review flow.
- Treat image generation as a draft aid, not the design system itself.