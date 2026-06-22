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

const homeChecks = [
  ["冷启动素材工坊", "brand name"],
  ["AI分发助手", "brand subtitle"],
  ["产品能力", "design-matched top navigation"],
  ["案例演示", "design-matched demo navigation"],
  ["平台支持", "design-matched platform navigation"],
  ["定价方案", "design-matched pricing navigation"],
  ["帮助中心", "design-matched help navigation"],
  ["免费试用", "design-matched trial action"],
  ["图文、短视频、发布确认一起准备好", "upload-first hero promise"],
  ["上传产品资料，", "option-2 hero headline first line"],
  ["一次生成", "option-2 hero headline second line"],
  ["全平台素材包", "option-2 hero result promise"],
  ["12 个素材", "hero proof count"],
  ["3 个平台", "hero proof platform coverage"],
  ["可预览再发布", "hero proof publish safety"],
  ['data-home-hero-actions="first-screen"', "first-screen action rail"],
  ["小红书图文 / 抖音短视频 / 分发确认", "first-screen output promise"],
  ["平台素材包", "second step"],
  ["HomeIngestPanel", "real homepage ingest component"],
  ["getProject(firstSliceProject.id)", "homepage reads persisted project state"],
  ["sourceImportDrafts", "homepage surfaces pending import drafts"],
  ["home-material-wall", "option-2 material wall"],
  ["homepage-curved-arrow-orange.svg", "design-matched curved arrow between upload and material wall"],
  ["小红书图文", "material wall graphic card"],
  ["抖音短视频", "material wall short-video card"],
  ["对比种草", "material wall comparison card"],
  ["FAQ 常见问题", "material wall FAQ card"],
  ["发布确认", "material wall publish confirmation"],
  ["封面备选", "material wall cover alternatives"],
  ["AI 理解产品", "bottom capability strip"],
  ["多平台适配", "bottom platform adaptation strip"],
  ["一键生成", "bottom generation strip"],
];

const ingestPanelChecks = [
  ['data-home-ingest-panel="source-import"', "homepage ingest DOM marker"],
  ["/sources/import", "source import API call"],
  ["FormData", "file import payload"],
  ["router.refresh()", "refresh after import draft writeback"],
  ["去来源页复核", "review imported materials CTA"],
  ["上传产品资料或粘贴链接", "design-matched upload dropzone"],
  ["支持图片、文档、链接、录屏等多种格式", "design-matched upload format guidance"],
  ["生成我的平台素材包", "direct generated pack CTA"],
  ["支持的平台素材生成", "first-screen platform chip row"],
  ["supportedFormats", "design-matched upload format chips"],
  ["supportedPlatforms", "design-matched platform support chips"],
  ["无需信用卡，免费试用", "customer-facing trial reassurance"],
];

const workbenchChecks = [
  ["素材包工作台", "workbench shell"],
  ["资料", "sidebar data step"],
  ["素材", "sidebar material step"],
  ["分发", "sidebar distribution step"],
  ["素材包已生成", "generated status"],
  ["小红书图文", "Xiaohongshu material card"],
  ["抖音短视频", "Douyin material card"],
  ["对比帖", "comparison material card"],
  ["FAQ承接页", "FAQ material card"],
  ["下一步", "next action rail"],
  ["优先确认小红书图文", "recommended first action"],
  ["去确认", "distribution confirmation CTA"],
  ["查看准备情况", "readiness disclosure"],
];

for (const [expected, note] of homeChecks) {
  assertContains("src/app/page.tsx", expected, note);
}

for (const [expected, note] of ingestPanelChecks) {
  assertContains("src/components/home-ingest-panel.tsx", expected, note);
}

for (const [expected, note] of workbenchChecks) {
  assertContainsAny(
    ["src/app/projects/[projectId]/assets/page.tsx", "src/components/animated-assets-studio.tsx"],
    expected,
    note,
  );
}

assertNotContains("src/app/page.tsx", "claim 台账", "internal claim ledger on the upload page");
assertNotContains("src/app/page.tsx", "真相模型", "internal truth-model language on the upload page");
assertNotContains("src/app/page.tsx", "ProductIntroHyperframe", "old homepage intro iframe below the design mock");
assertNotContains("src/app/page.tsx", "素材包预览（示例）", "old extra pack-preview section below the design mock");
assertNotContains("src/app/page.tsx", "视频脚本", "old extra video-script section below the design mock");
assertNotContains("src/app/page.tsx", "分发执行", "old extra three-step strip below the design mock");
assertNotContains("src/components/home-ingest-panel.tsx", "MVP", "prototype wording on the upload panel");
assertNotContains("src/components/home-ingest-panel.tsx", "当前可解析 URL", "technical parser wording on the upload panel");
assertNotContains("src/components/home-ingest-panel.tsx", "Markdown、HTML、TXT、JSON", "technical format wording on the upload panel");
assertNotContains(
  "src/app/projects/[projectId]/assets/page.tsx",
  "冷启动分发台账",
  "internal ledger language on the workbench",
);
assertNotContains(
  "src/app/projects/[projectId]/assets/page.tsx",
  ">编</span>",
  "internal compiler icon on the workbench",
);

console.log("two-screen flow contract verified");
