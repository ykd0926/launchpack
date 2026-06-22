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

const avatarVideo = "src/lib/avatar-explainer-video.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const videoChecks = [
  ["export interface AvatarExplainerTemplateRenderSpec", "template render spec interface"],
  ["export interface AvatarExplainerTemplateSceneDirective", "per-scene render directive interface"],
  ["templateRenderSpec: AvatarExplainerTemplateRenderSpec", "render package carries template render spec"],
  ["function buildTemplateRenderSpec", "template render spec builder"],
  ["productType: productCreativeRoute.productType", "render spec keeps confirmed product type"],
  ["productTypeLabel: productCreativeRoute.productTypeLabel", "render spec keeps product type label"],
  ["templateFamily: videoTemplate.templateFamily", "render spec keeps selected template family"],
  ["materialBinding.routingGuidance", "render directives consume routing guidance"],
  ["visualMode: getSceneVisualMode(videoTemplate.templateFamily, scene.type, index)", "scene directive receives visual mode"],
  ["motionPrimitive: getTemplateMotionPrimitive", "scene directive receives motion primitive"],
  ["frameComposition: getTemplateFrameComposition", "scene directive receives frame composition"],
  ["distributionUse: materialBinding.routingGuidance.distributionUse", "scene directive carries distribution use"],
  ["transition: getSceneTransition(videoTemplate.templateFamily, scene.type, index)", "scene directive carries template transition"],
  ["templateRenderSpec,", "render package writes template render spec"],
];

for (const [expected, note] of videoChecks) {
  assertContains(avatarVideo, expected, note);
}

const packageChecks = [
  ["templateRenderSpec: video.renderPackage.templateRenderSpec", "download package includes template render spec"],
  ["renderDirectives: video.renderPackage.templateRenderSpec.sceneDirectives", "download package exposes render directives"],
  ["hyperframesHandoff: video.renderPackage.templateRenderSpec.hyperframesHandoff", "download package exposes HyperFrames handoff"],
  ["\"模板渲染规格\"", "package summary tells users render spec is included"],
];

for (const [expected, note] of packageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

for (const file of [avatarVideo, videoPackageRoute]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "connector job", "connector job copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertContains(packageJson, "\"test:video-template-render-spec\"", "package script");

console.log("video template render spec contract verified");
