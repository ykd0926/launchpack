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

const materialPlan = "src/lib/product-material-generation-plan.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const packageJson = "package.json";

const materialPlanChecks = [
  ["export interface ProductMaterialRoutingGuidance", "routing guidance type"],
  ["routingGuidance: ProductMaterialRoutingGuidance", "candidate carries routing guidance"],
  ["function buildMaterialRoutingGuidance", "routing guidance builder"],
  ["productType", "guidance product type"],
  ["productTypeLabel", "guidance product type label"],
  ["templateFamily", "guidance template family"],
  ["templateSlotId", "guidance video template slot id"],
  ["templateSlotLabel", "guidance video template slot label"],
  ["templateMoment", "guidance template moment"],
  ["platformFit", "guidance platform fit"],
  ["distributionUse", "guidance distribution use"],
  ["sourceImageUse", "guidance source image use"],
  ["recipe.visualRole", "guidance uses recipe visual role"],
  ["route.douyinVideoTemplate.templateFamily", "guidance uses selected video template"],
  ["route.xiaohongshuTemplate.label", "guidance uses selected xiaohongshu template"],
];

for (const [expected, note] of materialPlanChecks) {
  assertContains(materialPlan, expected, note);
}

const launchPlanChecks = [
  ["routingGuidance", "launch plan carries candidate routing guidance"],
  ["platformFit", "creative routing report material platform fit"],
  ["templateMoment", "creative routing report material template moment"],
  ["distributionUse", "creative routing report material distribution use"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

for (const file of [materialPlan, launchPlan]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "connector job", "connector job copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertContains(packageJson, "\"test:material-routing-guidance\"", "package script");

console.log("material routing guidance contract verified");
