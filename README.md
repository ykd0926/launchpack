# Launch Pack Compiler

Turn your README, website copy, and screenshots into an evidence-backed launch pack.

Launch Pack Compiler is a local CLI/SDK preview for the open-source compiler slice of:

`product materials -> truth model -> launch distribution pack`

The open-source preview is deliberately narrow: local compiler, schema, review checks, CLI, and a safe demo fixture. Publishing, scraping, sending, and outreach automation are outside scope.

## What It Includes

1. `packages/launchpack-core` defines the compiler schema, normalize step, asset compilers, review checks, and Markdown/JSON export.
2. `packages/launchpack-cli` compiles a local JSON product source or Markdown README into reviewable output files.
3. `examples/bugreplay` is the safe demo fixture and generated output target.

## Quick Start

Current public preview path before npm publishing:

```bash
git clone <your-fork-or-repo-url>
cd <repo-folder>
npm.cmd run setup:launchpack
npm.cmd run build:launchpack
npm.cmd run demo:launchpack
```

The CLI output is written to:

1. `examples/bugreplay/output/truth-model.json`
2. `examples/bugreplay/output/launch-pack.md`
3. `examples/bugreplay/output/launch-pack.json`
4. `examples/bugreplay/output/review-report.json`

## What It Is Not

This local CLI/SDK preview is not:

1. CRM
2. lead scraping
3. auto-posting
4. cold DM automation
5. contact-list enrichment
6. email sending
7. a generic AI writer

Customer lists, browser publishing, social-platform automation, and outreach automation are outside this preview.

## Review Guardrails

The compiler keeps claims, evidence, launch assets, and review issues as separate objects. The review pass can flag:

1. `missing_evidence`
2. `weak_cta`
3. `claim_conflict`
4. `unsupported_comparison`

Comparison assets require competitor or workflow comparison evidence. Product claim evidence alone is not enough to approve a `comparison_post`.

## Docs

1. `docs/open-source-launchpack-readme.md`
2. `docs/open-source-launchpack-mvp.md`

## After npm Publish

This repository is ready to be shown as a public GitHub preview after review, but the npm package is not published. Do not treat `npx launchpack` as available until a future npm release is actually cut.

## License

MIT License. See `LICENSE`.
