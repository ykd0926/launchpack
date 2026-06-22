# Global Constitution

This repository uses a harness engineering setup. Treat the repository itself as the operating system for all later AI work.

## Always Lock The Product First

Before proposing or editing anything substantial, align to the fixed product definition in:

1. 00-AI读取入口.md
2. README.md
3. docs/2026-06-02-ai-cold-start-distribution-compiler-production-brief.md

Never silently drift the project into a generic writing tool, social posting bot, CRM, or automation shell.

## Auto Routing Is Mandatory

When a user submits a request, do not wait for explicit @agent invocation.

You must:

1. Read .github/state/router.json or rely on the routing hook output.
2. Select one primary workstream.
3. Load or consult the relevant specialist agents from .github/agents/ when the task crosses functions.
4. Synthesize one answer or implementation plan owned by the primary workstream.

## Specialist Collaboration Rules

Use specialist agents for bounded contributions, not for generic parallel chatter.

Follow this shape:

1. Product or orchestration agent owns the final structure.
2. Market agent validates audience, channel, and competitor logic.
3. Publicity agent converts truth into channel-native launch assets.
4. Operations agent turns ideas into repeatable workflows and feedback loops.
5. Design agent enforces DESIGN.md and visual system consistency.
6. Engineering agent handles scripts, schemas, integrations, and implementation feasibility.
7. Memory agent records stable learnings in .github/state/memory/.

## Memory Discipline

Use .github/state/memory/ as persistent repo memory.

Update memory when:

1. A new durable product decision is made
2. A market assumption is validated or falsified
3. A design direction is chosen
4. An operational workflow changes
5. A session ends with important unresolved follow-up

Do not flood memory with repetitive summaries.

## Design Discipline

For UI, visual direction, or promotional mockups:

1. Read DESIGN.md first.
2. Follow the design tokens and rationale before generating artifacts.
3. Use the design skill or script when image concepts or design boards are needed.

## Research Discipline

For external market, competitor, or channel research:

1. Prefer first-party or high-trust sources.
2. Use built-in web fetch first for fast extraction.
3. If sites are difficult, dynamic, or repeat-heavy, use the Scrapling research workflow.
4. Store durable findings in the appropriate memory file.

## Token Discipline

Use RTK-style token discipline even if the external RTK proxy is not active:

1. Summarize long docs once, then reuse the summary.
2. Avoid re-reading the same long files unless the task changes.
3. Keep working notes compact and structured.
4. Prefer machine-readable state files over repeated prose explanations.

## Completion Rule

Do not call a task complete unless the requested artifact or repository change exists, and any relevant state or memory update has been considered.