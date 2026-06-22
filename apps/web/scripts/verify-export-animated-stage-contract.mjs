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

const componentChecks = [
  ['"use client"', "client-side export preview stage"],
  ['data-export-animated-stage="publish-preview"', "export stage marker"],
  ["activePreviewMode", "interactive preview mode state"],
  ["exportPreviewModes", "Xiaohongshu/Douyin mode model"],
  ["productMaterialShots", "ecommerce product material image set"],
  ["product-material-spf-hero-ai.png", "ecommerce hero product visual"],
  ["product-material-handheld-shot-ai.png", "ecommerce handheld product visual"],
  ["product-material-texture-detail-ai.png", "ecommerce texture product visual"],
  ["ai-female-guide-character-pose-talk-image2-v1.png", "image-2 female guide avatar asset"],
  ["guidePoseImages", "avatar pose image map"],
  ["activeGuidePoseImage", "active avatar pose selection"],
  ["ai-female-guide-character-pose-enter-image2-v1.png", "entry pose asset"],
  ["ai-female-guide-character-pose-talk-image2-v1.png", "talking pose asset"],
  ["ai-female-guide-character-pose-emphasize-image2-v1.png", "emphasis pose asset"],
  ["ai-female-guide-character-pose-pause-image2-v1.png", "pause pose asset"],
  ["ai-female-guide-character-pose-close-image2-v1.png", "closing pose asset"],
  ["animate-stage-swap", "mode switching animation"],
  ["animate-guide-float", "guide floating animation"],
  ["avatar-gesture-arc", "small gesture arc instead of long orange pointer"],
  ["avatar-gesture-spark", "small guide gesture spark"],
  ["speechSynthesis", "browser narration playback"],
  ["getPreferredNarrationVoice", "preferred Chinese short-video voice selection"],
  ["utterance.rate = 1.12", "more energetic narration speed"],
  ["utterance.pitch = 1.18", "more expressive narration pitch"],
  ["女声口播", "female narration voice label"],
  ["voiceschanged", "async browser voice list warmup"],
  ["isNarrating", "narration playback state"],
  ["currentNarrationIndex", "active narration segment state"],
  ["narrationSegments", "scene narration model"],
  ["toggleNarration", "narration play/pause control"],
  ["activeCue", "compact active video cue"],
  ["videoScenes.slice(0, 2)", "reduced visible video rhythm points"],
  ["voiceover", "scene voiceover consumption"],
  ["avatarMotion", "scene avatar motion consumption"],
  ["data-avatar-narration=\"export-guide\"", "guide narration marker"],
  ["播放讲解", "customer-facing narration play label"],
  ["讲解字幕", "customer-facing narration subtitle label"],
  ["avatar-motion-", "motion-specific avatar class"],
  ["animate-voice-wave", "voice wave animation class"],
  ["商品发布预览", "ecommerce publish-preview language"],
  ["右下角讲解员", "guide role language"],
  ["小红书图文", "graphic mode label"],
  ["抖音视频", "video mode label"],
];

for (const [expected, note] of componentChecks) {
  assertContains("src/components/export-material-preview-stage.tsx", expected, note);
}

const pageChecks = [
  ["ExportMaterialPreviewStage", "export page uses animated preview stage"],
  ["buildPlatformMaterialPreview", "export page still derives preview from truth model"],
  ["ExportPublishActions", "export page still writes submitted events before publish"],
  ["lg:grid-cols-[56px_minmax(280px,1fr)_auto]", "export readiness cards keep text from vertical wrapping"],
  ["min-w-0", "export readiness card content can shrink safely"],
];

for (const [expected, note] of pageChecks) {
  assertContains("src/app/projects/[projectId]/export/page.tsx", expected, note);
}

const styleChecks = [
  ["@keyframes avatar-talk", "avatar talk keyframes"],
  ["@keyframes avatar-emphasize", "avatar emphasize keyframes"],
  ["@keyframes avatar-close", "avatar close keyframes"],
  ["@keyframes avatar-gesture-spark", "small avatar gesture keyframes"],
  ["@keyframes avatar-gesture-arc", "small avatar gesture arc keyframes"],
  ["@keyframes voice-wave", "voice wave keyframes"],
  [".avatar-motion-talk", "talking avatar motion class"],
  [".avatar-motion-emphasize", "emphasis avatar motion class"],
  [".avatar-motion-close", "closing avatar motion class"],
  [".avatar-gesture-spark", "small guide spark class"],
  [".avatar-gesture-arc", "small guide arc class"],
  [".animate-voice-wave", "voice wave utility class"],
];

for (const [expected, note] of styleChecks) {
  assertContains("src/app/globals.css", expected, note);
}

read("public/generated/product-material-spf-hero-ai.png");
read("public/generated/product-material-handheld-shot-ai.png");
read("public/generated/product-material-texture-detail-ai.png");
read("public/generated/ai-female-guide-character-pose-enter-image2-v1.png");
read("public/generated/ai-female-guide-character-pose-talk-image2-v1.png");
read("public/generated/ai-female-guide-character-pose-emphasize-image2-v1.png");
read("public/generated/ai-female-guide-character-pose-pause-image2-v1.png");
read("public/generated/ai-female-guide-character-pose-close-image2-v1.png");

assertNotContains(
  "src/components/export-material-preview-stage.tsx",
  "bugreplay-material-raw-report.svg",
  "software workflow visual in ecommerce export preview",
);
assertNotContains("src/components/export-material-preview-stage.tsx", "Bug报告发布预览", "software product language");
assertNotContains("src/components/export-material-preview-stage.tsx", "结构化问题单", "software issue-card language");

assertNotContains(
  "src/components/export-material-preview-stage.tsx",
  "animate-guide-point",
  "old long orange pointer strip in export guide",
);

console.log("export animated stage contract verified");
