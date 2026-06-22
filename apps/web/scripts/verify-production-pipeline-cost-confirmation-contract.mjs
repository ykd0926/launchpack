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
  ["type PipelineStageCostSummary", "stage cost summary contract"],
  ["summaryKind: \"pipeline_stage_cost_confirmation\"", "stable cost summary kind"],
  ["function getConfiguredImageModel", "configured image model helper"],
  ["function buildPipelineStageCostSummary", "cost summary builder"],
  ["stageCostSummary", "dry-run report returns stage cost summary"],
  ["requiresExplicitConfirmation", "cost summary declares explicit confirmation requirement"],
  ["configuredImageModel", "cost summary exposes image model"],
  ["estimatedExternalCalls", "cost summary exposes external call count"],
  ["queuedRecipeIds", "cost summary exposes queue-selected recipes"],
  ["wouldCallExternalImageApi", "cost summary remains tied to external image API flag"],
  ["stopBeforeExternalSubmit: true", "cost summary keeps execution boundary"],
  ["willClickExternalSubmit: false", "cost summary keeps no external submit click"],
  ["storesCredentials: false", "cost summary keeps no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["type PipelineStageCostSummary", "client-side cost summary contract"],
  ["stageCostSummary", "client stores and renders cost summary"],
  ["data-production-pipeline-cost-confirmation", "client exposes cost confirmation marker"],
  ["pipelineDryRunReport.stageCostSummary", "client reads dry-run cost summary"],
  ["requiresExplicitConfirmation", "client checks explicit confirmation requirement"],
  ["请先预检生产链路", "client blocks material generation until preflight exists"],
  ["configuredImageModel", "client renders configured image model"],
  ["estimatedExternalCalls", "client renders estimated external call count"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-cost-confirmation\"", "package script");

console.log("production pipeline cost confirmation contract verified");
