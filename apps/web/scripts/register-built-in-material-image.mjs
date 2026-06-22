import { existsSync } from "node:fs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const BUILT_IN_IMAGE_MODEL = "codex-built-in-imagegen";

function readArgs() {
  const args = new Map();

  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index];

    if (!arg.startsWith("--")) {
      continue;
    }

    const key = arg.slice(2);
    const value = process.argv[index + 1]?.startsWith("--") ? "" : (process.argv[index + 1] ?? "");

    args.set(key, value);
    if (value) {
      index += 1;
    }
  }

  return args;
}

function requiredArg(args, key) {
  const value = args.get(key)?.trim();

  if (!value) {
    throw new Error(`Missing required argument --${key}.`);
  }

  return value;
}

function optionalArg(args, key, fallback) {
  return args.get(key)?.trim() || fallback;
}

function toSafeAssetName(value) {
  return value
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96);
}

function getCodexGeneratedImagesRoot() {
  const codexHome = process.env.CODEX_HOME || path.join(os.homedir(), ".codex");

  return path.resolve(codexHome, "generated_images");
}

function assertInsideGeneratedImagesRoot(sourcePath) {
  const generatedImagesRoot = getCodexGeneratedImagesRoot();
  const resolvedSourcePath = path.resolve(sourcePath);
  const relative = path.relative(generatedImagesRoot, resolvedSourcePath);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Source image must be inside Codex generated_images: ${generatedImagesRoot}`);
  }

  if (!existsSync(resolvedSourcePath)) {
    throw new Error(`Source image does not exist: ${resolvedSourcePath}`);
  }

  return resolvedSourcePath;
}

async function fetchMaterialImagePlan(baseUrl, projectId) {
  const endpoint = `${baseUrl.replace(/\/$/, "")}/api/projects/${projectId}/material-images`;
  const response = await fetch(endpoint);
  const payload = await response.json();

  if (!response.ok || !payload.plan) {
    throw new Error(payload.error || `Unable to fetch material image plan from ${endpoint}.`);
  }

  return payload.plan;
}

function buildGeneratedAssetManifest({
  candidate,
  generatedAt,
  manifestPublicPath,
  projectId,
  publicPath,
  requestId,
}) {
  return {
    manifestKind: "product_material_image_generation_manifest",
    manifestVersion: 1,
    projectId,
    recipeId: candidate.recipeId,
    label: candidate.label,
    publicPath,
    manifestPublicPath,
    model: BUILT_IN_IMAGE_MODEL,
    requestedSize: candidate.requestedSize,
    targetAspectRatio: candidate.targetAspectRatio,
    generationMode: candidate.generationMode,
    generatedAt,
    requestId,
    materialVisualSystem: candidate.materialVisualSystem,
    creativeStrategy: candidate.creativeStrategy,
    routingGuidance: candidate.routingGuidance,
    videoShotSpec: candidate.videoShotSpec,
    productCreativeAnalysis: candidate.productCreativeAnalysis,
    referenceImages: candidate.referenceImages,
    sourceImageUse: candidate.sourceImageUse,
    visualRole: candidate.visualRole,
  };
}

async function main() {
  const args = readArgs();
  const projectId = requiredArg(args, "project");
  const recipeId = requiredArg(args, "recipe");
  const sourcePath = assertInsideGeneratedImagesRoot(requiredArg(args, "source"));
  const baseUrl = optionalArg(args, "base-url", "http://localhost:3000");
  const requestId = optionalArg(args, "request-id", `codex-imagegen:${path.basename(sourcePath)}`);
  const plan = await fetchMaterialImagePlan(baseUrl, projectId);
  const candidate = plan.candidates.find((item) => item.recipeId === recipeId);

  if (!candidate) {
    throw new Error(`Recipe ${recipeId} is not in the current material image plan for ${projectId}.`);
  }

  const safeProjectId = toSafeAssetName(projectId);
  const safeRecipeId = toSafeAssetName(recipeId);
  const outputDir = path.join(process.cwd(), "public", "generated", "material-images", safeProjectId);
  const outputPath = path.join(outputDir, `${safeRecipeId}.png`);
  const manifestPath = path.join(outputDir, `${safeRecipeId}.manifest.json`);
  const publicPath = `/generated/material-images/${safeProjectId}/${safeRecipeId}.png`;
  const manifestPublicPath = `/generated/material-images/${safeProjectId}/${safeRecipeId}.manifest.json`;
  const generatedAt = new Date().toISOString();
  const backupPath = existsSync(outputPath)
    ? path.join(outputDir, `${safeRecipeId}.backup-${generatedAt.replace(/[:.]/g, "-")}.png`)
    : null;

  await mkdir(outputDir, { recursive: true });

  if (backupPath) {
    await copyFile(outputPath, backupPath);
  }

  await copyFile(sourcePath, outputPath);

  const generatedAssetManifest = buildGeneratedAssetManifest({
    candidate,
    generatedAt,
    manifestPublicPath,
    projectId,
    publicPath,
    requestId,
  });

  await writeFile(manifestPath, `${JSON.stringify(generatedAssetManifest, null, 2)}\n`, "utf8");

  console.log(
    JSON.stringify(
      {
        status: "registered",
        model: BUILT_IN_IMAGE_MODEL,
        projectId,
        recipeId,
        sourcePath,
        publicPath,
        manifestPublicPath,
        requestId,
        backupPath,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
