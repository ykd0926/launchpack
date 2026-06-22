import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const appRoot = process.cwd();
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";
const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const renderRoot = join(appRoot, "public", "generated", "video-renders", projectId);

function assertFile(path, note) {
  if (!existsSync(path)) {
    throw new Error(`${note} does not exist: ${path}`);
  }
}

function readJson(path) {
  assertFile(path, "json file");

  return JSON.parse(readFileSync(path, "utf8"));
}

function latestManifest() {
  assertFile(renderRoot, "dogfood video render directory");

  const manifests = readdirSync(renderRoot)
    .filter((name) => name.endsWith(".manifest.json"))
    .map((name) => {
      const fullPath = join(renderRoot, name);
      return {
        fullPath,
        mtimeMs: statSync(fullPath).mtimeMs,
      };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  if (manifests.length === 0) {
    throw new Error(`No video render manifest found for ${projectId}`);
  }

  return readJson(manifests[0].fullPath);
}

function assertEquals(actual, expected, note) {
  if (actual !== expected) {
    throw new Error(`${note}: expected ${expected}, got ${actual}`);
  }
}

function assertTruthy(value, note) {
  if (!value) {
    throw new Error(note);
  }
}

function assertNotMatches(value, pattern, note) {
  if (pattern.test(String(value ?? ""))) {
    throw new Error(`${note}: matched ${pattern}`);
  }
}

function assertContains(value, expected, note) {
  if (!String(value ?? "").includes(expected)) {
    throw new Error(`${note}: missing ${expected}`);
  }
}

function assertPlatformTextIsCustomerFacing(value, note) {
  const blockedPatterns = [
    /\bproduct materials\b/i,
    /\btruth model\b/i,
    /\blaunch distribution pack\b/i,
    /\blaunch pack\b/i,
    /\bpublishReceipt\b/i,
    /\bsubmitted\b/i,
    /#日常好物/,
  ];

  for (const pattern of blockedPatterns) {
    assertNotMatches(value, pattern, note);
  }
}

const packageJson = readJson(join(appRoot, "package.json"));

if (
  packageJson.scripts?.["test:software-dogfood-distribution-copy"] !==
  "node scripts/verify-software-dogfood-distribution-copy-contract.mjs"
) {
  throw new Error("package.json must expose test:software-dogfood-distribution-copy");
}

const renderManifest = latestManifest();

assertEquals(renderManifest.projectId, projectId, "latest render manifest project id");
assertEquals(renderManifest.productionBlueprint?.readinessLevel, "ready_to_distribute", "latest dogfood render readiness");
assertEquals(
  renderManifest.productionBlueprint?.distributionExecution?.nextAction,
  "start_distribution",
  "latest dogfood render distribution next action",
);

const response = await fetch(`${baseUrl}/api/projects/${projectId}/distribution-assistant`);

if (!response.ok) {
  throw new Error(`/distribution-assistant returned ${response.status}`);
}

const taskPackage = await response.json();
const douyinVideoTask = (taskPackage.tasks ?? []).find(
  (task) =>
    task.mediaReadinessGate?.mediaKind === "video" &&
    task.channel === "抖音" &&
    task.mediaReadinessGate?.readyForPlatformHandoff,
);

assertTruthy(douyinVideoTask, "ready Douyin video task should exist for dogfood distribution");
assertEquals(taskPackage.productionPipeline?.nextAction, "start_distribution", "production pipeline next action");
assertEquals(
  taskPackage.productionPipeline?.executionBoundary?.willRecordSubmittedBeforeExternalHandoff,
  true,
  "distribution pipeline records submitted before external handoff",
);
assertEquals(
  taskPackage.productionPipeline?.executionBoundary?.willClickExternalSubmit,
  false,
  "distribution pipeline must not click external submit",
);
assertEquals(taskPackage.productionPipeline?.executionBoundary?.storesCredentials, false, "distribution pipeline stores no credentials");
assertEquals(douyinVideoTask.mediaReadinessGate.renderedAssetPath, renderManifest.publicPath, "distribution uses latest MP4");

const runbookStepIds = (douyinVideoTask.runbook ?? []).map((step) => step.stepId);

for (const expectedStep of [
  "record_submitted",
  "open_publish_page",
  "fill_platform_material",
  "confirm_on_platform",
  "write_acknowledgement",
]) {
  assertContains(runbookStepIds.join(","), expectedStep, `runbook should include ${expectedStep}`);
}

if (runbookStepIds.indexOf("record_submitted") > runbookStepIds.indexOf("open_publish_page")) {
  throw new Error("runbook must record submitted before opening the external publish page");
}

assertEquals(douyinVideoTask.submittedPayloadTemplate?.eventType, "submitted", "submitted payload event type");
assertTruthy(douyinVideoTask.submittedPayloadTemplate?.publishReceipt, "submitted payload reuses publishReceipt");
assertEquals(
  douyinVideoTask.submittedPayloadTemplate?.publishReceipt?.channelOutcome?.status,
  "pending_review",
  "submitted payload starts pending platform review",
);
assertTruthy(douyinVideoTask.acknowledgementEndpoint, "task exposes acknowledgement writeback endpoint");
assertTruthy(douyinVideoTask.browserFillSessionEndpoint, "task exposes browser fill session endpoint");

const platformFillPayload = douyinVideoTask.platformFillPayload ?? {};

assertPlatformTextIsCustomerFacing(douyinVideoTask.draftText, "Douyin draft text should be customer-facing");
assertPlatformTextIsCustomerFacing(platformFillPayload.titleText, "Douyin title should be customer-facing");
assertPlatformTextIsCustomerFacing(platformFillPayload.bodyText, "Douyin body should be customer-facing");
assertPlatformTextIsCustomerFacing(platformFillPayload.ctaText, "Douyin CTA should be customer-facing");
assertPlatformTextIsCustomerFacing((platformFillPayload.topicTags ?? []).join(" "), "Douyin tags should be software-specific");
assertContains(platformFillPayload.bodyText, "平台素材包", "Douyin body should keep the product result promise");
assertContains(
  (platformFillPayload.mediaChecklist ?? []).join("\n"),
  renderManifest.publicPath,
  "Douyin media checklist should point at latest dogfood MP4",
);

console.log("software dogfood distribution copy contract verified");
