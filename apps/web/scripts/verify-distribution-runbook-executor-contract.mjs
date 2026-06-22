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

const executorRoute = "src/app/api/projects/[projectId]/distribution-assistant/execute/route.ts";
const taskBuilder = "src/lib/browser-assisted-distribution-task.ts";
const component = "src/components/export-distribution-assistant-actions.tsx";
const packageJson = "package.json";

const routeChecks = [
  ["export async function POST", "safe executor POST route"],
  ["buildBrowserAssistedDistributionTask(project, {", "executor rebuilds current task package"],
  ["avatarExplainerVideo", "executor uses video context"],
  ["taskId", "executor accepts task id"],
  ["record_submitted", "executor follows submitted-first runbook step"],
  ["mediaReadinessGate.readyForPlatformHandoff", "executor gates unready video tasks"],
  ["createFeedbackEvent(projectId, {", "executor writes through existing feedback events"],
  ["eventType: \"submitted\"", "executor records submitted event"],
  ["publishReceipt", "executor reuses publishReceipt payload"],
  ["platformFillPayload", "executor returns platform fill payload"],
  ["acknowledgementEndpoint", "executor returns acknowledgement endpoint"],
  ["acknowledgementPayloadTemplate", "executor returns acknowledgement payload template"],
  ["submissionReferenceId: event.id", "executor binds acknowledgement payload to submitted event"],
  ["nextRunbookStep", "executor returns acknowledgement next runbook step"],
  ["submissionReferenceId: event.id", "executor binds acknowledgement runbook step to submitted event"],
  ["write_acknowledgement", "executor returns acknowledgement next step"],
  ["requiresExternalConfirmation: true", "executor preserves human/platform confirmation"],
  ["storesCredentials: false", "executor does not store credentials"],
  ["openUrl", "executor returns platform open URL"],
];

for (const [expected, note] of routeChecks) {
  assertContains(executorRoute, expected, note);
}

const taskChecks = [
  ["executeEndpoint", "task item exposes executor endpoint"],
  ["`/api/projects/${project.id}/distribution-assistant/execute`", "task builder compiles executor endpoint"],
  ["BrowserAssistedDistributionTaskItem", "task item contract"],
];

for (const [expected, note] of taskChecks) {
  assertContains(taskBuilder, expected, note);
}

const componentChecks = [
  ["executeEndpoint", "client uses executor endpoint"],
  ["fetch(taskItem.executeEndpoint", "client calls executor route"],
  ["taskId: taskItem.taskId", "client passes task id"],
  ["result.openUrl", "client opens returned platform URL"],
  ["result.platformFillPayload", "client uses returned platform fill payload"],
  ["requiresExternalConfirmation", "client receives external confirmation guardrail"],
];

for (const [expected, note] of componentChecks) {
  assertContains(component, expected, note);
}

for (const file of [executorRoute, taskBuilder, component]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "credentialStore", "credential storage schema");
}

assertContains(packageJson, '"test:distribution-runbook-executor"', "package script");

console.log("distribution runbook executor contract verified");
