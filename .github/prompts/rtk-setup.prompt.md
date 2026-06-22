---
name: "RTK Setup"
description: "Set up or advise RTK-style token reduction for shell-heavy workflows, especially for Windows and GitHub Copilot usage in this repository."
argument-hint: "需要优化的命令流、平台或限制"
agent: "Engineering Architect"
model: "GPT-5 (copilot)"
---

Review the shell-heavy workflow and recommend the lightest useful RTK integration.

Cover:

1. Whether native Windows or WSL is the right path
2. Which commands should switch to explicit `rtk` usage
3. What cannot be auto-rewritten in this environment
4. How to keep the repo useful even without RTK installed