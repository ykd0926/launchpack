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

const composition = "src/lib/avatar-explainer-composition.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const compositionChecks = [
  ["interface GuideAvatarPerformancePlanStep", "guide avatar performance plan contract"],
  ["function buildGuideAvatarPerformancePlan", "scene-aware guide avatar performance planner"],
  ["guideAvatarPerformancePlan", "timeline metadata carries guide avatar performance plan"],
  ["data-guide-avatar-performance-plan", "composition exposes guide avatar performance plan marker"],
  ["data-guide-avatar-attention-target", "composition exposes the current material focus target for the guide"],
  ["attentionTarget", "guide avatar performance plan carries material focus targets"],
  ["data-guide-avatar-pose", "guide pose images expose pose data"],
  ["data-guide-avatar-performance-role", "guide pose images expose performance role data"],
  ["guide-character-performance-system", "composition root opts into guide performance system"],
  ["guide-voice-pulse", "guide has voice pulse layer"],
  ["guide-gesture-trail", "guide has gesture trail layer"],
  ["guide-avatar-attention-ray", "guide has material-linked attention ray"],
  ["guide-attention-target-hero-product", "guide can point to the hero product material"],
  ["guide-attention-target-macro-lens", "guide can point to the macro material focus"],
  ["guide-attention-target-proof-cutaway", "guide can point to the proof comparison focus"],
  ["guide-attention-target-usage-focus", "guide can point to the usage scene focus"],
  ["guide-avatar-breath-loop", "finite breath loop motion class"],
  ["guide-avatar-hand-pop", "emphasis hand pop motion class"],
  ["guide-avatar-point-sweep", "point sweep motion class"],
  ["guide-avatar-nod-bounce", "nod bounce motion class"],
  ["guide-avatar-close-wave", "close wave motion class"],
  ["const guideAvatarPerformancePlan = window.__timelineMeta", "runtime reads guide avatar performance plan"],
  ["avatarPerformancePlan.forEach", "runtime iterates guide avatar performance plan"],
  ["step.attentionTarget", "runtime applies guide attention target from each scene"],
  ['tl.fromTo(poseSelector', "runtime animates selected pose images"],
  ['tl.fromTo(".guide-avatar-attention-ray"', "runtime animates material-linked attention ray"],
  ['tl.fromTo(".guide-voice-pulse"', "runtime animates guide voice pulse"],
  ['tl.fromTo(".guide-gesture-trail"', "runtime animates guide gesture trail"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

for (const file of [composition]) {
  assertNotContains(file, "connectorSchema", "connector schema in guide avatar performance");
  assertNotContains(file, "attemptSchema", "attempt schema in guide avatar performance");
  assertNotContains(file, "credentialStore", "credential store in guide avatar performance");
}

assertContains(renderManifest, '"single-focus-product-type-shot-director-v4"', "avatar performance render fingerprint version");
assertContains(packageJson, '"test:avatar-performance-plan"', "package script");

console.log("avatar performance plan contract verified");
