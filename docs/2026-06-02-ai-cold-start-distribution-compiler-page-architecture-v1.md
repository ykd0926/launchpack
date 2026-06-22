# 2026-06-02 AI 冷启动分发资产编译器页面结构 V1

## 1. 文档目标

这份文档定义第一版产品的页面信息架构、主路径、页面模块和状态设计。

它的目标是让下一个工作区的 AI 可以直接开始做页面，而不是再倒推产品结构。

---

## 2. 第一版页面原则

1. 页面必须服务主链：ingest -> truth model -> compile -> review -> export -> feedback
2. 页面数量要克制，优先把主链打通
3. 每页只承担一个主任务
4. 重要对象必须可见、可编辑、可追溯

---

## 3. 页面总览

第一版建议 7 个核心页面：

1. 项目列表页
2. 新建项目 / 导入页
3. truth model 编辑页
4. 资产包预览页
5. review 问题页
6. 导出页
7. 反馈记录页

如果要更克制，也可以把导出页和反馈页先做成资产包页的两个 tab。

---

## 4. 主路径

### 主路径 A：从零到首版资产包

1. 项目列表页
2. 新建项目 / 导入页
3. truth model 编辑页
4. 资产包预览页
5. review 问题页
6. 导出页

### 主路径 B：修改已有项目

1. 项目列表页
2. truth model 编辑页
3. 资产包预览页
4. review 问题页
5. 导出页

### 主路径 C：回收反馈

1. 项目列表页
2. 资产包预览页
3. 反馈记录页

---

## 5. 页面定义

## 5.1 项目列表页

### 页面目标

展示已有项目，允许快速进入已有项目或创建新项目。

### 主要模块

1. 顶部导航
2. 搜索与筛选
3. 项目卡片列表
4. 新建项目按钮

### 每张项目卡建议显示

1. 项目名
2. 一句话定义
3. 当前状态
4. 最近更新时间
5. 已生成资产数量
6. review 未解决问题数

### 空态

1. 没有任何项目时，展示创建引导

### 关键动作

1. 新建项目
2. 进入项目
3. 复制项目

---

## 5.2 新建项目 / 导入页

### 页面目标

收集项目的最小信息，并导入第一批原始材料。

### 主要模块

1. 基础信息表单
2. 官网 URL 输入
3. README 粘贴或仓库链接输入
4. 截图上传区
5. 手动补充卖点输入区
6. 目标渠道选择器

### 必填字段

1. 项目名
2. 一句话定义或官网 URL 二选一至少一个
3. 至少一个来源材料

### 关键动作

1. 保存项目
2. 开始抽取 truth model

### 失败态

1. URL 抓取失败
2. README 为空
3. 未上传任何来源

---

## 5.3 truth model 编辑页

### 页面目标

让用户看见系统提取出来的核心认知，并做人工修正。

### 页面布局建议

左侧：来源与 evidence 列表

右侧：truth model 编辑器

### 主要模块

1. Audience 区块
2. Pain points 区块
3. Claims 区块
4. Evidence 关联区块
5. Objections 区块
6. CTA 区块
7. Competitor anchors 区块
8. Screenshot candidates 区块

### 关键动作

1. 新增 claim
2. 绑定 evidence
3. 标记弱 claim
4. 保存 truth model
5. 继续编译资产

### 关键页面状态

1. draft
2. reviewed
3. incomplete

### 必须可见的信息

1. 每个 claim 的证据覆盖情况
2. 每个 claim 当前状态
3. 哪些字段还缺失

---

## 5.4 资产包预览页

### 页面目标

展示系统生成的核心输出对象，并允许用户逐个查看、微调和重新编译。

### 页面布局建议

左侧：资产类型列表

右侧：当前资产预览

### 主要模块

1. 资产类型切换器
2. 目标渠道标签
3. 标题与正文预览
4. source claim 显示区
5. CTA 显示区
6. 重新生成按钮
7. 手动编辑入口

### 第一版应展示的资产

1. Demo 对比帖
2. 免费资产帖
3. 对比替代帖
4. FAQ 或问题页
5. 着陆页角度建议

### 关键动作

1. 切换对象
2. 手动调整
3. 进入 review
4. 导出单个对象

---

## 5.5 review 问题页

### 页面目标

让用户在导出前看到风险和缺口，决定是否修正。

### 主要模块

1. 问题总览统计
2. 严重级别筛选
3. 问题列表
4. 每条问题的关联对象与来源
5. 修复建议

### 问题分组方式

1. 按资产对象分组
2. 按 issue type 分组

### 关键动作

1. 标记已解决
2. 跳回对应 claim
3. 跳回对应资产对象
4. 忽略低优先级问题

### blocker 逻辑

如果存在 blocker 级问题，页面顶部必须阻止“最终导出”。

---

## 5.6 导出页

### 页面目标

把已完成 review 的资产打包导出。

### 主要模块

1. 导出格式选择器
2. 导出对象选择器
3. 导出说明
4. 最近导出记录

### 导出格式

1. Markdown
2. JSON
3. Copy blocks
4. PH submission pack

### 关键动作

1. 导出全部
2. 导出单个对象
3. 复制到剪贴板

---

## 5.7 反馈记录页

### 页面目标

记录哪些资产被采用、被修改、被发布，以及后续结果。

### 主要模块

1. 资产对象列表
2. 反馈事件时间线
3. 关键指标录入区
4. 备注区

### 第一版建议支持的事件

1. edited
2. exported
3. published
4. clicked
5. signed_up
6. rejected

### 关键动作

1. 添加反馈
2. 查看某个对象历史

---

## 6. 页面间跳转关系

### 推荐跳转

1. 项目列表页 -> 新建项目 / 导入页
2. 新建项目 / 导入页 -> truth model 编辑页
3. truth model 编辑页 -> 资产包预览页
4. 资产包预览页 -> review 问题页
5. review 问题页 -> 导出页
6. 资产包预览页 -> 反馈记录页

### 回跳逻辑

1. review 问题页可以回到 truth model 编辑页
2. review 问题页可以回到资产包预览页
3. 导出页可以回到资产包预览页

---

## 7. 导航结构建议

### 顶层导航

1. Projects
2. Assets
3. Review
4. Exports

如果第一版页面较少，也可以在项目内导航中改成步骤型结构：

1. Sources
2. Truth Model
3. Assets
4. Review
5. Export

---

## 8. 页面状态设计

每个核心页面都应至少覆盖：

1. loading
2. empty
3. ready
4. partial_error
5. fatal_error

### 特别注意

truth model 编辑页和 review 页不能只有 happy path，必须能承接：

1. 抽取不完整
2. 证据断裂
3. claim 冲突

---

## 9. 页面与数据实体映射

| 页面 | 核心实体 |
|------|------|
| 项目列表页 | projects |
| 新建项目 / 导入页 | projects, source_items |
| truth model 编辑页 | audience_profiles, claims, evidences, competitor_anchors |
| 资产包预览页 | asset_outputs, asset_output_claims |
| review 问题页 | review_issues |
| 导出页 | export_jobs, asset_outputs |
| 反馈记录页 | feedback_events |

---

## 10. 页面优先级建议

### 必做

1. 新建项目 / 导入页
2. truth model 编辑页
3. 资产包预览页
4. review 问题页

### 次优先

5. 导出页
6. 项目列表页

### 可后放

7. 反馈记录页

如果时间非常紧，项目列表页可以先用单项目工作区替代。

---

## 11. 页面实现建议

### 第一版前端结构建议

1. /projects
2. /projects/new
3. /projects/[projectId]/truth-model
4. /projects/[projectId]/assets
5. /projects/[projectId]/review
6. /projects/[projectId]/export
7. /projects/[projectId]/feedback

### 页面组件建议

1. SourceImporter
2. TruthModelPanel
3. ClaimEditor
4. EvidenceLinker
5. AssetTabs
6. AssetPreviewCard
7. ReviewIssueList
8. ExportPanel
9. FeedbackTimeline

---

## 12. 最小线框建议

如果另一个工作区要最短时间起 UI，建议先画 4 张图：

1. 导入页
2. truth model 编辑页
3. 资产包预览页
4. review 问题页

只要这 4 页成立，主链就已经成立。

---

## 13. 当前推荐下一步

1. 先按这份页面结构搭信息架构
2. 再按数据库 schema 对上实体
3. 最后用 PRD 约束页面 scope，避免 UI 越做越像泛营销平台