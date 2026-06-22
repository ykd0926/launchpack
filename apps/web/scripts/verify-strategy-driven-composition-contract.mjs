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

const composition = "src/lib/avatar-explainer-composition.ts";
const packageJson = "package.json";

const strategyDataChecks = [
  ["const creativeStrategy = video.renderPackage.creativeStrategy", "composition reads selected creative strategy"],
  ["const strategyMotionClass = `strategy-motion-${toCssToken(creativeStrategy.visualHookPattern)}`", "visual hook compiles into motion class"],
  ["const strategyRhythmClass = `strategy-rhythm-${toCssToken(creativeStrategy.videoRhythmPattern)}`", "video rhythm compiles into rhythm class"],
  ["data-creative-strategy-id", "root exposes creative strategy id"],
  ["data-creative-visual-hook", "root exposes visual hook pattern"],
  ["data-creative-video-rhythm", "root exposes video rhythm pattern"],
  ["creativeStrategy,", "timeline metadata carries creative strategy"],
  ["strategyMotionClass,", "timeline metadata carries strategy motion class"],
  ["strategyRhythmClass,", "timeline metadata carries strategy rhythm class"],
  ["${escapeHtml(strategyMotionClass)} ${escapeHtml(strategyRhythmClass)}", "canvas consumes strategy classes"],
];

for (const [expected, note] of strategyDataChecks) {
  assertContains(composition, expected, note);
}

const strategyStyleChecks = [
  [".strategy-motion-result-screen-first .sf-scene-hook", "software strategy opens with result screen"],
  [".strategy-motion-skin-feel-product-first .sf-scene-hook", "beauty strategy opens with product feel"],
  [".strategy-motion-sensory-first-closeup .sf-scene-hook", "food strategy opens with sensory closeup"],
  [".strategy-motion-fit-before-after-first .sf-scene-contrast", "fashion strategy emphasizes before-after fit"],
  [".strategy-motion-home-scene-transformation .sf-scene-daily", "home strategy emphasizes scene transformation"],
  [".strategy-rhythm-screen-result-pain-result-workflow-social-proof", "software rhythm class has differentiated timing"],
  [".strategy-rhythm-full-product-pain-contrast-macro-texture-usage-moment-save-reason", "beauty rhythm class has differentiated timing"],
];

for (const [expected, note] of strategyStyleChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorSchema", "connector schema in strategy composition");
assertNotContains(composition, "attemptSchema", "attempt schema in strategy composition");
assertNotContains(composition, "credentialStore", "credential store in strategy composition");
assertContains(packageJson, '"test:strategy-driven-composition"', "package script");

console.log("strategy driven composition contract verified");
