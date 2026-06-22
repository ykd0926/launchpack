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

const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const firstSliceProject = "src/lib/first-slice-project.ts";
const packageJson = "package.json";

const launchPlanChecks = [
  ["export interface LaunchDistributionCompilationPlan", "launch compilation plan contract"],
  ["productTypeDecision", "AI/rule product type decision block"],
  ["materialPipeline", "material image generation pipeline block"],
  ["videoPipeline", "video template and render pipeline block"],
  ["distributionPipeline", "platform distribution pipeline block"],
  ["buildLaunchDistributionCompilationPlan", "launch compilation plan builder"],
  ["buildProductCreativeAiAnalysis", "AI analysis summary source"],
  ["buildProductMaterialGenerationPlan", "material generation plan source"],
  ["buildBrowserAssistedDistributionTask", "distribution assistant task source"],
  ["data-template-family-effect", "video semantic effect extraction"],
  ["submittedEndpoint", "submitted-first distribution bridge"],
  ["acknowledgementEndpoint", "platform acknowledgement bridge"],
  ["generatedCount", "material readiness count"],
  ["referenceImageCount", "source image usage count"],
  ["platformFillPayload", "structured platform fill payload"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

assertContains(firstSliceProject, "buildLaunchDistributionCompilationPlan", "export bundle builds launch plan");
assertContains(firstSliceProject, "launchCompilationPlan", "compiled objects expose launch plan");
assertContains(packageJson, '"test:launch-compilation-plan"', "package script");

for (const file of [launchPlan, firstSliceProject]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "connector schema", "connector schema copy");
}

console.log("launch compilation plan contract verified");
