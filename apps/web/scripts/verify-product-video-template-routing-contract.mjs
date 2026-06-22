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
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";

const routerChecks = [
  ["export interface ProductVideoTemplateMaterialSlot", "video template material slot contract"],
  ["materialSlots: ProductVideoTemplateMaterialSlot[]", "template declares required material slots"],
  ["templateFamily:", "route-level viral template family"],
  ["scenePurpose", "slot says why this material appears in the video"],
  ["motionUse", "slot maps material to meaningful motion"],
  ['materialRole: "hero"', "hero material role"],
  ['materialRole: "detail"', "detail material role"],
  ['materialRole: "usage"', "usage material role"],
  ['recipeOutputObject: "hero_image"', "slot can bind to hero image recipes"],
  ['recipeOutputObject: "macro_detail"', "slot can bind to detail recipes"],
  ['recipeOutputObject: "usage_scene"', "slot can bind to usage scene recipes"],
  ['templateFamily: "single-focus-seeding"', "skincare template family"],
  ['templateFamily: "result-first-demo"', "software template family"],
  ['templateFamily: "sensory-first"', "food template family"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const avatarChecks = [
  ["materialSlots: ProductVideoTemplate[\"materialSlots\"]", "render package carries selected template material slots"],
  ["selectedVideoTemplate.materialSlots", "avatar compiler passes template slots downstream"],
  ["getRecipeForMaterialSlot", "image binding follows template material slots before falling back"],
  ["slot.recipeOutputObject", "slot chooses matching recipe output object"],
  ["slot.motionUse", "binding preserves why this material moves"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["materialSlots: video.renderPackage.videoTemplate.materialSlots", "composition timeline exposes material slot plan"],
  ["data-template-material-slots", "composition exposes slot count for QA"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const pageChecks = [
  ["productCreativeRoute.douyinVideoTemplate.materialSlots", "assets page shows how template consumes generated materials"],
  ["模板会怎么用素材", "user-facing material-to-video bridge"],
  ["slot.motionUse", "assets page surfaces meaningful motion use"],
];

for (const [expected, note] of pageChecks) {
  assertContains(assetsPage, expected, note);
}

assertNotContains(router, "publishReceipt", "publish receipt schema inside creative routing");
assertNotContains(router, "submitted", "publish submission state inside creative routing");
assertContains("package.json", '"test:product-video-template-routing"', "package script");

console.log("product video template routing contract verified");
