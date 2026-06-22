import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const appRoot = process.cwd();
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";
const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const forbiddenSourceTerms = ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"];

function assert(condition, note) {
  if (!condition) {
    throw new Error(note);
  }
}

function assertEquals(actual, expected, note) {
  if (actual !== expected) {
    throw new Error(`${note}: expected ${expected}, got ${actual}`);
  }
}

function assertNotMatches(value, pattern, note) {
  if (pattern.test(String(value ?? ""))) {
    throw new Error(`${note}: matched ${pattern}`);
  }
}

function readJson(path) {
  assert(existsSync(path), `Missing JSON file: ${path}`);
  return JSON.parse(readFileSync(path, "utf8"));
}

function readPngSize(path) {
  const buffer = readFileSync(path);
  const signature = buffer.toString("ascii", 1, 4);

  assert(signature === "PNG", `Material image must be a PNG: ${path}`);

  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

async function fetchJson(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();
  let body = null;

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${path} returned non-JSON ${response.status}: ${text.slice(0, 300)}`);
  }

  return { response, body, text };
}

function latestRenderManifest() {
  const renderRoot = join(appRoot, "public", "generated", "video-renders", projectId);

  assert(existsSync(renderRoot), `Missing dogfood render directory: ${renderRoot}`);

  const manifestFiles = readdirSync(renderRoot)
    .filter((name) => name.endsWith(".manifest.json"))
    .map((name) => {
      const fullPath = join(renderRoot, name);

      return {
        fullPath,
        mtimeMs: statSync(fullPath).mtimeMs,
      };
    })
    .sort((left, right) => right.mtimeMs - left.mtimeMs);

  assert(manifestFiles.length > 0, `No MP4 render manifest found for ${projectId}`);

  const manifest = readJson(manifestFiles[0].fullPath);
  const mp4Path = join(appRoot, "public", manifest.publicPath.replace(/^\//, ""));

  assert(existsSync(mp4Path), `Rendered MP4 is missing: ${mp4Path}`);

  return {
    manifestPath: manifestFiles[0].fullPath,
    mp4Path,
    manifest,
    mp4Size: statSync(mp4Path).size,
  };
}

function findProject() {
  const projects = readJson(join(appRoot, "data", "projects.json"));
  const project = projects.find((item) => item.id === projectId);

  assert(project, `Project ${projectId} must exist in data/projects.json`);

  return project;
}

function isTrueSubmittedHandoff(event) {
  return (
    event?.eventType === "submitted" &&
    !event.publishReceipt?.externalAcknowledgement &&
    !event.publishReceipt?.submissionReferenceId
  );
}

function isAcknowledgementEvent(event) {
  return (
    event?.eventType === "submitted" &&
    Boolean(event.publishReceipt?.externalAcknowledgement) &&
    Boolean(event.publishReceipt?.submissionReferenceId)
  );
}

function latestTrueSubmittedEvent(events, assetType) {
  return [...events]
    .filter((event) => event.assetType === assetType && isTrueSubmittedHandoff(event))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))[0];
}

function findAssemblyStep(sceneId) {
  const step = (manifest.sceneAssemblyPlan ?? []).find((item) => item.sceneId === sceneId);

  assert(step, `Missing scene assembly step: ${sceneId}`);

  return step;
}

function assertNoTripleRepeatedMaterialRecipe() {
  const plan = manifest.sceneAssemblyPlan ?? [];

  assert(plan.length >= 6, `Dogfood video needs a full scene assembly plan, got ${plan.length}`);

  for (let index = 2; index < plan.length; index += 1) {
    const run = [plan[index - 2], plan[index - 1], plan[index]];
    const recipeId = run[0]?.materialRecipeId;

    assert(
      !recipeId || !run.every((step) => step?.materialRecipeId === recipeId),
      `Dogfood software video must not reuse ${recipeId} for three consecutive scenes: ${run
        .map((step) => step.sceneId)
        .join(" -> ")}`,
    );
  }
}

function assertCustomerFacingText(value, note) {
  const blockedPatterns = [
    /\btruth model\b/i,
    /\bproduct materials\b/i,
    /\blaunch distribution pack\b/i,
    /\bpublishReceipt\b/i,
    /\bsubmitted\b/i,
    /connector schema/i,
    /attempt schema/i,
  ];

  for (const pattern of blockedPatterns) {
    assertNotMatches(value, pattern, note);
  }
}

function assertNoForbiddenSchemas() {
  const files = [
    "src/lib/browser-assisted-distribution-task.ts",
    "src/lib/browser-execution-manifest.ts",
    "src/app/api/projects/[projectId]/feedback/acknowledgement/route.ts",
    "src/app/api/projects/[projectId]/distribution-assistant/execute/route.ts",
  ];

  for (const file of files) {
    const content = readFileSync(join(appRoot, file), "utf8");

    for (const term of forbiddenSourceTerms) {
      assert(!content.includes(term), `${file} must not introduce ${term}`);
    }
  }
}

const project = findProject();
const feedbackEvents = project.feedbackEvents ?? [];
const { manifestPath, mp4Path, manifest, mp4Size } = latestRenderManifest();

assertEquals(manifest.manifestKind, "video_render_artifact_manifest", "dogfood MP4 manifest kind");
assertEquals(manifest.projectId, projectId, "dogfood MP4 manifest project id");
assert(mp4Size > 1_000_000, `Rendered MP4 should be non-trivial, got ${mp4Size} bytes`);
assertEquals(manifest.productionBlueprint?.readinessLevel, "ready_to_distribute", "dogfood blueprint readiness");
assertEquals(
  manifest.productionBlueprint?.distributionExecution?.nextAction,
  "start_distribution",
  "dogfood blueprint distribution next action",
);
assertEquals(manifest.productionBlueprint?.productAnalysis?.productType, "software_tool", "dogfood product type");
assertEquals(
  manifest.productionBlueprint?.videoAssembly?.templateFamily,
  "result-first-demo",
  "dogfood video template family",
);
assertEquals(
  manifest.materialGenerationReadiness?.readyForTemplateRendering,
  true,
  "dogfood material readiness",
);
assertEquals(
  manifest.materialGenerationReadiness?.fallbackMaterialCount,
  0,
  "dogfood video must not rely on fallback/demo material",
);

for (const recipeId of ["software-result-screen", "software-before-after", "software-proof-card"]) {
  const job = (manifest.productionBlueprint?.materialImageJobs ?? []).find((item) => item.recipeId === recipeId);
  const binding = (manifest.materialImageBindings ?? []).find((item) => item.recipeId === recipeId);

  assert(job, `Missing material image job: ${recipeId}`);
  assertEquals(job.status, "generated", `Material image job status for ${recipeId}`);
  assert(binding?.manifestPublicPath, `Missing manifest-backed material binding for ${recipeId}`);
  const materialPngPath = join(appRoot, "public", binding.publicPath.replace(/^\//, ""));

  assert(existsSync(materialPngPath), `Missing material PNG for ${recipeId}`);
  assert(
    existsSync(join(appRoot, "public", binding.manifestPublicPath.replace(/^\//, ""))),
    `Missing material manifest for ${recipeId}`,
  );

  const { width, height } = readPngSize(materialPngPath);

  assertEquals(width, 1080, `Material PNG width for ${recipeId}`);
  assertEquals(height, 1920, `Material PNG height for ${recipeId}`);
}

assertNoTripleRepeatedMaterialRecipe();
assertEquals(
  findAssemblyStep("scene-hook").materialRecipeId,
  "software-result-screen",
  "dogfood hook scene must open on the final software result",
);
assertEquals(
  findAssemblyStep("scene-pain-point").materialRecipeId,
  "software-before-after",
  "dogfood pain scene must show the messy-input before/after contrast",
);
assertEquals(
  findAssemblyStep("scene-mechanism").materialRecipeId,
  "software-result-screen",
  "dogfood mechanism scene must return to the actual product result screen",
);
assertEquals(
  findAssemblyStep("scene-proof").materialRecipeId,
  "software-proof-card",
  "dogfood proof scene must use the credible result card",
);
assertEquals(
  findAssemblyStep("scene-scenario").materialRecipeId,
  "software-before-after",
  "dogfood scenario scene must show the workflow contrast in context",
);
assertEquals(
  findAssemblyStep("scene-cta").materialRecipeId,
  "software-result-screen",
  "dogfood CTA scene must close on the final software result",
);

const latestSubmitted = latestTrueSubmittedEvent(feedbackEvents, "demo_post");
assert(latestSubmitted, "Dogfood demo_post needs at least one true submitted handoff event");

const acknowledgementEvents = feedbackEvents.filter((event) => event.assetType === "demo_post" && isAcknowledgementEvent(event));
assert(acknowledgementEvents.length > 0, "Dogfood demo_post needs at least one external acknowledgement event");

for (const acknowledgementEvent of acknowledgementEvents) {
  const referenced = feedbackEvents.find((event) => event.id === acknowledgementEvent.publishReceipt.submissionReferenceId);

  assert(referenced, `Acknowledgement ${acknowledgementEvent.id} references missing submission`);
  assert(isTrueSubmittedHandoff(referenced), `Acknowledgement ${acknowledgementEvent.id} must reference a true submitted handoff`);
}

const { response: taskResponse, body: taskPackage } = await fetchJson(`/api/projects/${projectId}/distribution-assistant`);
assertEquals(taskResponse.status, 200, "distribution-assistant status");
assertEquals(taskPackage.productionPipeline?.nextAction, "start_distribution", "distribution package next action");
assertEquals(
  taskPackage.productionPipeline?.executionBoundary?.willRecordSubmittedBeforeExternalHandoff,
  true,
  "distribution package records submitted before external handoff",
);
assertEquals(taskPackage.productionPipeline?.executionBoundary?.willClickExternalSubmit, false, "distribution package submit boundary");
assertEquals(taskPackage.productionPipeline?.executionBoundary?.storesCredentials, false, "distribution package credential boundary");

const task = (taskPackage.tasks ?? []).find((item) => item.taskId === taskPackage.productionPipeline?.targetTaskId);
assert(task, "Target distribution task must exist");
assertEquals(task.taskId, `${projectId}:demo_post:抖音`, "target dogfood distribution task");
assertEquals(task.mediaReadinessGate?.mediaKind, "video", "target task media kind");
assertEquals(task.mediaReadinessGate?.status, "rendered", "target task media status");
assertEquals(task.mediaReadinessGate?.readyForPlatformHandoff, true, "target task handoff readiness");
assertEquals(task.mediaReadinessGate?.renderedAssetPath, manifest.publicPath, "target task uses latest MP4");
assertEquals(task.mediaReadinessGate?.materialGenerationReadiness?.fallbackMaterialCount, 0, "target task has no fallback materials");
assertEquals(task.acknowledgementPayloadTemplate?.submissionReferenceId, latestSubmitted.id, "task ack template submitted binding");

for (const text of [
  task.draftText,
  task.platformFillPayload?.titleText,
  task.platformFillPayload?.bodyText,
  task.platformFillPayload?.ctaText,
  (task.platformFillPayload?.topicTags ?? []).join(" "),
]) {
  assertCustomerFacingText(text, "dogfood platform text must be customer-facing");
}

for (const action of task.writebackActions ?? []) {
  assertEquals(action.isReady, true, `writeback action ${action.eventType} readiness`);
  assert(
    action.href?.includes(`submissionReferenceId=${latestSubmitted.id}`),
    `writeback action ${action.eventType} must bind latest true submitted event`,
  );
}

const { response: fillResponse, body: fillSession } = await fetchJson(
  `/api/projects/${projectId}/distribution-assistant/browser-fill-session`,
  {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ taskId: task.taskId }),
  },
);

assertEquals(fillResponse.status, 200, "browser fill session status");
assertEquals(fillSession.submittedEventId, latestSubmitted.id, "browser fill session submitted binding");
assertEquals(fillSession.willClickExternalSubmit, false, "browser fill session submit boundary");
assertEquals(fillSession.storesCredentials, false, "browser fill session credential boundary");
assertEquals(
  fillSession.browserExecutionManifest?.handoff?.acknowledgementPayloadTemplate?.submissionReferenceId,
  latestSubmitted.id,
  "browser manifest acknowledgement binding",
);
assertEquals(
  fillSession.browserExecutionRunnerBundle?.acknowledgementHandoff?.acknowledgementPayloadTemplate?.submissionReferenceId,
  latestSubmitted.id,
  "runner bundle acknowledgement binding",
);
assertEquals(
  fillSession.browserCommandRunnerSession?.acknowledgementHandoff?.acknowledgementPayloadTemplate?.submissionReferenceId,
  latestSubmitted.id,
  "browser command runner acknowledgement binding",
);

const badReceiptText = "audit should not write this acknowledgement without submissionReferenceId";
const { response: badAckResponse } = await fetchJson(`/api/projects/${projectId}/feedback/acknowledgement`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    assetType: "demo_post",
    channel: "抖音",
    receiptText: badReceiptText,
  }),
});

assertEquals(badAckResponse.status, 409, "acknowledgement endpoint missing submissionReferenceId gate");
assert(
  !readFileSync(join(appRoot, "data", "projects.json"), "utf8").includes(badReceiptText),
  "Rejected acknowledgement text must not be persisted",
);

assertNoForbiddenSchemas();

const auditSummary = {
  projectId,
  productType: manifest.productionBlueprint.productAnalysis.productType,
  templateFamily: manifest.productionBlueprint.videoAssembly.templateFamily,
  manifestPath,
  mp4Path,
  mp4Size,
  latestSubmittedEventId: latestSubmitted.id,
  acknowledgementEventCount: acknowledgementEvents.length,
  targetTaskId: task.taskId,
  renderedAssetPath: task.mediaReadinessGate.renderedAssetPath,
  stopBeforeExternalSubmit: !fillSession.willClickExternalSubmit,
  storesCredentials: fillSession.storesCredentials,
};

console.log(JSON.stringify(auditSummary, null, 2));
console.log("software dogfood e2e audit verified");
