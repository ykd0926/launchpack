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

const effectLayerChecks = [
  ["function buildTemplateFamilyEffectOverlay", "template-family effect overlay builder"],
  ["templateFamilyEffect", "timeline metadata carries selected family effect"],
  ["data-template-family-effect", "composition exposes selected family effect"],
  ["template-family-effect-layer", "shared effect layer shell"],
  ["result-cursor-path", "software result-first cursor/highlight effect"],
  ["sensory-burst-lines", "food sensory burst effect"],
  ["fit-check-snap-grid", "fashion fit-check snap grid effect"],
  ["before-after-split-handle", "home before/after split handle effect"],
  ["result-preview-step-stack", "knowledge service step-stack effect"],
  ["seeding-focus-pulse", "skincare seeding focus pulse effect"],
  ["@keyframes result-cursor-scan", "software effect animation"],
  ["@keyframes sensory-burst-pop", "food effect animation"],
  ["@keyframes fit-check-grid-snap", "fashion effect animation"],
  ["@keyframes before-after-handle-swipe", "home effect animation"],
  ["@keyframes result-preview-step-pop", "knowledge effect animation"],
  ["@keyframes seeding-focus-pulse", "skincare effect animation"],
];

for (const [expected, note] of effectLayerChecks) {
  assertContains(composition, expected, note);
}

assertContains(packageJson, '"test:template-family-effect-layer"', "package script");

console.log("template family effect layer contract verified");
