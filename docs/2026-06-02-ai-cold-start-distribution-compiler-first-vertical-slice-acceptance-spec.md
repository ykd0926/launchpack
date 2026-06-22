# 2026-06-02 AI 冷启动分发资产编译器首个纵向切片验收规格

## 1. 文档目的

这份文档不是新的 PRD，也不是泛实现计划。

它只定义一件事：

第一条可落地的纵向切片，最小应该做出什么、禁止做成什么、如何判定完成。

它服务于 docs-first 仓库的执行面。

无论后续运行时代码是在本仓库还是另一个工作区实现，都必须对齐这份验收规格。

---

## 2. 主 workstream 与支持角色

### Primary workstream

工程实现与自动化底座

原因：

1. 当前仓库已完成 harness 骨架，且 apps/web 已经存在第一条持久化运行时
2. 下一步最需要的是把已实现主链和执行层桥接压成可实现、可验证的单一合同
3. 这一步直接服务 ingest -> truth model -> compile -> review -> export -> feedback 的 MVP 主链

### Support roles

1. Truth Model Architect：校对 truth model、编译边界与 review 门槛
2. Memory Steward：仅在本文件带来稳定决策变化时记录记忆

---

## 3. Scope Lock

第一条纵向切片固定交付对象为：

`Launch Distribution Pack`

用户面可以称为：

`平台素材包`

它必须至少包含：

1. source items
2. truth model
3. 3 个核心资产对象
4. 1 个 support object
5. review issues
6. export bundle
7. feedback hooks
8. publish queue / submitted handoff receipts
9. platform material standards

### 平台素材标准层

本产品不是通用写作工具，也不是发帖机器人。

本切片必须把“平台标准”变成可见、可审核的对象：

1. 平台标准先覆盖抖音与小红书
2. 每个平台标准必须说明输出格式、素材清单、编译核对项、发布核对项和自动化边界
3. 抖音可以标记为官方授权 API / 半自动发布，因为抖音开放平台公开说明存在内容发布接入方案
4. 小红书先标记为半自动辅助发布，因为当前公开入口更适合作为创作服务平台与素材提交入口，不能默认承诺通用笔记发布 OpenAPI
5. 平台标准不得替代 truth model，也不得绕过 review gate
6. 平台标准不得引入独立 connector schema、attempt schema 或发布任务表

资料边界：

1. 抖音自动化边界参考抖音开放平台“内容发布接入方案”：https://open.douyin.com/platform/resource/docs/ability/content-management/douyin-publish-solution
2. 小红书第一版仅参考创作服务平台入口：https://creator.xiaohongshu.com/
3. 如果未来确认小红书存在面向本产品场景的官方发布 API，再把 automationMode 从 assisted_publish 升级

### 本切片必须打通的主链

1. ingest
2. normalize
3. truth model
4. compile
5. review
6. export
7. feedback

feedback 在这一切片不要求做自动分析面板，但必须承接 export 之后的执行桥接：

1. 导出对象可以进入发布队列
2. 已提交渠道必须被记录为一个 feedback event
3. 已发布 / 已驳回结果必须能回写到某一次 submitted 记录
4. 这些状态必须继续复用 feedback events + publishReceipt

### 执行层桥接约束

本切片允许做轻量执行桥接，但不得把产品改造成发帖机器人。

允许：

1. 在 /export 上为每个编译对象提供发布队列状态
2. 打开抖音 / 小红书创作发布页或复制渠道文案
3. 在打开或复制前先写入 submitted feedback event
4. 在导出 JSON / Markdown / copy_blocks 中携带 draftAction 与 result writeback 入口
5. 在 publishReceipt 内记录渠道、排期、外部链接、回执摘要、提交核对清单、渠道结果、submitted 外部确认和 submissionReferenceId

不允许：

1. 新建 attempt schema
2. 新建 connector schema
3. 新建独立发布任务表来替代 feedback events
4. 自动登录、自动提交、自动发帖
5. 把浏览器自动化包装成产品本体

### 本切片明确不做

1. 通用 AI 写作器
2. 自动发帖机器人
3. 营销 CRM
4. 浏览器自动化执行层作为产品中心
5. 全渠道排期
6. 纯图片生成
7. 不经过 truth model 直接从 source 拼文案
8. 独立 attempt ledger 或 connector job ledger

---

## 4. Canonical Fixture

本切片使用样例产品 BugReplay 作为 canonical sample project。

原因：

1. 它已经在样例包中定义了 audience、claim、evidence、FAQ 和 3 类核心资产
2. 它可以覆盖 demo、free asset、comparison 三类典型编译对象
3. 它能验证“从脏素材到结构化资产包”的产品本体，而不是验证泛写作能力

### 4.1 Project Fixture

```json
{
  "name": "BugReplay",
  "tagline": "把浏览器里发生的 bug 从用户口述变成可复现的结构化问题单",
  "primary_cta": "Start free",
  "product_url": "https://example.com/bugreplay",
  "default_channels": ["抖音", "小红书"],
  "status": "active"
}
```

### 4.2 Minimum Source Fixture

```json
[
  {
    "source_type": "website",
    "title": "Homepage summary",
    "raw_content": "Turn vague bug reports into structured repro-ready reports with steps, logs, and browser context.",
    "extraction_status": "done"
  },
  {
    "source_type": "readme",
    "title": "README summary",
    "raw_content": "Capture browser context and logs so engineers can reproduce issues faster.",
    "extraction_status": "done"
  },
  {
    "source_type": "image",
    "title": "Report timeline screenshot",
    "file_path": "fixtures/bugreplay-report-timeline.png",
    "extraction_status": "done"
  },
  {
    "source_type": "founder_note",
    "title": "Founder note",
    "raw_content": "The product reduces back-and-forth by collecting the most important bug context upfront.",
    "extraction_status": "done"
  },
  {
    "source_type": "competitor_page",
    "title": "Manual bug collection reference",
    "source_url": "https://example.com/manual-bug-collection",
    "raw_content": "Teams often rely on screenshots, chat messages, and ad hoc QA follow-up.",
    "extraction_status": "done"
  }
]
```

### 4.3 必备输入字段

第一条纵向切片至少要能接收并保存这些字段：

1. project.name
2. project.tagline
3. project.primary_cta
4. project.product_url 或至少一个 source_item
5. project.default_channels
6. 至少一个 website/readme/markdown 来源
7. 至少一个 founder_note 或手工补录 claim
8. 至少一个 screenshot evidence 或 screenshot candidate
9. 至少一个 comparison anchor 来源

如果 pricing、changelog、user review 为空，不应阻断本切片完成，但系统不得编造这些内容。

如果没有 screenshot evidence，demo_post 不得描述具体界面流程或截图细节。

---

## 5. Minimum Truth Model Contract

第一条纵向切片生成的 truth model 至少要覆盖以下字段。

### 5.1 Product Identity

```json
{
  "name": "BugReplay",
  "tagline": "把浏览器里发生的 bug 从用户口述变成可复现的结构化问题单",
  "product_url": "https://example.com/bugreplay",
  "primary_cta": "Start free",
  "target_channels": ["x", "linkedin"]
}
```

### 5.2 Audience Profile

```json
{
  "id": "aud_1",
  "name": "前端团队与 QA 团队",
  "job_to_be_done": "更快拿到可复现 bug",
  "pain_points": [
    "用户报 bug 只有一句坏了",
    "工程师要反复追问环境与步骤",
    "视频、截图、日志信息分散"
  ],
  "objections": [
    "会不会很重",
    "会不会影响性能",
    "工程师是否还要重新整理"
  ]
}
```

### 5.3 Claims

```json
[
  {
    "id": "claim_1",
    "statement": "自动把 bug 报告整理成结构化问题单",
    "audience_profile_id": "aud_1",
    "claim_status": "reviewed",
    "confidence_score": 0.9,
    "source_summary": "官网摘要 + 截图",
    "evidence_ids": ["ev_website_1", "ev_screenshot_1"]
  },
  {
    "id": "claim_2",
    "statement": "把复现所需上下文尽量一次性收齐",
    "audience_profile_id": "aud_1",
    "claim_status": "reviewed",
    "confidence_score": 0.85,
    "source_summary": "README 摘要 + founder note",
    "evidence_ids": ["ev_readme_1", "ev_founder_1"]
  },
  {
    "id": "claim_3",
    "statement": "帮团队缩短从报错到复现的时间",
    "audience_profile_id": "aud_1",
    "claim_status": "weak",
    "confidence_score": 0.45,
    "source_summary": "founder note，缺少量化证据",
    "evidence_ids": ["ev_founder_1"]
  }
]
```

### 5.4 Evidence

```json
[
  {
    "id": "ev_website_1",
    "evidence_type": "feature",
    "quote_text": "Turn vague bug reports into structured repro-ready reports.",
    "strength": "high"
  },
  {
    "id": "ev_readme_1",
    "evidence_type": "feature",
    "quote_text": "Capture browser context and logs so engineers can reproduce issues faster.",
    "strength": "high"
  },
  {
    "id": "ev_screenshot_1",
    "evidence_type": "screenshot",
    "quote_text": "Report timeline screenshot",
    "strength": "medium"
  },
  {
    "id": "ev_founder_1",
    "evidence_type": "testimonial",
    "quote_text": "Reduce back-and-forth by collecting the most important bug context upfront.",
    "strength": "low"
  }
]
```

### 5.5 Supporting Truth Fields

```json
{
  "competitor_anchors": [
    {
      "name": "手工录屏 + 聊天描述",
      "source_url": "https://example.com/manual-bug-collection",
      "note": "团队依赖截图、聊天和临时追问补齐信息"
    }
  ],
  "screenshot_candidates": [
    "Report timeline screenshot"
  ]
}
```

### 5.6 Truth Model Gate

只有在 truth model 已被人工确认并进入 reviewed 或 approved 状态时，才允许进入 final export。

如果 truth model 仍是 draft 或 incomplete，只允许导出 draft bundle。

---

## 6. Compile Contract

第一条纵向切片必须从同一份 truth model 编译出 4 个对象：

1. demo_post
2. free_asset_post
3. comparison_post
4. faq_page

problem_page、landing_angle、ph_submission 不在本切片范围内。

### 6.1 每个输出对象的最低公共字段

```json
{
  "asset_type": "demo_post",
  "target_channel": "x",
  "title": "...",
  "body": "...",
  "cta": "Start free",
  "source_claim_ids": ["claim_1", "claim_2"],
  "review_status": "pending",
  "version_no": 1
}
```

### 6.2 Demo Post 最低要求

必须包含：

1. 旧流程或旧问题
2. 新结果或关键差异
3. 至少一个 proof hook
4. 明确 CTA

#### Demo Post 验收样例

```text
From "it broke" to a reproducible bug report in one flow.

Most bug reports still arrive as a screenshot, a vague complaint, and no clean repro trail.

BugReplay turns that mess into one structured report with steps, environment, logs, and attachments your team can actually use.

CTA: Start free
```

### 6.3 Free Asset Post 最低要求

必须包含：

1. 免费资产本体
2. 资产适用场景
3. 与主产品的自然连接
4. 明确 CTA

#### Free Asset Post 验收样例

```text
Free bug report template for teams tired of chasing missing repro steps.

It includes repro steps, environment fields, a log checklist, and expected-vs-actual structure.

Use it with your current workflow, or plug it into BugReplay if you want to automate the boring part.

CTA: Get the template
```

### 6.4 Comparison Post 最低要求

必须包含：

1. 对比对象
2. 赢在什么边界
3. 不适合谁
4. 明确 CTA

#### Comparison Post 验收样例

```text
BugReplay vs manual bug collection: where teams lose time.

Manual bug collection breaks down when context, logs, and reproduction steps are scattered across screenshots and chat.

BugReplay helps when the team wants one structured intake flow. It is not for teams that only need a generic feedback form.

CTA: See the comparison
```

### 6.5 FAQ Page 最低要求

必须包含：

1. 它是不是某个现有品类的简单替代
2. 团队是否仍需要人工补充
3. 哪些性能或边界说法没有证据时必须保守表达

#### FAQ 最低问题集

1. Is this another session replay tool?
2. Do engineers still need to rewrite the report?
3. Does it slow the site down?

---

## 7. Review Contract

第一条纵向切片至少支持以下 issue types：

1. missing_evidence
2. missing_field
3. claim_conflict
4. weak_cta
5. screenshot_gap
6. unsupported_comparison

### 7.1 Review 输出结构

```json
{
  "issue_type": "missing_evidence",
  "severity": "high",
  "related_asset_id": "asset_demo_1",
  "message": "Claim '缩短从报错到复现的时间' 缺少可核验数据支持。",
  "fix_suggestion": "降级为 weak claim，或补充具体时间数据来源。"
}
```

### 7.2 必须被识别的问题

1. 如果 claim 没有 evidence 支撑，必须报 missing_evidence
2. 如果资产缺少最低结构字段，必须报 missing_field
3. 如果 FAQ 和 comparison 对产品边界说法冲突，必须报 claim_conflict
4. 如果 CTA 与资产目标不匹配，必须报 weak_cta
5. 如果正文描述了具体界面或流程，但没有截图或演示证据，必须报 screenshot_gap
6. 如果 comparison 没有来源支撑，必须报 unsupported_comparison

### 7.3 Severity Gate

1. low：可忽略，不阻断导出
2. medium：建议修复，不阻断 draft export
3. high：阻断 final export
4. blocker：阻断任何 final export，必须修复

---

## 8. Export Contract

第一条纵向切片至少支持：

1. markdown
2. json
3. copy_blocks

### 8.1 最小导出包结构

```text
launch-pack/
  project-summary.md
  truth-model.json
  assets/
    demo-post.md
    free-asset-post.md
    comparison-post.md
    faq-page.md
  review/
    issues.json
feedback/
    events.json
```

### 8.2 导出产物中的执行入口

导出产物不能只包含文案，还必须保留后续执行与回写所需的最小机器可读信息。

每个 asset output 在 JSON 中至少应包含：

```json
{
  "asset_type": "demo_post",
  "draftAction": {
    "label": "打开抖音创作者发布页",
    "href": "https://creator.douyin.com/creator-micro/content/publish",
    "copy": "platform-native draft text"
  },
  "writebackActions": [
    {
      "eventType": "published",
      "label": "去回写已发布",
      "href": "/projects/bugreplay/feedback?assetType=demo_post&eventType=published&submissionReferenceId=feedback_123&returnTo=/projects/bugreplay/export",
      "isReady": true,
      "description": "回到反馈页，把结果回写到最近一次已提交渠道记录。"
    }
  ]
}
```

Markdown 与 copy_blocks 至少要以人可读方式包含：

1. 草稿动作
2. 草稿直达或复制提示
3. 结果回写入口
4. 未提交时的回写门槛说明

如果某个资产还没有 submitted 记录，published / rejected 的 writebackActions 必须是不可直接执行状态：

1. JSON 中 `isReady` 为 false
2. `href` 为 null 或缺省
3. description 明确提示先记录“已提交渠道”

### 8.3 导出门槛

只有同时满足以下条件，才允许 final export：

1. truth model 已进入 reviewed 或 approved 状态
2. 不存在 high 或 blocker 级未解决 issue
3. comparison_post 已绑定 comparison anchor 来源
4. 所有输出对象都带 source_claim_ids

否则只能导出 draft bundle。

---

## 9. Feedback And Execution Bridge Contract

这一切片不要求做自动反馈分析，但必须能记录最小反馈事件，并把 export 之后的半自动执行结果回流到同一条事件流。

最低事件类型：

1. edited
2. exported
3. submitted
4. published
5. rejected

每个 feedback event 至少要能关联：

1. project_id
2. asset_output_id
3. event_type
4. note
5. created_at
6. publishReceipt

如果导出产物没有稳定 asset_output_id，就视为不满足本切片要求。

### 9.1 publishReceipt 最小结构

发布相关事件不得新建独立 schema，必须挂在 feedback event 的 publishReceipt 上。

```json
{
  "channel": "抖音",
  "externalUrl": "https://www.douyin.com/video/123",
  "outcomeSummary": "已提交抖音素材并等待渠道结果",
  "scheduledAt": "2026-06-04T10:00",
  "submissionReferenceId": "feedback_submitted_123",
  "externalAcknowledgement": {
    "receiptId": "douyin-draft-123",
    "receiptLabel": "抖音草稿确认",
    "acknowledgedAt": "2026-06-04T10:02:00.000Z"
  },
  "executionChecklist": {
    "materialChecked": true,
    "linkChecked": true,
    "formatChecked": true,
    "scheduleChecked": true
  },
  "channelOutcome": {
    "status": "pending_review",
    "rejectionReason": ""
  }
}
```

字段约束：

1. channel：渠道名或渠道槽位，优先来自 asset target_channel
2. externalUrl：真实帖子链接、渠道审核页、草稿页或外部回执地址
3. outcomeSummary：人工可读的回执摘要
4. scheduledAt：结构化排期字段，只在有明确计划时间时写入
5. submissionReferenceId：published / rejected 回写时必须指向同一资产的 submitted event
6. externalAcknowledgement：只用于 submitted 外部确认，记录渠道返回的草稿 ID、审核 ID、提交编号或确认说明
7. executionChecklist：只用于 submitted，表示提交前素材、链接、格式、时间是否核对
8. channelOutcome：只描述渠道侧状态，不替代 review issue 状态

允许的 channelOutcome.status：

1. pending_review
2. approved
3. rejected
4. published

### 9.2 Submitted Gate

结果回写必须先有 submitted 记录。

验收规则：

1. /export 上没有 submitted event 时，不得展示可直接点击的 published / rejected 回写链接
2. exported artifacts 中没有 submitted event 时，writebackActions 必须标记 isReady=false
3. feedback 表单通过 query param 接收 submissionReferenceId 时，只能接受同一 project、同一 assetType、eventType=submitted 的事件
4. published / rejected 事件写入后，publishReceipt.submissionReferenceId 必须保留对应 submitted event id
5. timeline 与 export 执行轨迹必须能显示“对应提交”
6. submitted event 可以携带 externalAcknowledgement，但该字段不得替代 submissionReferenceId
7. feedback 表单手动选择 published / rejected 时，如果 query 中没有 submissionReferenceId，必须自动绑定同一资产最近一次 submitted event
8. 如果同一资产不存在 submitted event，feedback 表单必须阻止 published / rejected 写入
9. /feedback/acknowledgement 写入平台提交确认时，也必须携带 submissionReferenceId，并且只能指向同一 project、同一 assetType、eventType=submitted 的事件
10. acknowledgement 缺失或指向无效 submissionReferenceId 时必须返回 409，且不得写入新的 feedback event
11. browser execution manifest、runner bundle、distribution runbook 的 acknowledgement payload template 必须在 record_submitted 后携带真实 submitted event id
12. latest submitted 选择器不得把已经带 externalAcknowledgement 或非空 submissionReferenceId 的确认/结果事件当成下一次结果回写基准

### 9.3 半自动草稿动作

草稿动作是执行层桥接，不是自动发帖。

验收规则：

1. 点击“打开草稿并记录提交”必须先写入 submitted event
2. 抖音可以打开创作者发布页或提供复制文案
3. 小红书可以打开创作服务平台发布页或提供复制文案
4. 如果浏览器阻止打开窗口，仍然必须保留已写入的 submitted event 和可复制文案
5. 草稿文案必须来自 asset title/body/cta，不得凭空生成新 claim

### 9.4 外部结果回流解析

外部结果回流是半自动预填，不是渠道同步系统。

允许：

1. 用户粘贴渠道侧发布链接、审核通过提示或驳回说明
2. 系统从文本中识别 published / rejected
3. 系统预填 externalUrl、rejectionReason 和 note
4. 系统继续通过 feedback event + publishReceipt 写入结果
5. /export 中已有 submitted 的资产可以提供“同步渠道回执”入口，跳转到 /feedback 的外部结果回流模式
6. /export 中的“保存平台回执 / 提交确认”必须传入最近一次 submitted event id；没有 submitted event 时只能提示先保存发布记录

不允许：

1. 绕过 submitted gate
2. 把解析结果直接写成已发布而不经用户确认
3. 把解析器扩展成重 connector 或抓取任务
4. 从外部文本生成 truth model 中不存在的新 claim

---

## 10. Pass / Fail Acceptance

### 10.1 通过条件

实现结果只有在同时满足下面条件时，才算本切片完成：

1. 可以导入 canonical fixture 的项目和来源
2. 可以生成并保存 truth model
3. truth model 中 claim 与 evidence 可以回引
4. 可以从同一份 truth model 编译出 demo_post、free_asset_post、comparison_post、faq_page
5. review 可以产出至少 6 类 issue type
6. 存在 high 或 blocker 问题时，final export 被正确拦截
7. 可以导出 markdown、json、copy_blocks
8. 导出结果保留 source_claim_ids 与 feedback hooks
9. /export 可以从同一 feedback event stream 推导发布队列、submitted、published、rejected 和执行轨迹
10. submitted 事件可以写入 publishReceipt.channel、externalUrl、outcomeSummary、scheduledAt、externalAcknowledgement、executionChecklist、channelOutcome
11. published / rejected 结果回写必须绑定到同一资产的一次 submitted event
12. JSON / Markdown / copy_blocks 均暴露 draftAction 与 result writeback 信息
13. 没有 submitted event 时，结果回写入口必须显示为未就绪，而不是生成无绑定结果
14. feedback 表单可以解析外部结果文本并预填结果，但没有 submitted event 时仍不能提交 published / rejected
15. /export 的“同步渠道回执”入口必须携带 assetType、submissionReferenceId、returnTo 和 intake=externalResult
16. /export 的“保存平台回执 / 提交确认”入口必须携带同一资产的 latestSubmittedEventId，并通过 acknowledgement endpoint 写入 publishReceipt.externalAcknowledgement
17. 浏览器辅助执行包从 /execute 或 /browser-fill-session 返回时，acknowledgementPayloadTemplate 与 nextRunbookStep.payloadTemplate 必须绑定同一个 submitted event id

### 10.2 失败条件

只要出现下面任一情况，就判定失败：

1. 系统本质上退化成“输入一句话，输出一条帖子”
2. 编译阶段引入了 truth model 中不存在的新 claim
3. 没有 comparison source 仍输出绝对化替代结论
4. 没有 screenshot evidence 仍编造具体界面行为
5. FAQ、demo、comparison 三者在 audience、边界或 CTA 上互相冲突
6. truth model 未人工确认，仍允许 final export
7. 导出结果没有 asset IDs、source_claim_ids 或 feedback hooks
8. 没有 submitted event 仍允许直接写 published / rejected 结果
9. published / rejected 结果没有 submissionReferenceId 或指向了错误资产
10. 为执行层新建 attempt schema、connector schema 或独立 connector job ledger
11. 草稿动作绕过 feedback event，直接把状态写成已发布
12. 草稿文案引入 truth model 中不存在的新 claim
13. 外部结果解析绕过 submitted gate 或自动写入结果
14. 平台提交确认或 externalAcknowledgement 可以在没有有效 submissionReferenceId 的情况下写入
15. 浏览器辅助执行包已经创建 submitted event，但返回给执行器的 acknowledgement payload 仍缺失 submissionReferenceId
16. published / rejected 回写入口把平台确认事件当成 submitted handoff 基准，而不是绑定最初的 submitted 记录

---

## 11. 最便宜的验证方式

完成实现后，先不要跑宽泛验收。

先做这一个最便宜的检查：

只对照本文件，确认执行结果能完整回答下面 6 个问题：

1. 输入是什么
2. truth model 长什么样
3. 4 个输出对象分别是什么
4. review 会报哪些问题
5. export 输出什么结构
6. feedback 最低记录什么

然后逐项核对：

1. asset_type 是否只使用 demo_post、free_asset_post、comparison_post、faq_page
2. issue_type 是否只使用 missing_evidence、missing_field、claim_conflict、weak_cta、screenshot_gap、unsupported_comparison
3. export_format 是否只使用 markdown、json、copy_blocks
4. feedback event_type 是否只使用 edited、exported、submitted、published、rejected
5. publishReceipt 是否承载执行层字段，而不是新建 attempt 或 connector schema
6. published / rejected 的 writebackActions 是否只有在 submitted event 存在时才 ready
7. submitted 的 externalAcknowledgement 是否只是外部确认编号 / 说明 / 时间，而不是连接器任务状态
8. 外部结果解析是否只预填 feedback 表单，不直接写入结果
9. draftAction 是否只是打开草稿或复制文案，而不是自动发帖
10. 是否没有引入本文件之外的新对象名或新枚举
11. acknowledgement endpoint 是否在缺失或无效 submissionReferenceId 时返回 409 且不写入事件
12. browser execution manifest / runner bundle / runbook executor 是否把 acknowledgementPayloadTemplate.submissionReferenceId 绑定到真实 submitted event id
13. `npm.cmd run test:software-dogfood-e2e-audit` 是否能对 `ai` dogfood 项目证明软件素材、MP4、分发任务、submitted-first 回执、browser handoff 与 no-schema 边界
14. `ai` 非电商 dogfood 视频是否以 AI 冷启动产品本身作为推广对象，并在 sceneAssemblyPlan 中避免三连复用同一软件素材配方
15. 软件工具类 material image prompt 是否使用“真实软件界面演示感”等软件视觉语言，而不是“真实商品摄影感”等电商/实物商品语言
16. `ai` 软件 dogfood 最新 render HTML 是否带有 `data-software-dogfood-render-polish="material-clarity-v1"`、`software-material-clarity`、`software-overlay-reduction`，并确认这些 active CSS 会进入实际 MP4，而不是停留在未参与渲染的样式层

如果任一项不成立，就说明这条纵向切片还不够稳定，不能视为完成。

### 11.1 术语与范围一致性校验

每轮改动后至少做一次术语扫描。

建议命令：

```powershell
rg -n --glob '!apps/web/node_modules/**' --glob '!apps/web/.next/**' "写作器|写文案|发帖机器人|自动发帖|connector schema|attempt schema|attempt ledger|渠道分发包|平台素材包|Launch Distribution Pack|结果回写|已提交渠道|publishReceipt|submissionReferenceId"
```

判断规则：

1. “写作器 / 写文案 / 发帖机器人 / 自动发帖”只能出现在禁止项、风险说明或反漂移说明里
2. 用户面应优先使用“平台素材包”或“Launch Distribution Pack”，不要回退成泛泛的“内容输出”
3. “结果回写”必须和“已提交渠道”或 submissionReferenceId 同时出现
4. “connector schema / attempt schema / attempt ledger”只能出现在明确禁止新建的语境里
5. publishReceipt 必须被描述为 feedback event 的结构化回执字段，而不是新的执行数据库

### 11.2 Software Dogfood 9:16 Material Gate

非电商 / 软件工具类验收必须先用 `ai` dogfood 项目验证一次：推广对象是 `AI冷启动分发资产编译器` 本身，输出对象是终端用户可见的小红书/抖音图文、短视频和发布清单，而不是制作过程说明、通用写作稿或电商护肤品代理素材。

验收规则：

1. `ai` 项目的 `productType` 必须是 `software_tool`。
2. `software-result-screen`、`software-before-after`、`software-proof-card` 三张核心素材必须来自真实产品页面截图、真实软件界面演示或真实操作流程，不得使用电商商品摄影、护肤品瓶身或抽象信息图作为正向素材语言。
3. 三张核心素材进入视频渲染前必须注册为 `1080x1920` PNG，并保留对应 sidecar manifest；如果内置图片生成返回其他比例，必须先规范化成 9:16 竖屏安全画布，再进入 MP4 渲染。
4. 最新 MP4 render manifest 必须把这三张 9:16 素材绑定进 `sceneAssemblyPlan`，并且不得连续三幕复用同一个软件素材配方。
5. QA 必须抽取最新 MP4 帧图确认没有黑边、没有裁掉软件界面主体、没有回到电商/护肤品视觉代理。
6. `npm.cmd run test:software-dogfood-e2e-audit` 必须能同时证明素材尺寸、非 fallback MP4、ready distribution task、submitted-first writeback、browser handoff boundary，以及 no attempt/connector schema。
