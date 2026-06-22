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

const continueRoute = "src/app/api/projects/[projectId]/production-pipeline/continue/route.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const packageJson = "package.json";

const routeChecks = [
  ["type PipelineProgressTrailItem", "pipeline progress trail response type"],
  ["function recordPipelineProgress", "single helper records before/after pipeline stage transitions"],
  ["pipelineProgressTrail: PipelineProgressTrailItem[]", "route keeps a pipeline progress trail during execution"],
  ["sourceNextAction", "trail records stage source next action"],
  ["resultingNextAction", "trail records stage resulting next action"],
  ["recipeIds: queuedRecipeIds", "material generation remains driven by blueprint queue recipe ids"],
  ["step: \"generate_materials\"", "trail can record material generation stage"],
  ["step: \"render_video\"", "trail can record video render stage"],
  ["step: \"start_distribution\"", "trail can record submitted-first distribution stage"],
  ["step: \"browser_fill_session\"", "trail can record browser fill session handoff stage"],
  ["pipelineProgressTrail", "route returns progress trail in success/failure and stage report"],
  ["stopBeforeExternalSubmit: true", "stage report preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "stage report preserves no external submit click"],
  ["storesCredentials: false", "stage report preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["pipelineProgressTrail", "client receives pipeline progress trail"],
  ["data-production-pipeline-progress-trail", "client exposes visible progress trail marker"],
  ["pipelineStageReport.pipelineProgressTrail.map", "client renders each progress trail item"],
  ["sourceNextAction", "client renders source next action"],
  ["resultingNextAction", "client renders resulting next action"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-progress-trail\"", "package script");

console.log("production pipeline progress trail contract verified");
