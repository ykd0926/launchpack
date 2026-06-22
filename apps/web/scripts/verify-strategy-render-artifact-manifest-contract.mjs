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
    throw new Error(`${file} should not introduce ${note}: ${unexpected}`);
  }
}

const renderManifestLib = "src/lib/video-render-artifact-manifest.ts";
const videoRenderRoute = "src/app/api/projects/[projectId]/video-render/route.ts";
const packageJson = "package.json";

const manifestChecks = [
  ["strategyVideoStructure: AvatarExplainerVideo[\"renderPackage\"][\"strategyVideoStructure\"]", "render artifact manifest carries strategy video structure"],
  ["strategyVideoStructure: video.renderPackage.strategyVideoStructure", "render fingerprint payload includes strategy video structure"],
  ["strategyStructureId: video.renderPackage.strategyVideoStructure.structureId", "render fingerprint has stable strategy structure id"],
  ["sceneBlueprints: video.renderPackage.strategyVideoStructure.sceneBlueprints.map", "render fingerprint includes scene blueprint intent"],
  ["strategyVideoStructure: video.renderPackage.strategyVideoStructure", "render artifact manifest writes strategy video structure"],
];

for (const [expected, note] of manifestChecks) {
  assertContains(renderManifestLib, expected, note);
}

const routeChecks = [
  ["strategyVideoStructure: video.renderPackage.strategyVideoStructure", "renderer manifest includes strategy video structure"],
  ["window.__AI_COLD_START_STRATEGY_VIDEO_STRUCTURE", "render HTML exposes strategy video structure"],
  ["data-strategy-video-structure", "render document carries strategy structure marker"],
  ["strategyVideoStructureSummary", "render response carries strategy structure summary"],
  ["sceneBlueprintCount: video.renderPackage.strategyVideoStructure.sceneBlueprints.length", "render response reports scene blueprint count"],
  ["strategyStructureId: video.renderPackage.strategyVideoStructure.structureId", "render response reports strategy structure id"],
  ["status: \"needs_render_confirmation\",\n        templateRenderSpecSummary: preflightTemplateRenderSpecSummary,\n        strategyVideoStructureSummary: preflightStrategyVideoStructureSummary,", "render confirmation gate returns strategy structure summary"],
];

for (const [expected, note] of routeChecks) {
  assertContains(videoRenderRoute, expected, note);
}

for (const file of [renderManifestLib, videoRenderRoute]) {
  assertNotContains(file, "connectorSchema", "connector schema in strategy render artifact manifest");
  assertNotContains(file, "attemptSchema", "attempt schema in strategy render artifact manifest");
  assertNotContains(file, "credentialStore", "credential store in strategy render artifact manifest");
}

assertContains(packageJson, '"test:strategy-render-artifact-manifest"', "package script");

console.log("strategy render artifact manifest contract verified");
