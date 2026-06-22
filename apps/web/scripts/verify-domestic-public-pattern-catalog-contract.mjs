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

const collector = "src/lib/china-creative-collector.ts";
const intelligence = "src/lib/china-creative-intelligence.ts";
const packageJson = "package.json";

const collectorChecks = [
  ["interface ChinaCreativePublicPatternCatalogCase", "public pattern catalog case contract"],
  ["const chinaCreativePublicPatternCatalog", "domestic public metadata pattern catalog"],
  ["skincare_spf_texture_public_v1", "skincare SPF public metadata case"],
  ["xiaohongshu_skincare_note_public_v1", "Xiaohongshu skincare public metadata case"],
  ["software_tool_result_first_public_v1", "software tool public metadata case"],
  ["food_beverage_sensory_public_v1", "food beverage public metadata case"],
  ["fashion_lifestyle_fit_public_v1", "fashion lifestyle public metadata case"],
  ["home_lifestyle_before_after_public_v1", "home lifestyle public metadata case"],
  ["knowledge_service_result_preview_public_v1", "knowledge service public metadata case"],
  ["function detectProductPatternType", "product pattern type detector"],
  ["function buildPublicMetadataCatalogCandidateCases", "catalog candidate builder"],
  ["function buildPublicMetadataCatalogAnalysisResults", "catalog analysis builder"],
  ["export interface ChinaCreativeEvidenceLevelCounts", "collector exposes evidence level count contract"],
  ["evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts", "collector summary carries evidence count breakdown"],
  ["publicMetadataCases: ChinaCreativeCandidateCase[]", "collector summary carries public metadata cases"],
  ["authorizedExportCases: ChinaCreativeCandidateCase[]", "collector summary carries authorized export cases"],
  ["function countCandidateEvidenceLevels", "collector counts candidate evidence levels"],
  ['evidenceLevel: "public-metadata"', "catalog uses public metadata evidence level"],
  ["...publicMetadataCandidateCases", "collector merges public metadata candidates"],
  ["...publicMetadataAnalysisResults", "collector merges public metadata analysis results"],
  ["不存储第三方原视频", "catalog keeps raw-video storage guardrail"],
  ["不复制第三方原文案", "catalog keeps copy guardrail"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collector, expected, note);
}

const intelligenceChecks = [
  ["douyin_software_tool_result_seed_v1", "software Douyin seed pattern"],
  ["douyin_food_beverage_sensory_seed_v1", "food Douyin seed pattern"],
  ["douyin_fashion_fit_check_seed_v1", "fashion Douyin seed pattern"],
  ["douyin_home_before_after_seed_v1", "home Douyin seed pattern"],
  ["douyin_knowledge_result_preview_seed_v1", "knowledge Douyin seed pattern"],
  ["function doesCaseCategoryMatchTruth", "category matcher beyond exact equality"],
  ["doesCaseCategoryMatchTruth(creativeCase.category, truth)", "score uses category matcher"],
  ["doesCaseCategoryMatchTruth(selectedCase.category, truth)", "selected reason uses category matcher"],
];

for (const [expected, note] of intelligenceChecks) {
  assertContains(intelligence, expected, note);
}

for (const file of [collector, intelligence]) {
  assertNotContains(file, "connectorSchema", "connector schema in domestic public catalog");
  assertNotContains(file, "attemptSchema", "attempt schema in domestic public catalog");
  assertNotContains(file, "credentialStore", "credential store in domestic public catalog");
  assertNotContains(file, "downloadRawVideo", "raw video download path");
}

assertContains(packageJson, '"test:domestic-public-pattern-catalog"', "package script");

console.log("domestic public pattern catalog contract verified");
