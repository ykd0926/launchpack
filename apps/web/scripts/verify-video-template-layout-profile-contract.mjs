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

const composition = "src/lib/avatar-explainer-composition.ts";
const videoCompiler = "src/lib/avatar-explainer-video.ts";

const layoutChecks = [
  ["buildTemplateMaterialLayoutProfile", "template-family material layout profile"],
  ["materialLayoutProfile", "composition uses selected layout profile"],
  ["data-material-layout-profile", "render HTML exposes layout profile"],
  ["data-material-role-layouts", "render HTML exposes material role layouts"],
  ["materialRoleLayouts", "timeline metadata carries material role layout plan"],
  ["layout-hero-fullscreen", "hero material gets fullscreen hook layout"],
  ["layout-detail-macro-orbit", "detail material gets macro orbit layout"],
  ["layout-usage-follow-pan", "usage material gets follow-pan layout"],
  ["layout-save-stack", "closing scene stacks generated material assets"],
  ["layout-software-result-screen", "software template uses result-screen staging"],
  ["layout-software-before-after", "software template uses before/after detail staging"],
  ["layout-food-sensory-closeup", "food template uses sensory closeup staging"],
  ["layout-fashion-fit-result", "fashion template uses fit-result staging"],
  ["layout-home-before-after", "home template uses before/after hero staging"],
  ["layout-knowledge-result-preview", "knowledge service template uses result-preview staging"],
  ["layout-skincare-texture-proof", "skincare template uses texture-proof staging"],
  ["template-family-single-focus-seeding", "skincare seeding family class"],
  ["template-family-result-first-demo", "software result-demo family class"],
  ["template-family-sensory-first", "food sensory family class"],
  ["template-family-fit-check", "fashion fit-check family class"],
  ["template-family-before-after", "home before/after family class"],
  ["template-family-result-preview", "knowledge result-preview family class"],
  ["sceneVisualModes", "timeline exposes scene visual modes"],
  ["full-screen-smash-zoom", "hook transition remains material-driven"],
  ["macro-focus-zoom", "detail transition remains material-driven"],
  ["handheld-follow-pan", "usage transition remains material-driven"],
  ["material-role-chip", "visible role chips are tied to material roles"],
  ["material-safe-frame", "safe frame avoids image cropping/overlap"],
  ["template-layout-rail", "viewer sees a compact rhythm rail instead of loose labels"],
];

for (const [expected, note] of layoutChecks) {
  assertContains(composition, expected, note);
}

const compilerChecks = [
  ["materialSlots: selectedVideoTemplate.materialSlots", "compiler passes template material slots"],
  ["materialImageBindings", "compiler passes generated/uploaded material image bindings"],
  ["buildProductCreativeAiAnalysis", "compiler uses confirmed product analysis"],
  ["const productCreativeRoute = productCreativeAnalysis.route", "compiler consumes confirmed analysis route"],
];

for (const [expected, note] of compilerChecks) {
  assertContains(videoCompiler, expected, note);
}

for (const file of [composition, videoCompiler]) {
  assertNotContains(file, "publishReceipt", "publish receipt schema in video layout");
  assertNotContains(file, "connector", "connector schema language in video layout");
}

assertContains("package.json", '"test:video-template-layout-profile"', "package script");

console.log("video template layout profile contract verified");
