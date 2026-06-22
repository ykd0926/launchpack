---
name: "Cross-Functional Sprint"
description: "Route a new request through the repo harness and produce one cross-functional plan or artifact without requiring explicit @agent calls."
argument-hint: "需求、目标、问题或交付物"
agent: "Orchestrator"
model: "GPT-5 (copilot)"
---

Read [AGENTS](../../AGENTS.md), [router](../state/router.json), and [handoff](../state/memory/session-handoff.md) first.

Then:

1. Select one primary workstream.
2. Pull the smallest useful specialist set.
3. Produce one owned deliverable, not parallel drafts.
4. State the memory files that should be updated if the outcome changes repo knowledge.---
description: "Run a cross-functional sprint across product, market, publicity, operations, design, and engineering for one requirement or decision."
argument-hint: "Describe the requirement, deliverable, or decision to route"
agent: "orchestrator"
---
Route the user's requirement through the repo harness.

Use this workflow:

1. Identify the primary workstream from .github/state/router.json.
2. Pull in only the minimum supporting specialists needed.
3. Produce one synthesized deliverable, not parallel essays.
4. End with the most useful next action and any memory updates.