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

const component = "src/components/launch-compilation-status-rail.tsx";
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const packageJson = "package.json";

const componentChecks = [
  ["LaunchCompilationStatusRail", "status rail component"],
  ["data-launch-compilation-status", "status rail DOM marker"],
  ["productTypeDecision", "product type decision block"],
  ["materialPipeline", "material readiness block"],
  ["videoPipeline", "video template block"],
  ["distributionPipeline", "distribution task block"],
  ["generatedCount", "generated material count"],
  ["needsSourceImageCount", "missing source count"],
  ["templateFamilyEffect", "semantic video effect"],
  ["submittedFirstRunbook", "submitted-first execution bridge"],
];

for (const [expected, note] of componentChecks) {
  assertContains(component, expected, note);
}

for (const page of [assetsPage, exportPage]) {
  assertContains(page, "LaunchCompilationStatusRail", "page renders launch status rail");
  assertContains(page, "bundle.compiledObjects.launchCompilationPlan", "page passes compiled launch plan");
}

assertContains(packageJson, '"test:launch-compilation-status-rail"', "package script");

for (const file of [component, assetsPage, exportPage]) {
  assertNotContains(file, "connectorJob", "connector job schema copy");
  assertNotContains(file, "attemptSchema", "attempt schema copy");
}

console.log("launch compilation status rail contract verified");
