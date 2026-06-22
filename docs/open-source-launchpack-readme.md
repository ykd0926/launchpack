# Launch Pack Compiler

Turn your README, website copy, and screenshots into an evidence-backed launch pack.

Launch Pack Compiler is a local CLI/SDK preview for developer products that already have rough launch materials. It normalizes product inputs into a small truth model, compiles fixed launch assets, and runs a review pass before export.

It follows one chain:

`README / website copy / screenshot notes / changelog -> truth model -> launch pack -> review report`

## What It Is Not

Launch Pack Compiler is not:

- CRM
- lead scraping
- auto-posting
- spam tooling
- cold DM automation
- contact-list enrichment
- a generic AI writer

It does not send email, collect prospects, open social platforms, or publish anything for you.

## Quick Start

Current public demo path before npm publishing:

```bash
git clone <your-fork-or-repo-url>
cd <repo-folder>
npm.cmd run setup:launchpack
npm.cmd run build:launchpack
npm.cmd run demo:launchpack
```

This runs the local compiler and writes the demo output to `examples/bugreplay/output`.

## Input

Use a local JSON product source:

```json
{
  "name": "BugReplay",
  "tagline": "Turn vague browser bug reports into local replay packets.",
  "primaryCta": "Open the local demo",
  "materials": [
    {
      "id": "source-readme",
      "sourceType": "readme",
      "title": "README",
      "content": "BugReplay records a local replay packet with console logs, network breadcrumbs, and reproduction steps."
    }
  ],
  "evidence": [
    {
      "id": "ev-local-replay-packet",
      "sourceId": "source-readme",
      "evidenceType": "feature",
      "quote": "Records a local replay packet with console logs, network breadcrumbs, and reproduction steps.",
      "strength": "high"
    }
  ],
  "claims": [
    {
      "id": "claim-local-replay-packet",
      "statement": "BugReplay turns a screenshot-only report into a local replay packet with logs and steps.",
      "evidenceIds": ["ev-local-replay-packet"]
    }
  ]
}
```

You can also pass a local Markdown README:

```bash
node packages/launchpack-cli/dist/cli.js compile ./README.md --out ./out/readme-launch
```

## Output

The CLI writes reviewable files:

- `truth-model.json`
- `launch-pack.md`
- `launch-pack.json`
- `review-report.json`

Example launch asset:

```md
## Demo Post

Before: Browser bug reports often arrive as screenshots without console context.
After: BugReplay turns a screenshot-only report into a local replay packet with logs and steps.
Proof: Records a local replay packet with console logs, network breadcrumbs, and reproduction steps.
Use it when you need to turn a screenshot-only bug report into reproducible steps before launch.

CTA: Open the local demo
```

Example review report:

```json
{
  "issueCount": 0,
  "blockerCount": 0,
  "issues": []
}
```

When inputs are weak, the review pass can flag:

- `missing_evidence`
- `weak_cta`
- `claim_conflict`
- `unsupported_comparison`

## Demo

The demo fixture is intentionally safe:

- fictional product
- no real customer claims
- no revenue claims
- no scraped contacts
- no automated publishing

Run it:

```bash
npm.cmd run demo:launchpack
```

Open:

- `examples/bugreplay/output/launch-pack.md`
- `examples/bugreplay/output/review-report.json`

## SDK Shape

```ts
import {
  compileLaunchPack,
  normalizeProductSource,
  exportLaunchPackMarkdown,
  exportLaunchPackJson,
} from "@launchpack/core";

const truthModel = normalizeProductSource(productSource);
const pack = compileLaunchPack(truthModel);

console.log(exportLaunchPackMarkdown(pack));
console.log(exportLaunchPackJson(pack));
```

## After npm Publish

The package is not published yet. After a future npm release, the intended install-free command will be:

```bash
npx launchpack compile ./examples/bugreplay/product.json --out ./out/bugreplay
```

## Why This Exists

Generic AI tools can write copy. Launch Pack Compiler is narrower: it keeps claims, evidence, launch assets, and review issues in separate structured objects so a launch pack can be inspected before anyone uses it publicly.
