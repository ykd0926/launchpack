# China Creative Collector Plan

## Objective

Add a compliant domestic creative collector framework so the material compiler can use China-platform trend signals instead of relying only on hand-authored seed patterns.

## Steps

1. Add a contract test that locks collector object names, compliant source IDs, guardrails, generation wiring, and visible assets-page evidence.
2. Implement `china-creative-collector.ts` with source registry, collection run, candidate cases, analysis results, and summary builder.
3. Merge collector signals into `selectChinaCreativePattern` without changing the existing launch-pack object model.
4. Render an assets-page collector evidence panel so users understand that the system is collecting domestic trend patterns, not downloading third-party content.
5. Verify with targeted contract tests, copy tests, lint, build, and browser DOM QA.

## Non-Goals

1. No live scraping in this slice.
2. No account login.
3. No raw third-party video or image storage.
4. No new publish attempt schema or connector schema.

## Next Slice

After this contract is stable, add adapter implementations for one approved source type:

1. Manual public trend CSV/import.
2. Authorized third-party export.
3. Official trend API if credentials are available.
