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
const renderManifestLib = "src/lib/video-render-artifact-manifest.ts";
const route = "src/app/api/projects/[projectId]/distribution-assistant/route.ts";
const continueRoute = "src/app/api/projects/[projectId]/production-pipeline/continue/route.ts";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const compilationPlan = "src/lib/launch-distribution-compilation-plan.ts";
const projectModel = "src/lib/first-slice-project.ts";
const packageJson = "package.json";

const builderChecks = [
  ["export interface BrowserAssistedMaterialGenerationAction", "material generation recovery action contract"],
  ["actionId: \"generate_video_ready_materials\"", "material generation action id"],
  ["materialImagesEndpoint", "material images endpoint in recovery action"],
  ["assetsPagePath", "assets workbench path in recovery action"],
  ["pendingRecipeIds", "missing material recipe list in recovery action"],
  ["requiresCostConfirmation: true", "material generation cost confirmation guardrail"],
  ["export interface BrowserAssistedVideoRenderAction", "video render recovery action contract"],
  ["actionId: \"render_video_for_platform_handoff\"", "video render action id"],
  ["payloadTemplate: {", "video render payload contract"],
  ["confirmRender: true", "video render confirmation guardrail"],
  ["requiresRenderConfirmation: true", "video render confirmation requirement"],
  ["expectedManifestKind: \"video_render_artifact_manifest\"", "video render sidecar manifest expectation"],
  ["export interface BrowserAssistedProductionPipeline", "one-click production pipeline contract"],
  ["pipelineKind: \"product_materials_to_distribution\"", "product-to-distribution pipeline kind"],
  ["nextAction: \"generate_materials\" | \"render_video\" | \"start_distribution\" | \"fix_scene_assembly\"", "bounded production next action"],
  ["willClickExternalSubmit: false", "pipeline does not click external submit"],
  ["productionPipeline: BrowserAssistedProductionPipeline", "task package carries production pipeline"],
  ["function buildProductionPipeline", "production pipeline builder"],
  ["continueEndpoint", "production pipeline continue endpoint"],
  ["confirmContinue: true", "production pipeline explicit confirmation payload"],
  ["export interface BrowserAssistedMediaReadinessGate", "media readiness gate contract"],
  ["mediaKind: \"graphic\" | \"video\"", "media kind discriminator"],
  ["readyForPlatformHandoff: boolean", "handoff readiness flag"],
  ["renderEndpoint", "video render endpoint in task gate"],
  ["packageEndpoint", "video package endpoint in task gate"],
  ["renderedAssetPath", "rendered video asset path in task gate"],
  ["sceneAssemblyCount", "scene assembly count in task gate"],
  ["materialReadyForTemplateRendering", "video material readiness handoff flag"],
  ["materialGenerationReadiness", "video material readiness summary in task gate"],
  ["materialGenerationAction", "video material recovery action in task gate"],
  ["videoRenderAction", "video render recovery action in task gate"],
  ["function isVideoDistributionAsset", "video asset classifier"],
  ["function buildMaterialGenerationAction", "material generation action builder"],
  ["function buildVideoRenderAction", "video render action builder"],
  ["function findLatestCompatibleRenderedVideoAssetPath", "compatible rendered MP4 lookup"],
  ["isVideoRenderArtifactManifestCompatible", "render manifest compatibility gate"],
  ["buildVideoRenderArtifactFingerprint", "current video render fingerprint gate"],
  [".manifest.json", "render sidecar manifest lookup"],
  ["function buildMediaReadinessGate", "task media readiness builder"],
  ["mediaReadinessGate", "task item carries media readiness"],
  ["video.renderPackage.sceneAssemblyPlan.length === video.scenes.length", "scene assembly readiness check"],
  ["renderPackage.materialGenerationReadiness", "task media gate reads material generation readiness"],
  ["materialRecoveryPlan.pendingRecipeIds", "material action derives pending recipes from recovery plan"],
  ["recoveryReason", "material action explains recovery reason"],
  ["mediaReadinessGate.readyForPlatformHandoff", "browser task readiness uses gate"],
  ["material_generation_required", "material generation blocked status"],
  ["render_required", "video render required status"],
  ["scene_assembly_incomplete", "scene assembly blocked status"],
  ["rendered", "rendered video ready status"],
  ["normalizedChannel === \"抖音\"", "video asset classifier recognizes Douyin Chinese channel"],
  ["normalizedChannel === \"视频号\"", "video asset classifier recognizes WeChat Channels Chinese channel"],
];

for (const [expected, note] of builderChecks) {
  assertContains(taskBuilder, expected, note);
}

const renderManifestChecks = [
  ["export interface VideoRenderArtifactManifest", "shared render artifact manifest contract"],
  ["buildVideoRenderArtifactFingerprint", "shared render fingerprint builder"],
  ["isVideoRenderArtifactManifestCompatible", "shared render compatibility helper"],
];

for (const [expected, note] of renderManifestChecks) {
  assertContains(renderManifestLib, expected, note);
}

const routeChecks = [
  ["deriveProductTruth(project)", "distribution route rebuilds derived truth"],
  ["buildAvatarExplainerVideo(project, derivedTruth)", "distribution route rebuilds avatar video"],
  ["buildBrowserAssistedDistributionTask(project, {", "distribution route passes video context"],
  ["avatarExplainerVideo", "distribution route includes video context"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const videoRenderRouteChecks = [
  ["const refreshedBundle = getExportBundle(projectId)", "video render refreshes compiled bundle after writing manifest"],
  ["const refreshedProductionBlueprint =", "video render names post-render production blueprint"],
  [
    "refreshedBundle?.compiledObjects.launchCompilationPlan.productionBlueprint ?? productionBlueprint",
    "video render derives post-render production blueprint",
  ],
  [
    "productionBlueprint: refreshedProductionBlueprint",
    "video render manifest and response use post-render production blueprint",
  ],
];

for (const [expected, note] of videoRenderRouteChecks) {
  assertContains("src/app/api/projects/[projectId]/video-render/route.ts", expected, note);
}

const continueRouteChecks = [
  ["export const runtime = \"nodejs\"", "pipeline continue route runs in node runtime"],
  ["payload.confirmContinue !== true", "pipeline continue route requires explicit confirmation"],
  ["buildBrowserAssistedDistributionTask(project, {", "pipeline continue route rebuilds current task package"],
  ["productionPipeline.nextAction", "pipeline continue route follows compiled next action"],
  ["materialGenerationAction.materialImagesEndpoint", "pipeline continue route reuses material generation action"],
  ["confirmCost: true", "pipeline continue route preserves material generation confirmation"],
  ["videoRenderAction.renderEndpoint", "pipeline continue route reuses video render action"],
  ["confirmRender: true", "pipeline continue route preserves video render confirmation"],
  ["distribution-assistant/execute", "pipeline continue route reuses submitted-first executor"],
  ["browserFillSessionEndpoint", "pipeline continue route reuses browser fill session endpoint"],
  ["browser_fill_ready", "pipeline continue route can return browser fill readiness"],
  ["browserExecutionManifest", "pipeline continue route returns browser execution manifest"],
  ["browserExecutionDryRunReport", "pipeline continue route returns browser dry-run report"],
  ["stop_before_external_submit", "pipeline continue route preserves browser stop boundary"],
  ["willClickExternalSubmit: false", "pipeline continue route preserves external submit boundary"],
  ["storesCredentials: false", "pipeline continue route does not store credentials"],
];

for (const [expected, note] of continueRouteChecks) {
  assertContains(continueRoute, expected, note);
}

const exportChecks = [
  ["buildBrowserAssistedDistributionTask(project, {", "export bundle passes video context"],
  ["avatarExplainerVideo: compiledObjects.avatarExplainerVideo", "export bundle uses compiled video"],
];

for (const [expected, note] of exportChecks) {
  assertContains(projectModel, expected, note);
}

assertContains(compilationPlan, "buildBrowserAssistedDistributionTask(project, {", "launch plan passes video context");
assertContains(compilationPlan, "mediaReadinessGate", "launch plan includes media readiness gate");
assertContains(compilationPlan, "materialReadyForTemplateRendering", "launch plan surfaces material readiness gate");
assertContains(compilationPlan, "fallbackMaterialCount", "launch plan exposes fallback material count");
assertContains(compilationPlan, "materialGenerationAction", "launch plan exposes material generation action");
assertContains(compilationPlan, "videoRenderAction", "launch plan exposes video render action");
assertContains(compilationPlan, "productionPipeline", "launch plan exposes one-click production pipeline");

const componentChecks = [
  ["const productionPipeline = task.productionPipeline", "component reads compiled production pipeline"],
  ["productionPipeline.continueEndpoint", "component calls backend production pipeline endpoint"],
  ["browserExecutionManifestJson", "component can store manifest returned by pipeline"],
  ["browserExecutionDryRunReport", "component can store dry-run returned by pipeline"],
  ["data-production-pipeline-next-action", "component exposes pipeline next action marker"],
  ["continueProductionPipeline", "component can continue the production pipeline"],
  ["productionPipeline.nextAction === \"generate_materials\"", "component handles material generation next action"],
  ["productionPipeline.nextAction === \"render_video\"", "component handles video render next action"],
  ["productionPipeline.nextAction === \"start_distribution\"", "component handles distribution next action"],
  ["继续生成可分发视频", "customer-facing one-click production action"],
  ["const readyHandoffTasks", "component filters ready handoff tasks"],
  ["readyHandoffTasks[0]", "component prefers ready tasks"],
  ["taskItem.mediaReadinessGate.readyForPlatformHandoff", "component blocks unready task start"],
  ["mediaReadinessGate", "component renders media readiness"],
  ["data-material-generation-readiness", "component exposes material generation readiness"],
  ["material_generation_required", "component distinguishes material generation blocker"],
  ["generateMissingVideoMaterials", "component can trigger material generation recovery"],
  ["materialGenerationAction.materialImagesEndpoint", "component calls recovery material endpoint"],
  ["/projects/${task.projectId}/assets", "component links to material workbench"],
  ["confirmCost: true", "component preserves cost confirmation in recovery payload"],
  ["batch: true", "component uses existing batch material generation"],
  ["videoRenderAction.renderEndpoint", "component calls video render endpoint"],
  ["renderVideoForPlatformHandoff", "component can trigger video render recovery"],
  ["confirmRender: true", "component preserves render confirmation in recovery payload"],
  ["生成 MP4 成片", "customer-facing video render recovery action"],
  ["预览视频", "customer-facing video preview link"],
  ["生成缺失素材图", "customer-facing material recovery action"],
  ["视频成片状态", "customer-facing video readiness copy"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [taskBuilder, route, continueRoute, exportPage, exportComponent, compilationPlan, projectModel, renderManifestLib]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "credentialStore", "credential storage schema");
}

for (const unexpected of ["鎶栭煶", "瑙嗛", "閹舵牠鐓", "鐟欏棝"]) {
  assertNotContains(taskBuilder, unexpected, "mojibake platform channel literal");
}

assertContains(packageJson, '"test:video-ready-distribution-handoff"', "package script");

console.log("video-ready distribution handoff contract verified");
