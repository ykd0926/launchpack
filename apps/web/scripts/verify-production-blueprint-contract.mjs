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
const statusRail = "src/components/launch-compilation-status-rail.tsx";
const packageJson = "package.json";

const launchPlanChecks = [
  ["productionBlueprint", "production blueprint on launch plan"],
  ["blueprintKind: \"product_creative_production_blueprint\"", "bounded blueprint kind"],
  ["function buildProductionBlueprint", "production blueprint builder"],
  ["readinessLevel", "blueprint readiness level"],
  ["productAnalysis", "blueprint product analysis section"],
  ["materialImageJobs", "blueprint material image jobs section"],
  ["videoAssembly", "blueprint video assembly section"],
  ["distributionExecution", "blueprint distribution execution section"],
  ["userNextStep", "blueprint user next step"],
  ["videoSlotUse", "material jobs are tied to video template slots"],
  ["recoveryReason", "material jobs preserve recovery reason"],
  ["willClickExternalSubmit: false", "blueprint keeps external submit boundary"],
  ["storesCredentials: false", "blueprint does not store credentials"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const statusRailChecks = [
  ["plan.productionBlueprint", "status rail consumes production blueprint"],
  ["data-production-blueprint", "status rail exposes blueprint marker"],
  ["blueprint.readinessLevel", "status rail exposes readiness level"],
  ["blueprint.userNextStep", "status rail renders user next step"],
  ["blueprint.materialImageJobs", "status rail renders material image job count"],
  ["blueprint.videoAssembly.templateFamily", "status rail renders selected video template family"],
  ["blueprint.distributionExecution.nextAction", "status rail renders distribution next action"],
];

for (const [expected, note] of statusRailChecks) {
  assertContains(statusRail, expected, note);
}

for (const file of [launchPlan, statusRail]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "credentialStore", "credential storage schema");
}

assertContains(packageJson, "\"test:production-blueprint\"", "package script");

console.log("production blueprint contract verified");
