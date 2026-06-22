import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  const fullPath = join(root, path);

  if (!existsSync(fullPath)) {
    throw new Error(`${path} does not exist`);
  }

  return readFileSync(fullPath, "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const sourceEditorChecks = [
  ['data-source-review-fast-lane="draft-review"', "fast-lane review marker"],
  ["资料确认", "plain-language fast-lane title"],
  ["确认资料，生成素材包", "draft-aware primary action"],
  ["生成平台素材包", "no-draft primary action"],
  ["已确认资料", "confirmed material count"],
  ["待确认资料", "pending material count"],
  ["小红书图文 + 抖音视频", "platform output promise"],
  ["saveSources", "shared source persistence path"],
  ["applyImportDraftsToPayload", "drafts are merged before persistence"],
  ["redirectToAssets", "explicit route option after save"],
  ["router.push(`/projects/${project.id}/assets`)", "workbench transition after saved sources"],
  ["pendingImportDraftEntries.length", "draft-aware UI state"],
  ["确认全部资料", "manual apply-all control remains available"],
];

for (const [expected, note] of sourceEditorChecks) {
  assertContains("src/components/source-editor.tsx", expected, note);
}

const projectFrameChecks = [
  ["冷启动素材工坊", "customer-facing product brand"],
  ["AI分发助手", "customer-facing product subtitle"],
  ["产品分析", "customer-facing analysis navigation"],
  ["素材检查", "customer-facing review navigation"],
  ["分发确认", "customer-facing export navigation"],
  ["结果反馈", "customer-facing feedback navigation"],
  ["发布准备", "customer-facing readiness card"],
  ["资料依据", "customer-facing proof wording"],
];

for (const [expected, note] of projectFrameChecks) {
  assertContains("src/components/project-frame.tsx", expected, note);
}

assertNotContains(
  "src/components/source-editor.tsx",
  "真相模型",
  "internal truth-model language on the source page",
);

assertNotContains(
  "src/components/source-editor.tsx",
  "ingest 输入",
  "internal ingest wording on the source page",
);

assertNotContains(
  "src/components/source-editor.tsx",
  "待审核导入队列",
  "internal import queue wording on the source page",
);

assertNotContains(
  "src/components/project-frame.tsx",
  "真相模型",
  "internal truth-model language in the project frame",
);

assertNotContains(
  "src/components/project-frame.tsx",
  "真相层",
  "internal truth-layer language in the project frame",
);

assertNotContains(
  "src/components/project-frame.tsx",
  "导出闸门",
  "internal export-gate language in the project frame",
);

assertNotContains(
  "src/components/project-frame.tsx",
  "冷启动分发台账",
  "internal ledger brand in the project frame",
);

assertNotContains(
  "src/components/project-frame.tsx",
  "仅草稿",
  "draft-only status wording in the project frame",
);

assertNotContains(
  "src/components/source-editor.tsx",
  "直接生成文案",
  "generic writing-tool language",
);

console.log("source review fast lane contract verified");
