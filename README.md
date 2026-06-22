# LaunchPack

[中文说明](./README.zh-CN.md)

Stop rewriting launch copy by hand. Turn your README and website into launch-ready posts, Product Hunt copy, FAQs, and landing page angles.

LaunchPack is a local CLI/SDK preview for product teams that already have rough launch materials but keep rewriting the same story for every channel. It turns structured product notes into a reviewable launch pack and flags weak claims before you publish.

## What You Get

- Demo-style launch post
- Comparison post
- FAQ copy
- Landing page angle
- Truth model JSON
- Review report for missing evidence, weak CTAs, claim conflicts, and unsupported comparisons

## Repository Layout

- `packages/launchpack-core` contains the compiler schema, normalize step, asset compilers, review checks, and exporters.
- `packages/launchpack-cli` contains the local command-line interface.
- `examples/bugreplay` is the safe demo fixture and generated output target.

## Quick Start

Current public preview path before npm publishing:

```bash
git clone https://github.com/ykd0926/launchpack.git
cd launchpack
npm.cmd run setup:launchpack
npm.cmd run build:launchpack
npm.cmd run demo:launchpack
```

The demo writes output to:

- `examples/bugreplay/output/truth-model.json`
- `examples/bugreplay/output/launch-pack.md`
- `examples/bugreplay/output/launch-pack.json`
- `examples/bugreplay/output/review-report.json`

## Why It Exists

Most product launches drift:

- the README says one thing
- the website says another
- the Product Hunt copy gets rewritten again
- social posts overclaim because proof is scattered
- FAQs are written after users object

LaunchPack keeps the product story, claims, evidence, assets, and review issues as separate objects so launch copy can be inspected before anyone uses it publicly.

## What It Is Not

LaunchPack is not:

- a CRM
- lead scraping
- auto-posting
- cold DM automation
- contact-list enrichment
- email sending
- a generic AI writer

It does not send email, collect prospects, open social platforms, or publish anything for you.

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

## Output Example

```md
## Demo Post

Before: Browser bug reports often arrive as screenshots without console context.
After: BugReplay turns a screenshot-only report into a local replay packet with logs and steps.
Proof: Records a local replay packet with console logs, network breadcrumbs, and reproduction steps.
Use it when you need to turn a screenshot-only bug report into reproducible steps before launch.

CTA: Open the local demo
```

When inputs are weak, the review pass can flag:

- `missing_evidence`
- `weak_cta`
- `claim_conflict`
- `unsupported_comparison`

Comparison assets require competitor or workflow comparison evidence. Product claim evidence alone is not enough to approve a `comparison_post`.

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

## License

MIT License. See [LICENSE](./LICENSE).
