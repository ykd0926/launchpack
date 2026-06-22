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
const packageJson = "package.json";

const helperChecks = [
  ["type TemplateSceneDirective", "template scene directive alias"],
  ["function resolveTemplateDirectiveByType", "scene type to template directive resolver"],
  ["function buildTemplateDirectiveClassName", "template directive class compiler"],
  ["function buildTemplateDirectiveDataAttributes", "template directive data attribute compiler"],
  ["directive-motion-${toCssToken(directive.motionPrimitive)", "motion primitive class"],
  ["directive-frame-${toCssToken(directive.frameComposition)", "frame composition class"],
  ["directive-transition-${toCssToken(directive.transition)", "transition class"],
  ["data-template-directive-id", "template directive id data attribute"],
  ["data-template-motion-primitive", "template motion primitive data attribute"],
  ["data-template-frame-composition", "template frame composition data attribute"],
  ["data-template-transition", "template transition data attribute"],
  ["data-template-text-density", "template text density data attribute"],
  ["data-template-distribution-use", "template distribution use data attribute"],
];

for (const [expected, note] of helperChecks) {
  assertContains(composition, expected, note);
}

const sceneChecks = [
  ["const hookDirective = resolveTemplateDirectiveByType(video, \"hook\", 0)", "hook scene reads render directive"],
  ["const contrastDirective = resolveTemplateDirectiveByType(video, \"pain-point\", 1)", "contrast scene reads render directive"],
  ["const macroDirective = resolveTemplateDirectiveByType(video, \"mechanism\", 2)", "macro scene reads render directive"],
  ["const proofDirective = resolveTemplateDirectiveByType(video, \"proof\", 3)", "proof scene reads render directive"],
  ["const dailyDirective = resolveTemplateDirectiveByType(video, \"scenario\", 4)", "daily scene reads render directive"],
  ["const closeDirective = resolveTemplateDirectiveByType(video, \"cta\", 5)", "close scene reads render directive"],
  ["${buildTemplateDirectiveClassName(hookDirective)}", "hook scene class consumes render directive"],
  ["${buildTemplateDirectiveDataAttributes(hookDirective)}", "hook scene data consumes render directive"],
  ["templateRenderSpec: video.renderPackage.templateRenderSpec", "timeline metadata carries render spec"],
  ["templateSceneDirectives", "timeline metadata carries scene directives"],
  ["data-template-render-spec-kind", "composition exposes template render spec kind"],
  ["data-template-render-family", "composition exposes render template family"],
  ["data-template-directive-count", "composition exposes directive count"],
];

for (const [expected, note] of sceneChecks) {
  assertContains(composition, expected, note);
}

const styleChecks = [
  [".template-directive-focus", "directive-aware focus layer"],
  [".directive-motion-full-screen-smash-zoom", "full-screen smash zoom treatment"],
  [".directive-motion-full_material_attention_zoom", "compiled full material zoom treatment"],
  [".directive-motion-split-screen-swipe", "split-screen swipe treatment"],
  [".directive-motion-contrast_wipe_with_pause", "compiled contrast wipe treatment"],
  [".directive-motion-macro-focus-zoom", "macro focus treatment"],
  [".directive-motion-macro_focus_ring_zoom", "compiled macro ring treatment"],
  [".directive-motion-proof-scan-lock", "proof scan treatment"],
  [".directive-motion-proof_scan_and_hold", "compiled proof scan treatment"],
  [".directive-motion-handheld-follow-pan", "handheld pan treatment"],
  [".directive-motion-scene_follow_pan_with_typewriter", "compiled scene follow pan treatment"],
  [".directive-motion-save-card-close", "save-card close treatment"],
  [".directive-motion-safe_frame_push_in", "compiled safe-frame close treatment"],
  [".directive-text-density-minimal", "minimal text density treatment"],
  [".directive-text-density-micro_caption", "micro caption text density treatment"],
  [".directive-text-density-caption_plus_proof", "proof text density treatment"],
];

for (const [expected, note] of styleChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorJob", "connector job schema in render-spec composition");
assertNotContains(composition, "attemptSchema", "attempt schema in render-spec composition");
assertContains(packageJson, '"test:template-render-spec-driven-composition"', "package script");

console.log("template render spec driven composition contract verified");
