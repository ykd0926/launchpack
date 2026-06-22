# Launch Pack Compiler Open Source MVP Boundary

## Fixed Definition

Launch Pack Compiler is the open-source preview layer for:

`product materials -> truth model -> launch distribution pack`

The open-source MVP contains only the local compiler, schema, review pass, CLI, and demo fixture.

The chain remains:

1. Ingest
2. Normalize
3. Truth model
4. Compile
5. Review
6. Export

Feedback and platform result learning remain commercial/product workflow territory. They are not implemented in this open-source MVP.

## Included

1. `packages/launchpack-core`
   - `ProductSource`
   - `TruthModel`
   - `LaunchAsset`
   - `ReviewIssue`
   - `LaunchPack`
   - local normalize step
   - `demo_post`
   - `comparison_post`
   - `faq_page`
   - `missing_evidence`
   - `weak_cta`
   - `claim_conflict`
   - `unsupported_comparison`
   - Markdown / JSON export

2. `packages/launchpack-cli`
   - local JSON input
   - local Markdown README input
   - `truth-model.json`
   - `launch-pack.md`
   - `launch-pack.json`
   - `review-report.json`

3. `examples/bugreplay`
   - safe fictional demo fixture
   - no real customer claims
   - no revenue claims
   - no scraped contacts
   - safe to show in a public GitHub README

## Explicitly Excluded

The open-source MVP is not:

1. CRM
2. customer-list tooling
3. contact scraping
4. email sending
5. cold DM automation
6. auto-posting
7. social scheduling
8. browser publishing
9. ad buying
10. generic AI writing

These capabilities would pull the product away from a compiler and into sales automation or generic marketing automation, so they stay out of the open-source MVP.

## Commercial/Product Workflow Boundary

The fuller product may keep service-heavy or workflow-heavy capabilities outside this open-source slice, including:

1. Web app workspace
2. Human review
3. public-signal customer validation services
4. China-channel creative/video material production
5. platform-specific material QA
6. submitted-first feedback and receipt writeback
7. private project history

Those capabilities must still preserve the same product boundary and must not turn into CRM, customer-list sales, auto-DM, auto-posting, or browser publishing automation.

## Why Open Source Does Not Break the Commercial Product

The open-source slice demonstrates the smallest reviewable compiler object:

`source material -> truth model -> launch assets -> review report`

It exposes the product paradigm without exposing:

1. private customer data
2. commercial service workflow
3. China-channel creative playbooks
4. platform execution feedback loops
5. web workspace UX

The open-source repo is therefore a proof of the compiler architecture, not the complete commercial service.

## Drift Check

Before expanding the open-source MVP, check:

1. Does the change strengthen `truth model -> launch pack -> review report`?
2. Does it remain local compiler / SDK / CLI?
3. Does it require external contacts, publishing permissions, mailbox access, platform accounts, or browser sessions?
4. Could a user mistake it for CRM, bulk outreach, or auto-publishing?

If the answer to 3 or 4 is yes, keep it out of the open-source MVP.
