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
const analysis = "src/lib/product-creative-ai-analysis.ts";
const materialPlan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const packageJson = "package.json";

const routerChecks = [
  ["export interface ProductCreativeTypeStrategy", "product-type strategy contract"],
  ["strategyId: string", "stable strategy id"],
  ["visualHookPattern: string", "visual hook pattern"],
  ["materialPriority: string[]", "material priority order"],
  ["videoRhythmPattern: string", "video rhythm pattern"],
  ["templateSelectionReason: string", "template selection reason"],
  ["buildProductCreativeTypeStrategy", "strategy builder"],
  ["creativeStrategy: buildProductCreativeTypeStrategy", "route carries strategy"],
  ["productType === \"software_tool\"", "software strategy branch"],
  ["productType === \"skincare_beauty\"", "beauty strategy branch"],
  ["productType === \"food_beverage\"", "food strategy branch"],
  ["productType === \"knowledge_service\"", "knowledge strategy branch"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const analysisChecks = [
  ["creativeStrategy: ProductCreativeRoute[\"creativeStrategy\"]", "analysis exposes route strategy"],
  ["creativeStrategy: route.creativeStrategy", "analysis writes strategy"],
  ["creativeStrategy: analysis.route.creativeStrategy", "trace writes strategy"],
];

for (const [expected, note] of analysisChecks) {
  assertContains(analysis, expected, note);
}

const materialChecks = [
  ["creativeStrategy: ProductCreativeRoute[\"creativeStrategy\"]", "material candidate carries strategy"],
  ["creativeStrategy: route.creativeStrategy", "material plan writes strategy"],
  ["const manifestStrategyId", "manifest strategy id is normalized"],
  ["const strategyCompatible", "legacy manifests without strategy remain compatible"],
  ["manifest?.creativeStrategy?.strategyId", "new manifests check direct strategy id"],
  ["manifest?.productCreativeAnalysis?.creativeStrategy?.strategyId", "new manifests check trace strategy id"],
  ["candidate.productCreativeAnalysis.creativeStrategy.strategyId", "recovery plan exposes strategy id"],
  ["strategyId: candidate.creativeStrategy.strategyId", "candidate summary keeps strategy id"],
];

for (const [expected, note] of materialChecks) {
  assertContains(materialPlan, expected, note);
}

const avatarChecks = [
  ["creativeStrategy: ProductCreativeRoute[\"creativeStrategy\"]", "avatar package carries strategy"],
  ["creativeStrategy: productCreativeRoute.creativeStrategy", "avatar render package writes strategy"],
  ["creativeStrategy: productCreativeAnalysisTrace.creativeStrategy", "template render spec keeps strategy trace"],
  ["videoRhythmPattern", "video renderer can read rhythm pattern"],
  ["visualHookPattern", "video renderer can read hook pattern"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

for (const file of [router, analysis, materialPlan, avatarVideo]) {
  assertNotContains(file, "connectorSchema", "connector schema in product type strategy bridge");
  assertNotContains(file, "attemptSchema", "attempt schema in product type strategy bridge");
  assertNotContains(file, "credentialStore", "credential store in product type strategy bridge");
}

assertContains(packageJson, "\"test:product-type-strategy-bridge\"", "package script");

console.log("product type strategy bridge contract verified");
