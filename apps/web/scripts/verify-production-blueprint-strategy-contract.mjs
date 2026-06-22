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

const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const statusRail = "src/components/launch-compilation-status-rail.tsx";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const launchPlanChecks = [
  ["creativeStrategy: ReturnType<typeof buildProductCreativeAiAnalysis>[\"route\"][\"creativeStrategy\"]", "blueprint product analysis carries strategy"],
  ["strategyId: string", "material jobs and video assembly expose strategy id"],
  ["visualHookPattern: string", "video assembly exposes hook pattern"],
  ["videoRhythmPattern: string", "video assembly exposes rhythm pattern"],
  ["creativeStrategy: analysis.route.creativeStrategy", "blueprint writes route strategy"],
  ["strategyId: candidate.creativeStrategy.strategyId", "material job writes candidate strategy id"],
  ["strategyId: avatarExplainerVideo.renderPackage.creativeStrategy.strategyId", "video assembly writes render package strategy"],
  ["visualHookPattern: avatarExplainerVideo.renderPackage.creativeStrategy.visualHookPattern", "video assembly writes hook pattern"],
  ["videoRhythmPattern: avatarExplainerVideo.renderPackage.creativeStrategy.videoRhythmPattern", "video assembly writes rhythm pattern"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const statusRailChecks = [
  ["data-blueprint-creative-strategy", "status rail exposes strategy marker"],
  ["blueprint.productAnalysis.creativeStrategy.strategyId", "status rail reads strategy id"],
  ["blueprint.productAnalysis.creativeStrategy.visualHookPattern", "status rail reads visual hook"],
  ["blueprint.videoAssembly.videoRhythmPattern", "status rail reads video rhythm"],
];

for (const [expected, note] of statusRailChecks) {
  assertContains(statusRail, expected, note);
}

const videoPackageChecks = [
  ["strategyId: productionBlueprint.productAnalysis.creativeStrategy.strategyId", "video package summary includes strategy id"],
  ["visualHookPattern: productionBlueprint.videoAssembly.visualHookPattern", "video package summary includes hook pattern"],
  ["videoRhythmPattern: productionBlueprint.videoAssembly.videoRhythmPattern", "video package summary includes rhythm pattern"],
  ["data-production-blueprint-strategy", "standalone package exposes strategy data marker"],
  ["productionBlueprintSummary.strategyId", "standalone package renders strategy id"],
  ["productionBlueprintSummary.visualHookPattern", "standalone package renders hook pattern"],
  ["productionBlueprintSummary.videoRhythmPattern", "standalone package renders rhythm pattern"],
];

for (const [expected, note] of videoPackageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

for (const file of [launchPlan, statusRail, videoPackageRoute]) {
  assertNotContains(file, "connectorSchema", "connector schema in blueprint strategy");
  assertNotContains(file, "attemptSchema", "attempt schema in blueprint strategy");
  assertNotContains(file, "credentialStore", "credential store in blueprint strategy");
}

assertContains(packageJson, "\"test:production-blueprint-strategy\"", "package script");

console.log("production blueprint strategy contract verified");
