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
const executorRoute = "src/app/api/projects/[projectId]/distribution-assistant/execute/route.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";

const taskBuilderChecks = [
  ["export interface BrowserAssistedPlatformAutomationPlan", "platform automation plan contract"],
  ["automationPlan: BrowserAssistedPlatformAutomationPlan;", "task exposes automation plan"],
  ["buildPlatformAutomationPlan(", "automation plan builder"],
  ["executorMode: \"semi_automated_browser_handoff\"", "semi-automated browser handoff mode"],
  ["readyForAutoFill", "auto-fill readiness flag"],
  ["blockedReason", "readiness blocker reason"],
  ["fillActions", "machine-readable fill actions"],
  ["targetField: \"title\"", "title fill target"],
  ["targetField: \"body\"", "body fill target"],
  ["targetField: \"topics\"", "topics fill target"],
  ["targetField: \"media\"", "media fill target"],
  ["actionType: \"paste_text\"", "text paste action"],
  ["actionType: \"upload_media\"", "media upload action"],
  ["confirmationBoundary", "external confirmation boundary"],
  ["requiredBeforeExternalSubmit: true", "user confirmation before external submit"],
  ["storesCredentials: false", "no credential storage guardrail"],
];

for (const [expected, note] of taskBuilderChecks) {
  assertContains(taskBuilder, expected, note);
}

const executorChecks = [
  ["platformAutomationPlan: task.automationPlan", "executor returns automation plan"],
  ["requiresExternalConfirmation: true", "executor preserves external confirmation boundary"],
  ["storesCredentials: false", "executor stores no credentials"],
];

for (const [expected, note] of executorChecks) {
  assertContains(executorRoute, expected, note);
}

const launchPlanChecks = [
  ["platformAutomationPlan", "launch plan includes automation plan summary"],
  ["readyForAutoFill: task.automationPlan.readyForAutoFill", "launch plan exposes auto-fill readiness"],
  ["fillActionCount: task.automationPlan.fillActions.length", "launch plan exposes fill action count"],
  ["confirmationRequired: task.automationPlan.confirmationBoundary.requiredBeforeExternalSubmit", "launch plan exposes confirmation boundary"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const componentChecks = [
  ["自动填充计划", "customer-facing automation plan preview"],
  ["automationPlanPreview", "component derives automation plan preview"],
  ["readyForAutoFill", "component renders auto-fill readiness"],
  ["fillActions.slice(0, 4)", "component previews bounded fill actions"],
  ["confirmationBoundary.requiredBeforeExternalSubmit", "component shows confirmation boundary"],
  ["不会自动提交平台内容", "component avoids silent external submit promise"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [taskBuilder, executorRoute, launchPlan, exportComponent]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:platform-auto-fill-plan\"", "package script");

console.log("platform auto-fill plan contract verified");
