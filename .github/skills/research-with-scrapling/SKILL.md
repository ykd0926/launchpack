---
name: research-with-scrapling
description: 'Use when external research needs repeatable page extraction, dynamic page handling, or anti-bot-tolerant scraping. Keywords: scrapling, scrape, crawl, competitor page, platform docs, evidence extraction.'
argument-hint: 'Provide the URL and what evidence you need'
---

# Research With Scrapling

## When To Use

- Lightweight fetch did not return enough content
- The target page is dynamic
- You need repeatable extraction from the same source set
- You want a saved text or markdown artifact for later review

## Procedure

1. Start with built-in web fetch or simple page reads.
2. If that fails, install Scrapling with [install script](./scripts/install-scrapling.ps1).
3. Extract the page with [scrapling wrapper](./scripts/scrapling-extract.ps1).
4. Summarize findings with the [research memo template](./assets/research-memo-template.md).
5. Record durable findings in .github/state/memory/market-intel.md when they change project decisions.

## Guardrails

- Respect site terms and data handling limits.
- Extract only what is needed for the question.
- Keep a source list with URLs and collection date.