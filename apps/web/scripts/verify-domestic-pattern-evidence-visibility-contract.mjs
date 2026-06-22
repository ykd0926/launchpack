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

const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const assetPageChecks = [
  ['data-domestic-pattern-evidence="assets"', "assets page exposes domestic pattern evidence panel"],
  ["douyinCreativePattern.evidenceSummary.strongestEvidenceLevel", "assets page shows Douyin evidence level"],
  ["douyinCreativePattern.evidenceSummary.candidateCount", "assets page shows Douyin candidate count"],
  ["douyinCreativePattern.evidenceSummary.analysisCount", "assets page shows Douyin analysis count"],
  ['douyinCreativePattern.evidenceSummary.evidenceLevelCounts["public-metadata"]', "assets page shows Douyin public metadata count"],
  ['douyinCreativePattern.evidenceSummary.evidenceLevelCounts["authorized-export"]', "assets page shows Douyin authorized export count"],
  ["douyinCreativePattern.evidenceSummary.isSeedOnly", "assets page warns when Douyin pattern is seed-only"],
  ["xiaohongshuCreativePattern.evidenceSummary.strongestEvidenceLevel", "assets page shows Xiaohongshu evidence level"],
  ["xiaohongshuCreativePattern.evidenceSummary.candidateCount", "assets page shows Xiaohongshu candidate count"],
  ['xiaohongshuCreativePattern.evidenceSummary.evidenceLevelCounts["public-metadata"]', "assets page shows Xiaohongshu public metadata count"],
  ["xiaohongshuCreativePattern.evidenceSummary.sourceIds.slice", "assets page shows evidence source ids"],
  ["collectorSummary.evidenceLevelCounts", "assets page reads collector evidence breakdown"],
  ['data-domestic-public-metadata-count="assets"', "assets page exposes public metadata count marker"],
  ['data-domestic-public-metadata-cases="assets"', "assets page exposes public metadata case list"],
  ["collectorSummary.publicMetadataCases.length", "assets page shows public metadata case total"],
];

for (const [expected, note] of assetPageChecks) {
  assertContains(assetsPage, expected, note);
}

const videoPackageChecks = [
  ["function summarizeDomesticCreativePattern", "video package domestic pattern summary helper"],
  ["domesticCreativePatternSummary", "video package summary carries domestic pattern summary"],
  ["evidenceSummary: pattern.evidenceSummary", "video package summary includes evidence summary"],
  ["data-domestic-evidence-level", "standalone package renders evidence level marker"],
  ["data-domestic-public-metadata-count", "standalone package renders public metadata count marker"],
  ["data-domestic-authorized-export-count", "standalone package renders authorized export count marker"],
  ["domesticCreativePatternSummary.evidenceSummary.strongestEvidenceLevel", "standalone package renders strongest evidence level"],
  ["domesticCreativePatternSummary.evidenceSummary.candidateCount", "standalone package renders candidate count"],
  ["domesticCreativePatternSummary.evidenceSummary.analysisCount", "standalone package renders analysis count"],
  ["domesticEvidenceBreakdown", "video package carries evidence breakdown"],
  ["Evidence Mix", "standalone package renders evidence mix"],
];

for (const [expected, note] of videoPackageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

for (const file of [assetsPage, videoPackageRoute]) {
  assertNotContains(file, "connectorSchema", "connector schema in domestic evidence visibility");
  assertNotContains(file, "attemptSchema", "attempt schema in domestic evidence visibility");
  assertNotContains(file, "credentialStore", "credential store in domestic evidence visibility");
}

assertContains(packageJson, '"test:domestic-pattern-evidence-visibility"', "package script");

console.log("domestic pattern evidence visibility contract verified");
