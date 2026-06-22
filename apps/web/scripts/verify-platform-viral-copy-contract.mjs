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

const viralCopyFile = "src/lib/platform-viral-copy.ts";

const copyCompilerChecks = [
  ["export interface XiaohongshuViralCopy", "Xiaohongshu fixed copy output"],
  ["export interface DouyinViralScript", "Douyin fixed script output"],
  ["buildXiaohongshuViralCopy", "Xiaohongshu copy compiler"],
  ["buildDouyinViralScript", "Douyin script compiler"],
  ["buildPlatformViralTags", "platform tag compiler"],
  ["buildAudienceReadySceneBeats", "consumer-facing Douyin scene beat compiler"],
  ["pickDistinctProofLine", "distinct proof line selector"],
  ["buildSourceBackedClaimGuard", "source-backed claim guard"],
  ["sourceBackedClaimGuard", "claim guard instance used by copy compiler"],
  ["sanitizeUnsupportedClaim", "unsupported sensitive claim sanitizer"],
  ["sensitiveClaimPatterns", "sensitive claim pattern registry"],
  ["用户可见文案", "customer-facing copy boundary"],
  ["口语化", "conversational copy rule"],
  ["收藏", "Xiaohongshu soft CTA"],
  ["产品真相层", "compiler provenance comment"],
];

for (const [expected, note] of copyCompilerChecks) {
  assertContains(viralCopyFile, expected, note);
}

const previewChecks = [
  ["buildXiaohongshuViralCopy", "preview uses Xiaohongshu viral copy compiler"],
  ["buildDouyinViralScript", "preview uses Douyin script compiler"],
  ["buildPlatformViralTags", "preview uses viral tag compiler"],
];

for (const [expected, note] of previewChecks) {
  assertContains("src/lib/platform-material-preview.ts", expected, note);
}

const exportChecks = [
  ["copyTextLines", "export page derives phone preview from optimized copy text"],
  ["materialPreview.copyText", "export page uses optimized copy for publish draft"],
];

for (const [expected, note] of exportChecks) {
  assertContains("src/app/projects/[projectId]/export/page.tsx", expected, note);
}

const stageChecks = [
  ["viralGraphicTitle", "export phone preview renders optimized title"],
  ["viralGraphicBody", "export phone preview renders optimized body"],
  ["customerFacingBadge", "export phone preview uses customer-facing badge"],
];

for (const [expected, note] of stageChecks) {
  assertContains("src/components/export-material-preview-stage.tsx", expected, note);
}

assertContains(
  "src/lib/avatar-explainer-video.ts",
  "buildDouyinViralScript",
  "avatar explainer video uses Douyin viral script",
);

assertNotContains(viralCopyFile, "帮我写文案", "generic writing-tool language");
assertNotContains(viralCopyFile, "万能文案生成器", "generic copy generator positioning");
assertNotContains(viralCopyFile, "先说结论：", "internal opening label in customer-facing copy");
assertNotContains(viralCopyFile, "`痛点：", "internal pain-point label in customer-facing copy");
assertNotContains(viralCopyFile, "`场景：", "internal scenario label in customer-facing copy");
assertNotContains(viralCopyFile, "`证据：", "internal proof label in customer-facing copy");
assertNotContains(viralCopyFile, "`避坑：", "internal avoid-pit label in customer-facing copy");
assertNotContains(viralCopyFile, "…", "visible ellipsis truncation in copy compiler");
assertNotContains(viralCopyFile, "资料里", "source-material wording in customer-facing copy");
assertNotContains(viralCopyFile, "资料依据", "source-material proof label in customer-facing copy");
assertNotContains(viralCopyFile, "发布前复核", "operator review wording in customer-facing copy");
assertNotContains(viralCopyFile, "只写能被资料支持", "operator compliance wording in customer-facing copy");
assertNotContains(viralCopyFile, "再补一句资料", "operator script wording in Douyin copy");
assertNotContains(viralCopyFile, "导入案例", "import-analysis wording in customer-facing copy");
assertNotContains(viralCopyFile, "第三方文案", "producer-side copy comparison wording");
assertNotContains(viralCopyFile, "导入案例提示", "creator-side creative import explanation in Douyin copy");
assertNotContains(viralCopyFile, "主素材占画面", "editing-instruction wording in Douyin copy");
assertNotContains(viralCopyFile, "让讲解跟上", "producer narration direction in Douyin copy");
assertNotContains(viralCopyFile, "关键卖点用打字机字幕", "editing label in Douyin copy");
assertNotContains(viralCopyFile, "再带到成分和使用感亮点", "internal proof beat label in Douyin copy");
assertNotContains("src/lib/platform-material-preview.ts", "…", "visible ellipsis truncation in preview compiler");
assertNotContains("src/lib/platform-material-preview.ts", "`CTA：", "internal CTA label in customer-facing copy text");
assertNotContains(
  "src/components/export-material-preview-stage.tsx",
  "materialPreview.graphicCards[0]?.proofLabel",
  "internal proof label in final phone preview",
);

assertNotContains(viralCopyFile, 'coverTitle: "清爽高倍防晒\\n通勤不怕闷"', "hard-coded sensitive sunscreen cover claim");
assertNotContains(viralCopyFile, 'title: "清爽高倍防晒"', "hard-coded sensitive sunscreen card claim");
assertNotContains(viralCopyFile, 'title: "玻尿酸保湿"', "hard-coded ingredient card claim");

console.log("platform viral copy contract verified");
