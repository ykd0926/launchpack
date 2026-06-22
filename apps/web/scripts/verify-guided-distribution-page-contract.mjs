import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertContainsAny(files, expected, note) {
  const matched = files.some((file) => read(file).includes(expected));

  if (!matched) {
    throw new Error(`${files.join(", ")} are missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not expose ${note}: ${unexpected}`);
  }
}

const exportPageChecks = [
  ["冷启动素材工坊", "distribution page brand"],
  ["小红书 / 抖音 一键生成", "distribution page subtitle"],
  ["产品资料", "top flow first step"],
  ["素材预览", "top flow active step"],
  ["分发", "top flow final step"],
  ["微调文案", "light edit affordance"],
  ["小红书图文", "graphic tab"],
  ["抖音视频", "video tab"],
  ["产品信息已整理", "readiness card one"],
  ["内容可预览", "readiness card two"],
  ["分发待确认", "readiness card three"],
];

for (const [expected, note] of exportPageChecks) {
  assertContainsAny(
    ["src/app/projects/[projectId]/export/page.tsx", "src/components/export-material-preview-stage.tsx"],
    expected,
    note,
  );
}

assertContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "ExportVideoHandoffActions",
  "Douyin video handoff component",
);
assertContains(
  "src/app/projects/[projectId]/export/page.tsx",
  'data-export-platform-handoff="douyin-video"',
  "Douyin video handoff marker",
);
assertContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "抖音讲解视频已准备",
  "Douyin video handoff title",
);
assertContains(
  "src/components/export-video-handoff-actions.tsx",
  "复制视频脚本",
  "copy video script action",
);
assertContains(
  "src/components/export-video-handoff-actions.tsx",
  "查看视频成片",
  "view video preview action",
);

assertContains(
  "src/components/export-publish-actions.tsx",
  "publishReceipt",
  "existing feedback receipt reuse",
);
assertContains(
  "src/components/export-publish-actions.tsx",
  "复制图文素材",
  "copy material action",
);
assertContains(
  "src/components/export-publish-actions.tsx",
  "打开小红书发布页",
  "assisted publish action",
);
assertContains(
  "src/components/export-publish-actions.tsx",
  "同步渠道回执",
  "result writeback entry",
);
assertContains(
  "src/components/export-publish-actions.tsx",
  "eventType: \"submitted\"",
  "submitted event writeback",
);

assertNotContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "冷启动素材编译器",
  "internal compiler brand on simplified distribution page",
);
assertNotContains(
  "src/app/projects/[projectId]/export/page.tsx",
  ">编</span>",
  "internal compiler icon on simplified distribution page",
);
assertNotContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "connector schema",
  "internal connector schema language on distribution page",
);
assertNotContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "JSON 预览",
  "technical JSON preview on simplified distribution page",
);

console.log("guided distribution page contract verified");
