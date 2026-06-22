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

const videoRenderRoute = "src/app/api/projects/[projectId]/video-render/route.ts";
const renderManifestLib = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const renderManifestChecks = [
  ["export interface VideoRenderArtifactManifest", "render artifact manifest contract"],
  ["manifestKind: \"video_render_artifact_manifest\"", "render artifact manifest kind"],
  ["export const VIDEO_RENDER_COMPOSITION_VERSION", "render composition version constant"],
  ["compositionRendererVersion: string", "render manifest records composition renderer version"],
  ["compositionRendererVersion: VIDEO_RENDER_COMPOSITION_VERSION", "render manifest writes composition renderer version"],
  ["compositionRendererVersion: VIDEO_RENDER_COMPOSITION_VERSION", "render fingerprint includes composition renderer version"],
  ["compositionHtmlHash: buildCompositionHtmlHash(video.renderPackage.compositionHtml)", "render fingerprint includes composition html hash"],
  ["buildVideoRenderArtifactFingerprint", "render fingerprint builder"],
  ["buildVideoRenderArtifactManifest", "render artifact manifest builder"],
  ["isVideoRenderArtifactManifestCompatible", "render manifest compatibility helper"],
  ["materialGenerationReadiness", "fingerprint includes material readiness"],
  ["materialImageBindings", "fingerprint includes material image bindings"],
  ["sceneAssemblyPlan", "fingerprint includes scene assembly plan"],
];

for (const [expected, note] of renderManifestChecks) {
  assertContains(renderManifestLib, expected, note);
}

const renderChecks = [
  ["function validateTemplateRenderSpec", "pre-render template spec gate"],
  ["function buildRendererTemplateManifest", "renderer template manifest builder"],
  ["buildVideoRenderArtifactManifest", "route builds render artifact manifest"],
  ["manifestPublicPath", "render response carries manifest path"],
  ["await writeFile(manifestFilePath", "route writes render sidecar manifest"],
  ["video.renderPackage.templateRenderSpec", "video render consumes compiled template render spec"],
  ["templateRenderSpec.sceneDirectives.length !== video.scenes.length", "render blocks incomplete scene directives"],
  ["templateRenderSpec.hyperframesHandoff.recommendedRenderer", "render checks HyperFrames handoff target"],
  ["window.__AI_COLD_START_TEMPLATE_RENDER_SPEC", "render index exposes template render spec to HyperFrames"],
  ["window.__AI_COLD_START_RENDER_MANIFEST", "render index exposes renderer manifest"],
  ["data-render-spec-kind", "render document carries spec kind marker"],
  ["data-template-family", "render document carries template family marker"],
  ["templateRenderSpecSummary", "render response carries template render summary"],
  ["sceneDirectiveCount", "render response reports scene directive count"],
  ["motionPrimitiveCount", "render response reports motion primitive coverage"],
];

for (const [expected, note] of renderChecks) {
  assertContains(videoRenderRoute, expected, note);
}

for (const file of [videoRenderRoute, renderManifestLib]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "connector job", "connector job copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertContains(packageJson, "\"test:video-render-template-spec\"", "package script");

console.log("video render template spec contract verified");
