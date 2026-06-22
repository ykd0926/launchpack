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

const collectorFile = "src/lib/china-creative-collector.ts";

const collectorChecks = [
  ["export interface ChinaCreativeAuthorizedExportRow", "authorized export row contract"],
  ["parseChinaCreativeAuthorizedExport", "authorized export parser"],
  ["buildChinaCreativeAuthorizedExportSummary", "authorized export summary"],
  ["detectAuthorizedExportPlatform", "platform detection"],
  ["authorized-export", "authorized export evidence level"],
  ["抖音导出", "Douyin export label"],
  ["小红书导出", "Xiaohongshu export label"],
  ["仅解析用户有权导出的案例元数据", "authorized metadata boundary"],
  ["不会登录平台", "no login copy"],
  ["不会下载原视频", "no raw video copy"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collectorFile, expected, note);
}

const componentFile = "src/components/creative-export-import-panel.tsx";

const componentChecks = [
  ['"use client"', "client-side paste parser"],
  ["CreativeExportImportPanel", "authorized export UI component"],
  ['data-china-creative-authorized-export="assets"', "authorized export panel marker"],
  ["粘贴授权导出的榜单/案例表", "plain-language paste heading"],
  ["解析预览", "preview label"],
  ["不会登录平台", "no-login UI copy"],
  ["不会下载原视频", "no raw video UI copy"],
  ["parseChinaCreativeAuthorizedExport", "component uses parser"],
  ["useDeferredValue", "deferred parsing for large pasted exports"],
];

for (const [expected, note] of componentChecks) {
  assertContains(componentFile, expected, note);
}

const assetsPageChecks = [
  ["CreativeExportImportPanel", "assets page renders authorized export panel"],
  ['data-china-creative-authorized-export="assets"', "assets page includes authorized export marker"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

console.log("china creative authorized export contract verified");
