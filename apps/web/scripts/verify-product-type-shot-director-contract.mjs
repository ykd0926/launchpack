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
const composition = "src/lib/avatar-explainer-composition.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const avatarVideoChecks = [
  ["export interface AvatarExplainerProductTypeShotStep", "product-type shot step contract"],
  ["export interface AvatarExplainerProductTypeShotDirector", "product-type shot director contract"],
  ['directorKind: "product_type_shot_director"', "shot director kind"],
  ["shotPattern: string", "scene shot pattern"],
  ["cameraDistance: string", "scene camera distance"],
  ["cameraMove: string", "scene camera move"],
  ["transitionMotif: string", "scene transition motif"],
  ["captionPlacement: string", "scene caption placement"],
  ["sceneShotPlan: AvatarExplainerProductTypeShotStep[]", "director carries scene shot plan"],
  ["productTypeShotDirector: AvatarExplainerProductTypeShotDirector", "render package carries shot director"],
  ["productTypeShotDirector: AvatarExplainerProductTypeShotDirector;", "template spec carries shot director"],
  ["function buildProductTypeShotDirector", "product-type shot director builder"],
  ["function getProductTypeShotPreset", "product-type shot preset selector"],
  ["productTypeShotDirector,", "buildAvatarExplainerVideo writes shot director"],
];

for (const [expected, note] of avatarVideoChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["function buildProductTypeShotClassName", "composition builds shot class names"],
  ["function buildProductTypeShotDataAttributes", "composition builds shot data attributes"],
  ["const productTypeShotDirector = video.renderPackage.productTypeShotDirector", "composition reads shot director"],
  ["data-product-type-shot-director", "composition exposes shot director marker"],
  ["data-product-type-shot-system", "composition exposes shot system id"],
  ["data-product-type-opening-shot", "composition exposes opening shot"],
  ["data-product-type-shot-pattern", "scene exposes shot pattern"],
  ["data-product-type-camera-move", "scene exposes camera move"],
  ["productTypeShotDirector,", "timeline metadata carries shot director"],
  ["product-type-shot-system", "root opts into product-type shot system"],
  [
    "v2-canvas visual-diversity-system semantic-effect-system product-type-shot-system single-focus-template single-focus-cleanup",
    "current single-focus renderer root opts into product-type shot CSS",
  ],
  ["product-type-shot-safe-media-current-render", "current single-focus renderer owns product-type safe media rules"],
  [".product-type-shot-system.single-focus-template .texture-shot", "current renderer gives texture material a readable non-circular frame"],
  [".product-type-shot-system.single-focus-template .handheld-shot", "current renderer gives usage material a readable large frame"],
  [".product-type-shot-system.single-focus-template .focus-zoom-window", "current renderer removes generic detached zoom windows"],
  [".product-type-shot-system.single-focus-template .guide-character", "current renderer keeps guide avatar secondary to product material"],
  ["width: 190px !important", "current renderer shrinks guide avatar"],
  [".product-type-shot-system.single-focus-template .single-focus-caption", "current renderer keeps captions short and below material"],
  ["max-width: 720px !important", "current renderer limits caption strip width"],
  [".product-type-shot-system.single-focus-template .subtitle-band", "current renderer removes bottom black subtitle slab"],
  ["hookCaption", "product-type hook captions are consumer-facing"],
  ["buildConsumerProofChips", "product-type proof chips are deduped consumer proof"],
  ["proofChips.map", "product-type proof stack is generated from deduped chips"],
  ["shot-pattern-result-screen-walkthrough", "software shot pattern class exists"],
  ["shot-pattern-sensory-macro-smash", "food shot pattern class exists"],
  ["shot-pattern-fit-switch-reveal", "fashion shot pattern class exists"],
  ["shot-pattern-before-after-split", "home shot pattern class exists"],
  ["shot-pattern-deliverable-ladder", "knowledge shot pattern class exists"],
  ["shot-pattern-hero-dominant-fullscreen", "skincare shot pattern class exists"],
  ["const sceneVisibilityPlan = semanticMotionPlan", "GSAP scene visibility plan is derived from timed scenes"],
  ["sceneVisibilityPlan.forEach((step, index) =>", "GSAP explicitly controls each scene visibility"],
  ["animation-name: none !important", "product-type shot system disables unsynced CSS scene cycling"],
  ["product-type-shot-hide-focus-guides", "product-type shot system marks focus guides as hidden in final consumer render"],
  ["product-type-shot-remove-circular-media-crop", "product-type shot system removes inherited circular material crops"],
  ["product-type-shot-hide-unverified-claim-cards", "product-type shot system hides unverified parameter/proof cards"],
  ["product-type-shot-secondary-guide-character", "product-type shot system keeps guide character secondary"],
  [".product-type-shot-system .signal-focus-ring", "product-type shot system suppresses generic focus rings"],
  [".product-type-shot-system .signal-typewriter-burst", "product-type shot system suppresses internal template labels"],
  [".product-type-shot-system .semantic-effect-spotlight-wipe", "product-type shot system suppresses non-semantic spotlight circles"],
  [".product-type-shot-system .composition-depth-panel", "product-type shot system suppresses generic depth panels"],
  [".product-type-shot-system .composition-variant-foreground-card", "product-type shot system suppresses generic foreground cards"],
  [".product-type-shot-system .sf-wipe-line", "product-type shot system suppresses unrelated diagonal wipe lines"],
  [".product-type-shot-system .macro-orbit-ring", "product-type shot system suppresses decorative macro orbit rings"],
  [".product-type-shot-system .sf-proof-scan", "product-type shot system suppresses proof scan overlays"],
  [".product-type-shot-system .sf-proof-caption", "product-type shot system suppresses duplicate proof caption"],
  [".product-type-shot-system .template-layout-rail", "product-type shot system hides production-side rails"],
  [".product-type-shot-system .material-role-chip", "product-type shot system hides production-side role chips"],
  [".product-type-shot-system.single-focus-template .hero-shot", "product-type shot system reclaims hero image safe framing after single-focus overrides"],
  [".product-type-shot-system.single-focus-template .sf-scene-hook .hero-shot.sf-media", "current renderer keeps hook hero media ahead of generic scene media transforms"],
  [".product-type-shot-system .sf-scene-hook .sf-big-hook", "product-type hook title avoids covering material copy"],
  [".product-type-shot-system .sf-scene-macro .sf-media", "product-type macro media has its own non-circular large-material frame"],
  ["border-radius: 52px !important", "product-type macro media avoids circular crop"],
  ["clip-path: none !important", "product-type macro media disables circular clipping"],
  [".product-type-shot-system .camera-push", "product-type shot system disables unsafe global media push keyframes"],
  [".product-type-shot-system .single-focus-caption", "product-type shot system keeps scene captions in a safe zone"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "先看画面，再看卖点", "producer-facing hook caption in rendered video");
assertNotContains(
  composition,
  "<strong>${escapeHtml(singleFocusCopy.openingBadge)}</strong>",
  "opening badge reused as proof chip",
);

const packageChecks = [
  ["productTypeShotDirector: video.renderPackage.productTypeShotDirector", "package exports shot director"],
  ["data-product-type-shot-system", "package exposes shot system marker"],
];

for (const [expected, note] of packageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

const manifestChecks = [
  ['productTypeShotDirector: AvatarExplainerVideo["renderPackage"]["productTypeShotDirector"]', "manifest type records shot director"],
  ["productTypeShotDirector: video.renderPackage.productTypeShotDirector", "manifest writes shot director"],
  ['"single-focus-product-type-shot-director-v4"', "shot director render version"],
];

for (const [expected, note] of manifestChecks) {
  assertContains(renderManifest, expected, note);
}

for (const file of [avatarVideo, composition, videoPackageRoute, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in product-type shot director");
  assertNotContains(file, "attemptSchema", "attempt schema in product-type shot director");
  assertNotContains(file, "credentialStore", "credential store in product-type shot director");
}

assertContains(packageJson, '"test:product-type-shot-director"', "package script");

console.log("product-type shot director contract verified");
