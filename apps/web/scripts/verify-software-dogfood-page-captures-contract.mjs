import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const appRoot = process.cwd();
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";
const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";

function readJson(relativePath) {
  const fullPath = join(appRoot, relativePath);

  if (!existsSync(fullPath)) {
    throw new Error(`${relativePath} does not exist`);
  }

  return JSON.parse(readFileSync(fullPath, "utf8"));
}

function assertFile(relativePath, note) {
  const fullPath = join(appRoot, relativePath);

  if (!existsSync(fullPath)) {
    throw new Error(`${note}: ${relativePath} does not exist`);
  }
}

function assertIncludes(value, expected, note) {
  if (!String(value ?? "").includes(expected)) {
    throw new Error(`${note}: missing ${expected}`);
  }
}

function assertSourceKeyword(source, keyword, note) {
  const searchable = `${source.title ?? ""} ${source.summary ?? ""}`.toLowerCase();

  if (!searchable.includes(keyword)) {
    throw new Error(`${note}: source ${source.id} is missing keyword ${keyword}`);
  }
}

const packageJson = readJson("package.json");

if (packageJson.scripts?.["capture:software-page-screenshots"] !== "node scripts/capture-software-page-screenshots.mjs") {
  throw new Error("package.json must expose capture:software-page-screenshots");
}

assertFile("scripts/capture-software-page-screenshots.mjs", "dogfood capture script");

const expectedCaptures = [
  {
    id: "ai_page_capture_sources",
    pageId: "sources",
    recipeId: "software-before-after",
    keyword: "before",
    sourceUrlPath: "/projects/ai/sources",
    filePath: "public/generated/source-images/ai/page-sources.png",
    publicPath: "/generated/source-images/ai/page-sources.png",
  },
  {
    id: "ai_page_capture_assets",
    pageId: "assets",
    recipeId: "software-result-screen",
    keyword: "result",
    sourceUrlPath: "/projects/ai/assets",
    filePath: "public/generated/source-images/ai/page-assets.png",
    publicPath: "/generated/source-images/ai/page-assets.png",
  },
  {
    id: "ai_page_capture_export",
    pageId: "export",
    recipeId: "software-proof-card",
    keyword: "handoff",
    sourceUrlPath: "/projects/ai/export",
    filePath: "public/generated/source-images/ai/page-export.png",
    publicPath: "/generated/source-images/ai/page-export.png",
  },
];

const projects = readJson("data/projects.json");
const project = projects.find((item) => item.id === projectId);

if (!project) {
  throw new Error(`dogfood project is missing: ${projectId}`);
}

if (project.name !== "AI冷启动分发资产编译器") {
  throw new Error(`dogfood project must promote the compiler itself, got: ${project.name}`);
}

for (const capture of expectedCaptures) {
  assertFile(capture.filePath, `${capture.pageId} page screenshot`);
  assertFile(`${capture.filePath}.manifest.json`, `${capture.pageId} page screenshot manifest`);

  const manifest = readJson(`${capture.filePath}.manifest.json`);

  if (manifest.captureKind !== "software_page_screenshot") {
    throw new Error(`${capture.pageId} manifest captureKind mismatch: ${manifest.captureKind}`);
  }

  if (manifest.projectId !== projectId) {
    throw new Error(`${capture.pageId} manifest projectId mismatch: ${manifest.projectId}`);
  }

  if (manifest.pageId !== capture.pageId) {
    throw new Error(`${capture.pageId} manifest pageId mismatch: ${manifest.pageId}`);
  }

  if (manifest.publicPath !== capture.publicPath) {
    throw new Error(`${capture.pageId} manifest publicPath mismatch: ${manifest.publicPath}`);
  }

  assertIncludes(manifest.sourceUrl, capture.sourceUrlPath, `${capture.pageId} manifest source url`);

  const source = project.sources?.find((item) => item.id === capture.id);

  if (!source) {
    throw new Error(`dogfood page capture source is missing: ${capture.id}`);
  }

  if (source.sourceType !== "image") {
    throw new Error(`${capture.id} must be an image source`);
  }

  if (source.filePath !== capture.filePath) {
    throw new Error(`${capture.id} filePath mismatch: ${source.filePath}`);
  }

  assertSourceKeyword(source, "screenshot", `${capture.id} visual source role`);
  assertSourceKeyword(source, capture.keyword, `${capture.id} recipe routing role`);

  if (!project.screenshotCandidates?.includes(capture.filePath)) {
    throw new Error(`screenshotCandidates must include ${capture.filePath}`);
  }
}

const materialResponse = await fetch(`${baseUrl}/api/projects/${projectId}/material-images`);

if (!materialResponse.ok) {
  throw new Error(`/material-images returned ${materialResponse.status}`);
}

const materialPayload = await materialResponse.json();
const materialCandidates = materialPayload.plan?.candidates ?? materialPayload.candidates ?? [];

for (const capture of expectedCaptures) {
  const candidate = materialCandidates.find((item) => item.recipeId === capture.recipeId);

  if (!candidate) {
    throw new Error(`material candidate missing for ${capture.recipeId}`);
  }

  const references = Array.isArray(candidate.referenceImages) ? candidate.referenceImages : [];
  const referenceText = references
    .map((reference) => `${reference.id ?? ""} ${reference.label ?? ""} ${reference.localPath ?? ""} ${reference.publicPath ?? ""}`)
    .join("\n");

  if (!referenceText.includes(capture.filePath.replaceAll("/", "\\")) && !referenceText.includes(capture.filePath)) {
    throw new Error(`${capture.recipeId} must use dogfood page capture reference ${capture.filePath}`);
  }

  if (candidate.generatedPublicPath) {
    const manifestReferences = Array.isArray(candidate.generatedAssetManifest?.referenceImages)
      ? candidate.generatedAssetManifest.referenceImages
      : [];
    const manifestReferenceText = manifestReferences
      .map((reference) => `${reference.id ?? ""} ${reference.label ?? ""} ${reference.localPath ?? ""} ${reference.publicPath ?? ""}`)
      .join("\n");

    if (
      !manifestReferenceText.includes(capture.filePath.replaceAll("/", "\\")) &&
      !manifestReferenceText.includes(capture.filePath)
    ) {
      throw new Error(
        `${capture.recipeId} generated asset manifest is stale and must not be reused without dogfood reference ${capture.filePath}`,
      );
    }
  }
}

console.log("software dogfood page captures contract verified");
