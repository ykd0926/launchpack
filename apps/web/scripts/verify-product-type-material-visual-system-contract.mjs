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

const plan = "src/lib/product-material-generation-plan.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const panel = "src/components/material-image-generation-panel.tsx";
const route = "src/app/api/projects/[projectId]/material-images/route.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const packageJson = "package.json";

const contractChecks = [
  ["export interface ProductMaterialVisualSystem", "material visual system contract"],
  ["materialVisualSystem: ProductMaterialVisualSystem", "candidate carries visual system"],
  ["export function buildProductMaterialVisualSystem", "exported product-type visual system builder"],
  ["materialVisualSystem,", "candidate writes visual system"],
  ["const materialVisualSystem = buildProductMaterialVisualSystem(route, recipe)", "candidate builds visual system from route and recipe"],
  ["materialVisualSystem", "prompt receives visual system"],
  ["类型视觉系统", "prompt exposes type visual system"],
  ["主体保真", "prompt exposes source fidelity policy"],
  ["画面语汇", "prompt exposes composition language"],
  ["素材角色焦点", "prompt exposes output-object focus"],
  ["不要生成", "prompt exposes negative rules"],
];

for (const [expected, note] of contractChecks) {
  assertContains(plan, expected, note);
}

const productTypeChecks = [
  ["software_ui_process_visual", "software visual system id"],
  ["skincare_texture_macro_visual", "skincare visual system id"],
  ["food_sensory_scene_visual", "food visual system id"],
  ["fashion_fit_grid_visual", "fashion visual system id"],
  ["home_before_after_visual", "home visual system id"],
  ["knowledge_step_card_visual", "knowledge visual system id"],
  ["generic_product_spotlight_visual", "generic visual system id"],
];

for (const [expected, note] of productTypeChecks) {
  assertContains(plan, expected, note);
}

const downstreamChecks = [
  ["visualSystemId", "visual system has inspectable id"],
  ["shotLanguage", "visual system carries shot language"],
  ["compositionCue", "visual system carries composition cue"],
  ["paletteCue", "visual system carries palette cue"],
  ["sourceImagePolicy", "visual system carries source image policy"],
  ["negativePromptRules", "visual system carries negative prompt rules"],
  ["outputObjectFocus", "visual system adapts to material output object"],
];

for (const [expected, note] of downstreamChecks) {
  assertContains(plan, expected, note);
}

const launchPlanChecks = [
  ["materialVisualSystem", "launch compilation plan preserves visual system"],
  ["visualSystemId: candidate.materialVisualSystem.visualSystemId", "launch summaries expose visual system id"],
  ["negativePromptRules: candidate.materialVisualSystem.negativePromptRules", "launch summaries expose negative prompt rules"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const panelChecks = [
  ["activeCandidate.materialVisualSystem.visualSystemId", "panel exposes active visual system id"],
  ["activeCandidate.materialVisualSystem.shotLanguage", "panel explains shot language"],
  ["activeCandidate.materialVisualSystem.compositionCue", "panel explains composition cue"],
  ["activeCandidate.materialVisualSystem.sourceImagePolicy", "panel explains source fidelity policy"],
  ["activeCandidate.materialVisualSystem.negativePromptRules.map", "panel exposes negative prompt rules"],
  ["data-material-visual-system-panel", "panel has inspectable visual-system section"],
];

for (const [expected, note] of panelChecks) {
  assertContains(panel, expected, note);
}

const generatedAssetChecks = [
  ["materialVisualSystem: candidate.materialVisualSystem", "generated asset returns material visual system"],
  ["routingGuidance: candidate.routingGuidance", "generated asset returns routing guidance"],
  ["videoShotSpec: candidate.videoShotSpec", "generated asset returns video-ready shot spec"],
];

for (const [expected, note] of generatedAssetChecks) {
  assertContains(route, expected, note);
}

const avatarVideoChecks = [
  ["type ProductMaterialVisualSystem", "avatar video imports visual system type"],
  ["materialVisualSystem: ProductMaterialVisualSystem", "video material binding carries visual system"],
  ["buildProductMaterialVisualSystem(productCreativeRoute, recipe)", "video binding rebuilds visual system from confirmed route"],
  ["materialVisualSystem,", "video binding writes visual system into every binding"],
];

for (const [expected, note] of avatarVideoChecks) {
  assertContains(avatarVideo, expected, note);
}

assertNotContains(plan, "connectorJob", "connector job schema in material visual system");
assertNotContains(plan, "attemptSchema", "attempt schema in material visual system");
assertNotContains(plan, "credentialStore", "credential store in material visual system");
assertNotContains(launchPlan, "connectorJob", "connector job schema in launch material visual system");
assertNotContains(launchPlan, "attemptSchema", "attempt schema in launch material visual system");
assertNotContains(launchPlan, "credentialStore", "credential store in launch material visual system");
assertNotContains(panel, "connectorJob", "connector job schema in panel material visual system");
assertNotContains(panel, "attemptSchema", "attempt schema in panel material visual system");
assertNotContains(panel, "credentialStore", "credential store in panel material visual system");
assertNotContains(route, "connectorJob", "connector job schema in material route visual system");
assertNotContains(route, "attemptSchema", "attempt schema in material route visual system");
assertNotContains(route, "credentialStore", "credential store in material route visual system");
assertNotContains(avatarVideo, "connectorJob", "connector job schema in avatar material visual system");
assertNotContains(avatarVideo, "attemptSchema", "attempt schema in avatar material visual system");
assertNotContains(avatarVideo, "credentialStore", "credential store in avatar material visual system");
assertContains(packageJson, '"test:product-type-material-visual-system"', "package script");

console.log("product type material visual system contract verified");
