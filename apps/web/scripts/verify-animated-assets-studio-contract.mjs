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
  ['"use client"', "client-side animation component"],
  ['data-animated-assets-studio="platform-material-stage"', "animated studio marker"],
  ["platformTabs", "platform switch model"],
  ["activePlatform", "interactive active platform state"],
  ['data-platform-aware-actions={activePlatform}', "platform-aware action bar marker"],
  ['data-deliverable-card="xiaohongshu-note"', "Xiaohongshu deliverable preview card"],
  ['data-deliverable-card="douyin-video"', "Douyin deliverable preview card"],
  ['data-deliverable-card="comparison-post"', "comparison post deliverable preview card"],
  ['data-deliverable-card="faq-landing"', "FAQ landing deliverable preview card"],
  ['data-deliverable-strip="above-fold"', "above-fold finished deliverable strip"],
  ['data-deliverable-strip-card="xiaohongshu"', "above-fold Xiaohongshu deliverable card"],
  ['data-deliverable-strip-card="douyin"', "above-fold Douyin deliverable card"],
  ['data-deliverable-strip-card="comparison"', "above-fold comparison deliverable card"],
  ['data-deliverable-strip-card="faq"', "above-fold FAQ deliverable card"],
  ["小红书图文成品", "above-fold Xiaohongshu finished output label"],
  ["抖音短视频成品", "above-fold Douyin finished output label"],
  ["data-scene-rhythm-card={card.id}", "short video rhythm card marker"],
  ['id: "hook"', "short video hook rhythm card"],
  ['id: "proof"', "short video proof rhythm card"],
  ['id: "conversion"', "short video conversion rhythm card"],
  ["sceneRhythmCards", "consumer-facing scene rhythm model"],
  ['variant="inline"', "non-overlapping inline guide avatar placement"],
  ["小红书笔记预览", "finished Xiaohongshu note preview heading"],
  ["抖音成片预览", "finished Douyin video preview heading"],
  ["对比帖预览", "finished comparison post preview heading"],
  ["FAQ承接页预览", "finished FAQ landing preview heading"],
  ["可交付素材", "deliverable material section label"],
  ["copyActivePlatformMaterial", "platform-aware copy action"],
  ["nextStepCopy", "platform-aware next-step recommendation"],
  ["查看视频成片", "Douyin video preview action"],
  ["复制视频脚本", "Douyin script copy action"],
  ["复制图文素材", "Xiaohongshu copy action"],
  ["productStageFrames", "ecommerce product material frame set"],
  ["guidePoses", "multi-pose guide model"],
  ["product-material-spf-hero-ai.png", "ecommerce hero product visual"],
  ["product-material-handheld-shot-ai.png", "ecommerce handheld product visual"],
  ["product-material-texture-detail-ai.png", "ecommerce texture product visual"],
  ["ai-female-guide-character-pose-emphasize-image2-v1.png", "guide emphasis pose asset"],
  ["ai-female-guide-character-pose-talk-image2-v1.png", "guide talking pose asset"],
  ["ai-female-guide-character-pose-close-image2-v1.png", "guide closing pose asset"],
  ["animate-studio-enter", "page entrance animation"],
  ["animate-stage-swap", "stage switching animation"],
  ["animate-guide-float", "guide body motion"],
  ["avatar-gesture-arc", "small guide gesture arc"],
  ["avatar-gesture-spark", "small guide gesture spark"],
  ["商品实拍素材", "ecommerce product-material language"],
  ["右下角女声讲解员", "guide role language"],
];

for (const [expected, note] of componentChecks) {
  assertContains("src/components/animated-assets-studio.tsx", expected, note);
}

const pageChecks = [
  ["AnimatedAssetsStudio", "assets page uses animated studio"],
  ["buildPlatformMaterialPreview", "still derives visuals from truth model"],
  ["getChannelDraftAction", "still reuses draft action bridge"],
  ["getPlatformMaterialStandards", "still carries platform standard evidence"],
];

for (const [expected, note] of pageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

const cssChecks = [
  ["@keyframes studio-enter", "studio entrance keyframes"],
  ["@keyframes stage-swap", "platform switching keyframes"],
  ["@keyframes guide-float", "guide floating keyframes"],
  ["@keyframes avatar-gesture-arc", "small guide gesture arc keyframes"],
  ["@keyframes avatar-gesture-spark", "small guide gesture spark keyframes"],
  ["@keyframes product-shimmer", "product material shimmer keyframes"],
];

for (const [expected, note] of cssChecks) {
  assertContains("src/app/globals.css", expected, note);
}

const assetChecks = [
  "public/generated/product-material-spf-hero-ai.png",
  "public/generated/product-material-handheld-shot-ai.png",
  "public/generated/product-material-texture-detail-ai.png",
  "public/generated/ai-female-guide-character-pose-emphasize-image2-v1.png",
  "public/generated/ai-female-guide-character-pose-talk-image2-v1.png",
  "public/generated/ai-female-guide-character-pose-close-image2-v1.png",
];

for (const assetPath of assetChecks) {
  read(assetPath);
}

assertNotContains(
  "src/components/animated-assets-studio.tsx",
  "bugreplay-material-raw-report.svg",
  "software workflow visual in ecommerce demo studio",
);
assertNotContains("src/components/animated-assets-studio.tsx", "Bug报告原始输入", "software product language");
assertNotContains("src/components/animated-assets-studio.tsx", "BugReplay素材", "software product alt text");

assertNotContains(
  "src/components/animated-assets-studio.tsx",
  "animate-guide-point",
  "old long orange pointer strip in assets guide",
);

assertNotContains(
  "src/components/animated-assets-studio.tsx",
  'href={activePlatform === "douyin" ? previewHref : publishHref}',
  "old single platform action link",
);

console.log("animated assets studio contract verified");
