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

const routerChecks = [
  ["export type ProductCreativeType", "product type contract"],
  ["export interface ProductMaterialRecipe", "material recipe contract"],
  ["export interface ProductVideoTemplate", "video template contract"],
  ["export interface ProductCreativeRoute", "creative route read model"],
  ["export function buildProductCreativeRoute", "creative route compiler"],
  ['"skincare_beauty"', "skincare and beauty routing"],
  ['"software_tool"', "software tool routing"],
  ['"food_beverage"', "food and beverage routing"],
  ['"fashion_lifestyle"', "fashion lifestyle routing"],
  ['"home_lifestyle"', "home lifestyle routing"],
  ['"knowledge_service"', "knowledge service routing"],
  ["imageOptimizationStrategy", "user image optimization strategy"],
  ["materialRecipes", "typed material recipes"],
  ["douyinVideoTemplate", "typed Douyin video template"],
  ["xiaohongshuTemplate", "typed Xiaohongshu note template"],
  ["generationNextStep", "next generation step"],
];

for (const [expected, note] of routerChecks) {
  assertContains("src/lib/product-creative-router.ts", expected, note);
}

const previewModelChecks = [
  ["buildProductCreativeRoute", "platform material preview builds creative route"],
  ["creativeRoute: ProductCreativeRoute", "preview model exposes creative route"],
  ["creativeRoute,", "preview output returns creative route"],
];

for (const [expected, note] of previewModelChecks) {
  assertContains("src/lib/platform-material-preview.ts", expected, note);
}

const avatarCompilerChecks = [
  ["buildProductCreativeAiAnalysis", "avatar compiler reads confirmed creative analysis"],
  ["const productCreativeRoute = productCreativeAnalysis.route", "avatar compiler consumes confirmed analysis route"],
  ["productCreativeRoute.productType", "avatar compiler uses product type"],
  ["productCreativeRoute.productTypeLabel", "avatar scenes expose product type label"],
  ["productCreativeRoute.douyinVideoTemplate.label", "avatar scenes expose video template label"],
  ["templateSupportLine", "scene review carries product template decision"],
];

for (const [expected, note] of avatarCompilerChecks) {
  assertContains("src/lib/avatar-explainer-video.ts", expected, note);
}

const compositionChecks = [
  ["buildProductCreativeRoute", "composition reads creative route"],
  ["buildSingleFocusCopyByProductType", "composition maps product type to visual copy"],
  ['data-product-creative-type="${creativeRoute.productType}"', "render HTML exposes product type marker"],
  ["singleFocusCopy.openingBadge", "opening badge is product-type aware"],
  ["singleFocusCopy.contrastCaption", "contrast caption is product-type aware"],
  ["singleFocusCopy.closeLine", "close copy is product-type aware"],
];

for (const [expected, note] of compositionChecks) {
  assertContains("src/lib/avatar-explainer-composition.ts", expected, note);
}

const pageChecks = [
  ['data-product-creative-route="assets"', "assets page creative route marker"],
  ["productCreativeRoute.productTypeLabel", "assets page shows product type"],
  ["productCreativeRoute.materialRecipes", "assets page shows material recipes"],
  ["productCreativeRoute.douyinVideoTemplate", "assets page shows selected video template"],
  ["buildProductCreativeRoute", "video preview page reads route"],
  ["productCreativeRoute.douyinVideoTemplate.whyItFits", "video preview explains selected template fit"],
];

for (const [expected, note] of pageChecks) {
  const file =
    expected === "buildProductCreativeRoute" ||
    expected === "productCreativeRoute.douyinVideoTemplate.whyItFits"
      ? "src/app/projects/[projectId]/video-preview/page.tsx"
      : "src/app/projects/[projectId]/assets/page.tsx";

  assertContains(file, expected, note);
}

assertContains("package.json", '"test:product-creative-routing"', "package script");

console.log("product creative routing contract verified");
