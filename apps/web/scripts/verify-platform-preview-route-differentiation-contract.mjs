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

const previewModel = "src/lib/platform-material-preview.ts";
const packageJson = "package.json";

const routeAwarePreviewChecks = [
  ["buildComparisonRows(creativeRoute", "route-aware comparison row builder"],
  ["buildFaqQuestions(assetOutputs, derivedTruth, creativeRoute", "route-aware FAQ builder"],
  ["creativeRoute.productType", "preview branches by confirmed product type"],
  ['case "software_tool"', "software preview branch"],
  ['case "food_beverage"', "food preview branch"],
  ['case "fashion_lifestyle"', "fashion preview branch"],
  ['case "home_lifestyle"', "home preview branch"],
  ['case "knowledge_service"', "knowledge service preview branch"],
  ["原始 bug 报告", "software-specific comparison copy"],
  ["结构化工单", "software-specific result copy"],
  ["开袋/入口瞬间", "food-specific preview copy"],
  ["上身效果", "fashion-specific preview copy"],
  ["使用前后", "home-specific preview copy"],
  ["学完能拿到什么", "knowledge-service-specific preview copy"],
  ["comparisonRows: buildComparisonRows(creativeRoute, derivedTruth)", "preview output uses route-aware comparisons"],
  ["faqQuestions: buildFaqQuestions(assetOutputs, derivedTruth, creativeRoute)", "preview output uses route-aware FAQs"],
];

for (const [expected, note] of routeAwarePreviewChecks) {
  assertContains(previewModel, expected, note);
}

assertContains(packageJson, '"test:platform-preview-route-differentiation"', "package script");

console.log("platform preview route differentiation contract verified");
