# LaunchPack

[English README](./README.md)

不用再手工反复改首发文案。LaunchPack 可以把 README、官网文案和产品说明整理成可用于首发的帖子、Product Hunt 文案、FAQ 和落地页角度。

LaunchPack 是一个本地 CLI/SDK 预览版，适合已经有 README、官网、截图说明或 changelog 的开发者产品。它会把产品资料整理成结构化对象，生成一组可检查的首发内容，并在发布前提示证据不足、CTA 太弱、说法冲突、对比依据不足等问题。

## 你会得到什么

- Demo 型首发帖
- 对比帖
- FAQ 文案
- 落地页角度
- `truth-model.json`
- `review-report.json`

## 仓库结构

- `packages/launchpack-core` 包含 schema、normalize、资产编译、review 检查和导出逻辑。
- `packages/launchpack-cli` 包含本地命令行工具。
- `examples/bugreplay` 是安全的演示样例和输出目录。

## 快速开始

当前是 GitHub public preview，还没有发布 npm 包：

```bash
git clone https://github.com/ykd0926/launchpack.git
cd launchpack
npm.cmd run setup:launchpack
npm.cmd run build:launchpack
npm.cmd run demo:launchpack
```

运行后会生成：

- `examples/bugreplay/output/truth-model.json`
- `examples/bugreplay/output/launch-pack.md`
- `examples/bugreplay/output/launch-pack.json`
- `examples/bugreplay/output/review-report.json`

## 为什么需要它

很多产品首发时会出现同一个问题：

- README 是一种说法
- 官网是另一种说法
- Product Hunt 又要重新写
- X / LinkedIn / 社群帖子继续改
- FAQ 往往等用户问了才补
- 有些卖点写出来了，但其实没有证据支撑

LaunchPack 的重点不是帮你随便写几段文案，而是把产品资料、卖点、证据、首发内容和 review 问题拆成可检查的结构化对象。

## 它不是什么

LaunchPack 不是：

- CRM
- 客户名单工具
- 线索抓取工具
- 自动发帖工具
- 自动私信工具
- 邮件发送工具
- 通用 AI 写作器

它不会帮你发送邮件、抓联系人、打开社交平台，也不会自动发布内容。

## 输入示例

```json
{
  "name": "BugReplay",
  "tagline": "Turn vague browser bug reports into local replay packets.",
  "primaryCta": "Open the local demo",
  "materials": [
    {
      "id": "source-readme",
      "sourceType": "readme",
      "title": "README",
      "content": "BugReplay records a local replay packet with console logs, network breadcrumbs, and reproduction steps."
    }
  ],
  "evidence": [
    {
      "id": "ev-local-replay-packet",
      "sourceId": "source-readme",
      "evidenceType": "feature",
      "quote": "Records a local replay packet with console logs, network breadcrumbs, and reproduction steps.",
      "strength": "high"
    }
  ],
  "claims": [
    {
      "id": "claim-local-replay-packet",
      "statement": "BugReplay turns a screenshot-only report into a local replay packet with logs and steps.",
      "evidenceIds": ["ev-local-replay-packet"]
    }
  ]
}
```

也可以传入本地 Markdown README：

```bash
node packages/launchpack-cli/dist/cli.js compile ./README.md --out ./out/readme-launch
```

## 输出示例

```md
## Demo Post

Before: Browser bug reports often arrive as screenshots without console context.
After: BugReplay turns a screenshot-only report into a local replay packet with logs and steps.
Proof: Records a local replay packet with console logs, network breadcrumbs, and reproduction steps.
Use it when you need to turn a screenshot-only bug report into reproducible steps before launch.

CTA: Open the local demo
```

当输入资料不完整时，review 会提示：

- `missing_evidence`
- `weak_cta`
- `claim_conflict`
- `unsupported_comparison`

特别是对比帖：只有产品卖点证据还不够，必须有竞品或旧流程对比依据，否则 `comparison_post` 不会被批准。

## npm 状态

当前还没有发布 npm 包。未来发布后，才可以使用：

```bash
npx launchpack compile ./examples/bugreplay/product.json --out ./out/bugreplay
```

## License

MIT License. See [LICENSE](./LICENSE).
