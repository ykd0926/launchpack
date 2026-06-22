---
name: "Design Board"
description: "Create a screen or launch visual brief from DESIGN.md and the current product docs, with a prompt plan for GPT-based image generation if needed."
argument-hint: "页面、视觉对象、场景或设计目标"
agent: "Design Director"
model: "GPT-5 (copilot)"
---

Read [DESIGN](../../DESIGN.md) and the most relevant product doc first.

Then:

1. Lock the screen or visual object.
2. Summarize the design direction in structured bullets.
3. Provide a prompt plan for the design board workflow.
4. Call out any product-truth or evidence gaps that should be fixed before design polish.---
description: "Generate a design board or screen direction rooted in DESIGN.md and the product's launch-compiler identity."
argument-hint: "Describe the screen, campaign visual, or mockup to create"
agent: "design-director"
tools: [read, search, execute]
---
Produce a design-ready brief for the requested screen or visual.

Include:

1. Screen objective
2. Information hierarchy
3. Token or component choices from DESIGN.md
4. Image prompt spec if a GPT image draft is useful