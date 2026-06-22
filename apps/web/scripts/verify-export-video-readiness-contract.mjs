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

const readinessModel = "src/lib/export-video-readiness.ts";
const readinessCard = "src/components/export-video-readiness-card.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const avatarVideo = "src/lib/avatar-explainer-video.ts";

const modelChecks = [
  ["export interface ExportVideoReadinessSummary", "readiness summary contract"],
  ["buildExportVideoReadinessSummary", "readiness summary builder"],
  ["materialGenerationReadiness", "summary carries video-level material generation readiness"],
  ["manifestCoverageLabel", "summary exposes generated manifest coverage label"],
  ["materialLayoutProfile", "summary carries video layout profile"],
  ["materialSourceCounts", "summary counts generated/uploaded/fallback material sources"],
  ["generated_material_image", "summary recognizes generated material images"],
  ["uploaded_reference_image", "summary recognizes uploaded product images"],
  ["demo_fallback_image", "summary recognizes fallback material images"],
  ["readyForVideoHandoff", "summary exposes handoff readiness"],
  ["extractMaterialLayoutProfile", "summary reads composition layout metadata"],
  ["video.renderPackage.videoTemplate", "summary reads selected video template"],
  ["video.renderPackage.materialImageBindings", "summary reads material image bindings"],
  ["video.renderPackage.materialGenerationReadiness", "summary reads compiler material generation readiness"],
];

for (const [expected, note] of modelChecks) {
  assertContains(readinessModel, expected, note);
}

const cardChecks = [
  ["data-export-video-readiness=\"summary\"", "export page video readiness card marker"],
  ["data-video-template-family", "card exposes selected video template family"],
  ["data-material-layout-profile", "card exposes material layout profile"],
  ["data-material-generation-readiness", "card exposes material generation readiness"],
  ["生成素材就绪", "card shows generated material readiness"],
  ["manifestCoverageLabel", "card shows manifest coverage"],
  ["视频成片准备度", "user-facing readiness title"],
  ["产品类型", "card shows confirmed/recommended product type"],
  ["视频模板", "card shows template choice"],
  ["素材图使用", "card shows material image usage"],
  ["画面布局", "card shows layout profile"],
  ["生成图", "card shows generated image count"],
  ["用户图", "card shows uploaded/reference count"],
  ["示例图", "card shows fallback count"],
];

for (const [expected, note] of cardChecks) {
  assertContains(readinessCard, expected, note);
}

const exportChecks = [
  ["ExportVideoReadinessCard", "export page renders video readiness card"],
  ["buildExportVideoReadinessSummary", "export page builds video readiness from runtime video package"],
  ["videoReadinessSummary", "export page passes summary to card"],
  ["ExportVideoHandoffActions", "existing video handoff stays available after readiness"],
];

for (const [expected, note] of exportChecks) {
  assertContains(exportPage, expected, note);
}

const compilerChecks = [
  ["buildProductCreativeAiAnalysis", "video compiler still uses confirmed product analysis"],
  ["const productCreativeRoute = productCreativeAnalysis.route", "video compiler consumes confirmed analysis route"],
  ["materialImageBindings", "video compiler still carries material image bindings"],
  ["export interface AvatarExplainerMaterialGenerationReadiness", "video compiler material generation readiness contract"],
  ["buildMaterialGenerationReadiness", "video compiler builds material generation readiness"],
  ["materialGenerationReadiness", "render package carries material generation readiness"],
  ["manifestBackedGeneratedCount", "readiness counts generated images with manifests"],
  ["fallbackMaterialCount", "readiness counts fallback materials"],
  ["videoTemplate", "video compiler still carries selected video template"],
];

for (const [expected, note] of compilerChecks) {
  assertContains(avatarVideo, expected, note);
}

for (const file of [readinessModel, readinessCard]) {
  assertNotContains(file, "publishReceipt", "publish receipt schema in video readiness");
  assertNotContains(file, "connector", "connector schema language in video readiness");
}

assertContains("package.json", '"test:export-video-readiness"', "package script");

console.log("export video readiness contract verified");
