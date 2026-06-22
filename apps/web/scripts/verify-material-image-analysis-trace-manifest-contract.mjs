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
const route = "src/app/api/projects/[projectId]/material-images/route.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const packageJson = "package.json";

const planChecks = [
  ["productCreativeAnalysis: ProductCreativeAnalysisTrace", "candidate and manifest expose analysis trace"],
  ["manifest.productCreativeAnalysis?.analysisKind === expected.productCreativeAnalysis.analysisKind", "manifest compatibility checks trace kind"],
  ["manifest.productCreativeAnalysis?.productType === expected.productCreativeAnalysis.productType", "manifest compatibility checks analyzed product type"],
  ["manifest.productCreativeAnalysis?.videoTemplateFamily === expected.productCreativeAnalysis.videoTemplateFamily", "manifest compatibility checks analyzed template family"],
  ["productCreativeAnalysis: productCreativeAnalysisTrace", "candidate writes the current trace"],
];

for (const [expected, note] of planChecks) {
  assertContains(plan, expected, note);
}

const routeChecks = [
  ["productCreativeAnalysis: candidate.productCreativeAnalysis", "generated manifest persists candidate analysis trace"],
  ["productCreativeAnalysis: candidate.productCreativeAnalysis", "generated asset response returns analysis trace"],
  ["productCreativeAnalysis: candidate.productCreativeAnalysis", "route compatibility expects analysis trace"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const avatarVideoChecks = [
  ["productCreativeAnalysis: ProductCreativeAnalysisTrace", "video material binding exposes analysis trace"],
  ["productCreativeAnalysis: recipeMatch.productCreativeAnalysis", "video binding carries generated material candidate trace"],
  ["productCreativeAnalysis: fallbackProductCreativeAnalysis", "fallback video binding carries analysis trace"],
  ["productCreativeAnalysis: recipeMatch.productCreativeAnalysis", "video manifest compatibility expects analysis trace"],
];

for (const [expected, note] of avatarVideoChecks) {
  assertContains(avatarVideo, expected, note);
}

for (const file of [plan, route, avatarVideo]) {
  assertNotContains(file, "attempt schema", "attempt schema language in material analysis trace manifest");
  assertNotContains(file, "connector schema", "connector schema language in material analysis trace manifest");
  assertNotContains(file, "credentialStore", "credential store language in material analysis trace manifest");
}

assertContains(packageJson, "\"test:material-image-analysis-trace-manifest\"", "package script");

console.log("material image analysis trace manifest contract verified");
