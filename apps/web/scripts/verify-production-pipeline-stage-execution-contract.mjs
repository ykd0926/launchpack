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
  ["executeCurrentStageOnly?: unknown", "single-stage execution payload flag"],
  ["type PipelineStageExecutionReport", "single-stage execution report contract"],
  ["reportKind: \"production_pipeline_stage_execution_report\"", "stable stage execution report kind"],
  ["executeCurrentStageOnly: true", "stage execution report marks single-stage mode"],
  ["function shouldStopAfterCurrentStage", "single-stage stop helper"],
  ["function buildPipelineStageExecutionReport", "stage execution report builder"],
  ["stageExecutionReport", "route returns stage execution report"],
  ["completedStage", "stage execution report records completed stage"],
  ["resultingNextAction", "stage execution report records resulting next action"],
  ["nextRecommendedAction", "stage execution report tells frontend what to do next"],
  ["recipeIds: queuedRecipeIds", "material stage remains blueprint queue driven"],
  ["stopBeforeExternalSubmit: true", "stage execution preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "stage execution preserves no external submit click"],
  ["storesCredentials: false", "stage execution preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["type PipelineStageExecutionReport", "client-side stage execution report contract"],
  ["executeCurrentPipelineStage", "client single-stage action"],
  ["executeCurrentStageOnly: true", "client sends single-stage flag"],
  ["stageExecutionReport", "client stores stage execution report"],
  ["data-production-pipeline-stage-execution-report", "client exposes stage execution report marker"],
  ["nextRecommendedAction", "client renders next recommended action"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-stage-execution\"", "package script");

console.log("production pipeline stage execution contract verified");
