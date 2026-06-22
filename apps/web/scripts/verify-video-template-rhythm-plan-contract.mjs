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

const composition = "src/lib/avatar-explainer-composition.ts";
const packageJson = "package.json";

const rhythmChecks = [
  ["interface TemplateSceneRhythmPlan", "template rhythm plan contract"],
  ["function buildTemplateSceneRhythmPlan", "template rhythm plan compiler"],
  ["templateFamily === \"result-first-demo\"", "software result-first rhythm branch"],
  ["templateFamily === \"sensory-first\"", "food sensory-first rhythm branch"],
  ["templateFamily === \"fit-check\"", "fashion fit-check rhythm branch"],
  ["templateFamily === \"before-after\"", "home before-after rhythm branch"],
  ["templateFamily === \"result-preview\"", "knowledge result-preview rhythm branch"],
  ["single-focus-seeding", "skincare/default rhythm branch"],
  ["sceneRhythmPlan", "composition uses selected rhythm plan"],
  ["data-template-rhythm-plan", "render HTML exposes rhythm plan id"],
  ["data-template-rhythm-label", "render HTML exposes rhythm label"],
  ["data-scene-rhythm-intent", "scene exposes rhythm intent"],
  ["sceneRhythmPlan.steps", "timeline metadata carries rhythm steps"],
  ["rhythmIntent", "timeline scene metadata includes rhythm intent"],
  ["materialLayoutProfile.sceneVisualModes[index]", "scene visual mode still follows template layout profile"],
];

for (const [expected, note] of rhythmChecks) {
  assertContains(composition, expected, note);
}

assertContains(packageJson, '"test:video-template-rhythm-plan"', "package script");

console.log("video template rhythm plan contract verified");
