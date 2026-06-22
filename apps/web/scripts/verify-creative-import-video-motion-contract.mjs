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
    throw new Error(`${file} still contains ${note}: ${unexpected}`);
  }
}

const compositionFile = "src/lib/avatar-explainer-composition.ts";

const compositionChecks = [
  ["buildImportSignalMotionProfile", "import signal motion profile builder"],
  ["truth.creativeImportSignals", "composition consumes persisted creative signals"],
  ["importedSignalMotionProfile", "composition has signal motion profile"],
  ["return buildSingleFocusAvatarExplainerCompositionHtml", "actual preview uses the new single-focus builder"],
  ['data-import-signal-motion="active"', "active import-signal motion marker"],
  ['data-preview-style="douyin-single-focus-cut-v4"', "single-focus video template"],
  ['data-template-mode="single-focus"', "single-focus template mode marker"],
  ["single-focus-template", "single-focus visual template class"],
  ["single-focus-cleanup", "single-focus cleanup CSS guard"],
  ["single-focus-caption", "single focus caption layer"],
  ["sf-scene-hook", "single-focus hook scene"],
  ["sf-scene-contrast", "single-focus contrast scene"],
  ["sf-scene-macro", "single-focus macro scene"],
  ["sf-scene-daily", "single-focus daily-use scene"],
  ["sf-scene-close", "single-focus closing scene"],
  ["sf-media-backdrop", "blurred extended background for landscape source assets"],
  ["image-safe-contain", "foreground material image remains fully visible"],
  ["object-fit: contain", "single-focus material image avoids cover cropping"],
  ["focus-ring-no-label", "focus ring without visible label"],
  ["signal-material-zoom", "material zoom signal animation layer"],
  ["signal-typewriter-burst", "typewriter signal animation layer"],
  ["signal-focus-ring", "focus ring signal animation layer"],
  ["signal-rhythm-bar", "rhythm bar signal animation layer"],
  ["display: none !important", "hard hide for label-wall cleanup"],
  ["tl.fromTo(\".signal-typewriter-burst\"", "GSAP typewriter signal timeline"],
  ["tl.fromTo(\".signal-material-zoom\"", "GSAP material zoom timeline"],
  ["tl.fromTo(\".signal-focus-ring\"", "GSAP focus ring timeline"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(compositionFile, expected, note);
}

const previewChecks = [
  ["creativeImportSignals", "video preview reads truth import signals"],
  ["单焦点成片模板", "video preview names the simplified template"],
  ["只保留一个视觉重点", "video preview explains focus discipline"],
  ["查看制作包、口播和下载", "production details are moved behind disclosure"],
  ["查看分镜审阅", "scene review is moved behind disclosure"],
];

for (const [expected, note] of previewChecks) {
  assertContains("src/app/projects/[projectId]/video-preview/page.tsx", expected, note);
}

const bannedVisibleLabels = [
  ["src/app/projects/[projectId]/video-preview/page.tsx", "爆款信号动效", "old signal label card heading"],
  ["src/app/projects/[projectId]/video-preview/page.tsx", "打字机 / 放大 / 圈选", "old label-wall explanation"],
];

for (const [file, unexpected, note] of bannedVisibleLabels) {
  assertNotContains(file, unexpected, note);
}

console.log("creative import video motion contract verified");
