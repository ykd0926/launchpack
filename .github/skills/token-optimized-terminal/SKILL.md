---
name: token-optimized-terminal
description: 'Use when shell output is long, repetitive, or expensive in tokens. Integrates RTK as an optional compact terminal layer for git, grep, file reads, tests, builds, and logs.'
argument-hint: 'Describe the command or output you want to compact'
---

# Token-Optimized Terminal

## When To Use

- Large git status or diff output
- Broad search results
- Long test or build logs
- Repeated shell-based file inspection

## Procedure

1. Use narrow reads and searches first.
2. If RTK is installed, run the command through [use-rtk.ps1](./scripts/use-rtk.ps1).
3. On native Windows, use explicit RTK invocation rather than assuming automatic hook rewrite.
4. If RTK is missing, fall back to the original command and keep the output narrow.

## Reference

- [RTK Windows Notes](./references/rtk-windows.md)