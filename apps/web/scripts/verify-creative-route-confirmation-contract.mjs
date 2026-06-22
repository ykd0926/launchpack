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

const state = "src/lib/first-slice-project.ts";
const router = "src/lib/product-creative-router.ts";
const analysis = "src/lib/product-creative-ai-analysis.ts";
const materialPlan = "src/lib/product-material-generation-plan.ts";
const platformPreview = "src/lib/platform-material-preview.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const api = "src/app/api/projects/[projectId]/creative-analysis/route.ts";
const page = "src/app/projects/[projectId]/assets/page.tsx";

const stateChecks = [
  ["export interface ProjectCreativeRouteOverride", "project-level creative route override contract"],
  ["creativeRouteOverride: ProjectCreativeRouteOverride | null", "project stores confirmed route override"],
  ["normalizeProjectCreativeRouteOverride", "override normalization"],
  ["updateProjectCreativeRouteOverride", "override persistence function"],
  ["confirmedAt", "confirmation timestamp"],
  ["source: \"ai_confirmed\" | \"manual_override\"", "confirmation source"],
];

for (const [expected, note] of stateChecks) {
  assertContains(state, expected, note);
}

const routerChecks = [
  ["buildConfirmedProductCreativeRoute", "confirmed route builder"],
  ["project.creativeRouteOverride", "route reads project override"],
  ["buildProductCreativeRouteForType", "confirmed route reuses typed compiler"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const downstreamChecks = [
  [analysis, "buildConfirmedProductCreativeRoute", "AI analysis respects confirmed route"],
  [materialPlan, "buildProductCreativeAiAnalysis", "material plan uses confirmed route through product analysis"],
  [materialPlan, "const route = productCreativeAnalysis.route", "material plan consumes analysis route"],
  [platformPreview, "creativeRouteOverride", "platform preview accepts confirmed route"],
  [avatarVideo, "buildProductCreativeAiAnalysis", "avatar video uses confirmed route through product analysis"],
  [avatarVideo, "const productCreativeRoute = productCreativeAnalysis.route", "avatar video consumes analysis route"],
];

for (const [file, expected, note] of downstreamChecks) {
  assertContains(file, expected, note);
}

const apiChecks = [
  ["PATCH(", "creative analysis confirmation endpoint"],
  ["updateProjectCreativeRouteOverride", "API persists confirmed product type"],
  ["productType", "API receives product type"],
  ["manual_override", "manual override support"],
  ["confirmedRoute", "API returns confirmed route"],
];

for (const [expected, note] of apiChecks) {
  assertContains(api, expected, note);
}

const pageChecks = [
  ["ConfirmCreativeRouteButton", "assets page confirmation button component"],
  ["确认这个类型", "user can confirm AI product type"],
  ["已确认类型", "page shows confirmed state"],
  ["creativeRouteOverride", "page passes override state"],
];

for (const [expected, note] of pageChecks) {
  assertContains(page, expected, note);
}

for (const file of [router, analysis, materialPlan, platformPreview, avatarVideo, api]) {
  assertNotContains(file, "publishReceipt", "publish receipt state in product type confirmation");
  assertNotContains(file, "connector", "connector schema language in product type confirmation");
}

assertNotContains(state, "connector", "connector schema language in product type confirmation");

assertContains("package.json", '"test:creative-route-confirmation"', "package script");

console.log("creative route confirmation contract verified");
