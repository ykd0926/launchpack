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
const packageJson = "package.json";

const routeChecks = [
  ["getExportBundle", "export bundle source for the current production blueprint"],
  ["type MaterialProductionQueue", "pipeline-safe material production queue type"],
  ["function getMaterialProductionQueue", "blueprint material production queue extractor"],
  ["function getQueuedRecipeIdsForGeneration", "queue-first recipe selection helper"],
  ["materialProductionQueue.queuedRecipeIds", "queue recipe ids drive pipeline material generation"],
  ["recipeIds: queuedRecipeIds", "pipeline batch generation passes explicit queue recipe ids"],
  ["initialMaterialProductionQueue", "initial material production queue returned"],
  ["refreshedMaterialProductionQueue", "refreshed material production queue returned"],
  ["materialProductionQueueBefore", "stage report includes queue before snapshot"],
  ["materialProductionQueueAfter", "stage report includes queue after snapshot"],
  ["queuedRecipeIdsBefore", "stage report exposes queued recipe ids before execution"],
  ["queuedRecipeIdsAfter", "stage report exposes queued recipe ids after execution"],
  ["stopBeforeExternalSubmit: true", "stage report preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "stage report preserves no external submit click"],
  ["storesCredentials: false", "stage report preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
  assertNotContains(continueRoute, unexpected, "new platform execution schema");
}

assertContains(packageJson, "\"test:production-pipeline-queue-execution\"", "package script");

console.log("production pipeline queue execution contract verified");
