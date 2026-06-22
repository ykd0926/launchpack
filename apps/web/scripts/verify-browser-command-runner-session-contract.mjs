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

const runnerSessionLib = "src/lib/browser-command-runner-session.ts";
const fillSessionRoute = "src/app/api/projects/[projectId]/distribution-assistant/browser-fill-session/route.ts";
const pipelineRoute = "src/app/api/projects/[projectId]/production-pipeline/continue/route.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";

const runnerSessionChecks = [
  ["BrowserCommandRunnerSession", "runner session type"],
  ["buildBrowserCommandRunnerSession", "runner session builder"],
  ["sessionKind: \"browser_command_runner_session\"", "runner session kind"],
  ["sourceBundleKind: \"browser_execution_runner_bundle\"", "source bundle binding"],
  ["executionMode: \"semi_automated_browser_commands\"", "semi automated command execution mode"],
  ["requiresAuthenticatedSession: true", "authenticated session requirement"],
  ["storesCredentials: false", "no credential storage"],
  ["willClickExternalSubmit: false", "no external submit click"],
  ["capabilityChecks", "runner capability checks"],
  ["executionSteps", "runner execution steps"],
  ["operationKind: \"navigate\"", "open page operation"],
  ["operationKind: \"locate_and_fill\"", "text fill operation"],
  ["operationKind: \"open_file_chooser\"", "media upload operation"],
  ["operationKind: \"pause_for_external_submit\"", "external submit pause operation"],
  ["requiresFileChooser", "file chooser guardrail"],
  ["finalStop", "final stop summary"],
  ["acknowledgementHandoff", "acknowledgement handoff"],
];

for (const [expected, note] of runnerSessionChecks) {
  assertContains(runnerSessionLib, expected, note);
}

const routeChecks = [
  ["buildBrowserCommandRunnerSession", "route builds runner session"],
  ["browserCommandRunnerSession", "route returns runner session"],
];

for (const [expected, note] of routeChecks) {
  assertContains(fillSessionRoute, expected, note);
}

assertContains(pipelineRoute, "browserCommandRunnerSession", "pipeline route forwards runner session");

const componentChecks = [
  ["BrowserCommandRunnerSession", "component receives runner session"],
  ["browserCommandRunnerSessionJson", "component stores runner session json"],
  ["copyBrowserCommandRunnerSession", "component copies runner session"],
  ["downloadBrowserCommandRunnerSession", "component downloads runner session"],
  ["复制执行会话", "copy runner session action"],
  ["下载执行会话", "download runner session action"],
  ["browser_command_runner_session", "component surfaces runner session kind"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [runnerSessionLib, fillSessionRoute, pipelineRoute, exportComponent]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:browser-command-runner-session\"", "package script");

console.log("browser command runner session contract verified");
