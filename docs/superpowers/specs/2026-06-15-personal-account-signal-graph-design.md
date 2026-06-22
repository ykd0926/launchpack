# Personal Account Signal Graph Design

## Goal

Build an independent research package for China-first personal account signal discovery.

The package turns public professional accounts into reviewable demand evidence:

`personal account -> public posts and projects -> need signals -> evidence cards -> opportunity map`

The first target users are founders, indie hackers, creators, product operators, developers, and other public professional accounts. The package must support later handoff into the main compiler as source evidence, but it must not become a CRM, posting bot, private-data crawler, or generic surveillance tool.

## Package Boundary

Create the package as an independent unit:

`packages/personal-signal-research`

It owns account discovery, source collection, signal extraction, identity confidence, and evidence-card export. The main product may later import its output as `sourceImportDrafts`, `evidences`, `competitorAnchors`, or market notes, but the package should remain usable on its own.

## First Platform Matrix

### P0 Platforms

1. 小红书: strong for real needs, purchase hesitation, use cases, complaints, creator topics, and seed content angles.
2. 抖音: strong for public creator persona, short-video themes, comment demand, founder IP, and market resonance.
3. B站: strong for AI, developer, education, digital tools, long-form explanations, and high-intent comments.
4. 微博: strong for public opinions, industry events, founder statements, social graph hints, and trend timing.
5. 知乎: strong for problem framing, expert explanations, search-intent questions, alternatives, and objections.
6. GitHub / V2EX: strong for developer needs, issue pain, tooling gaps, technical adoption signals, and public project traces.

### P1 Platforms

1. 即刻: strong for tech founder and product community expression, but public readability varies.
2. 掘金 / CSDN / SegmentFault / 少数派: useful for developer and productivity-tool users.
3. Gitee: useful for China-local developer projects and organization traces.
4. 公众号 / 视频号 public links: useful when the user supplies account names or URLs.

### P2 Platforms

1. 脉脉 and Boss 直聘: only for public company or job-market signals, not personal private inference.
2. 雪球: useful for finance and public-company creator accounts.
3. 豆瓣 / 小宇宙 / 快手: useful by vertical, but not first-slice dependencies.

## Collection Policy

Every platform connector must declare a readability tier:

1. `public_read`: public URL, public search, RSS, public API, or unauthenticated page.
2. `user_authorized_read`: user supplies URL, export, cookie, or local browser session.
3. `manual_review_only`: system can store user-provided evidence, but does not crawl automatically.
4. `blocked`: not collected.

For P0, the first implementation should prefer public search and user-supplied URLs. Cookie-based or logged-in collection can exist only behind explicit local-user authorization and must never bypass login, CAPTCHA, rate limits, or platform friction.

## Agent Reach Role

Agent Reach can be used as an adapter layer, not as product core.

Use it to route to proven upstream readers for web pages, GitHub, B站, V2EX, RSS, semantic web search, and optionally 小红书 or other login-gated channels when the user has explicitly configured local access.

The product-owned layer remains:

1. Identity matching.
2. Source normalization.
3. Need-signal extraction.
4. Evidence-card scoring.
5. Safety filtering.
6. Export schema.

## Core Data Model

### TargetPerson

Fields:

1. `id`
2. `displayName`
3. `knownAliases`
4. `roleLabels`
5. `companyNames`
6. `seedAccounts`
7. `seedUrls`
8. `researchObjective`
9. `createdAt`

### AccountCandidate

Fields:

1. `platform`
2. `handle`
3. `profileUrl`
4. `displayName`
5. `bio`
6. `avatarHash`
7. `linkedUrls`
8. `confidence`
9. `confidenceReasons`
10. `reviewStatus`

Confidence values are `high`, `medium`, or `low`. Low-confidence accounts cannot produce final insights until a human confirms them.

### SourceEvidence

Fields:

1. `sourceId`
2. `platform`
3. `sourceUrl`
4. `publishedAt`
5. `capturedAt`
6. `authorHandle`
7. `contentKind`
8. `excerpt`
9. `normalizedText`
10. `collectionMode`
11. `accountCandidateId`

### NeedSignal

Fields:

1. `signalId`
2. `signalType`
3. `summary`
4. `topic`
5. `productCategory`
6. `intentLevel`
7. `evidenceIds`
8. `confidence`
9. `whyItMatters`
10. `recommendedFollowUp`

Signal types:

1. `pain_signal`
2. `intent_signal`
3. `competitor_signal`
4. `content_interest`
5. `timing_signal`
6. `adoption_signal`
7. `objection_signal`

### OpportunityMap

Fields:

1. `targetPersonId`
2. `topNeeds`
3. `repeatedPainPatterns`
4. `mentionedTools`
5. `activeTopics`
6. `recentTimingSignals`
7. `contentAngles`
8. `evidenceCoverage`
9. `openQuestions`

## Runtime Flow

1. User creates a target person with one or more seed handles, URLs, names, or company clues.
2. The system searches only the configured P0/P1 platforms for public or authorized matches.
3. Account candidates are grouped and assigned confidence.
4. The user confirms or rejects ambiguous accounts.
5. Confirmed accounts feed source collection.
6. Source items are normalized into evidence excerpts.
7. The extractor emits need signals with source-backed reasoning.
8. The scorer builds an opportunity map and flags gaps.
9. The user exports evidence cards or sends selected cards into the main compiler.

## Safety Rules

1. Only public, user-provided, or user-authorized data may be collected.
2. Do not collect private messages, private contact details, address data, ID data, family data, or sensitive personal attributes.
3. Do not infer protected or sensitive traits such as health, political view, religion, sexual orientation, or financial hardship.
4. Do not bypass login, CAPTCHA, paywalls, privacy settings, or platform rate limits.
5. Every insight must include evidence and confidence.
6. Every target profile must support deletion.
7. Low-confidence identity matches stay in review and cannot be merged silently.

## Output Contract

The package exports JSON with:

1. `targetPerson`
2. `confirmedAccounts`
3. `rejectedAccounts`
4. `sourceEvidences`
5. `needSignals`
6. `opportunityMap`
7. `safetyReport`

The main compiler should consume only selected `sourceEvidences` and `needSignals`, then convert them into source drafts, evidence cards, comparison anchors, or market intelligence notes.

## Non-Goals

1. No private-data scraping.
2. No automated outreach.
3. No posting or commenting.
4. No CRM pipeline.
5. No mass surveillance or batch people search as the first slice.
6. No hidden identity merge.
7. No final claim without evidence.

## First Acceptance Criteria

1. Given one founder name plus two seed URLs, the package produces account candidates across at least three P0 platforms.
2. Low-confidence candidates require manual confirmation before source collection.
3. The system extracts at least five evidence-backed need signals from confirmed public sources.
4. Each signal links back to one or more source excerpts.
5. The opportunity map separates evidence-backed conclusions from open questions.
6. The export JSON can be imported later without changing the main compiler schema.
7. Safety report records collection mode and blocked sources.

## Open Risks

1. Chinese platform search and profile readability changes often; connectors must be swappable.
2. 小红书, 抖音, 微信, and LinkedIn-style sources need conservative authorization boundaries.
3. Identity collision is likely for common Chinese names; handles and linked URLs should carry more weight than display names.
4. Comment extraction can create noise and privacy risk; first slice should prioritize author posts, profile text, public project pages, and user-supplied links before broad comment mining.

## Recommended First Slice

Start with:

1. Target person schema.
2. Account candidate schema.
3. Manual seed URL ingestion.
4. Public web, GitHub, V2EX, B站, 微博, 知乎 search adapters where available.
5. Evidence-card and need-signal extraction.
6. JSON export.

Delay:

1. Cookie-based 小红书 and 抖音.
2. 微信 broad search.
3. Batch target lists.
4. Outreach workflows.
