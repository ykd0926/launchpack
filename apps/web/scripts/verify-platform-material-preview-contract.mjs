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

function assertContainsAny(files, expected, note) {
  const matched = files.some((file) => read(file).includes(expected));

  if (!matched) {
    throw new Error(`${files.join(", ")} are missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const previewModelChecks = [
  ["export interface PlatformMaterialPreview", "preview model interface"],
  ["buildPlatformMaterialPreview", "preview builder"],
  ["graphicCards", "graphic card outputs"],
  ["videoPoster", "video poster output"],
  ["comparisonRows", "comparison visual output"],
  ["faqQuestions", "FAQ visual output"],
  ["derivedTruth.heroBenefit", "truth-model backed hero line"],
  ["assetOutputs", "compiled asset backed copy"],
];

for (const [expected, note] of previewModelChecks) {
  assertContains("src/lib/platform-material-preview.ts", expected, note);
}

const pageChecks = [
  ["buildPlatformMaterialPreview", "assets page consumes derived preview model"],
  ["AnimatedAssetsStudio", "assets page hands preview model to animated studio"],
  ['data-material-preview-source="truth-model"', "assets page exposes preview provenance marker"],
];

for (const [expected, note] of pageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

const assetsSurfaceChecks = [
  ["materialPreview.graphicCards", "assets page renders derived graphic cards"],
  ["materialPreview.videoPoster", "assets page renders derived video poster"],
  ["materialPreview.comparisonRows", "assets page renders derived comparison rows"],
  ["materialPreview.faqQuestions", "assets page renders derived FAQ questions"],
];

for (const [expected, note] of assetsSurfaceChecks) {
  assertContainsAny(
    ["src/app/projects/[projectId]/assets/page.tsx", "src/components/animated-assets-studio.tsx"],
    expected,
    note,
  );
}

const homeChecks = [
  ["buildPlatformMaterialPreview", "homepage consumes derived preview model"],
  ["materialPreview.graphicCards", "homepage renders derived preview cards"],
  ["materialPreview.videoPoster", "homepage renders derived video poster"],
];

for (const [expected, note] of homeChecks) {
  assertContains("src/app/page.tsx", expected, note);
}

const exportPageChecks = [
  ["buildPlatformMaterialPreview", "export page consumes derived preview model"],
  ["ExportMaterialPreviewStage", "export page hands preview model to animated publish stage"],
];

for (const [expected, note] of exportPageChecks) {
  assertContains("src/app/projects/[projectId]/export/page.tsx", expected, note);
}

const exportSurfaceChecks = [
  ["materialPreview.graphicCards", "export page renders derived graphic preview"],
  ["materialPreview.tags", "export page renders derived tags"],
];

for (const [expected, note] of exportSurfaceChecks) {
  assertContainsAny(
    ["src/app/projects/[projectId]/export/page.tsx", "src/components/export-material-preview-stage.tsx"],
    expected,
    note,
  );
}

assertNotContains(
  "src/app/page.tsx",
  "/generated/bugreplay-xiaohongshu-cover.svg",
  "fixed BugReplay cover as homepage material preview",
);

assertNotContains(
  "src/app/projects/[projectId]/assets/page.tsx",
  "/generated/bugreplay-xiaohongshu-cover.svg",
  "fixed BugReplay cover as assets material preview",
);

assertNotContains(
  "src/app/projects/[projectId]/export/page.tsx",
  "/generated/bugreplay-xiaohongshu-cover.svg",
  "fixed BugReplay cover as export material preview",
);

console.log("platform material preview contract verified");
