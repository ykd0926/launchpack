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
const analysisRoute = "src/app/api/projects/[projectId]/creative-analysis/route.ts";
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const packageJson = "package.json";

const libChecks = [
  ["export interface ProductCreativeAiAnalysis", "AI creative analysis contract"],
  ["analysisMode: \"ai_provider\" | \"rule_fallback\"", "AI/fallback mode contract"],
  ["sourceDigest", "source digest for AI analysis"],
  ["productTypeRecommendation", "product type recommendation"],
  ["materialImageStrategy", "material image strategy recommendation"],
  ["videoTemplateRecommendation", "video template recommendation"],
  ["buildProductCreativeRoute", "analysis feeds existing ProductCreativeRoute"],
  ["buildProductCreativeAiAnalysis", "analysis builder"],
  ["buildProductCreativeAiPrompt", "bounded AI prompt builder"],
  ["normalizeAiProductCreativeAnalysis", "provider JSON normalization"],
  ["route: ProductCreativeRoute", "analysis returns existing route contract"],
];

for (const [expected, note] of libChecks) {
  assertContains(analysisLib, expected, note);
}

const routeChecks = [
  ["export const runtime = \"nodejs\"", "node runtime"],
  ["GET(", "read-only analysis endpoint"],
  ["POST(", "controlled provider analysis endpoint"],
  ["confirmCost", "external AI confirmation gate"],
  ["OPENAI_API_KEY", "OpenAI provider key gate"],
  ["OPENAI_CREATIVE_ANALYSIS_MODEL", "configurable analysis model"],
  ["https://api.openai.com/v1/responses", "OpenAI Responses API endpoint"],
  ["buildProductCreativeAiPrompt", "route sends bounded prompt"],
  ["normalizeAiProductCreativeAnalysis", "route normalizes provider output"],
  ["needs_cost_confirmation", "cost confirmation state"],
  ["needs_provider_config", "missing provider state"],
  ["rule_fallback", "safe fallback analysis"],
];

for (const [expected, note] of routeChecks) {
  assertContains(analysisRoute, expected, note);
}

const pageChecks = [
  ["data-product-creative-ai-analysis=\"assets\"", "assets page AI analysis marker"],
  ["AI 产品类型分析", "user-facing AI analysis panel"],
  ["buildProductCreativeAiAnalysis", "assets page builds server analysis"],
  ["analysis.productTypeRecommendation", "assets page surfaces type recommendation"],
  ["analysis.materialImageStrategy", "assets page surfaces image strategy"],
  ["analysis.videoTemplateRecommendation", "assets page surfaces video template recommendation"],
  ["/creative-analysis", "assets page links endpoint for refresh/provider analysis"],
];

for (const [expected, note] of pageChecks) {
  assertContains(assetsPage, expected, note);
}

for (const file of [analysisLib, analysisRoute]) {
  assertNotContains(file, "publishReceipt", "publish receipt state in AI creative analysis");
  assertNotContains(file, "submitted", "publish submission state in AI creative analysis");
  assertNotContains(file, "connector", "connector schema language in AI creative analysis");
}

assertContains(packageJson, '"test:creative-ai-analysis"', "package script");

console.log("creative AI analysis contract verified");
