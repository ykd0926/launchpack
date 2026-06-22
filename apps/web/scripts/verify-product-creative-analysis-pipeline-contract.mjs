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

const analysisLib = "src/lib/product-creative-ai-analysis.ts";
const materialPlan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const packageJson = "package.json";

const analysisChecks = [
  ["export interface ProductCreativeAnalysisTrace", "shared analysis trace contract"],
  ["analysisKind: \"product_creative_analysis_trace\"", "trace kind"],
  ["materialStrategySummary", "trace carries material strategy"],
  ["videoTemplateFamily", "trace carries selected video template family"],
  ["export function buildProductCreativeAnalysisTrace", "trace builder"],
];

for (const [expected, note] of analysisChecks) {
  assertContains(analysisLib, expected, note);
}

const materialPlanChecks = [
  ["productCreativeAnalysis: ProductCreativeAnalysisTrace", "material plan exposes analysis trace"],
  ["const productCreativeAnalysis = buildProductCreativeAiAnalysis(project, truth)", "material plan builds analysis first"],
  ["const route = productCreativeAnalysis.route", "material plan consumes route from analysis"],
  ["productCreativeAnalysis: buildProductCreativeAnalysisTrace(productCreativeAnalysis)", "material plan writes trace"],
  ["AI产品类型分析", "material image prompt explains analysis decision"],
];

for (const [expected, note] of materialPlanChecks) {
  assertContains(materialPlan, expected, note);
}

const avatarVideoChecks = [
  ["productCreativeAnalysis: ProductCreativeAnalysisTrace", "video render package exposes analysis trace"],
  ["productCreativeAnalysis: ProductCreativeAnalysisTrace", "template render spec exposes analysis trace"],
  ["const productCreativeAnalysis = buildProductCreativeAiAnalysis(project, truth)", "video compiler builds analysis first"],
  ["const productCreativeRoute = productCreativeAnalysis.route", "video compiler consumes route from analysis"],
  ["productCreativeAnalysis: buildProductCreativeAnalysisTrace(productCreativeAnalysis)", "video package writes trace"],
  ["productCreativeAnalysis,", "template render spec carries analysis trace"],
];

for (const [expected, note] of avatarVideoChecks) {
  assertContains(avatarVideo, expected, note);
}

const launchPlanChecks = [
  ["productCreativeAnalysis: ReturnType<typeof buildProductCreativeAnalysisTrace>", "launch plan exposes shared trace"],
  ["buildProductCreativeAnalysisTrace(analysis)", "launch plan writes shared trace"],
  ["productCreativeAnalysis: buildProductCreativeAnalysisTrace(analysis)", "launch plan carries trace in product decision"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

for (const file of [analysisLib, materialPlan, avatarVideo, launchPlan]) {
  assertNotContains(file, "connector schema", "connector schema language in creative analysis pipeline");
  assertNotContains(file, "attempt schema", "attempt schema language in creative analysis pipeline");
  assertNotContains(file, "credentialStore", "credential store language in creative analysis pipeline");
}

assertContains(packageJson, "\"test:product-creative-analysis-pipeline\"", "package script");

console.log("product creative analysis pipeline contract verified");
