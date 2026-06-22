# First Customer Sales Pack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the current AI cold-start distribution compiler into a self-dogfooded First Customer Sales Pack that can be used to sell the product to real public-web prospects.

**Architecture:** Keep the existing compiler chain, but move the customer-facing promise from "generate launch assets" to "find the first sellable customer angle and produce an outbound-ready sales pack." The first run must use the product itself as the promoted product and public webpages only as evidence.

**Tech Stack:** Existing repository docs and runtime, public web research, Markdown/JSON export, current truth model and asset-pack concepts.

---

## Product Reframe

Current weak promise:

> Upload product materials and get cold-start distribution assets.

New promise:

> Upload product materials. We scan public web signals, identify who is most likely to buy, choose the sharpest sales angle, and generate a First Customer Sales Pack you can use today.

The product should no longer sell "materials." It should sell the user's first useful sales motion.

## Non-Negotiable Constraints

- Use public webpages only for customer discovery and evidence.
- Do not use CRM, email, private docs, Slack, meeting notes, private spreadsheets, paid enrichment, or scraped private data.
- Do not build an auto-spam or auto-DM tool.
- Do not position this as generic AI copywriting.
- Every prospect recommendation must have a public evidence link.
- Every generated sales sentence must be usable by a real founder without sounding like a bulk campaign.

## Output Object

The new fixed output object is `First Customer Sales Pack`.

It contains:

1. `Product Sales Thesis`
2. `Public Demand Signal Scan`
3. `ICP And Buying Trigger`
4. `Target Customer List`
5. `Personalized First Lines`
6. `External Offer Page`
7. `Package And Pricing Ladder`
8. `Objection Replies`
9. `Next 7-Day Sales Sprint`

## Task 1: Lock The New Offer

**Files:**
- Read: `00-AI读取入口.md`
- Read: `README.md`
- Read: `docs/2026-06-02-ai-cold-start-distribution-compiler-production-brief.md`
- Output: chat response or new markdown note

- [ ] **Step 1: State the new positioning**

Write:

```md
This product is now being tested as a First Customer Sales Pack Compiler for China-built AI/SaaS/indie products going global.
It does not merely generate launch content. It identifies public demand signals, chooses a sales angle, finds prospect accounts, and produces sales-ready outbound material.
```

- [ ] **Step 2: State what stays from the old product**

Keep:

```md
- Product materials ingestion
- Truth model
- Claim/evidence review
- Exportable asset pack
- Feedback loop
```

- [ ] **Step 3: State what changes**

Change:

```md
- Launch Pack becomes First Customer Sales Pack
- Distribution assets become sales activation assets
- Generic channel copy becomes prospect-specific first lines and offer pages
- Internal analysis becomes external sales material
```

## Task 2: Build The Self-Dogfood Product Sales Thesis

**Files:**
- Read: `README.md`
- Read: `docs/2026-06-02-ai-cold-start-distribution-compiler-prd-v1.md`
- Read: `.github/state/memory/session-handoff.md`
- Output: `Product Sales Thesis`

- [ ] **Step 1: Write the product one-liner**

Use this draft:

```md
For China-built AI/SaaS teams trying to get their first global users, this tool turns scattered product materials and public web signals into a sales-ready First Customer Sales Pack: who to approach, why they might care, what to say first, what offer to send, and how to follow up.
```

- [ ] **Step 2: Define the strongest buyer pain**

Use this draft:

```md
The buyer already has a product, website, screenshots, maybe a Product Hunt or V2EX post, but still cannot tell who will buy, what angle to lead with, or how to start the first 20 serious sales conversations.
```

- [ ] **Step 3: Define the paid outcome**

Use this draft:

```md
The paid outcome is not "better content." The paid outcome is a founder-ready first sales motion: a target list, evidence-backed angles, personalized openers, an offer page, and replies to common objections.
```

## Task 3: Public Demand Signal Scan

**Files:**
- Output: `Public Demand Signal Scan`

- [ ] **Step 1: Search public Chinese founder/customer surfaces**

Use public searches such as:

```text
site:v2ex.com/t "Product Hunt" "独立开发" "AI"
site:v2ex.com/t "出海推广" "独立开发"
site:v2ex.com/t "SaaS" "冷启动" "AI"
site:linux.do/t "AI" "SaaS" "独立开发"
site:juejin.cn/post "独立开发" "出海" "AI"
```

- [ ] **Step 2: Search public global launch/customer surfaces**

Use public searches such as:

```text
site:producthunt.com/products "AI" "SaaS"
site:betalist.com "AI" "SaaS"
site:github.com "awesome" "indie tools" "AI"
site:reddit.com/r/SaaS "Product Hunt" "launch"
site:reddit.com/r/SideProject "AI" "launch"
```

- [ ] **Step 3: Extract only sales-relevant signals**

For each useful source, record:

```md
- Source:
- Link:
- Signal type: pain / failed launch / buyer intent / existing workaround / competitor proof / objection
- Exact public evidence:
- Why it matters for First Customer Sales Pack:
```

- [ ] **Step 4: Reject weak signals**

Reject sources when:

```md
- The post is only hype.
- There is no product, website, or founder identity.
- The pain is only "I want traffic" with no sellable context.
- There is no public link that a future reviewer can inspect.
```

## Task 4: Define ICP And Buying Trigger

**Files:**
- Output: `ICP And Buying Trigger`

- [ ] **Step 1: Create ICP tiers**

Use this structure:

```md
## ICP Tier 1
China-built AI/SaaS/indie tools with an English website, public launch post, visible demo/screenshots, and no clear sales motion.

## ICP Tier 2
Chinese indie developers preparing Product Hunt, V2EX, Reddit, X, LinkedIn, or niche-directory launches.

## ICP Tier 3
Small product studios selling launch, landing page, or AI SaaS templates to other founders.
```

- [ ] **Step 2: Define buying triggers**

Use:

```md
- Just posted on V2EX/Linux.do asking for feedback
- Just launched on Product Hunt
- Has English site but weak positioning
- Has screenshots/demo but no clear CTA
- Has a paid plan but unclear ICP
- Publicly complains that overseas promotion is hard
- Already tried SEO/Product Hunt/X/Reddit but did not get results
```

## Task 5: Build The Target Customer List

**Files:**
- Output: `Target Customer List`

- [ ] **Step 1: Find 20 to 50 public prospects**

Each row must include:

```md
| Prospect | Link | Product Type | Public Trigger | Why They Fit | Suggested Offer | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
```

- [ ] **Step 2: Prioritize prospects**

Scoring:

```md
High = has product + public launch/feedback signal + clear GTM pain + reachable public profile
Medium = has product + likely GTM pain but weaker public trigger
Low = interesting but too broad, too early, or not clearly reachable
```

- [ ] **Step 3: Keep only usable leads**

Remove prospects if:

```md
- No public product link
- No public founder/team surface
- No visible need for GTM/sales/positioning
- Too large or enterprise for first manual sales
```

## Task 6: Generate Personalized First Lines

**Files:**
- Output: `Personalized First Lines`

- [ ] **Step 1: Write one first line per high-priority prospect**

Format:

```md
I saw your [public post/product] about [specific product]. The part that stood out is [specific signal]. I think your current materials already have enough proof for a stronger [launch/sales/positioning] angle, but the first buyer segment is not obvious yet.
```

- [ ] **Step 2: Avoid generic openers**

Do not write:

```md
I came across your amazing product and think it has huge potential.
```

- [ ] **Step 3: Add one offer bridge**

Use:

```md
I am testing a First Customer Sales Pack workflow for China-built AI/SaaS products going global. It turns public signals and your existing materials into a target customer list, first-message angles, an offer page, and objection replies.
```

## Task 7: Create The External Offer Page

**Files:**
- Output: `External Offer Page`

- [ ] **Step 1: Write the page headline**

Use:

```md
# Find Your First Real SaaS Customers From Public Web Signals
```

- [ ] **Step 2: Write the subhead**

Use:

```md
For China-built AI/SaaS teams going global: we scan public launch posts, product pages, communities, competitor pages, and founder signals to build a sales-ready First Customer Sales Pack.
```

- [ ] **Step 3: Write the deliverables**

Use:

```md
You get:
- 20-50 public prospect leads with evidence links
- ICP and buying-trigger diagnosis
- The strongest sales angle to test first
- Personalized first-line messages
- A one-page external offer
- Objection replies for "we can do this with AI", "not now", and "how much"
- A 7-day first sales sprint
```

- [ ] **Step 4: Write the boundary**

Use:

```md
We only use public webpages. No CRM, private email, private docs, Slack, private communities, paid databases, or automated mass outreach.
```

## Task 8: Package And Pricing Ladder

**Files:**
- Output: `Package And Pricing Ladder`

- [ ] **Step 1: Create three offers**

Use:

```md
## Free Diagnostic
We inspect one public product page or launch post and return 3 public GTM problems plus one better first sales angle.

## Starter Pack
We build a First Customer Sales Pack with 20 public prospects, 10 personalized first lines, one offer page, and 5 objection replies.

## Standard Pack
We build a full public signal scan, 50 prospects, ICP ranking, angle thesis, 30 personalized first lines, external offer page, follow-up scripts, and a 7-day sales sprint.
```

- [ ] **Step 2: Keep pricing testable**

Use price placeholders only as test hypotheses:

```md
Free Diagnostic: free
Starter Pack: 499-999 RMB test price
Standard Pack: 1999-4999 RMB test price
```

## Task 9: Objection Replies

**Files:**
- Output: `Objection Replies`

- [ ] **Step 1: Handle "I can use AI myself"**

Use:

```md
Yes, and you should. The gap is not whether AI can write text. The gap is whether you can repeatedly turn public market signals into a prioritized customer list, evidence-backed angle, and sendable sales material without spending days guessing.
```

- [ ] **Step 2: Handle "I do not need marketing content"**

Use:

```md
This is not a marketing-content package. It is a first-sales package: who to approach, why them, what to say first, what offer to send, and how to respond.
```

- [ ] **Step 3: Handle "not now"**

Use:

```md
Makes sense. If helpful, I can still send a free one-page diagnosis: one public signal I noticed, one positioning risk, and one first sales angle I would test.
```

## Task 10: 7-Day Sales Sprint

**Files:**
- Output: `Next 7-Day Sales Sprint`

- [ ] **Step 1: Day 1**

```md
Pick 20 high-confidence prospects. Send 5 manual messages only. Do not automate.
```

- [ ] **Step 2: Day 2**

```md
Send 5 more messages using a different angle. Record replies and non-replies.
```

- [ ] **Step 3: Day 3**

```md
Publish one public post showing an anonymized before/after GTM diagnosis.
```

- [ ] **Step 4: Day 4**

```md
Follow up with the first 10 prospects using one useful observation, not a bump.
```

- [ ] **Step 5: Day 5**

```md
Offer 3 free diagnostics to the highest-fit prospects.
```

- [ ] **Step 6: Day 6**

```md
Convert the best diagnostic into a paid Starter Pack offer.
```

- [ ] **Step 7: Day 7**

```md
Review: reply rate, diagnostic acceptance, paid interest, strongest objection, strongest segment. Feed this back into the next pack.
```

## Copy-Paste Prompt For A New Chat Window

```text
你现在接手 E:\AI冷启动分发资产编译器。请按仓库 AGENTS.md 规则工作。

本次任务不是继续做“冷启动素材生成器”，而是把项目重新定位并自用为：

First Customer Sales Pack Compiler

目标：用我们自己的产品能力，帮“AI冷启动分发资产编译器”本身生成第一版可对外销售包，让我可以今天开始找客户和发消息。

必须遵守：
1. 只使用公开网页证据。
2. 不使用 CRM、邮箱、日历、会议、Slack、私有文档、私有表格、付费 enrichment。
3. 不做自动群发，不做自动私信工具。
4. 不要输出泛泛分析，必须输出可直接对外销售的材料。
5. 每个客户候选必须有公开链接和匹配理由。
6. 所有话术要像真人手写，不要像群发模板。

请先读取：
1. 00-AI读取入口.md
2. README.md
3. docs/2026-06-02-ai-cold-start-distribution-compiler-production-brief.md
4. docs/2026-06-02-ai-cold-start-distribution-compiler-prd-v1.md
5. docs/superpowers/plans/2026-06-18-first-customer-sales-pack.md
6. .github/state/router.json
7. .github/state/workstreams.json

请产出一份 First Customer Sales Pack，包含：
1. Product Sales Thesis：一句话定位、目标客户、痛点、付费结果
2. Public Demand Signal Scan：公开网页需求信号，至少 10 条
3. ICP And Buying Trigger：最优先客户类型和购买触发条件
4. Target Customer List：至少 20 个中国/华人/中国出海相关公开网页候选客户
5. Personalized First Lines：至少 10 条可直接发出的第一句话
6. External Offer Page：一页式对外销售页 Markdown
7. Package And Pricing Ladder：免费诊断、Starter、Standard 三档
8. Objection Replies：回应“我可以自己用 AI 做”“暂时不需要”“多少钱”“你具体交付什么”
9. Next 7-Day Sales Sprint：每天做什么、发多少、记录什么、如何复盘

输出要结构化、可复制、可直接用于对外销售。不要只给市场分析。
```

## Definition Of Done

The work is complete when:

- The product has a stronger customer-facing promise than "generate launch assets."
- There is a public-web-only prospect list with at least 20 real candidates.
- At least 10 personalized first lines are ready to send manually.
- There is an external offer page the founder can send to a prospect.
- There are three package levels and reply scripts for common objections.
- There is a 7-day manual sales sprint plan.
- The output can be used by this project to sell itself.

