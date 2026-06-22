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
  ["type PipelineStageReport", "stage report response contract"],
  ["reportKind: \"production_pipeline_stage_report\"", "bounded stage report kind"],
  ["function getMaterialRecoveryPlan", "current material recovery plan extractor"],
  ["function buildMaterialRecoverySnapshot", "frontend-safe material recovery snapshot"],
  ["function buildPipelineStageReport", "stage report builder"],
  ["initialMaterialRecoveryPlan", "initial material recovery plan returned"],
  ["refreshedMaterialRecoveryPlan", "refreshed material recovery plan returned"],
  ["materialRecoveryBefore", "before material recovery snapshot"],
  ["materialRecoveryAfter", "after material recovery snapshot"],
  ["materialRecoveryDelta", "material recovery delta summary"],
  ["refreshedNextAction", "refreshed next action returned after pipeline steps"],
  ["executedSteps", "executed pipeline steps summarized"],
  ["nextHumanMessage", "frontend action guidance after continuing"],
  ["pipelineStageReport", "success and failure responses include stage report"],
  ["stopBeforeExternalSubmit: true", "stage report preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "stage report preserves no external submit click"],
  ["storesCredentials: false", "stage report preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["type PipelineStageReport", "client-side stage report contract"],
  ["pipelineStageReport", "client receives pipeline stage report"],
  ["setPipelineStageReport", "client stores latest stage report"],
  ["data-production-pipeline-stage-report", "client exposes stage report marker"],
  ["materialRecoveryDelta", "client renders material recovery delta"],
  ["nextHumanMessage", "client renders next human-readable action"],
  ["executedSteps", "client renders executed pipeline steps"],
  ["refreshedNextAction", "client renders refreshed next action"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-stage-report\"", "package script");

console.log("production pipeline stage report contract verified");
