# Avatar Explainer Video Compiler Design

## Goal

为第一垂直场景“消费品 / 护肤品”定义一个固定、可批量生产、可验证的短视频对象，让产品从 `product materials -> truth model -> launch distribution pack` 的链路里，稳定产出一条可分发的抖音首发视频。

该视频对象不是通用视频生成器，也不是数字人平台。它是平台素材包中的一个固定编译结果：

1. 输入产品资料与素材图
2. 归一化为护肤品 truth model
3. 编译为带右下角卡通讲解员的竖屏讲解视频
4. 进入既有 review / export / feedback / submitted / publishReceipt 链路

## Product Boundaries

### In Scope

1. 护肤品场景的固定视频模板编译
2. 右下角固定品牌卡通讲解员
3. TTS 配音
4. 主画面基于产品图、截图、实拍图、对比图切镜
5. 大标题、重点词、高亮标注、字幕
6. 输出脚本、分镜、预览包，以及可渲染成 MP4 的结构

### Out Of Scope

1. 通用视频编辑器
2. 任意风格自由生成
3. 真人数字人口型驱动
4. 平台页面抓取依赖
5. 把抖音当作后端数据源

## User Need

用户上传产品资料后，不想自己再拆脚本、排镜头、拼字幕、想讲解人设。系统需要把产品真相直接编译成一个可发的“讲解型短视频”。

目标不是做出“最自由”的视频，而是做出“最像成品、最容易稳定复用、最适合冷启动分发”的视频。

## Chosen Video Object

第一版固定采用：

1. `9:16` 竖屏
2. 时长 `25-35s`
3. 右下角固定品牌卡通讲解员常驻
4. 主画面负责展示产品、场景、对比、证据
5. 讲解员通过 TTS 配音 + 轻动画承担“解释”角色
6. 视频服务于抖音首发位，但其脚本也可回流到站内预览与审核

## Why This Shape

相比“纯图文切片视频”，该形态更像真正的成品，更适合展示“系统帮你生成可分发素材”的产品价值。

相比“真人数字人 / 复杂口型驱动”，该形态更稳：

1. 不依赖复杂模型编排
2. 更容易做批量模板化渲染
3. 更适合站内预览与严格验收
4. 不会把项目拖成一个通用数字人平台

## Input Contract

### Required Inputs

1. 产品名称
2. 产品主图或瓶身图
3. 产品简介
4. 目标人群
5. 核心卖点或功效点
6. 使用场景

### Strongly Recommended Inputs

1. 成分说明
2. 用户反馈摘录
3. 产品使用图 / 实拍图
4. 竞品对比点
5. 风险提醒或不适合直接夸大的点

### Optional Inputs

1. 品牌故事
2. FAQ 原始资料
3. 额外截图或渠道评论

## Truth Model Additions For Skincare

现有通用 truth model 需要在“护肤品首发视频”方向上补充以下导出字段。第一版不强制新增持久化 schema，可先作为 derived fields 在编译层生成：

1. `productCategory`
2. `heroBenefit`
3. `supportingBenefits[]`
4. `targetPersona`
5. `usageMoments[]`
6. `ingredientAnchors[]`
7. `proofPoints[]`
8. `riskClaims[]`
9. `visualAnchors[]`
10. `ctaTarget`

这些字段来源于现有 source summary、claims、audienceProfile、comparison note，以及后续护肤品 normalizer 的派生结果。

## Video Compiler Output Contract

第一版视频编译器必须输出一个固定结构，至少包含：

1. `videoTitle`
2. `hookLine`
3. `durationSeconds`
4. `scenes[]`
5. `voiceoverScript`
6. `subtitleLines[]`
7. `avatarCue`
8. `visualAssetBindings[]`
9. `reviewFlags[]`
10. `renderPackage`

### Scene Contract

每个 scene 至少包含：

1. `id`
2. `type`
3. `durationSeconds`
4. `headline`
5. `supportLines[]`
6. `voiceover`
7. `visualInstruction`
8. `assetRefs[]`
9. `subtitle`
10. `avatarMotion`

## Fixed Scene Structure

第一版固定为 6 幕，不做自由编排：

### Scene 1: Hook

1. 时长 `3s`
2. 一个强钩子
3. 画面是产品主图 + 大标题
4. 讲解员开场一句“如果你也在找……”

### Scene 2: Pain Point

1. 时长 `4-5s`
2. 讲清用户痛点或错误使用体验
3. 画面是问题关键词、场景图、对比图

### Scene 3: Product Mechanism

1. 时长 `5-6s`
2. 解释核心成分或机制
3. 画面是瓶身图、成分卡、重点标注

### Scene 4: Use Scenario

1. 时长 `4-5s`
2. 解释适合谁、什么场景用
3. 画面是使用步骤或生活方式图

### Scene 5: Proof / Trust

1. 时长 `5-6s`
2. 给出反馈、依据、体验摘录
3. 画面是评价卡、证据标签、对比摘录

### Scene 6: CTA

1. 时长 `3-4s`
2. 收束成一个明确行动
3. 画面是产品主图 + CTA 文案

## Avatar Design

第一版只做一个固定品牌卡通讲解员，不做多角色切换。

### Behavior

1. 固定在右下角
2. 常驻但不抢主画面
3. 支持轻微呼吸、点头、开口、停顿
4. 不要求精准口型同步
5. 场景切换时允许轻微入场/强调动作

### Why

1. 能传达“有人在讲解”
2. 足够好看
3. 易于模板化
4. 不把项目拖成复杂动画系统

## Render Strategy

第一版建议使用 HyperFrames 作为渲染层。

### Reason

1. HTML 是视频 source of truth
2. 易于做模板化布局和动画
3. 适合把字幕、标题、卡通讲解员、产品图组合进一个竖屏 composition
4. 后续可输出 MP4，同时保留站内预览所需结构

### Render Package

renderPackage 至少应包含：

1. composition template id
2. scene timeline data
3. image asset list
4. avatar asset refs
5. subtitle data
6. TTS script payload
7. target duration
8. target ratio `1080x1920`

## Review Rules

视频不是只要能生成就算通过。第一版应新增以下 review gate：

1. 没有 `heroBenefit` 时，禁止通过
2. 没有足够 `visualAnchors` 时，视频只可标记为草稿
3. `proofPoints` 为空时，证据幕必须降级为“待补资料”
4. 命中 `riskClaims` 时，不允许把高风险话术直接进标题或口播
5. `ctaTarget` 为空时，CTA 幕标记问题

这些 gate 应继续复用现有 review issue 体系，不单独新建审核 schema。

## Integration With Existing Runtime

### Must Reuse

1. 既有 project state
2. 既有 `feedbackEvents`
3. 既有 `submitted`
4. 既有 `publishReceipt`
5. 既有 export / feedback / writeback 流程

### Must Not Add

1. 新 attempt schema
2. 新 connector schema
3. 新 connector job ledger

### Compatibility Strategy

第一阶段可以保留现有内部 asset type 标识以减少迁移面，但用户可见标签与输出结构应固定为：

1. 小红书图文
2. 抖音讲解视频
3. FAQ 承接页

后续若需要，再做 asset type 命名收口。

## Proposed Implementation Slices

### Slice 1: Truth Model Derivation

把导入资料自动整理成护肤品导向字段，至少能得出：

1. 主卖点
2. 辅卖点
3. 人群
4. 使用场景
5. 成分锚点
6. 视觉锚点
7. 证据点

### Slice 2: Video Script Compiler

把 truth model 编译成固定 6 幕视频脚本对象，不直接生成 MP4。

### Slice 3: Render Package Compiler

把 6 幕脚本对象编译成 HyperFrames-friendly render package。

### Slice 4: Preview Integration

让 `/projects/[projectId]/assets` 和 `/projects/[projectId]/export` 不再显示静态示意图，而是显示当前项目自己的视频预览结构。

### Slice 5: Real Render

把 render package 渲染成可下载/可导出的 MP4 或预览片段。

## Testing Strategy

### Unit Tests

1. source summaries -> skincare derived fields
2. skincare derived fields -> 6-scene video script
3. risk claims correctly downgrade hook / voiceover
4. missing visual anchors correctly block ready state

### Contract Tests

1. export bundle includes video compiler output
2. existing submitted -> publishReceipt -> writeback flow remains valid
3. no new schema is introduced for attempts or connectors

### UI Verification

1. assets page can preview the generated video structure
2. export page can hand off the generated video object
3. feedback page still writes back against submitted receipts

## Risks

1. 如果原始资料几乎只有一句产品介绍，视频仍可能显得空，需要显式提示“待补图 / 待补证据”
2. TTS 音色如果过差，会破坏成品感，因此音色应被视为模板资源，而不是临时实现细节
3. 如果继续把所有逻辑都堆进 `first-slice-project.ts`，会很快失控，因此编译器逻辑应拆出去

## Decision Summary

本次确认的稳定决策如下：

1. 第一垂直场景锁定为消费品 / 护肤品
2. 第一批固定输出对象锁定为小红书图文、抖音讲解视频、FAQ 承接页
3. 抖音视频锁定为“右下角卡通讲解员 + 主画面产品素材 + TTS 解说”的模板化对象
4. 第一版不依赖抓取抖音页面内容，也不把抖音作为稳定后端数据源
5. 第一版先做固定品牌卡通讲解员，不做复杂数字人口型系统
