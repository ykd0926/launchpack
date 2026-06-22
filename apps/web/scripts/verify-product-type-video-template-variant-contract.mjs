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

const router = "src/lib/product-creative-router.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const routerChecks = [
  ["export interface ProductVideoTemplateVariantProfile", "product type video template variant profile contract"],
  ["variantProfile: ProductVideoTemplateVariantProfile", "video template carries variant profile"],
  ["function buildProductVideoTemplateVariantProfile", "product type variant profile builder"],
  ["variantId: \"skincare_texture_proof\"", "skincare variant id"],
  ["variantId: \"software_result_walkthrough\"", "software variant id"],
  ["variantId: \"food_sensory_pop\"", "food variant id"],
  ["variantId: \"fashion_fit_switch\"", "fashion variant id"],
  ["variantId: \"home_before_after_transform\"", "home variant id"],
  ["variantId: \"knowledge_result_ladder\"", "knowledge variant id"],
  ["sceneVariantRules", "variant profile carries per-scene rules"],
  ["semanticEffectStack", "variant profile carries semantic effects"],
  ["variantProfile: buildProductVideoTemplateVariantProfile(productType)", "buildVideoTemplate attaches product variant"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const avatarChecks = [
  ["templateVariantId: string", "scene directive carries variant id"],
  ["variantSceneRole: string", "scene directive carries variant scene role"],
  ["semanticEffect: string", "scene directive carries semantic effect"],
  ["materialFraming: string", "scene directive carries material framing"],
  ["templateVariantProfile: ProductVideoTemplate[\"variantProfile\"]", "render spec carries variant profile"],
  ["function getVariantSceneRule", "render spec resolves variant scene rules"],
  ["const variantSceneRule = getVariantSceneRule", "scene directive consumes variant rule"],
  ["templateVariantProfile: videoTemplate.variantProfile", "render spec writes variant profile"],
  ["`template-variant:${videoTemplate.variantProfile.variantId}`", "render principles include template variant"],
  ["variantProfile: selectedVideoTemplate.variantProfile", "render package video template carries variant profile"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["const templateVariantProfile = video.renderPackage.videoTemplate.variantProfile", "composition reads variant profile"],
  ["templateVariantProfile,", "timeline metadata carries variant profile"],
  ["data-template-variant-profile", "composition exposes variant profile marker"],
  ["data-template-variant-opening-frame", "composition exposes variant opening frame"],
  ["template-variant-${escapeHtml(toCssToken(templateVariantProfile.variantId))}", "composition applies variant class"],
  ["template-variant-effect-stack", "composition renders semantic effect stack"],
  ["templateVariantProfile.semanticEffectStack", "composition consumes semantic effects"],
  ["data-template-variant-scene-role", "scene carries variant scene role"],
  ["data-template-variant-semantic-effect", "scene carries variant semantic effect"],
  ["data-template-variant-material-framing", "scene carries variant material framing"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const videoPackageChecks = [
  ["templateVariantProfile: video.renderPackage.videoTemplate.variantProfile", "standalone package manifest carries variant profile"],
  ["data-template-variant-profile", "standalone package exposes variant profile marker"],
  ["Template Variant", "standalone package renders variant blueprint item"],
  ["templateVariantProfile", "package summary carries variant profile"],
];

for (const [expected, note] of videoPackageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

const renderManifestChecks = [
  ["templateVariantProfile: AvatarExplainerVideo[\"renderPackage\"][\"videoTemplate\"][\"variantProfile\"]", "render artifact manifest carries variant profile"],
  ["templateVariantProfile: video.renderPackage.videoTemplate.variantProfile", "render manifest writes variant profile"],
  ["templateVariantProfile: video.renderPackage.videoTemplate.variantProfile", "render fingerprint includes variant profile"],
];

for (const [expected, note] of renderManifestChecks) {
  assertContains(renderManifest, expected, note);
}

for (const file of [router, avatarVideo, composition, videoPackageRoute, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in product type video template variants");
  assertNotContains(file, "attemptSchema", "attempt schema in product type video template variants");
  assertNotContains(file, "credentialStore", "credential store in product type video template variants");
}

assertContains(packageJson, '"test:product-type-video-template-variant"', "package script");

console.log("product type video template variant contract verified");
