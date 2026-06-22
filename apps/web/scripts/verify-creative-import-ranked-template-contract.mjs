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

const truth = "src/lib/derived-product-truth.ts";
const collector = "src/lib/china-creative-collector.ts";
const intelligence = "src/lib/china-creative-intelligence.ts";
const packageJson = "package.json";

const truthChecks = [
  ["import type { ChinaCreativeAnalysisResult, ChinaCreativeCandidateCase }", "truth imports existing collector case types"],
  ["creativeImportCandidateCases: ChinaCreativeCandidateCase[]", "truth exposes imported creative candidate cases"],
  ["creativeImportAnalysisResults: ChinaCreativeAnalysisResult[]", "truth exposes imported analysis results"],
  ["function buildCreativeImportCandidateCases", "truth derives imported candidate cases"],
  ["function buildCreativeImportAnalysisResults", "truth derives imported analysis results"],
  ["creativeImportCandidateCases,", "truth returns candidate cases"],
  ["creativeImportAnalysisResults,", "truth returns analysis results"],
];

for (const [expected, note] of truthChecks) {
  assertContains(truth, expected, note);
}

const collectorChecks = [
  ["function buildImportedCreativeCandidateCases", "collector consumes persisted import candidates"],
  ["function buildImportedCreativeAnalysisResults", "collector consumes persisted import analysis"],
  ["function rankChinaCreativeCandidateCases", "collector ranks candidate cases by evidence level"],
  ["function uniqueCandidateCases", "collector dedupes seed and imported cases"],
  ["truth.creativeImportCandidateCases", "collector reads imported candidate cases"],
  ["truth.creativeImportAnalysisResults", "collector reads imported analysis results"],
  ["evidenceLevel: \"authorized-export\"", "collector preserves authorized export level"],
  ["...publicMetadataCandidateCases, ...importedCandidateCases", "collector keeps imported candidates after public metadata candidates"],
  ["candidateCases: rankChinaCreativeCandidateCases", "collector returns evidence-ranked candidates"],
  ["analysisResults: [...analysisResults, ...publicMetadataAnalysisResults, ...importedAnalysisResults]", "collector returns public metadata and imported analysis results"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collector, expected, note);
}

const intelligenceChecks = [
  ["function selectEvidenceDominantCandidate", "intelligence selects strongest evidence case"],
  ["function buildEvidenceBackedSelectedPattern", "intelligence can build selected pattern from imported evidence"],
  ["const dominantEvidenceCase = selectEvidenceDominantCandidate", "selector reads dominant evidence candidate"],
  ["if (dominantEvidenceCase && rankEvidenceLevel(dominantEvidenceCase.evidenceLevel) > rankEvidenceLevel(\"seed\"))", "stronger evidence overrides seed pattern"],
  ["caseId: dominantEvidenceCase.id", "selected pattern case id reflects imported evidence"],
  ["videoTimelinePattern: {", "selected pattern rewrites video timeline"],
  ["firstThreeSeconds: dominantAnalysis?.hookObservation", "imported analysis controls opening hook"],
  ["visualPattern: {", "selected pattern rewrites visual motion cue"],
  ["motionCue: dominantAnalysis?.visualObservation", "imported analysis controls motion cue"],
];

for (const [expected, note] of intelligenceChecks) {
  assertContains(intelligence, expected, note);
}

for (const file of [truth, collector, intelligence]) {
  assertNotContains(file, "connectorSchema", "connector schema in creative import ranked template flow");
  assertNotContains(file, "attemptSchema", "attempt schema in creative import ranked template flow");
  assertNotContains(file, "credentialStore", "credential store in creative import ranked template flow");
}

assertContains(packageJson, '"test:creative-import-ranked-template"', "package script");

console.log("creative import ranked template contract verified");
