# 2026-06-02 AI 冷启动分发资产编译器 MVP 规格

## 1. MVP 目标

第一版不是为了做一个完整营销平台。

第一版的唯一目标是证明：

同一份 truth model，能否稳定编译出 3 类核心冷启动资产，并且比手工拼凑更快、更一致、更可审核。

---

## 2. MVP 用户故事

### 2.1 作为一个 AI 工具团队成员

我希望把官网、README、截图和卖点一次性导入，得到一套可直接拿去首发和拉新的资产包。

### 2.2 作为一个增长或产品负责人

我希望系统能指出哪些卖点证据不足、哪些输出对象互相冲突，避免我发出去以后才发现说法不一致。

### 2.3 作为一个后续执行者

我希望系统导出的不是大段散文，而是结构化对象，方便我复制、修改、二次发布和回收反馈。

---

## 3. MVP 功能范围

### 3.1 In scope

1. 创建项目
2. 导入来源材料
3. 自动抽取并生成 truth model 草稿
4. 人工编辑 truth model
5. 编译 3 类核心输出对象
6. 生成 review 问题清单
7. 导出资产包
8. 记录简单反馈

### 3.2 Out of scope

1. 自动发帖
2. 自动社媒排期
3. CRM
4. 自动投放
5. 多团队审批流
6. 全渠道适配
7. 深度 SEO 批量站点生成

---

## 4. MVP 页面建议

### 4.1 项目创建页

字段：

1. 项目名
2. 官网 URL
3. README 文本或仓库链接
4. 一句话产品定义
5. 目标用户
6. 目标 CTA

### 4.2 来源导入页

支持：

1. URL 抓取
2. Markdown 粘贴
3. 截图上传
4. 手动添加 claim
5. 添加竞品 URL

### 4.3 Truth Model 编辑页

显示与编辑：

1. Audience
2. Pain points
3. Core job
4. Claims
5. Evidence
6. Objections
7. CTA
8. Competitor anchors
9. Screenshot candidates

### 4.4 资产包预览页

显示：

1. Demo 对比帖
2. 免费资产帖
3. 对比替代帖
4. FAQ 或问题页
5. 着陆页角度建议

### 4.5 Review 页

显示：

1. 缺失字段
2. 证据不足的 claim
3. 各对象冲突项
4. CTA 不清晰项
5. 截图叙事问题

### 4.6 导出页

导出：

1. Markdown
2. JSON
3. Copy blocks
4. 首发提交包文本

---

## 5. 核心数据模型

## 5.1 Project

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 项目 ID |
| name | string | 项目名 |
| tagline | string | 一句话定义 |
| primaryCta | string | 首要 CTA |
| targetChannels | string[] | 目标渠道 |
| createdAt | datetime | 创建时间 |

### 5.2 SourceItem

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 来源 ID |
| projectId | string | 所属项目 |
| type | enum | url, readme, markdown, image, note, review |
| title | string | 来源标题 |
| content | text | 原始内容 |
| sourceUrl | string | 原始链接 |
| extractedAt | datetime | 抽取时间 |

### 5.3 Claim

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | claim ID |
| projectId | string | 所属项目 |
| statement | string | 卖点陈述 |
| audience | string | 面向谁 |
| evidenceIds | string[] | 证据来源 |
| confidence | number | 当前置信度 |
| status | enum | draft, reviewed, weak, approved |

### 5.4 Evidence

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 证据 ID |
| projectId | string | 所属项目 |
| sourceItemId | string | 来源 |
| quote | text | 原文摘录 |
| evidenceType | enum | feature, metric, testimonial, screenshot, competitor |
| strength | enum | low, medium, high |

### 5.5 AudienceProfile

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 人群 ID |
| projectId | string | 所属项目 |
| name | string | 人群名称 |
| jobToBeDone | text | 关键任务 |
| painPoints | string[] | 痛点列表 |
| objections | string[] | 常见异议 |

### 5.6 AssetOutput

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 输出对象 ID |
| projectId | string | 所属项目 |
| assetType | enum | demo_post, free_asset_post, comparison_post, faq_page, problem_page |
| channel | string | 目标渠道 |
| title | string | 标题 |
| body | text | 主体内容 |
| cta | string | 行动引导 |
| sourceClaimIds | string[] | 来源 claim |
| reviewStatus | enum | pending, issue, approved |

### 5.7 ReviewIssue

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 问题 ID |
| projectId | string | 所属项目 |
| relatedAssetId | string | 关联对象 |
| issueType | enum | missing_evidence, missing_field, conflict, weak_cta, screenshot_gap |
| severity | enum | low, medium, high |
| message | text | 问题描述 |

### 5.8 FeedbackEvent

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 反馈 ID |
| assetOutputId | string | 对应输出对象 |
| eventType | enum | edited, published, clicked, signed_up, rejected |
| note | text | 补充说明 |
| createdAt | datetime | 发生时间 |

---

## 6. 编译流程

### Step 1: 导入来源

把官网、README、截图、备注导入为 SourceItem。

### Step 2: 抽取 truth model 草稿

系统提取：

1. audience
2. job
3. pain points
4. claims
5. evidence
6. objections
7. CTA
8. competitor anchors

### Step 3: 人工确认 truth model

这是 MVP 的关键人机交互点。

### Step 4: 编译输出对象

从 truth model 生成 3 类主对象和 1 类支撑对象。

### Step 5: 运行 review

检查缺证据、冲突、缺字段和 CTA 弱项。

### Step 6: 导出资产包

用户导出 Markdown、JSON 或复制卡片。

### Step 7: 记录反馈

记录手动修改和发布结果。

---

## 7. 推荐 API 草案

### 创建项目

POST /api/projects

### 导入来源

POST /api/projects/:projectId/sources

### 生成 truth model 草稿

POST /api/projects/:projectId/truth-model/generate

### 更新 truth model

PATCH /api/projects/:projectId/truth-model

### 编译资产

POST /api/projects/:projectId/assets/compile

### 查看资产

GET /api/projects/:projectId/assets

### 运行 review

POST /api/projects/:projectId/review

### 导出资产包

GET /api/projects/:projectId/export

### 记录反馈

POST /api/assets/:assetId/feedback

---

## 8. MVP 成功标准

满足以下条件才算 MVP 成立：

1. 用户能在 15 分钟内导入材料并拿到第一版资产包
2. 3 类核心输出对象都能稳定生成
3. 同一项目多个输出对象之间不出现明显冲突
4. review 至少能指出 3 类有意义问题
5. 用户愿意保留大部分结构，只做局部修改

---

## 9. 第一版技术策略

### 必要模块

1. 抽取器
2. truth model store
3. 编译器
4. review engine
5. 导出器
6. feedback logger

### 不要先做的模块

1. 自动提交器
2. 全渠道适配器工厂
3. 团队权限系统
4. 完整 BI 面板

---

## 10. 最小 smoke test 建议

找 3 个真实产品样本：

1. 一个 AI 工具
2. 一个开发者工具
3. 一个微型 SaaS

每个都走同一流程：

1. 导入材料
2. 生 truth model
3. 编译 3 类资产
4. 看哪些内容被 review 打回
5. 看人工到底改了什么

如果 3 个样本的人工改动高度集中，就说明 MVP 已经有清晰优化方向。