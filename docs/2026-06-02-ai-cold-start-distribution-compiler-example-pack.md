# 2026-06-02 AI 冷启动分发资产编译器样例包

这份文件不是正式产品文案，而是给下一个 AI 或下一个工作区理解“这个系统最终会产出什么对象”的参考样例。

下面的样例产品是虚构的，但结构和输出类型应该接近真实使用方式。

---

## 1. 样例产品

### 产品名

BugReplay

### 一句话定义

把浏览器里发生的 bug 从“用户口述”变成“可复现的结构化问题单”。

### 目标用户

1. 前端团队
2. QA 团队
3. 做 web 产品的独立开发者

### 核心卖点

1. 用户提交 bug 时自动收集关键上下文
2. 把视频、日志、浏览器环境整理成工程师可读问题单
3. 减少来回追问和复现成本

### CTA

Start free

---

## 2. 样例 truth model

### Audience

- 前端工程师
- QA
- 独立开发者

### Core job

- 更快拿到可复现 bug

### Pain points

1. 用户报 bug 只有一句“坏了”
2. 工程师要反复追问环境与步骤
3. 视频、截图、控制台信息很分散

### Claims

1. 自动把 bug 报告整理成结构化问题单
2. 把复现所需上下文尽量一次性收齐
3. 帮团队缩短从报错到复现的时间

### Evidence

1. 官网截图展示 report timeline
2. README 写明 capture browser context and logs
3. 用户评价提到 less back-and-forth with QA

### Objections

1. 会不会很重
2. 会不会影响性能
3. 工程师是否还要重新整理

### Competitor anchors

1. 手工录屏 + 飞书描述
2. 普通反馈表单
3. 纯 session replay 工具

---

## 3. 输出对象样例

## 3.1 Demo 对比帖

### 标题

From “it broke” to a reproducible bug report in one flow.

### 正文

Most bug reports still arrive like this:

1. a screenshot
2. a vague complaint
3. no browser context
4. no clean repro trail

BugReplay turns that mess into one structured report with steps, environment, logs, and attachments your team can actually use.

If your team keeps losing time to back-and-forth repro work, this is the part to fix first.

CTA: Start free

### 为什么这条有效

1. 先展示旧流程痛点
2. 再给出前后对比
3. 直接对应目标用户每天都在经历的事

## 3.2 免费资产帖

### 标题

Free bug report template for teams tired of chasing missing repro steps.

### 正文

We turned our internal bug intake checklist into a free template.

It includes:

1. repro steps
2. environment fields
3. log checklist
4. severity prompt
5. expected vs actual format

Use it with your current workflow, or plug it into BugReplay if you want to automate the boring part.

CTA: Get the template

### 为什么这条有效

1. 用户可以先拿走价值
2. 免费资产和主产品直接相关
3. 不会吸来完全无关流量

## 3.3 对比替代帖

### 标题

BugReplay vs manual bug collection: where teams lose time.

### 正文结构

1. 手工 bug 收集的 4 个稳定损耗点
2. BugReplay 自动收集哪些上下文
3. 哪些情况下仍然需要人工补充
4. 适合谁，不适合谁

### CTA

See the comparison

### 为什么这条有效

1. 借了现有工作流心智
2. 不需要用户先接受一个新概念
3. 有利于落到对比页和问题页

---

## 4. FAQ 样例

### Q1: Is this another session replay tool?

不是。

这里的核心不是长时间录制，而是把用户报 bug 时最需要的上下文收成工程师能直接接手的问题单。

### Q2: Do engineers still need to rewrite the report?

有些复杂问题仍然需要补充，但系统目标是先把 80% 的重复整理工作拿掉。

### Q3: Does it slow the site down?

这类问题必须绑定真实证据。如果没有具体性能数据，就应该在 review 阶段被标成弱 claim。

---

## 5. 问题页样例

### 页面标题

How to collect reproducible bug reports without endless back-and-forth

### 页面大纲

1. 为什么用户报 bug 总是信息不全
2. 一个可复现 bug 报告至少需要什么
3. 手工流程常见缺口
4. 自动化补齐上下文的方式
5. BugReplay 适合谁
6. 不适合谁
7. CTA

---

## 6. 截图顺序建议样例

1. 首页主截图：从模糊 bug 描述到结构化 report
2. 详情截图：收集到的上下文字段
3. 团队工作流截图：工程师如何接手
4. 对比截图：手工收集 vs 结构化报告

---

## 7. Review 问题样例

### Issue 1

Claim “dramatically reduces repro time” 缺少具体证据，当前只看到用户评价，没有明确时间数据。

### Issue 2

FAQ 里提到 “lightweight” 但 truth model 没有性能证据来源。

### Issue 3

对比帖把产品说成 session replay alternative，但 FAQ 又说不是 replay tool，需要明确边界。

---

## 8. 这个样例要说明什么

它要说明的不是 BugReplay 这个产品本身，而是：

1. 系统输入应该如何整理
2. 输出对象应该长什么样
3. review 问题应该如何出现
4. 为什么“资产包”比“生成一条帖子”更像产品