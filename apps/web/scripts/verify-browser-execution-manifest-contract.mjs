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

const route = "src/app/api/projects/[projectId]/distribution-assistant/browser-fill-session/route.ts";
const component = "src/components/export-distribution-assistant-actions.tsx";
const manifestLib = "src/lib/browser-execution-manifest.ts";

const libChecks = [
  ["buildBrowserExecutionManifest(", "browser execution manifest builder"],
  ["manifestKind: \"browser_execution_manifest\"", "manifest kind"],
  ["manifestVersion: 1", "manifest version"],
  ["preconditions", "manifest preconditions"],
  ["requiresSubmittedEvent: true", "submitted precondition"],
  ["submittedEventId", "submitted event binding"],
  ["mediaReady: task.mediaReadinessGate.readyForPlatformHandoff", "media readiness precondition"],
  ["adapterReady: task.automationPlan.readyForAutoFill", "adapter readiness precondition"],
  ["authenticatedSessionRequired: true", "platform login session precondition"],
  ["actionSequence", "manifest action sequence"],
  ["selectorStrategy", "selector strategy for Browser/Chrome"],
  ["verification", "per-action verification hints"],
  ["stopCondition", "manifest stop condition"],
  ["stopStepId: \"stop_before_external_submit\"", "external submit stop step"],
  ["willClickExternalSubmit: false", "manifest refuses external submit click"],
  ["handoff", "receipt handoff block"],
  ["acknowledgementEndpoint", "acknowledgement endpoint handoff"],
  ["submissionReferenceId: submittedEvent.id", "receipt handoff binds the submitted event id"],
  ["receiptCaptureInstruction", "receipt capture instruction"],
  ["storesCredentials: false", "no credential storage guardrail"],
];

for (const [expected, note] of libChecks) {
  assertContains(manifestLib, expected, note);
}

const routeChecks = [
  ["buildBrowserExecutionManifest", "route uses shared manifest builder"],
  ["browserExecutionManifest", "route returns manifest"],
  ["buildBrowserExecutorPlan", "route uses shared executor plan builder"],
  ["publishReceipt", "route keeps submitted receipt gate"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const componentChecks = [
  ["browserExecutionManifest", "component receives manifest"],
  ["复制执行清单", "copy manifest action"],
  ["downloadBrowserExecutionManifest", "download manifest helper"],
  ["browserExecutionManifestJson", "component stores manifest json"],
  ["manifestKind", "component surfaces manifest kind"],
  ["stop_before_external_submit", "component surfaces stop boundary"],
  ["willClickExternalSubmit=false", "component surfaces no external submit click"],
];

for (const [expected, note] of componentChecks) {
  assertContains(component, expected, note);
}

for (const file of [manifestLib, route, component]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:browser-execution-manifest\"", "package script");

console.log("browser execution manifest contract verified");
