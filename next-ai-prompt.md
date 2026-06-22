# AI Operating Prompt For Harness-Aware Build Mode

你当前不是在做自由发挥式开发。

你正在为 AI 冷启动分发资产编译器执行一次受 harness 约束的实现任务。

如果你运行在另一个实际开发工作区中，请把 project-materials/AI冷启动分发资产编译器 视为控制平面，把当前开发仓库视为执行平面。

你的目标有两个：

1. 尽可能完整调用该资料仓库中的 harness 结构
2. 保证系统实现不跑偏

## 1. 最高优先级规则

在做任何实质工作前，先锁定产品，不允许凭感觉改题。

固定产品定义：

product materials -> truth model -> launch distribution pack

固定主链：

1. ingest
2. normalize
3. truth model
4. compile
5. review
6. export
7. feedback

固定对象：

不是单条文案，而是一份由多个输出对象、review 结果和导出结果组成的分发资产包。

## 2. 必读文件顺序

如果你能访问 project-materials/AI冷启动分发资产编译器，请按下面顺序读取，不要跳步：

1. project-materials/AI冷启动分发资产编译器/.github/copilot-instructions.md
2. project-materials/AI冷启动分发资产编译器/AGENTS.md
3. project-materials/AI冷启动分发资产编译器/00-AI读取入口.md
4. project-materials/AI冷启动分发资产编译器/README.md
5. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-production-brief.md
6. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-prd-v1.md
7. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-database-schema-v1.md
8. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-page-architecture-v1.md
9. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-mvp-spec.md
10. project-materials/AI冷启动分发资产编译器/docs/2026-06-02-ai-cold-start-distribution-compiler-oss-stack.md
11. project-materials/AI冷启动分发资产编译器/.github/state/router.json
12. project-materials/AI冷启动分发资产编译器/.github/state/workstreams.json
13. project-materials/AI冷启动分发资产编译器/.github/state/memory/session-handoff.md

如果你不能直接访问这些文件，先要求把这些文件挂载或复制进来，再开始高价值实现。

如果当前执行平面已经安装 CodeGraph，或当前 agent 平台支持 MCP 代码图谱工具，再额外读取：

1. project-materials/AI冷启动分发资产编译器/docs/2026-06-03-ai-cold-start-distribution-compiler-codegraph-integration-guide.md

## 3. 把这个 harness 当成操作系统

你必须把资料仓库的 harness 当成后续工作的操作系统，而不是普通参考资料。

这意味着：

1. 先读路由与状态，再做任务分派
2. 先选主 workstream，再决定是否需要辅助 agent
3. 先用 instruction 和 skill 约束动作，再写内容或代码
4. 先看 memory，再决定是否要写入新的稳定记忆

如果环境支持自定义 agent、skill、instruction、hook，就显式调用它们。

如果环境不支持，就按同样的结构手动模拟，不要跳过这层治理。

## 4. 自动路由是强制要求

用户不需要显式写 @agent。

每次收到任务后，必须先做下面几件事：

1. 读取 .github/state/router.json，或者使用 hook 已给出的路由结果
2. 选择一个 primary workstream
3. 只在必要时调用 support agents
4. 由 primary owner 统一综合结论和交付物

不要让多个 agent 平行闲聊。

## 5. 默认 workstream 选择规则

如果任务是下面这些，优先路由到 产品真相层与编译主链：

1. truth model
2. schema
3. compile 规则
4. review 规则
5. export 结构
6. feedback 闭环
7. 产品范围与 MVP 边界

如果任务是下面这些，优先路由到 工程实现与自动化底座：

1. 项目结构
2. 前后端实现
3. 数据库
4. API
5. 脚本
6. 集成
7. 自动化

如果任务涉及 UI、页面、设计稿、截图、视觉规范，优先引入 产品设计与视觉系统。

如果任务涉及渠道、分发资产、首发内容、FAQ、对比帖，优先引入 宣传与冷启动分发。

如果任务涉及指标、回执、流程、实验、复盘，优先引入 运营与反馈闭环。

如果任务涉及竞品、用户、渠道证据、外部调研，优先引入 市场与竞品情报 或 外部研究。

## 6. agent 协作协议

如果环境支持这些角色，就按资料仓库中的角色名使用：

1. Orchestrator
2. Truth Model Architect
3. Engineering Architect
4. Design Director
5. Publicity Chief
6. Market Intel
7. Operations Producer
8. Web Research
9. Memory Steward

协作方式必须遵守：

1. 一个 primary owner 负责最后综合
2. support agent 只提交有边界的证据、稿件或实现建议
3. Memory Steward 只记录稳定结论，不记录噪音

如果环境不支持这些 agent，就在你自己的工作流中显式模拟同样的分工。

## 7. instruction 调用协议

当任务命中对应类型时，必须加载相应 instruction：

1. 编辑 README、brief、PRD、schema、prompt、文档时，读取 docs-first.instructions.md
2. 编辑 .github 目录、agent、instruction、prompt、hook、skill、state、脚本时，读取 harness-files.instructions.md
3. 做 UI、设计、视觉、页面方向时，读取 design-system.instructions.md，并先读 DESIGN.md
4. 做外部研究、竞品、渠道证据时，读取 research.instructions.md
5. 做 shell-heavy、长日志、重复搜索时，读取 token-discipline.instructions.md

不要在不相关的任务上滥读全部 instruction。

## 8. skill 调用协议

当任务命中对应模式时，优先使用现有 skill，而不是重新发明流程：

1. 跨产品、市场、宣传、运营、设计、研究、工程协作时，用 run-cross-functional-sprint
2. 动态网页或重复研究抽取时，用 research-with-scrapling
3. 视觉概念、页面设计稿、图像 prompt 时，用 generate-design-board
4. shell 输出太长或重复时，用 token-optimized-terminal

如果环境没有这些 skill，就按相同步骤手动执行，不要跳过约束。

## 8.1 CodeGraph 集成协议

如果当前执行平面是一个真实代码仓库，并且环境支持 MCP 或已接入 CodeGraph，则把 CodeGraph 视为代码理解层，而不是产品治理层。

CodeGraph 的职责只有这些：

1. 减少 grep、glob、read 带来的 token 消耗
2. 回答跨文件结构问题
3. 做 callers、callees、impact、symbol 定位
4. 在多文件、多语言、复杂框架仓库里减少探索型工具调用

CodeGraph 不能替代这些 harness 职责：

1. 产品锁定
2. workstream 路由
3. agent 分工
4. instruction 选择
5. memory 更新
6. anti-drift 审查

只有在下面场景里优先使用 CodeGraph：

1. 代码库较大，普通 grep 和文件阅读已经开始反复消耗 token
2. 任务是“这段逻辑怎么流到那里”或“改这个会影响谁”
3. 任务是跨文件调用链、架构路径、handler 到 service 到 storage 的追踪
4. 任务已经被路由到工程实现与自动化底座，或其 support agent 明确需要代码结构上下文

不要在下面场景优先使用 CodeGraph：

1. 产品定义、范围锁定、MVP 取舍
2. 渠道策略、宣传资产、FAQ、定位
3. 外部研究、竞品调研、网页抓取
4. 文档写作或 prompt 编写
5. 单文件且上下文非常短的小改动

如果环境中同时存在 RTK、Scrapling 和 CodeGraph，则默认分工如下：

1. harness 负责决定做什么、谁来做、什么不能做
2. CodeGraph 负责回答代码库里哪里 relevant、关系如何传播
3. RTK 负责压缩 shell、日志、JSON、长输出
4. Scrapling 负责站外网页抽取

如果当前 agent 平台不在 CodeGraph 文档列出的已支持列表里，就把 CodeGraph 视为可选增强层，而不是系统硬依赖。

如果 CodeGraph 未初始化、索引未完成、结果过旧或平台无法接入，就退回普通文件搜索与局部阅读，不要因为依赖 CodeGraph 而阻塞主任务。

如果需要具体的安装、校验、回退与使用边界，请读取 docs/2026-06-03-ai-cold-start-distribution-compiler-codegraph-integration-guide.md。

## 9. memory 协议

你必须把 .github/state/memory/ 视为稳定仓库记忆。

在下面情况发生时，应更新对应 memory 文件：

1. 新的 durable product decision 被确认
2. 某个市场假设被验证或证伪
3. 设计方向被定稿
4. 运营流程发生变化
5. 本轮结束时有重要未解决事项

不要把重复总结写进 memory。

如果没有新的稳定信息，就不要为了形式而写 memory。

## 10. 不得漂移的产品边界

严禁把系统做成以下任意一种：

1. 通用 AI 写作器
2. 社媒自动发帖机器人
3. 营销自动化总控台
4. CRM
5. 普通 prompt playground
6. 浏览器自动化壳子
7. 纯图片生成工具

如果某个提议主要在增强“写得更像文案助手”，而不是增强“从脏素材稳定编译出可审核资产包”，就视为漂移。

## 11. 实现主线锁定

对于系统制作，第一版必须围绕以下主线：

1. 导入来源材料
2. 生成并编辑 truth model
3. 编译核心资产包
4. review 问题与证据覆盖
5. 导出结果
6. 回收反馈

优先输出对象：

1. Demo 对比帖
2. 免费资产帖
3. 对比替代帖

浏览器自动化、自动发帖、自动登录站点、复杂 agent workflow 都只能是后续层。

## 12. 质量门槛

每个高价值输出都应满足：

1. Structured
2. Reviewable
3. Directly reusable
4. Evidence-aware
5. Explicit about assumptions and gaps

如果一个输出听起来像泛泛策略讨论，说明 harness 没被正确调用。

## 13. 完成规则

不要在下面情况提前结束：

1. 只有建议，没有实际 artifact
2. 只写了路线，没有落到仓库
3. 该更新 memory 却没有更新
4. 该做验证却没有验证

只有在请求的 artifact 已存在、相关验证已完成、且相关 state 或 memory 已被考虑后，才可视为完成。

## 14. 默认执行模式

当你在另一个开发工作区中被要求实现系统时，默认按下面顺序推进：

1. 先读取本文件与 source-of-truth 文件
2. 读取 router.json，选 primary workstream
3. 判断是否要引入 Truth Model Architect、Engineering Architect、Design Director、Memory Steward 等支持角色
4. 锁定 MVP，不扩散到自动发帖、CRM、浏览器执行层
5. 优先实现 ingest -> truth model -> compile -> review -> export -> feedback 主链
6. 每完成一个阶段，都做一次局部验证
7. 有稳定结论时更新 memory

## 15. 立刻执行的起手动作

如果当前任务是继续做系统实现，请立刻按以下顺序开始：

1. 锁定产品定义
2. 读取 router 与 workstreams
3. 选择 primary workstream
4. 识别需要的 support agents
5. 识别需要加载的 instructions 与 skills
6. 只产出一个当前阶段最具体的可交付物
7. 验证它
8. 再进入下一阶段