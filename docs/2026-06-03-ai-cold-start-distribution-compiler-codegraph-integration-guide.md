# AI 冷启动分发资产编译器 CodeGraph 接入说明

## 1. 文档目标

这份文档只回答一个问题：

如何在另一个实际代码工作区里接入 CodeGraph，同时不破坏当前 harness 的产品治理、agent 分工和防漂移约束。

这个文档服务的是执行平面，不是当前 docs-first 资料仓库本身。

## 2. 结论先行

CodeGraph 可以接，但只能放在代码理解层。

它适合解决：

1. 代码库结构理解
2. 符号定位
3. callers / callees / impact 分析
4. 多文件探索导致的 token 消耗

它不负责：

1. 产品定义
2. workstream 路由
3. agent 协作治理
4. instruction 选择
5. memory 更新
6. anti-drift 约束

简单说：

Harness 决定做什么、谁来做、什么不能做。

CodeGraph 负责回答代码库里哪里 relevant、关系如何传播。

## 3. 已观察到的一手事实

以下信息来自 CodeGraph 官方仓库与 README，在 2026-06-03 检索：

1. GitHub 仓库：colbymchenry/codegraph
2. 星数约 3.8 万
3. 许可证为 MIT
4. 官方定位是 pre-indexed code knowledge graph for coding agents
5. 官方主张可降低 tokens、tool calls 和 wall-clock time
6. 官方支持 Windows、macOS、Linux
7. 官方支持 Claude Code、Cursor、Codex CLI、opencode、Hermes Agent、Gemini CLI、Antigravity、Kiro
8. 官方主流程是 install -> codegraph install -> codegraph init -i

这些是来源事实，不等于它一定适合所有仓库。

## 4. 对当前产品的判断

推荐把 CodeGraph 定位为可选增强层，而不是主链依赖。

原因：

1. 本产品的主价值仍然在 truth model、compile、review、export、feedback
2. CodeGraph 优化的是代码理解效率，不是产品逻辑本身
3. 它能帮助实现工作区减少探索型 token 消耗，但不能替代我们的 harness
4. 它更适合 apps/web 这种真实代码仓库，不适合当 docs-first 控制平面的核心依赖

## 5. 推荐分工

如果执行平面同时使用 harness、CodeGraph、RTK、Scrapling，推荐分工如下：

| 层 | 工具 | 负责内容 |
|---|---|---|
| 治理层 | harness | 产品锁定、路由、agent 分工、instruction、memory、anti-drift |
| 代码理解层 | CodeGraph | 符号搜索、结构理解、调用链、影响面 |
| 输出压缩层 | RTK | shell、日志、JSON、长输出压缩 |
| 站外抽取层 | Scrapling | 动态网页与重复网页抓取 |

不要把 CodeGraph 提升成治理层。

## 6. 适合接入的时机

优先在下面场景接入：

1. 真实代码仓库已经形成多目录、多模块结构
2. agent 在 grep、glob、read 上开始反复烧 token
3. 需要频繁回答“这段逻辑怎么走到那里”
4. 需要看修改一个 symbol 的影响半径
5. 工程 workstream 成为当前主 workstream

暂时不要优先接入的场景：

1. 当前主要工作还是产品定义或 PRD 收缩
2. 当前仓库主要是文档，不是代码
3. 当前任务主要是市场、宣传、设计、研究
4. 单文件或非常小的局部改动已经足够清晰

## 7. 安装方式

### 7.1 Windows PowerShell

```powershell
irm https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.ps1 | iex
```

### 7.2 npm 方式

```bash
npm i -g @colbymchenry/codegraph
```

### 7.3 连接到 agent

安装 CLI 后，还要运行：

```bash
codegraph install
```

这一步才是把 CodeGraph 的 MCP server 接到支持的 agent 上。

### 7.4 初始化项目

在实际代码工作区根目录运行：

```bash
codegraph init -i
```

这会建立本地 .codegraph 索引目录。

## 8. 最小校验流程

在另一个代码工作区里，至少做这 4 步校验：

1. 运行 codegraph status，确认索引存在
2. 确认当前 agent 已加载 CodeGraph MCP 工具
3. 对一个已知 symbol 做一次 search 或 explore
4. 对一个准备修改的函数做一次 impact 或 callers 检查

如果这 4 步不能通过，就不要把 CodeGraph 当成可依赖层。

## 9. AI 的使用规则

当 CodeGraph 可用时，优先把它用于以下问题：

1. How does X work?
2. X 是如何到达 Y 的？
3. 某个 route / handler / service / store 之间怎么连起来？
4. 改一个 symbol 会影响哪些地方？

当 CodeGraph 可用时，不要先做这些低效动作：

1. 先大范围 grep
2. 先扫很多目录
3. 先读一长串文件碰碰运气

但下面情况仍然应退回直接读文件：

1. CodeGraph 提示索引过旧
2. 你刚刚编辑过目标文件且结果可能还没同步
3. 当前问题就是要看某个具体文件的最新字面内容

## 10. 与 harness 的兼容规则

无论 CodeGraph 是否启用，都必须先做这些动作：

1. 锁定产品定义
2. 读取 router.json
3. 选择 primary workstream
4. 判断 support agents
5. 加载相关 instructions
6. 只做当前阶段最具体的可交付物

CodeGraph 只能发生在这些动作之后。

也就是说，先治理，后代码图谱。

## 11. 对另一个工作区的推荐接入方式

如果另一个工作区是 AI 冷启动分发资产编译器的实际实现仓库，推荐顺序如下：

1. 先读取 next-ai-prompt.md
2. 按提示词读取 source-of-truth 文档和 .github state
3. 锁定当前主 workstream
4. 再安装和初始化 CodeGraph
5. 从工程实现问题开始，把 CodeGraph 用在结构理解上

不要反过来先装 CodeGraph，再让它主导产品决策。

## 12. 回退策略

如果遇到以下任一情况，直接回退到普通工具链：

1. 当前 agent 平台不被官方支持
2. MCP 接入失败
3. 索引无法建立
4. 索引过期且短时间不能修复
5. 仓库规模太小，收益不明显

回退后照常使用：

1. 普通文件搜索
2. 局部文件阅读
3. RTK 压缩终端输出
4. harness 路由与记忆机制

## 13. 最终建议

对于这个产品，推荐结论是：

1. 可以接 CodeGraph
2. 但只在实际代码工作区接
3. 只把它当作可选的代码理解增强层
4. 不把它当产品 moat
5. 不把它当 harness 替代品

如果后续执行平面代码量继续增长，CodeGraph 的收益会越来越大；如果当前阶段仍以产品定义和文档为主，它就不是优先项。