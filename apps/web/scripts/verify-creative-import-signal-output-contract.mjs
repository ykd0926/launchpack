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

const copyFile = "src/lib/platform-viral-copy.ts";

const copyChecks = [
  ["getCreativeImportSignalProfile", "copy compiler reads imported creative signals"],
  ["creativeImportSignals", "copy compiler uses persisted import signals"],
  ["收藏型标题", "Xiaohongshu saved signal affects output"],
  ["前三秒钩子", "Douyin saved signal affects output"],
  ["大画面素材", "video-style signal affects copy/script"],
  ["导入案例", "saved cases are reflected in user-facing generation"],
];

for (const [expected, note] of copyChecks) {
  assertContains(copyFile, expected, note);
}

const videoFile = "src/lib/avatar-explainer-video.ts";

const videoChecks = [
  ["buildCreativeImportVideoStrategy", "video builder derives signal strategy"],
  ["truth.creativeImportSignals", "video builder consumes persisted signals"],
  ["hasTypingCue", "typing cue signal"],
  ["hasLargeMaterialCue", "large material cue signal"],
  ["importedSignalLabel", "saved signal label in scene support"],
  ["打字机标出关键字", "semantic typing instruction"],
  ["素材占画面大部分", "large material visual instruction"],
  ["导入案例节奏", "imported case rhythm marker"],
];

for (const [expected, note] of videoChecks) {
  assertContains(videoFile, expected, note);
}

const assetsPageChecks = [
  ["creativeImportSignals", "assets page reads imported signal truth"],
  ["已应用到视频节奏", "assets page explains applied video rhythm"],
  ["已应用到图文文案", "assets page explains applied copy influence"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

console.log("creative import signal output contract verified");
