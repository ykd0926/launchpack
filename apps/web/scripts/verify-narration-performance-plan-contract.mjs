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
const videoNarrationRoute = "src/app/api/projects/[projectId]/video-narration/route.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const avatarVideoChecks = [
  ["export interface AvatarExplainerNarrationPerformanceStep", "narration performance step contract"],
  ["narrationPerformancePlan: AvatarExplainerNarrationPerformanceStep[]", "production audio carries narration plan"],
  ["voicePerformancePrompt: string", "production audio carries voice performance prompt"],
  ['emotionCue: "surprise" | "light_complaint" | "trust" | "soft_proof" | "friendly_save"', "emotion cue taxonomy"],
  ['pace: "fast_hook" | "conversational" | "emphasis" | "slow_proof" | "warm_close"', "pace taxonomy"],
  ["pauseAfterMs: number", "per-scene pause control"],
  ["pitchShift: number", "per-scene pitch control"],
  ["avatarGesture: AvatarExplainerScene[\"avatarMotion\"]", "narration plan binds to avatar gesture"],
  ["sceneStartSeconds: number", "narration plan has scene start"],
  ["sceneDurationSeconds: number", "narration plan has scene duration"],
  ["humanizedLine: string", "narration plan carries humanized line"],
  ["function buildNarrationPerformancePlan", "scene-aware narration planner"],
  ["function buildVoicePerformancePrompt", "voice performance prompt builder"],
  ["narrationPerformancePlan.map((step) => step.humanizedLine)", "tts script derives from narration plan"],
];

for (const [expected, note] of avatarVideoChecks) {
  assertContains(avatarVideo, expected, note);
}

const narrationRouteChecks = [
  ["function buildNarrationPerformancePrompt", "route builds provider performance prompt"],
  ["function getPlannedSilenceDurationMs", "route derives pause timing from plan"],
  ["productionAudio.narrationPerformancePlan", "route consumes narration plan"],
  ["productionAudio.voicePerformancePrompt", "route consumes voice performance prompt"],
  ["plannedSilenceDurationMs", "route sends planned silence duration"],
];

for (const [expected, note] of narrationRouteChecks) {
  assertContains(videoNarrationRoute, expected, note);
}

const packageChecks = [
  ["narrationPerformancePlan: video.renderPackage.productionAudio.narrationPerformancePlan", "package exports narration plan"],
  ["voicePerformancePrompt: video.renderPackage.productionAudio.voicePerformancePrompt", "package exports voice prompt"],
  ["data-narration-performance-plan", "package exposes narration plan marker"],
];

for (const [expected, note] of packageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

const compositionChecks = [
  ["const narrationPerformancePlan = video.renderPackage.productionAudio.narrationPerformancePlan", "composition reads narration plan"],
  ["narrationPerformancePlan,", "timeline metadata carries narration plan"],
  ["data-narration-performance-plan", "composition exposes narration plan marker"],
  ['const narrationPerformancePlan = window.__timelineMeta?.["avatar-explainer-preview"]?.narrationPerformancePlan || [];', "runtime reads narration plan"],
  ["const voicePerformancePlan = narrationPerformancePlan", "runtime aliases narration plan for voice timing"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const renderManifestChecks = [
  ['"single-focus-product-type-shot-director-v4"', "narration performance render fingerprint version"],
  ['narrationPerformancePlan: AvatarExplainerVideo["renderPackage"]["productionAudio"]["narrationPerformancePlan"]', "manifest type records narration plan"],
  ["narrationPerformancePlan: video.renderPackage.productionAudio.narrationPerformancePlan", "manifest writes narration plan"],
];

for (const [expected, note] of renderManifestChecks) {
  assertContains(renderManifest, expected, note);
}

for (const file of [avatarVideo, videoNarrationRoute, videoPackageRoute, composition, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in narration plan");
  assertNotContains(file, "attemptSchema", "attempt schema in narration plan");
  assertNotContains(file, "credentialStore", "credential store in narration plan");
}

assertContains(packageJson, '"test:narration-performance-plan"', "package script");

console.log("narration performance plan contract verified");
