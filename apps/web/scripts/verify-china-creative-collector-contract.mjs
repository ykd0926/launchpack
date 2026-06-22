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

const collectorFile = "src/lib/china-creative-collector.ts";

const collectorChecks = [
  ["export interface ChinaCreativeCollectionSource", "collection source contract"],
  ["export interface ChinaCreativeCollectionRun", "collection run contract"],
  ["export interface ChinaCreativeCandidateCase", "candidate case contract"],
  ["export interface ChinaCreativeAnalysisResult", "analysis result contract"],
  ["chinaCreativeCollectionSources", "built-in source registry"],
  ["douyin-trend-manual-public", "Douyin public trend source"],
  ["xiaohongshu-trend-manual-public", "Xiaohongshu public trend source"],
  ["collectChinaCreativeCandidates", "candidate collection function"],
  ["buildChinaCreativeCollectorSummary", "asset-page summary function"],
  ["noLoginRequired", "no-login guardrail"],
  ["metadataOnly", "metadata-only guardrail"],
  ["noBulkVideoDownload", "no bulk video download guardrail"],
  ["不绕过平台反爬", "anti-scrape bypass guardrail"],
  ["不下载原视频", "no raw video download guardrail"],
  ["candidateCases", "candidate case output"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collectorFile, expected, note);
}

const intelligenceChecks = [
  ["collectChinaCreativeCandidates", "creative intelligence consumes collector signals"],
  ["collectorSignals", "collector signal merge point"],
];

for (const [expected, note] of intelligenceChecks) {
  assertContains("src/lib/china-creative-intelligence.ts", expected, note);
}

const assetsPageChecks = [
  ["buildChinaCreativeCollectorSummary", "assets page builds collector summary"],
  ['data-china-creative-collector="assets"', "assets page renders collector panel"],
  ["自动采集国内爆款案例", "collector panel heading"],
  ["采集候选", "candidate count label"],
  ["无登录", "no-login UI label"],
  ["不下载原视频", "no raw video UI label"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

console.log("china creative collector contract verified");
