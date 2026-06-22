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

const taskBuilder = "src/lib/browser-assisted-distribution-task.ts";
const route = "src/app/api/projects/[projectId]/distribution-assistant/browser-fill-session/route.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const manifestLib = "src/lib/browser-execution-manifest.ts";

const taskBuilderChecks = [
  ["browserFillSessionEndpoint: string;", "task exposes browser fill session endpoint"],
  ["const browserFillSessionEndpoint = `/api/projects/${project.id}/distribution-assistant/browser-fill-session`;", "task compiles browser fill session endpoint"],
  ["browserFillSessionEndpoint,", "task item returns browser fill endpoint"],
];

for (const [expected, note] of taskBuilderChecks) {
  assertContains(taskBuilder, expected, note);
}

const routeChecks = [
  ["export async function POST(", "browser fill session POST route"],
  ["buildBrowserAssistedDistributionTask(project, {", "route rebuilds current task package"],
  ["avatarExplainerVideo", "route keeps current video readiness context"],
  ["taskId", "route accepts task id"],
  ["findSubmittedEventForTask", "route requires a submitted event"],
  ["submittedEventId", "route returns submitted event id"],
  ["requiresSubmittedEvent: true", "route declares submitted gate"],
  ["browserExecutorPlan", "route returns browser executor plan"],
  ["buildBrowserExecutorPlan", "route uses shared browser executor plan builder"],
  ["buildBrowserExecutionManifest", "route uses shared manifest builder"],
  ["buildBrowserExecutionDryRunReport", "route uses shared dry-run builder"],
  ["browserExecutionDryRunReport", "route returns dry-run report"],
  ["publishReceipt", "route checks existing publish receipt"],
  ["platformFillPayload", "route carries platform fill payload"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const manifestLibChecks = [
  ["executorKind: \"browser_form_fill\"", "browser form-fill executor kind"],
  ["willClickExternalSubmit: false", "route refuses external submit click"],
  ["requiresExternalConfirmation: true", "external confirmation preserved"],
  ["storesCredentials: false", "no credential storage guardrail"],
  ["stop_before_external_submit", "executor stops before platform submit"],
  ["acknowledgementEndpoint", "route returns acknowledgement endpoint"],
  ["fieldStrategy.locatorHints", "route carries locator hints"],
];

for (const [expected, note] of manifestLibChecks) {
  assertContains(manifestLib, expected, note);
}

const launchPlanChecks = [
  ["browserFillSessionEndpoint: string;", "launch plan exposes fill session endpoint"],
  ["browserFillSessionEndpoint: task.browserFillSessionEndpoint", "launch plan maps fill endpoint"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const componentChecks = [
  ["browserFillSessionEndpoint", "component knows browser fill endpoint"],
  ["浏览器填充会话", "customer-facing browser fill session preview"],
  ["生成填充会话", "customer-facing fill session action"],
  ["fetch(taskItem.browserFillSessionEndpoint", "component calls fill session endpoint"],
  ["requiresSubmittedEvent", "component handles submitted gate"],
  ["willClickExternalSubmit", "component exposes no-submit boundary"],
  ["stop_before_external_submit", "component mentions stop boundary"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [taskBuilder, route, launchPlan, exportComponent, manifestLib]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:browser-fill-session\"", "package script");

console.log("browser fill session contract verified");
