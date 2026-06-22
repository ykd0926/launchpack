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

const materialPlan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const packageJson = "package.json";

const materialChecks = [
  ["export function buildMaterialRoutingGuidance", "exported routing guidance builder"],
  ["function formatRoutingSentence", "routing sentences are normalized before concatenation"],
  ["formatRoutingSentence(slot.scenePurpose)", "template scene purpose is normalized"],
  ["formatRoutingSentence(slot.motionUse)", "template motion use is normalized"],
  ["routingGuidance", "prompt receives routing guidance"],
  ["templateFamily: routingGuidance.templateFamily", "prompt uses template family"],
  ["templateSlotLabel: routingGuidance.templateSlotLabel", "prompt uses matched template slot"],
  ["模板家族", "prompt mentions template family"],
  ["模板槽位", "prompt mentions template slot"],
  ["分发用途", "prompt mentions distribution use"],
  ["平台适配", "prompt mentions platform fit"],
  ["buildPrompt({ project, recipe, route, materialVisualSystem, routingGuidance, sourceHints, truth })", "candidate prompt is built from routing guidance"],
];

for (const [expected, note] of materialChecks) {
  assertContains(materialPlan, expected, note);
}

const avatarChecks = [
  ["buildMaterialRoutingGuidance", "avatar video imports routing guidance builder"],
  ["type ProductMaterialRoutingGuidance", "avatar binding uses routing guidance type"],
  ["routingGuidance: ProductMaterialRoutingGuidance", "material binding carries routing guidance"],
  ["const routingGuidance = buildMaterialRoutingGuidance(productCreativeRoute, recipe)", "binding builds routing guidance"],
  ["routingGuidance,", "binding writes routing guidance"],
  ["templateSlotId: materialBinding.routingGuidance.templateSlotId", "scene assembly carries template slot id"],
  ["templateSlotLabel: materialBinding.routingGuidance.templateSlotLabel", "scene assembly carries template slot label"],
  ["platformFit: materialBinding.routingGuidance.platformFit", "scene assembly carries platform fit"],
  ["distributionUse: materialBinding.routingGuidance.distributionUse", "scene assembly carries distribution use"],
  ["templateMoment: materialBinding.routingGuidance.templateMoment || getTemplateMoment(scene, index)", "scene assembly prefers routing template moment"],
  ["routingGuidance.distributionUse", "scene reason uses distribution use"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

for (const file of [materialPlan, avatarVideo]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "connector job", "connector job copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertNotContains(
  materialPlan,
  "`${slot.scenePurpose}；视频中用于${slot.motionUse}。`",
  "raw routing sentence concatenation that can double punctuation",
);

assertContains(packageJson, "\"test:routing-guidance-consumption\"", "package script");

console.log("routing guidance consumption contract verified");
