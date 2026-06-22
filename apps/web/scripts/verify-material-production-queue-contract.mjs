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
const materialRoute = "src/app/api/projects/[projectId]/material-images/route.ts";
const materialPanel = "src/components/material-image-generation-panel.tsx";
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const launchChecks = [
  ["materialProductionQueue", "production blueprint material queue"],
  ["queueKind: \"blueprint_material_generation_queue\"", "bounded queue kind"],
  ["queuedRecipeIds", "queue exposes recipe ids"],
  ["nextRecipeId", "queue exposes next actionable recipe"],
  ["videoSlotUse: job.videoSlotUse", "queue preserves video template slot use"],
  ["materialImageJobs.filter", "queue is derived from blueprint jobs"],
  ["function getGeneratedMaterialManifestMap", "launch plan reads generated material manifests"],
  ["generatedAssetManifestsByRecipeId", "launch plan passes manifests into material plan"],
  [".manifest.json", "launch plan checks generated material manifest files"],
];

for (const [expected, note] of launchChecks) {
  assertContains(launchPlan, expected, note);
}

const routeChecks = [
  ["productionBlueprint: bundle.compiledObjects.launchCompilationPlan.productionBlueprint", "GET returns blueprint"],
  ["materialProductionQueue", "GET/POST returns material production queue"],
  ["normalizeRecipeIds", "route accepts explicit queued recipe ids"],
  ["selectBatchCandidates", "batch generation uses queued recipe selection"],
  ["recipeIds: selectedRecipeIds", "batch summary records selected recipe ids"],
];

for (const [expected, note] of routeChecks) {
  assertContains(materialRoute, expected, note);
}

const panelChecks = [
  ["productionBlueprint", "panel receives production blueprint"],
  ["materialProductionQueue", "panel reads material production queue"],
  ["queuedRecipeIds", "panel sends queue recipe ids"],
  ["recipeIds: materialProductionQueue.queuedRecipeIds", "batch call is driven by queue ids"],
  ["data-material-production-queue", "panel exposes queue marker"],
  ["videoSlotUse", "panel shows video slot usage"],
  ["服务视频画面", "user-facing video-slot label"],
];

for (const [expected, note] of panelChecks) {
  assertContains(materialPanel, expected, note);
}

assertContains(
  assetsPage,
  "productionBlueprint={launchCompilationPlan.productionBlueprint}",
  "assets page passes blueprint to material panel",
);
assertContains(videoPackageRoute, "materialProductionQueue", "video package carries queue metadata");
assertContains(packageJson, "\"test:material-production-queue\"", "package script");

for (const file of [launchPlan, materialRoute, materialPanel, videoPackageRoute]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "credentialStore", "credential storage schema");
}

console.log("material production queue contract verified");
