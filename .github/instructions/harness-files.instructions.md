---
description: "Use when editing .github agents, instructions, prompts, hooks, skills, JSON state files, or helper scripts for this repository harness. Covers routing, memory, hook safety, and multi-agent boundaries."
applyTo:
  - ".github/**/*.md"
  - ".github/**/*.json"
  - ".github/**/*.ps1"
  - ".github/**/*.py"
---

# Harness File Rules

- Every harness change should improve one of: instructions, routing, state, verification, scope, or session lifecycle.
- Keep role boundaries narrow. One agent should own one kind of reasoning.
- JSON state files must stay machine-readable and compact.
- Hooks should inject guidance or enforce small policies, not run heavy workflows.
- Helper scripts must be safe on Windows PowerShell 5.1 and should prefer UTF-8 explicit file reads when touching JSON.
- If a harness change introduces a new source of truth, update the routing or memory index accordingly.