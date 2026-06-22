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

const component = "src/components/launch-compilation-status-rail.tsx";
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const packageJson = "package.json";

const componentChecks = [
  ["import Link from \"next/link\";", "Next link support for actionable rail cells"],
  ["interface LaunchCompilationStatusRailActionTargets", "explicit action target contract"],
  ["actionTargets?: LaunchCompilationStatusRailActionTargets;", "optional action targets prop"],
  ["data-launch-status-action={cell.actionKey}", "per-cell action marker"],
  ["href={cell.href}", "cell link target binding"],
  ["productTypeHref", "product type action href"],
  ["materialHref", "material generation action href"],
  ["videoHref", "video preview action href"],
  ["distributionHref", "distribution action href"],
];

for (const [expected, note] of componentChecks) {
  assertContains(component, expected, note);
}

const assetsChecks = [
  ["productTypeHref: \"#ai-product-analysis\"", "assets page AI analysis deep link"],
  ["materialHref: \"#material-image-generation\"", "assets page material generation deep link"],
  ["videoHref: previewHref", "assets page video preview route"],
  ["distributionHref: `${publishHref}#distribution-actions`", "assets page distribution route"],
  ["id=\"ai-product-analysis\"", "AI analysis anchor target"],
  ["id=\"material-image-generation\"", "material generation anchor target"],
];

for (const [expected, note] of assetsChecks) {
  assertContains(assetsPage, expected, note);
}

const exportChecks = [
  ["productTypeHref: `/projects/${project.id}/assets#ai-product-analysis`", "export page AI analysis route"],
  ["materialHref: `/projects/${project.id}/assets#material-image-generation`", "export page material generation route"],
  ["videoHref: previewHref", "export page video preview route"],
  ["distributionHref: \"#distribution-actions\"", "export page distribution deep link"],
  ["id=\"distribution-actions\"", "distribution actions anchor target"],
];

for (const [expected, note] of exportChecks) {
  assertContains(exportPage, expected, note);
}

assertContains(packageJson, '"test:launch-compilation-status-rail-actions"', "package script");

for (const file of [component, assetsPage, exportPage]) {
  assertNotContains(file, "connectorJob", "connector job schema copy");
  assertNotContains(file, "attemptSchema", "attempt schema copy");
}

console.log("launch compilation status rail actions contract verified");
