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

const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const packageJson = "package.json";

const componentChecks = [
  ["useEffect", "client restores stage execution report after refresh"],
  ["stageExecutionStorageKey", "stable per-project stage execution storage key"],
  ["sessionStorage.setItem(stageExecutionStorageKey", "stage execution result is persisted before reload"],
  ["sessionStorage.getItem(stageExecutionStorageKey)", "stage execution result is restored after reload"],
  ["sessionStorage.removeItem(stageExecutionStorageKey)", "stage execution result is consumed after restore"],
  ["data-production-pipeline-resume-banner", "visible resume banner marker"],
  ["上一阶段已完成", "user-facing previous-stage completion message"],
  ["stageExecutionReport.nextRecommendedAction", "resume banner renders next recommended action"],
  ["stageExecutionReport.resultingNextAction", "resume banner renders resulting next action"],
  ["executeCurrentStageOnly: true", "single-stage execution path remains explicit"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
  assertNotContains(exportComponent, unexpected, "new platform execution schema");
}

assertContains(packageJson, "\"test:production-pipeline-stage-resume\"", "package script");

console.log("production pipeline stage resume contract verified");
