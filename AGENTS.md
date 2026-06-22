# AI 冷启动分发资产编译器 Harness Manual

## Repo Identity

This repository is a docs-first harness for one fixed product:

`product materials -> truth model -> launch distribution pack`

The core chain is always:

1. Ingest
2. Normalize
3. Truth model
4. Compile
5. Review
6. Export
7. Feedback

This repository must not drift into:

1. A generic AI writing tool
2. A posting bot or social automation console
3. A CRM
4. An image generator without fixed output objects
5. A browser-automation shell pretending to be the product

## Single Source Of Truth

Read these files before making major decisions:

1. 00-AI读取入口.md
2. README.md
3. docs/2026-06-02-ai-cold-start-distribution-compiler-production-brief.md
4. docs/2026-06-02-ai-cold-start-distribution-compiler-prd-v1.md
5. docs/2026-06-02-ai-cold-start-distribution-compiler-database-schema-v1.md
6. docs/2026-06-02-ai-cold-start-distribution-compiler-page-architecture-v1.md
7. .github/state/router.json
8. .github/state/workstreams.json
9. .github/state/memory/session-handoff.md

## Harness Layers

The harness for this repo has five layers:

1. Instructions: .github/copilot-instructions.md and .github/instructions/
2. Routing: .github/state/router.json
3. Role network: .github/agents/
4. Workflow skills: .github/skills/
5. State and memory: .github/state/

## Session Lifecycle

Every substantial session should follow this order:

1. Lock the product definition from the core docs.
2. Read .github/state/router.json and route the request to one primary workstream.
3. Pull in supporting agents when the task crosses functions.
4. Work toward one concrete deliverable, not vague discussion.
5. Update the relevant memory file if the session changes project understanding.
6. Leave unresolved risks or next steps in .github/state/memory/session-handoff.md.

## Workstream Rule

One request may involve multiple specialists, but it still needs one owner.

Use this rule:

1. One primary agent owns synthesis.
2. Supporting agents contribute bounded evidence or artifacts.
3. Memory steward records new stable decisions.

## Memory Policy

Repo memory lives in .github/state/memory/.

Use it to store:

1. Stable product decisions
2. Market and channel learnings
3. Design rationale
4. Operational experiments
5. Session handoff notes

Do not use memory files for disposable brainstorming.

## Auto Dispatch Policy

The user should not need to mention agents manually.

If a request clearly maps to a workstream in .github/state/router.json, the system should:

1. Select the primary workstream automatically
2. Suggest or invoke the matching specialists
3. Tell the working agent which docs to read first
4. Point the working agent to the right memory files

## Definition Of A Good Output

A good output in this repo is:

1. Structured
2. Reviewable
3. Directly reusable in the product build
4. Explicit about evidence, assumptions, and gaps

If an answer sounds like generic strategy talk, the harness is failing.