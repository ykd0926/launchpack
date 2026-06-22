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

const manifestLib = "src/lib/browser-execution-manifest.ts";
const route = "src/app/api/projects/[projectId]/distribution-assistant/browser-fill-session/route.ts";
const component = "src/components/export-distribution-assistant-actions.tsx";

const libChecks = [
  ["export interface BrowserExecutionManifest", "manifest type"],
  ["export interface BrowserExecutionDryRunReport", "dry-run report type"],
  ["export function buildBrowserExecutorPlan", "shared executor plan builder"],
  ["export function buildBrowserExecutionManifest", "shared manifest builder"],
  ["export function buildBrowserExecutionDryRunReport", "dry-run report builder"],
  ["reportKind: \"browser_execution_dry_run\"", "dry-run report kind"],
  ["preconditionChecks", "precondition dry-run checks"],
  ["actionChecks", "action dry-run checks"],
  ["status: \"requires_action\"", "authenticated session action check"],
  ["stopCheck", "stop boundary dry-run check"],
  ["will_stop_before_external_submit", "dry-run stop status"],
  ["acknowledgementCheck", "receipt writeback dry-run check"],
  ["writesOnlyExistingFeedbackStream: true", "existing feedback-stream guardrail"],
  ["willClickExternalSubmit: false", "dry-run refuses external submit"],
];

for (const [expected, note] of libChecks) {
  assertContains(manifestLib, expected, note);
}

const routeChecks = [
  ["buildBrowserExecutionDryRunReport", "route builds dry-run report"],
  ["browserExecutionDryRunReport", "route returns dry-run report"],
  ["buildBrowserExecutionManifest", "route uses shared manifest builder"],
  ["buildBrowserExecutorPlan", "route uses shared executor plan builder"],
  ["publishReceipt", "route still requires submitted receipt"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const componentChecks = [
  ["browserExecutionDryRunReport", "component receives dry-run report"],
  ["browserExecutionDryRunSummary", "component summarizes dry-run report"],
  ["执行预检", "customer-facing dry-run label"],
  ["需要登录平台账号", "customer-facing login precondition"],
  ["will_stop_before_external_submit", "component surfaces stop dry-run status"],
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

assertContains("package.json", "\"test:browser-execution-dry-run\"", "package script");

console.log("browser execution dry-run contract verified");
