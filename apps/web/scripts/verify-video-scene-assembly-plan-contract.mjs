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

const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const readinessModel = "src/lib/export-video-readiness.ts";
const readinessCard = "src/components/export-video-readiness-card.tsx";
const packageJson = "package.json";

const avatarChecks = [
  ["export interface AvatarExplainerSceneAssemblyStep", "scene assembly step contract"],
  ["sceneAssemblyPlan: AvatarExplainerSceneAssemblyStep[]", "render package carries assembly plan"],
  ["function buildSceneAssemblyPlan", "scene assembly compiler"],
  ["chooseMaterialBindingForScene", "scene-to-material role selection"],
  ["templateMoment", "viral template moment field"],
  ["materialRole", "scene material role field"],
  ["materialPublicPath", "scene selected material path"],
  ["sourceType", "scene material source priority"],
  ["shotType", "scene video shot type"],
  ["editCue", "scene edit cue"],
  ["semanticMotion", "scene semantic motion intent"],
  ["attentionTarget", "scene attention target"],
  ["safeZone", "scene safe-zone guidance"],
  ["sceneAssemblyPlan,", "compiled video passes assembly plan downstream"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["sceneAssemblyPlan: video.renderPackage.sceneAssemblyPlan", "composition timeline includes scene assembly plan"],
  ["data-scene-assembly-count", "composition exposes assembly count"],
  ["data-scene-assembly-source", "composition exposes assembly source mix"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const readinessChecks = [
  ["sceneAssemblyCount", "readiness summary exposes scene assembly count"],
  ["sceneAssemblyReadinessLabel", "readiness summary exposes scene assembly label"],
  ["video.renderPackage.sceneAssemblyPlan", "readiness model reads assembly plan"],
  ["场景装配", "readiness items include scene assembly"],
];

for (const [expected, note] of readinessChecks) {
  assertContains(readinessModel, expected, note);
}

const cardChecks = [
  ["data-scene-assembly-count", "readiness card exposes assembly count"],
  ["summary.sceneAssemblyReadinessLabel", "readiness card shows assembly label"],
  ["场景装配", "readiness card names scene assembly"],
];

for (const [expected, note] of cardChecks) {
  assertContains(readinessCard, expected, note);
}

for (const file of [avatarVideo, composition, readinessModel, readinessCard]) {
  assertNotContains(file, "connectorJob", "connector job schema in video assembly");
  assertNotContains(file, "attemptSchema", "attempt schema in video assembly");
  assertNotContains(file, "publishReceipt", "publish receipt schema in video assembly");
}

assertContains(packageJson, '"test:video-scene-assembly-plan"', "package script");

console.log("video scene assembly plan contract verified");
