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

const materialPlan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const packageJson = "package.json";

const materialChecks = [
  ["export interface VideoReadyMaterialSpec", "video-ready material spec contract"],
  ["videoShotSpec: VideoReadyMaterialSpec", "candidate exposes video shot spec"],
  ["function buildVideoReadyMaterialSpec", "video shot spec compiler"],
  ["templateSlot?.motionUse", "shot spec uses selected template slot motion"],
  ["shotType", "shot type field"],
  ["cameraFraming", "camera framing field"],
  ["safeZone", "subtitle and subject safe zone field"],
  ["textOverlayPolicy", "text overlay density policy"],
  ["imageTextPolicy", "image-internal text policy field"],
  ["不在素材图内生成任何文字、标签、字幕、参数框或说明卡片", "video-ready material spec bans baked-in image text"],
  ["editCue", "edit cue field for video assembly"],
  ["qualityBar", "quality bar field for generation review"],
  ["镜头规格", "image prompt includes shot spec"],
  ["字幕安全区", "image prompt includes subtitle safe zone"],
  ["文字策略", "image prompt includes text overlay policy"],
];

for (const [expected, note] of materialChecks) {
  assertContains(materialPlan, expected, note);
}

const avatarChecks = [
  ["type VideoReadyMaterialSpec", "avatar binding imports video-ready material spec"],
  ["videoShotSpec?: VideoReadyMaterialSpec", "material image binding carries video shot spec"],
  ["buildVideoReadyMaterialSpec", "avatar binding rebuilds shot spec for video slot"],
  ["videoShotSpec:", "avatar binding writes shot spec"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const compositionChecks = [
  ["heroMaterial.videoShotSpec", "composition reads hero shot spec"],
  ["textureMaterial.videoShotSpec", "composition reads detail shot spec"],
  ["handheldMaterial.videoShotSpec", "composition reads usage shot spec"],
  ["data-video-shot-type", "composition exposes shot type"],
  ["data-edit-cue", "composition exposes edit cue"],
  ["materialShotSpecs", "timeline metadata exposes shot specs"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

assertContains(packageJson, '"test:video-ready-material-spec"', "package script");

console.log("video-ready material spec contract verified");
