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
  ["dryRunOnly?: unknown", "dry-run payload flag"],
  ["type PipelineDryRunReport", "dry-run report contract"],
  ["reportKind: \"production_pipeline_dry_run_report\"", "stable dry-run report kind"],
  ["function buildPipelineDryRunReport", "dry-run report builder"],
  ["function buildDryRunProgressTrail", "dry-run progress trail builder"],
  ["status: \"pipeline_dry_run_ready\"", "dry-run success status"],
  ["dryRunOnly: true", "dry-run response declares no side effects"],
  ["wouldCallExternalImageApi", "dry-run reports whether real run would spend image API"],
  ["wouldRenderVideo", "dry-run reports whether real run would render video"],
  ["wouldRecordSubmitted", "dry-run reports submitted-first writeback step"],
  ["wouldPrepareBrowserFillSession", "dry-run reports browser-fill handoff step"],
  ["simulatedFinalNextAction", "dry-run reports simulated final state"],
  ["queuedRecipeIds", "dry-run exposes queue-selected material recipe ids"],
  ["pipelineDryRunReport", "route returns dry-run report"],
  ["stopBeforeExternalSubmit: true", "dry-run preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "dry-run preserves no external submit click"],
  ["storesCredentials: false", "dry-run preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["type PipelineDryRunReport", "client-side dry-run report contract"],
  ["runProductionPipelineDryRun", "client dry-run action"],
  ["dryRunOnly: true", "client sends dry-run flag"],
  ["pipelineDryRunReport", "client stores dry-run report"],
  ["data-production-pipeline-dry-run-report", "client exposes dry-run report marker"],
  ["wouldCallExternalImageApi", "client renders image API spend preview"],
  ["simulatedFinalNextAction", "client renders simulated final action"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-dry-run\"", "package script");

console.log("production pipeline dry-run contract verified");
