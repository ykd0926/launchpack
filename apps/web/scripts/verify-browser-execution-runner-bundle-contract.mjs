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
const fillSessionRoute = "src/app/api/projects/[projectId]/distribution-assistant/browser-fill-session/route.ts";
const pipelineRoute = "src/app/api/projects/[projectId]/production-pipeline/continue/route.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";

const libChecks = [
  ["BrowserExecutionRunnerBundle", "runner bundle type"],
  ["buildBrowserExecutionRunnerBundle", "runner bundle builder"],
  ["bundleKind: \"browser_execution_runner_bundle\"", "runner bundle kind"],
  ["executionMode: \"browser_or_chrome_guided_fill\"", "safe browser/chrome execution mode"],
  ["entryUrl: manifest.actionSequence.find", "runner entry URL derives from manifest actions"],
  ["runnerActions", "ordered runner actions"],
  ["browserCommands", "normalized browser executor commands"],
  ["commandType: \"open_page\"", "open page command"],
  ["commandType: \"fill_text\"", "text fill command"],
  ["commandType: \"upload_media\"", "media upload command"],
  ["commandType: \"stop_for_external_submit\"", "external submit stop command"],
  ["requiresAuthenticatedSession: true", "authenticated platform session requirement"],
  ["requiresFileChooser", "media command exposes file chooser requirement"],
  ["selectorStrategy", "selector strategy preserved for executor"],
  ["dryRunSummary", "dry-run summary included"],
  ["acknowledgementHandoff", "acknowledgement handoff included"],
  ["stopCondition: manifest.stopCondition", "stop boundary reused from manifest"],
  ["willClickExternalSubmit: false", "runner refuses final external submit"],
  ["writesOnlyExistingFeedbackStream: true", "runner only writes existing feedback stream"],
];

for (const [expected, note] of libChecks) {
  assertContains(manifestLib, expected, note);
}

const fillSessionRouteChecks = [
  ["buildBrowserExecutionRunnerBundle", "route builds runner bundle"],
  ["browserExecutionRunnerBundle", "route returns runner bundle"],
];

for (const [expected, note] of fillSessionRouteChecks) {
  assertContains(fillSessionRoute, expected, note);
}

const pipelineRouteChecks = [
  ["browserExecutionRunnerBundle", "pipeline route returns runner bundle from fill session"],
];

for (const [expected, note] of pipelineRouteChecks) {
  assertContains(pipelineRoute, expected, note);
}

const componentChecks = [
  ["browserExecutionRunnerBundle", "component receives runner bundle"],
  ["browserExecutionRunnerBundleJson", "component stores runner bundle json"],
  ["downloadBrowserExecutionRunnerBundle", "component downloads runner bundle"],
  ["复制运行包", "copy runner bundle action"],
  ["下载运行包", "download runner bundle action"],
  ["browser_execution_runner_bundle", "component surfaces runner bundle kind"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [manifestLib, fillSessionRoute, pipelineRoute, exportComponent]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:browser-execution-runner-bundle\"", "package script");

console.log("browser execution runner bundle contract verified");
