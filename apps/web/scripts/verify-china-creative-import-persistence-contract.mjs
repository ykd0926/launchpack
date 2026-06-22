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

const projectFile = "src/lib/first-slice-project.ts";

const projectChecks = [
  ["export interface ChinaCreativeImportRecord", "stored creative import record"],
  ["creativeImports: ChinaCreativeImportRecord[]", "project stores creative imports"],
  ["normalizeChinaCreativeImportRecords", "creative import normalization"],
  ["saveChinaCreativeAuthorizedExport", "authorized export persistence function"],
  ["buildChinaCreativeAuthorizedExportSummary", "parser summary reused for persistence"],
  ["creativeImportSignals", "persisted import signals feed truth model"],
  ["不保存用户粘贴的原始表格文本", "raw paste is not stored"],
];

for (const [expected, note] of projectChecks) {
  assertContains(projectFile, expected, note);
}

const truthChecks = [
  ["creativeImportSignals: string[]", "truth model exposes creative import signals"],
  ["creativeImportCaseTitles: string[]", "truth model exposes imported case titles"],
  ["buildCreativeImportSignals", "truth model derives import signals"],
];

for (const [expected, note] of truthChecks) {
  assertContains("src/lib/derived-product-truth.ts", expected, note);
}

const collectorChecks = [
  ["truth.creativeImportSignals", "collector consumes persisted import signals"],
  ["truth.creativeImportCaseTitles", "collector consumes persisted import titles"],
];

for (const [expected, note] of collectorChecks) {
  assertContains("src/lib/china-creative-collector.ts", expected, note);
}

const apiRoute = "src/app/api/projects/[projectId]/creative-imports/route.ts";

const apiChecks = [
  ["saveChinaCreativeAuthorizedExport", "API persists authorized export"],
  ["rawExportText", "API accepts pasted export text"],
  ["sourceLabel", "API accepts source label"],
  ["creativeImports", "API returns stored import list"],
];

for (const [expected, note] of apiChecks) {
  assertContains(apiRoute, expected, note);
}

const panelChecks = [
  ["projectId", "panel can save against current project"],
  ["保存到项目", "save action label"],
  ["已保存到项目", "saved state copy"],
  ["router.refresh", "panel refreshes server-rendered assets page"],
  ["fetch(`/api/projects/${projectId}/creative-imports`", "panel calls persistence API"],
];

for (const [expected, note] of panelChecks) {
  assertContains("src/components/creative-export-import-panel.tsx", expected, note);
}

const assetsPageChecks = [
  ["creativeImports", "assets page reads persisted imports"],
  ["已保存案例", "assets page shows persisted import count"],
  ["projectId={project.id}", "assets page passes project id to save panel"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

console.log("china creative import persistence contract verified");
