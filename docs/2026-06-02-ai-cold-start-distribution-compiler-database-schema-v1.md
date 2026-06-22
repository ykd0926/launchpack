# 2026-06-02 AI 冷启动分发资产编译器数据库 Schema V1

## 1. 文档目标

这份文档定义第一版产品的数据实体、字段、关系、状态和推荐落库结构。

目的不是把数据库设计得很复杂，而是确保：

1. 另一工作区的 AI 可以直接建模
2. 前后端围绕同一对象说话
3. review、导出、反馈三层不会丢字段

---

## 2. 建模原则

1. 以 Project 为根对象
2. truth model 和 asset output 分开存储
3. SourceItem 保留原始输入，便于回引
4. Claim 和 Evidence 分离，避免直接把原文塞进产物
5. ReviewIssue 独立成表，便于后续修复闭环
6. FeedbackEvent 独立成表，便于后续分析

---

## 3. 实体总览

第一版推荐 10 个主表：

1. projects
2. source_items
3. audience_profiles
4. claims
5. evidences
6. competitor_anchors
7. asset_outputs
8. review_issues
9. feedback_events
10. export_jobs

如果实现偏轻，也可以先不单独拆 competitor_anchors，先做成 truth model JSON 的一部分。

---

## 4. 实体关系

## 4.1 一对多关系

1. project -> source_items
2. project -> audience_profiles
3. project -> claims
4. project -> evidences
5. project -> asset_outputs
6. project -> review_issues

## 4.2 多对多关系

1. claim <-> evidence
2. asset_output <-> claim
3. asset_output <-> review_issue

为简单起见，第一版可以用 join table 或数组字段承接。

---

## 5. 推荐枚举

### source_type

1. website
2. readme
3. markdown
4. image
5. changelog
6. review
7. founder_note
8. competitor_page

### claim_status

1. draft
2. weak
3. reviewed
4. approved
5. rejected

### evidence_type

1. feature
2. metric
3. testimonial
4. screenshot
5. comparison
6. pricing

### asset_type

1. demo_post
2. free_asset_post
3. comparison_post
4. faq_page
5. problem_page
6. landing_angle
7. ph_submission

### review_issue_type

1. missing_evidence
2. missing_field
3. claim_conflict
4. weak_cta
5. screenshot_gap
6. unsupported_comparison

### review_severity

1. low
2. medium
3. high
4. blocker

### feedback_event_type

1. edited
2. exported
3. published
4. clicked
5. signed_up
6. rejected

### export_format

1. markdown
2. json
3. text_bundle
4. copy_blocks

---

## 6. 表结构

## 6.1 projects

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| name | varchar(255) | 是 | 项目名 |
| tagline | varchar(255) | 否 | 一句话定义 |
| primary_cta | varchar(255) | 否 | 主 CTA |
| product_url | text | 否 | 官网链接 |
| status | varchar(32) | 是 | draft, active, archived |
| default_channels | jsonb | 否 | 默认渠道数组 |
| created_at | timestamptz | 是 | 创建时间 |
| updated_at | timestamptz | 是 | 更新时间 |

### 设计说明

project 是所有对象的根，第一版不需要 tenant 级多组织模型。

## 6.2 source_items

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| source_type | varchar(32) | 是 | 来源类型 |
| title | varchar(255) | 否 | 来源标题 |
| source_url | text | 否 | 原始链接 |
| raw_content | text | 否 | 原始文本 |
| file_path | text | 否 | 文件路径或上传标识 |
| extraction_status | varchar(32) | 是 | pending, done, failed |
| extracted_at | timestamptz | 否 | 抽取完成时间 |
| created_at | timestamptz | 是 | 创建时间 |

### 设计说明

任何来源都先落到 source_items，再进入抽取流程。

## 6.3 audience_profiles

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| name | varchar(120) | 是 | 人群名称 |
| job_to_be_done | text | 否 | 关键任务 |
| pain_points | jsonb | 否 | 痛点数组 |
| objections | jsonb | 否 | 异议数组 |
| priority_order | int | 否 | 排序 |
| created_at | timestamptz | 是 | 创建时间 |

## 6.4 claims

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| audience_profile_id | uuid | 否 | 对应人群 |
| statement | text | 是 | 卖点陈述 |
| claim_status | varchar(32) | 是 | claim 状态 |
| confidence_score | numeric(5,2) | 否 | 0 到 1 或 0 到 100 皆可，但需统一 |
| source_summary | text | 否 | 证据摘要 |
| created_at | timestamptz | 是 | 创建时间 |
| updated_at | timestamptz | 是 | 更新时间 |

## 6.5 evidences

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| source_item_id | uuid | 是 | 来源 |
| evidence_type | varchar(32) | 是 | 证据类型 |
| quote_text | text | 否 | 摘录内容 |
| locator | varchar(255) | 否 | 段落、截图、区域定位 |
| strength | varchar(16) | 是 | low, medium, high |
| created_at | timestamptz | 是 | 创建时间 |

## 6.6 claim_evidences

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| claim_id | uuid | 是 | 关联 claim |
| evidence_id | uuid | 是 | 关联 evidence |

### 设计说明

如果数据库想先简化，也可以把 evidence_ids 放在 claims 的 jsonb 字段里，但长期看 join table 更稳。

## 6.7 competitor_anchors

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| name | varchar(255) | 是 | 对比对象名称 |
| source_url | text | 否 | 对比来源 |
| note | text | 否 | 备注 |
| created_at | timestamptz | 是 | 创建时间 |

## 6.8 asset_outputs

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| asset_type | varchar(32) | 是 | 输出对象类型 |
| target_channel | varchar(64) | 否 | X, LinkedIn, Product Hunt 等 |
| title | text | 否 | 标题 |
| subtitle | text | 否 | 副标题 |
| body | text | 否 | 主体内容 |
| cta | varchar(255) | 否 | CTA |
| structure_json | jsonb | 否 | 结构化块内容 |
| review_status | varchar(32) | 是 | pending, issue, approved |
| version_no | int | 是 | 版本号 |
| created_at | timestamptz | 是 | 创建时间 |
| updated_at | timestamptz | 是 | 更新时间 |

## 6.9 asset_output_claims

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| asset_output_id | uuid | 是 | 关联输出对象 |
| claim_id | uuid | 是 | 来源 claim |

## 6.10 review_issues

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| asset_output_id | uuid | 否 | 关联输出对象 |
| issue_type | varchar(32) | 是 | 问题类型 |
| severity | varchar(16) | 是 | 严重级别 |
| message | text | 是 | 问题说明 |
| suggestion | text | 否 | 修复建议 |
| status | varchar(16) | 是 | open, resolved, ignored |
| created_at | timestamptz | 是 | 创建时间 |

## 6.11 feedback_events

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| asset_output_id | uuid | 是 | 关联输出对象 |
| feedback_event_type | varchar(32) | 是 | 反馈类型 |
| metric_value | numeric(12,2) | 否 | 指标值 |
| note | text | 否 | 备注 |
| created_at | timestamptz | 是 | 创建时间 |

## 6.12 export_jobs

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | uuid | 是 | 主键 |
| project_id | uuid | 是 | 关联项目 |
| export_format | varchar(32) | 是 | 导出格式 |
| asset_ids | jsonb | 否 | 导出对象 ID 数组 |
| status | varchar(32) | 是 | pending, done, failed |
| output_path | text | 否 | 输出位置 |
| created_at | timestamptz | 是 | 创建时间 |

---

## 7. 推荐索引

1. projects(status)
2. source_items(project_id, source_type)
3. claims(project_id, claim_status)
4. evidences(project_id, evidence_type)
5. asset_outputs(project_id, asset_type, target_channel)
6. review_issues(project_id, status, severity)
7. feedback_events(asset_output_id, feedback_event_type)

---

## 8. 建议审计字段

所有关键表建议统一加：

1. created_at
2. updated_at
3. created_by
4. updated_by

如果第一版没有用户系统，created_by 和 updated_by 可以先留空或写 system。

---

## 9. truth model 推荐存储方式

第一版最稳的方式不是只靠一张大 JSON 表，也不是过度拆表。

推荐混合方案：

1. claims / evidences / audience_profiles 拆表
2. 额外在 project 上保留 truth_model_snapshot jsonb 字段，便于快速渲染和版本回滚

这样兼顾：

1. 前端易读
2. 后端易查
3. Review 易跑
4. 导出易做

---

## 10. 页面与实体映射

### 导入页

主要写入：

1. projects
2. source_items

### truth model 编辑页

主要读写：

1. audience_profiles
2. claims
3. evidences
4. competitor_anchors

### 资产包预览页

主要读写：

1. asset_outputs
2. asset_output_claims

### review 页

主要读写：

1. review_issues

### 导出页

主要读写：

1. export_jobs
2. asset_outputs

### 反馈页

主要读写：

1. feedback_events

---

## 11. 推荐 SQL 草案

下面给的是偏 PostgreSQL 的第一版草案，够另一个工作区直接起表。

```sql
create table projects (
  id uuid primary key,
  name varchar(255) not null,
  tagline varchar(255),
  primary_cta varchar(255),
  product_url text,
  status varchar(32) not null default 'draft',
  default_channels jsonb,
  truth_model_snapshot jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table source_items (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  source_type varchar(32) not null,
  title varchar(255),
  source_url text,
  raw_content text,
  file_path text,
  extraction_status varchar(32) not null default 'pending',
  extracted_at timestamptz,
  created_at timestamptz not null default now()
);

create table audience_profiles (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  name varchar(120) not null,
  job_to_be_done text,
  pain_points jsonb,
  objections jsonb,
  priority_order int,
  created_at timestamptz not null default now()
);

create table claims (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  audience_profile_id uuid references audience_profiles(id) on delete set null,
  statement text not null,
  claim_status varchar(32) not null default 'draft',
  confidence_score numeric(5,2),
  source_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table evidences (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  source_item_id uuid not null references source_items(id) on delete cascade,
  evidence_type varchar(32) not null,
  quote_text text,
  locator varchar(255),
  strength varchar(16) not null,
  created_at timestamptz not null default now()
);

create table claim_evidences (
  claim_id uuid not null references claims(id) on delete cascade,
  evidence_id uuid not null references evidences(id) on delete cascade,
  primary key (claim_id, evidence_id)
);

create table asset_outputs (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  asset_type varchar(32) not null,
  target_channel varchar(64),
  title text,
  subtitle text,
  body text,
  cta varchar(255),
  structure_json jsonb,
  review_status varchar(32) not null default 'pending',
  version_no int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table asset_output_claims (
  asset_output_id uuid not null references asset_outputs(id) on delete cascade,
  claim_id uuid not null references claims(id) on delete cascade,
  primary key (asset_output_id, claim_id)
);

create table review_issues (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  asset_output_id uuid references asset_outputs(id) on delete cascade,
  issue_type varchar(32) not null,
  severity varchar(16) not null,
  message text not null,
  suggestion text,
  status varchar(16) not null default 'open',
  created_at timestamptz not null default now()
);

create table feedback_events (
  id uuid primary key,
  project_id uuid not null references projects(id) on delete cascade,
  asset_output_id uuid not null references asset_outputs(id) on delete cascade,
  feedback_event_type varchar(32) not null,
  metric_value numeric(12,2),
  note text,
  created_at timestamptz not null default now()
);
```

---

## 12. 推荐 API DTO 对应

### Project DTO

```json
{
  "id": "uuid",
  "name": "BugReplay",
  "tagline": "Turn messy product materials into launch-ready assets",
  "primaryCta": "Start free",
  "defaultChannels": ["x", "linkedin", "product_hunt"]
}
```

### AssetOutput DTO

```json
{
  "id": "uuid",
  "assetType": "demo_post",
  "targetChannel": "x",
  "title": "From scattered launch copy to one consistent pack",
  "body": "...",
  "cta": "See the pack",
  "reviewStatus": "issue",
  "sourceClaimIds": ["uuid-1", "uuid-2"]
}
```

---

## 13. 版本建议

### V1

用当前结构即可。

### V1.1

再补：

1. truth_model_versions
2. screenshot_candidates
3. channel_rules

### V2

如果要支持半自动提交，再补：

1. submission_jobs
2. submission_receipts
3. browser_sessions

---

## 14. 当前实现建议

如果另一个工作区马上开始，最实用的落地顺序是：

1. 先建 projects, source_items, claims, evidences, asset_outputs, review_issues
2. 先把 truth model 版本用 snapshot 存起来
3. 等编译链稳定后再补 feedback_events 和 export_jobs