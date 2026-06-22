---
description: "Use when running shell-heavy workflows, reading large files, inspecting logs, or repeating searches. Applies RTK-style token discipline and Windows-safe guidance for compact command usage."
---

# Token Discipline Rules

- Summarize long outputs once, then work from the summary or a state file.
- Prefer targeted reads over dumping full directories or full logs.
- On Windows, if RTK is installed, prefer explicit commands such as `rtk read`, `rtk grep`, `rtk git status`, and `rtk test` for large shell outputs.
- Avoid repeatedly opening the same long markdown docs in one session without a task change.
- If a command is expected to explode in size, narrow it before running it.---
description: "Use when a task risks large context windows, repeated file reads, long terminal output, or expensive test/build logs. Keywords: token, RTK, compact output, long logs, reduce tokens."
---
# Token Discipline Rules

- Summarize long artifacts once and reuse the summary.
- Prefer compact searches, targeted reads, and narrow validation.
- If RTK is installed, use the wrapper script or explicit rtk commands for git, grep, read, tests, and builds.
- On native Windows, assume explicit RTK invocation, not automatic shell rewrite.