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
const packageJson = "package.json";

const launchPlanChecks = [
  ["creativeRoutingReport", "creative routing report on launch plan"],
  ["reportKind: \"product_type_material_video_routing\"", "routing report kind"],
  ["buildCreativeRoutingReport", "routing report builder"],
  ["productType", "product type in routing report"],
  ["productTypeLabel", "product type label in routing report"],
  ["diagnosisSignals", "diagnosis signals in routing report"],
  ["sourceDigest", "source digest in routing report"],
  ["materialRouting", "material routing block"],
  ["recipeCoverage", "material recipe coverage"],
  ["referenceImageCount", "reference image usage count"],
  ["videoShotType", "video-ready shot type mapping"],
  ["videoRouting", "video routing block"],
  ["templateFamily", "template family mapping"],
  ["whyItFits", "template fit rationale"],
  ["materialSlotCoverage", "video material slot coverage"],
  ["sceneAssemblyCoverage", "scene assembly coverage"],
  ["distributionRouting", "distribution routing block"],
  ["submittedFirstRunbook", "submitted-first handoff retained"],
  ["channels", "platform channels in routing report"],
  ["nextRoutingDecision", "next routing decision"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

for (const file of [launchPlan]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "connector job", "connector job copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertContains(packageJson, "\"test:creative-routing-report\"", "package script");

console.log("creative routing report contract verified");
