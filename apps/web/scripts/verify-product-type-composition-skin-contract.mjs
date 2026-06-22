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
const packageJson = "package.json";

const helperChecks = [
  ["interface ProductTypeCompositionSkin", "product-type composition skin contract"],
  ["function buildProductTypeCompositionSkin", "product-type skin builder"],
  ["const compositionSkin = buildProductTypeCompositionSkin(creativeRoute.productType)", "composition selects skin from confirmed product type"],
  ["productCompositionSkin: compositionSkin", "timeline metadata carries product skin"],
  ["data-product-composition-skin", "root exposes selected product skin"],
  ["data-product-composition-skin-label", "root exposes selected product skin label"],
  ["${compositionSkin.className}", "root class applies selected product skin"],
  ["product-skin-effect-layer", "shared product skin effect layer"],
];

for (const [expected, note] of helperChecks) {
  assertContains(composition, expected, note);
}

const skinChecks = [
  ["product-type-skin-software_tool", "software tool skin class"],
  ["software-ui-cursor-scan", "software UI cursor scan motif"],
  ["product-type-skin-skincare_beauty", "skincare beauty skin class"],
  ["skincare-ingredient-orbit", "skincare ingredient orbit motif"],
  ["product-type-skin-food_beverage", "food beverage skin class"],
  ["food-sensory-burst", "food sensory burst motif"],
  ["product-type-skin-fashion_lifestyle", "fashion lifestyle skin class"],
  ["fashion-fit-grid", "fashion fit grid motif"],
  ["product-type-skin-home_lifestyle", "home lifestyle skin class"],
  ["home-before-after-split", "home before-after split motif"],
  ["product-type-skin-knowledge_service", "knowledge service skin class"],
  ["knowledge-step-ladder", "knowledge step ladder motif"],
  ["product-type-skin-generic_product", "generic product skin class"],
  ["generic-product-spotlight", "generic product spotlight motif"],
];

for (const [expected, note] of skinChecks) {
  assertContains(composition, expected, note);
}

const cssChecks = [
  [".product-type-skin-software_tool .sf-media", "software skin changes media staging"],
  [".product-type-skin-skincare_beauty .sf-media", "skincare skin changes media staging"],
  [".product-type-skin-food_beverage .sf-media", "food skin changes media staging"],
  [".product-type-skin-fashion_lifestyle .sf-media", "fashion skin changes media staging"],
  [".product-type-skin-home_lifestyle .sf-media", "home skin changes media staging"],
  [".product-type-skin-knowledge_service .sf-media", "knowledge skin changes media staging"],
  ["@keyframes software-cursor-scan", "software skin motion"],
  ["@keyframes skincare-orbit-float", "skincare skin motion"],
  ["@keyframes food-sensory-pop", "food skin motion"],
  ["@keyframes fashion-grid-snap", "fashion skin motion"],
  ["@keyframes home-split-swipe", "home skin motion"],
  ["@keyframes knowledge-step-rise", "knowledge skin motion"],
];

for (const [expected, note] of cssChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorJob", "connector job schema in product skin composition");
assertNotContains(composition, "attemptSchema", "attempt schema in product skin composition");
assertContains(packageJson, '"test:product-type-composition-skin"', "package script");

console.log("product type composition skin contract verified");
