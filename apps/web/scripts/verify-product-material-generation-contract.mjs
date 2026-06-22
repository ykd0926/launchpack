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

const planChecks = [
  ["export interface ProductMaterialReferenceImage", "reference image contract"],
  ["export interface ProductMaterialImageCandidate", "material image candidate contract"],
  ["export interface ProductMaterialGenerationPlan", "material generation plan contract"],
  ["buildProductCreativeAiAnalysis", "plan is routed through product creative analysis"],
  ["const route = productCreativeAnalysis.route", "plan consumes confirmed route from analysis"],
  ["buildProductMaterialGenerationPlan", "plan builder"],
  ["generatorPreference", "built-in first and API fallback preference"],
  ["export function normalizeOpenAiImageModel", "OpenAI image model alias normalization"],
  ['return "gpt-image-2"', "gpt-image-2 API model fallback"],
  ['if (trimmed === "image-2")', "image-2 user-facing alias is accepted"],
  ["fallbackModel = normalizeOpenAiImageModel(options?.fallbackModel)", "generation plan uses normalized fallback model"],
  ["sourceHints", "source image hints"],
  ["referenceImages", "reference image edit inputs"],
  ["usableForImageEdit", "reference image edit eligibility"],
  ["/generated/product-material-spf-hero-ai.png", "existing product hero image can seed image editing"],
  ["prompt:", "compiled image prompt"],
  ["visualPurityRules", "material prompts include visual purity rules"],
  ["No embedded text, no Chinese characters, no captions, no labels, no UI cards, no callout boxes inside the image", "material prompts ban baked-in text and label boxes"],
  ["文字和解释只由视频渲染层后期叠加", "material prompts reserve text for renderer overlays"],
  ["manifest.videoShotSpec.imageTextPolicy === expected.videoShotSpec.imageTextPolicy", "manifest compatibility includes image text policy"],
  ["safetyBoundary", "image generation safety boundary"],
  ["expectedPublicPath", "deterministic generated asset path"],
  ["needs_source_image", "missing source image state"],
];

for (const [expected, note] of planChecks) {
  assertContains("src/lib/product-material-generation-plan.ts", expected, note);
}

const apiChecks = [
  ["export const runtime = \"nodejs\"", "node runtime for file writes"],
  ["buildProductMaterialGenerationPlan", "API reuses generation plan"],
  ["GET(", "read-only material image plan endpoint"],
  ["POST(", "controlled material image generation endpoint"],
  ["confirmCost", "external image generation confirmation gate"],
  ["OPENAI_API_KEY", "OpenAI fallback credential gate"],
  ["OPENAI_IMAGE_MODEL", "configurable OpenAI image model"],
  ["normalizeOpenAiImageModel", "API normalizes image-2 alias to API model id"],
  ['normalizeOpenAiImageModel(getRequiredEnv("OPENAI_IMAGE_MODEL"))', "API uses shared normalized image model id"],
  ["https://api.openai.com/v1/images/generations", "OpenAI image generation endpoint"],
  ["https://api.openai.com/v1/images/edits", "OpenAI image edit endpoint"],
  ["generateOpenAiImageEdit", "reference-image edit generation path"],
  ["FormData", "multipart image edit request body"],
  ['form.append("image"', "reference image files attached to edit request"],
  ["candidate.referenceImages", "API chooses edit path when reference images exist"],
  ["public\", \"generated\", \"material-images\"", "generated material image output directory"],
  ["writeFile", "generated image file write"],
  ["needs_provider_config", "missing provider state"],
  ["generation_failed", "failed generation state"],
];

for (const [expected, note] of apiChecks) {
  assertContains("src/app/api/projects/[projectId]/material-images/route.ts", expected, note);
}

const componentChecks = [
  ['data-material-image-generation-plan="assets"', "assets material image generation panel marker"],
  ["initialPlan", "panel accepts server-built plan"],
  ["copyPrompt", "panel can copy built-in image prompt"],
  ["generateCandidate", "panel can call controlled generation API"],
  ["/material-images", "panel calls material image endpoint"],
  ["复制生图提示词", "user can use built-in image generation first"],
  ["参考图优化", "panel explains image edit mode"],
  ["activeCandidate.referenceImages", "panel renders reference images"],
  ["用 API 生成这张", "guarded API generation action"],
  ["查看完整提示词", "prompt is inspectable but not the primary UI"],
  ["generatedPublicPath", "generated image preview slot"],
];

for (const [expected, note] of componentChecks) {
  assertContains("src/components/material-image-generation-panel.tsx", expected, note);
}

const videoConsumptionChecks = [
  ["buildMaterialImageBindings", "video compiler resolves generated material images"],
  ["/generated/material-images/", "video compiler can consume generated material image directory"],
  ["recipe.outputObject", "video material binding follows material recipe output object"],
  ["sourceType: \"generated_material_image\"", "video prefers generated material images when present"],
  ["materialImageBindings", "render package carries material image bindings into composition"],
];

for (const [expected, note] of videoConsumptionChecks) {
  assertContains("src/lib/avatar-explainer-video.ts", expected, note);
}

assertContains(
  "src/lib/avatar-explainer-video.ts",
  "materialImageBindings,",
  "avatar video passes material bindings to composition for generated material lookup",
);

const assetsPageChecks = [
  ["MaterialImageGenerationPanel", "assets page renders material image generation panel"],
  ["buildProductMaterialGenerationPlan(project, derivedTruth)", "assets page builds plan from current truth model"],
  ["materialImageGenerationPlan", "assets page passes plan to panel"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

assertNotContains(
  "src/app/api/projects/[projectId]/material-images/route.ts",
  "submitted",
  "publish execution state in image generation API",
);
assertNotContains(
  "src/app/api/projects/[projectId]/material-images/route.ts",
  "publishReceipt",
  "publish receipt schema in image generation API",
);
assertContains("package.json", '"test:product-material-generation"', "package script");

console.log("product material generation contract verified");
