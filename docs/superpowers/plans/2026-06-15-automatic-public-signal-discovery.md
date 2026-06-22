# Automatic Public Signal Discovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a user enter a person or account subject and have the system automatically find public web clues before producing account candidates, evidence, need signals, and review tasks.

**Architecture:** Extend `packages/personal-signal-research` with a public search discovery layer that builds China-first search queries, accepts a pluggable search provider, dedupes/scored public results, and feeds strong discovered URLs into the existing run builder. The Next API route runs discovery server-side before saving the run, while the UI presents discovered source cards and still keeps login-gated platforms behind review tasks.

**Tech Stack:** TypeScript package source, mirrored ESM runtime under `dist/`, Next.js app route, existing file-backed project persistence, contract script verification.

---

### Task 1: Contract And Types

**Files:**
- Modify: `apps/web/scripts/verify-personal-signal-research-contract.mjs`
- Modify: `packages/personal-signal-research/src/types.ts`
- Create: `packages/personal-signal-research/src/public-search.ts`
- Create: `packages/personal-signal-research/dist/public-search.js`

- [ ] **Step 1: Write the failing contract**

Add assertions that the package exports `PublicSearchResult`, `DiscoveredPublicSource`, `PublicSearchDiscovery`, `buildPublicSearchQueries`, and `discoverPublicSignalSources`. Add a fake provider fixture for `影视飓风 / 潘天鸿` with no seed URLs and assert discovered sources feed at least five need signals.

- [ ] **Step 2: Run the contract**

Run: `cd apps/web && npm.cmd run test:personal-signal-research`
Expected: FAIL until the exported discovery API exists.

- [ ] **Step 3: Add types and query builder**

Define public search result/source/discovery interfaces and implement deterministic query generation for subject, person, aliases, role labels, and platform-specific `site:` queries.

### Task 2: Discovery Runtime

**Files:**
- Modify: `packages/personal-signal-research/src/research.ts`
- Modify: `packages/personal-signal-research/src/index.ts`
- Modify: `packages/personal-signal-research/dist/research.js`
- Modify: `packages/personal-signal-research/dist/index.js`

- [ ] **Step 1: Implement discovery scoring**

Score public results by target name, company/project name, aliases, role labels, and platform hints. Deduplicate by URL.

- [ ] **Step 2: Feed discovered sources into runs**

Extend build input with `discoveredSources`. Convert medium/high discovered public sources into evidence cards with `collectionMode: "public_read"` and `canFeedSignals: true`.

- [ ] **Step 3: Keep safety boundary**

Keep manual-only platforms as review tasks when only account names are provided. Do not add login, posting, outreach, or private-source behavior.

### Task 3: API And UI

**Files:**
- Modify: `apps/web/src/app/api/projects/[projectId]/signals/research/route.ts`
- Modify: `apps/web/src/components/personal-signal-research-panel.tsx`
- Modify: `apps/web/src/lib/first-slice-project.ts`

- [ ] **Step 1: Wire API discovery**

Call `discoverPublicSignalSources` before `buildPersonalSignalResearchRun`. Pass discovered sources into the run builder and persist them.

- [ ] **Step 2: Update UI copy/results**

Change the form copy so seed links are optional, update the submit button to say automatic public discovery, and show discovered public sources in the evidence area.

### Task 4: Verification

**Files:**
- Modify: copied local package under `apps/web/node_modules/@ai-cold-start/personal-signal-research` through `npm install`

- [ ] **Step 1: Sync local package dependency**

Run: `cd apps/web && npm.cmd install`

- [ ] **Step 2: Verify**

Run:
`cd apps/web && npm.cmd run test:personal-signal-research`
`cd apps/web && npm.cmd run lint`
`cd apps/web && npm.cmd run build`

- [ ] **Step 3: Restart local dev server**

Restart the local server on port 3000 and confirm `/projects/bugreplay/signals` returns 200.
