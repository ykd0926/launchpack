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

const moduleChecks = [
  ["export interface ProductIntakeInsights", "insight output contract"],
  ["export function buildProductIntakeInsights", "insight read-model compiler"],
  ["summaryLine", "summary line field"],
  ["sourceCoverage", "source coverage field"],
  ["customerSignals", "customer signals field"],
  ["proofSignals", "proof signals field"],
  ["materialPlan", "material plan field"],
  ["missingInputs", "missing inputs field"],
  ["readiness", "readiness field"],
];

for (const [expected, note] of moduleChecks) {
  assertContains("src/lib/product-intake-insights.ts", expected, note);
}

const sourceEditorChecks = [
  ['data-product-intake-insights="sources"', "sources insight panel marker"],
  ["已理解的产品重点", "plain-language product understanding title"],
  ["适合先讲给谁听", "customer signal copy"],
  ["可以支撑的细节", "proof signal copy"],
  ["还建议补充", "missing input copy"],
  ["buildProductIntakeInsights(project)", "sources page consumes read model"],
];

for (const [expected, note] of sourceEditorChecks) {
  assertContains("src/components/source-editor.tsx", expected, note);
}

const assetsPageChecks = [
  ['data-product-intake-insights="assets"', "assets rationale panel marker"],
  ["素材生成依据", "assets rationale title"],
  ["这些素材会围绕", "assets rationale explanation"],
  ["buildProductIntakeInsights(project)", "assets page consumes read model"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

const forbiddenUserCopy = [
  "新 schema",
  "attempt schema",
  "connector schema",
  "publishReceipt",
  "submitted",
  "compiler",
  "prompt",
];

for (const term of forbiddenUserCopy) {
  assertNotContains("src/components/source-editor.tsx", term, "operator-facing copy in source insight panel");
  assertNotContains("src/app/projects/[projectId]/assets/page.tsx", term, "operator-facing copy in assets insight panel");
}

assertContains("package.json", '"test:product-intake-insights"', "package script");

console.log("product intake insights contract verified");
