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

const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const videoStructureChecks = [
  ["export interface AvatarExplainerStrategyVideoStructure", "strategy video structure interface"],
  ['structureKind: "strategy_video_structure"', "structure kind marker"],
  ["sceneBlueprints: AvatarExplainerStrategySceneBlueprint[]", "per-scene storyboard blueprints"],
  ["function buildStrategyVideoStructure", "strategy structure builder"],
  ["openingVisualRule", "opening visual rule"],
  ["primaryMaterialRule", "primary material rule"],
  ["textDensityRule", "text density rule"],
  ["storyboardRole", "per-scene storyboard role"],
  ["materialEmphasis", "per-scene material emphasis"],
  ["motionIntent", "per-scene motion intent"],
  ["strategyVideoStructure: AvatarExplainerStrategyVideoStructure", "render package carries strategy video structure"],
  ["const strategyVideoStructure = buildStrategyVideoStructure", "builder runs before composition handoff"],
  ["strategyVideoStructure,", "render package writes strategy structure"],
];

for (const [expected, note] of videoStructureChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["const strategyVideoStructure = video.renderPackage.strategyVideoStructure", "composition reads strategy video structure"],
  ["function resolveStrategySceneBlueprint", "composition resolves scene blueprint"],
  ["data-strategy-video-structure", "root exposes strategy structure id"],
  ["data-strategy-opening-visual-rule", "root exposes opening rule"],
  ["data-strategy-primary-material-rule", "root exposes primary material rule"],
  ["strategyVideoStructure,", "timeline metadata carries structure"],
  ["strategySceneBlueprints", "timeline metadata carries scene blueprints"],
  ["data-strategy-storyboard-role", "scene exposes storyboard role"],
  ["data-strategy-material-emphasis", "scene exposes material emphasis"],
  ["data-strategy-motion-intent", "scene exposes strategy motion intent"],
  ["${buildStrategySceneDataAttributes(hookBlueprint)}", "hook scene consumes strategy blueprint"],
  ["${buildStrategySceneDataAttributes(closeBlueprint)}", "close scene consumes strategy blueprint"],
  ["strategy-structure-${escapeHtml(toCssToken(strategyVideoStructure.structureId))}", "canvas consumes structure class"],
  [".strategy-emphasis-dominant-material .sf-media", "dominant material structure treatment"],
  [".strategy-storyboard-proof-stack .sf-proof-stack", "proof-stack structure treatment"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const packageChecks = [
  ["strategyVideoStructure: video.renderPackage.strategyVideoStructure", "standalone manifest includes strategy structure"],
  ["data-strategy-video-structure", "standalone package exposes structure marker"],
  ["video.renderPackage.strategyVideoStructure.structureId", "package summary reads structure id"],
  ["video.renderPackage.strategyVideoStructure.openingVisualRule", "package renders opening rule"],
  ["video.renderPackage.strategyVideoStructure.primaryMaterialRule", "package renders material rule"],
];

for (const [expected, note] of packageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

for (const file of [avatarVideo, composition, videoPackageRoute]) {
  assertNotContains(file, "connectorSchema", "connector schema in strategy structure");
  assertNotContains(file, "attemptSchema", "attempt schema in strategy structure");
  assertNotContains(file, "credentialStore", "credential store in strategy structure");
}

assertContains(packageJson, '"test:strategy-video-structure"', "package script");

console.log("strategy video structure contract verified");
