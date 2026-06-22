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

const intelligence = "src/lib/china-creative-intelligence.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const intelligenceChecks = [
  ["export interface ChinaCreativePatternEvidenceSummary", "evidence summary contract"],
  ['evidenceKind: "china_creative_pattern_evidence_summary"', "stable evidence kind"],
  ["strongestEvidenceLevel", "strongest evidence level"],
  ["candidateCount: number", "candidate count"],
  ["analysisCount: number", "analysis count"],
  ["sourceIds: string[]", "source ids"],
  ["evidenceLevels:", "evidence levels"],
  ["evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts", "evidence level count breakdown"],
  ["evidenceSummary: ChinaCreativePatternEvidenceSummary", "selected pattern carries evidence summary"],
  ["function buildChinaCreativePatternEvidenceSummary", "evidence summary builder"],
  ["evidenceSummary: buildChinaCreativePatternEvidenceSummary", "selector writes evidence summary"],
  ["evidenceLevelCounts: countCandidateEvidenceLevels(candidateCases)", "selector writes evidence level counts"],
  ["collectorSignals.candidateCases", "evidence is derived from collector candidates"],
  ["collectorSignals.analysisResults", "evidence is derived from collector analysis"],
];

for (const [expected, note] of intelligenceChecks) {
  assertContains(intelligence, expected, note);
}

const renderChecks = [
  ["domesticCreativePattern: AvatarExplainerVideo[\"renderPackage\"][\"domesticCreativePattern\"]", "render artifact manifest carries selected domestic pattern"],
  ["domesticCreativePattern: {", "render fingerprint includes domestic pattern"],
  ["evidenceSummary: video.renderPackage.domesticCreativePattern.evidenceSummary", "render fingerprint includes domestic evidence summary"],
  ["domesticCreativePattern: video.renderPackage.domesticCreativePattern", "render manifest writes domestic pattern"],
];

for (const [expected, note] of renderChecks) {
  assertContains(renderManifest, expected, note);
}

for (const file of [intelligence, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in domestic evidence bridge");
  assertNotContains(file, "attemptSchema", "attempt schema in domestic evidence bridge");
  assertNotContains(file, "credentialStore", "credential store in domestic evidence bridge");
}

assertContains(packageJson, '"test:domestic-pattern-evidence"', "package script");

console.log("domestic pattern evidence contract verified");
