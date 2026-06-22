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

const collector = "src/lib/china-creative-collector.ts";
const router = "src/lib/product-creative-router.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const collectorChecks = [
  ["export type ChinaCreativeTemplateStructureStep", "template structure vocabulary"],
  ["export interface ChinaCreativeTemplatePlaybook", "creative template playbook contract"],
  ['playbookKind: "china_creative_template_playbook"', "stable playbook kind"],
  ["structureSequence: ChinaCreativeTemplateStructureStep[]", "playbook carries template structure sequence"],
  ["sourceCaseIds: string[]", "playbook traces evidence cases"],
  ["dominantSignals: string[]", "playbook carries reusable evidence signals"],
  ["function buildChinaCreativeTemplatePlaybook", "collector builds reusable template playbook"],
  ["collectChinaCreativeCandidates(truth)", "playbook reuses existing candidate collector"],
  ["buildTemplateStructureSequence", "playbook maps evidence hints to scene structures"],
  ['"fullscreen-material"', "playbook supports large-material opening"],
  ['"typewriter-proof"', "playbook supports typewriter proof"],
  ['"corner-guide"', "playbook supports right-bottom guide"],
  ['"micro-caption"', "playbook supports short-caption structure"],
  ['"save-export"', "playbook supports save/export ending"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collector, expected, note);
}

const routerChecks = [
  ["buildChinaCreativeTemplatePlaybook", "router imports playbook builder"],
  ["type ChinaCreativeTemplatePlaybook", "router imports playbook type"],
  ["creativeTemplatePlaybook: ChinaCreativeTemplatePlaybook", "template profile carries playbook"],
  ["const creativeTemplatePlaybook = buildChinaCreativeTemplatePlaybook", "evidence profile builds playbook"],
  ["creativeTemplatePlaybook.structureSequence", "ranking adaptation consumes playbook structure"],
  ["creativeTemplatePlaybook: creativeTemplatePlaybook", "evidence profile writes playbook"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const downstreamChecks = [
  [avatarVideo, "creativeTemplatePlaybook: ProductVideoTemplate[\"evidenceProfile\"][\"creativeTemplatePlaybook\"]", "template render spec carries playbook"],
  [avatarVideo, "creativeTemplatePlaybook: selectedVideoTemplate.evidenceProfile.creativeTemplatePlaybook", "render package writes playbook"],
  [avatarVideo, "creativeTemplatePlaybook: videoTemplate.evidenceProfile.creativeTemplatePlaybook", "template render spec writes playbook"],
  [avatarVideo, "...videoTemplate.evidenceProfile.creativeTemplatePlaybook.structureSequence", "render principles consume playbook sequence"],
  [composition, "data-creative-template-playbook", "composition root exposes playbook id"],
  [composition, "data-creative-template-structure-sequence", "composition root exposes playbook structure sequence"],
  [composition, "creativeTemplatePlaybook.structureSequence", "composition consumes playbook sequence"],
  [renderManifest, "creativeTemplatePlaybook: AvatarExplainerVideo[\"renderPackage\"][\"videoTemplate\"][\"evidenceProfile\"][\"creativeTemplatePlaybook\"]", "render manifest records playbook"],
  [renderManifest, "creativeTemplatePlaybook: video.renderPackage.videoTemplate.evidenceProfile.creativeTemplatePlaybook", "render fingerprint includes playbook"],
];

for (const [file, expected, note] of downstreamChecks) {
  assertContains(file, expected, note);
}

for (const file of [collector, router, avatarVideo, composition, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in creative template playbook");
  assertNotContains(file, "attemptSchema", "attempt schema in creative template playbook");
  assertNotContains(file, "credentialStore", "credential store in creative template playbook");
  assertNotContains(file, "downloadRawVideo", "raw video download in creative template playbook");
}

assertContains(packageJson, '"test:china-creative-template-playbook"', "package script");

console.log("china creative template playbook contract verified");
