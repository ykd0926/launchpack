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

const route = "src/app/api/projects/[projectId]/material-images/route.ts";
const panel = "src/components/material-image-generation-panel.tsx";
const plan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";

const routeChecks = [
  ["generateMaterialImageCandidate", "shared single-candidate generator"],
  ["generateMaterialImageBatch", "batch material image generator"],
  ["product_material_image_generation_manifest", "generated material image manifest kind"],
  [".manifest.json", "sidecar manifest file next to generated PNG"],
  ["await writeFile(manifestPath", "manifest is persisted beside generated image"],
  ["generatedAssetManifest", "generated asset response carries manifest"],
  ["isGeneratedAssetManifestCompatible", "route gates generated PNG with manifest compatibility"],
  ["getGeneratedPathsByRecipeId(projectId, initialPlan, generatedAssetManifestsByRecipeId)", "generated path readback requires compatible manifest"],
  ["payload.batch === true", "explicit batch request switch"],
  ["confirmCost", "cost confirmation still required"],
  ["needs_cost_confirmation", "batch is blocked before confirmation"],
  ["getImageModel()", "batch still uses configured image model"],
  ["assets: generatedAssets", "batch returns all generated assets"],
  ["batchSummary", "batch returns a reviewable summary"],
  ["candidate.status !== \"generated\"", "batch skips already generated images"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const panelChecks = [
  ["copyBuiltInImagegenPackage", "Codex built-in imagegen package is the primary action"],
  ["复制 Codex 生图包", "user-facing built-in imagegen package button"],
  ["generateAllCandidates", "API fallback batch action"],
  ["API 兜底生成", "API batch generation is labeled as fallback"],
  ["batch: true", "panel calls batch API mode"],
  ["payload.assets", "panel reads batch asset result"],
  ["会一次生成", "cost warning for batch generation"],
  ["刷新素材状态", "user can refresh generated image readiness"],
];

for (const [expected, note] of panelChecks) {
  assertContains(panel, expected, note);
}

const downstreamChecks = [
  [plan, "buildProductCreativeAiAnalysis", "batch plan is based on confirmed product analysis"],
  [plan, "const route = productCreativeAnalysis.route", "batch plan consumes the confirmed analysis route"],
  [plan, "export interface ProductMaterialGeneratedAssetManifest", "candidate manifest contract"],
  [plan, "generatedAssetManifest?: ProductMaterialGeneratedAssetManifest | null", "candidate carries generated asset manifest"],
  [plan, "generatedAssetManifestsByRecipeId", "plan can read generated manifest by recipe"],
  [plan, "export function getProductMaterialGenerationMode", "shared generation mode helper"],
  [plan, "export function isGeneratedAssetManifestCompatible", "shared manifest compatibility helper"],
  [plan, "manifest.materialVisualSystem.visualSystemId === expected.materialVisualSystem.visualSystemId", "manifest must match current visual system"],
  [plan, "manifest.routingGuidance.templateFamily === expected.routingGuidance.templateFamily", "manifest must match current template family"],
  [plan, "manifest.videoShotSpec.shotType === expected.videoShotSpec.shotType", "manifest must match current video shot type"],
  [avatarVideo, "materialImageBindings", "video compiler consumes generated material images"],
  [avatarVideo, "/generated/material-images/", "video compiler checks generated material image directory"],
  [avatarVideo, "generatedAssetManifest", "video binding carries generated material manifest"],
  [avatarVideo, "getGeneratedMaterialImageManifest", "video compiler reads generated material manifest"],
  [avatarVideo, "getProductMaterialGenerationMode(project, recipe)", "video binding uses the same generation mode as material plan"],
  [avatarVideo, "isGeneratedAssetManifestCompatible", "video generated binding requires compatible manifest"],
];

for (const [file, expected, note] of downstreamChecks) {
  assertContains(file, expected, note);
}

for (const file of [route, panel, plan, avatarVideo]) {
  assertNotContains(file, "publishReceipt", "publish receipt schema in material generation");
  assertNotContains(file, "connector", "connector schema language in material generation");
}

assertContains("package.json", '"test:material-image-batch"', "package script");

console.log("material image batch generation contract verified");
