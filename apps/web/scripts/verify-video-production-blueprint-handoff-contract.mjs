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
    throw new Error(`${file} should not introduce ${note}: ${unexpected}`);
  }
}

const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const videoRenderRoute = "src/app/api/projects/[projectId]/video-render/route.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const videoPackageChecks = [
  ["productionBlueprint", "production blueprint in standalone package manifest"],
  [
    "const productionBlueprint = bundle.compiledObjects.launchCompilationPlan.productionBlueprint",
    "video package reads blueprint from export bundle",
  ],
  [
    "buildStandaloneVideoPackageHtml(project.id, project.name, video, productionBlueprint)",
    "video package passes blueprint into HTML builder",
  ],
  ["data-production-blueprint", "video package exposes inspectable blueprint marker"],
  ["video-package-production-blueprint", "video package embeds blueprint JSON"],
  ["productionBlueprintSummary", "video package response summarizes blueprint"],
];

for (const [expected, note] of videoPackageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

const renderManifestChecks = [
  ["export type VideoRenderProductionBlueprint", "render manifest bounded blueprint type"],
  ["productionBlueprint: VideoRenderProductionBlueprint", "render manifest stores production blueprint"],
  ["productionBlueprintFingerprint", "render manifest stores blueprint fingerprint"],
  ["buildProductionBlueprintFingerprint", "render manifest fingerprints blueprint separately"],
];

for (const [expected, note] of renderManifestChecks) {
  assertContains(renderManifest, expected, note);
}

const videoRenderChecks = [
  [
    "const productionBlueprint = bundle.compiledObjects.launchCompilationPlan.productionBlueprint",
    "video render reads blueprint from export bundle",
  ],
  ["productionBlueprint,", "video render passes blueprint to manifest builder"],
  ["productionBlueprintFingerprint: renderArtifactManifest.productionBlueprintFingerprint", "video render returns blueprint fingerprint"],
  ["productionBlueprint: renderArtifactManifest.productionBlueprint", "video render returns production blueprint"],
  ["window.__AI_COLD_START_PRODUCTION_BLUEPRINT", "render index exposes production blueprint to renderer"],
  ["data-production-blueprint", "render index exposes blueprint marker"],
];

for (const [expected, note] of videoRenderChecks) {
  assertContains(videoRenderRoute, expected, note);
}

for (const file of [videoPackageRoute, videoRenderRoute, renderManifest]) {
  assertNotContains(file, "connectorJob", "connector job schema");
  assertNotContains(file, "attemptSchema", "attempt schema");
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "credentialStore", "credential storage schema");
}

assertContains(packageJson, "\"test:video-production-blueprint-handoff\"", "package script");

console.log("video production blueprint handoff contract verified");
