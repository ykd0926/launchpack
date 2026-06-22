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

const composition = "src/lib/avatar-explainer-composition.ts";
const packageJson = "package.json";

const rhythmChecks = [
  ["rhythmStep(\"proof-spotlight\"", "six-scene rhythm includes a dedicated proof step"],
  ["\"sf-scene-proof\"", "proof rhythm step has its own scene class"],
  ["\"sf-proof-scene\"", "proof rhythm step has its own scene animation"],
  ["\"sf-proof-caption\"", "proof rhythm step has its own caption animation"],
  ["const proofScene = scenes[3]", "composition maps a visible proof scene"],
  ["const dailyScene = scenes[4]", "daily scene shifts after proof"],
  ["const closeScene = scenes[5]", "close scene shifts after proof"],
  ["const proofAssembly = resolveAssemblyStepByType(video, \"proof\", 3)", "proof scene reads sceneAssemblyPlan"],
];

for (const [expected, note] of rhythmChecks) {
  assertContains(composition, expected, note);
}

const visibleSceneChecks = [
  ["<section class=\"sf-scene sf-scene-proof", "proof scene is rendered as a visible section"],
  ["${buildAssemblyClassName(proofAssembly)}", "proof scene consumes assembly class"],
  ["${buildAssemblyDataAttributes(proofAssembly)}", "proof scene consumes assembly data"],
  ["class=\"sf-proof-stack material-safe-frame\"", "proof scene has distinct proof-stack layout"],
  ["class=\"sf-proof-scan\"", "proof scene has evidence scan motion"],
  ["class=\"typewriter-line single-focus-caption sf-proof-caption\"", "proof scene has its own short caption"],
  ["[data-composition-id=\"avatar-explainer-preview\"] .sf-scene-proof .sf-media", "proof scene has distinct media layout"],
  ["[data-composition-id=\"avatar-explainer-preview\"] .sf-proof-stack", "proof scene CSS exists"],
  ["@keyframes sf-proof-scan", "proof scene semantic scan animation exists"],
];

for (const [expected, note] of visibleSceneChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorJob", "connector job schema in six-scene video composition");
assertNotContains(composition, "attemptSchema", "attempt schema in six-scene video composition");
assertContains(packageJson, '"test:six-scene-video-composition"', "package script");

console.log("six-scene video composition contract verified");
