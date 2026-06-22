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

const helperChecks = [
  ["function buildDomesticPatternClassName", "domestic pattern class compiler"],
  ["function buildDomesticPatternDataAttributes", "domestic pattern data attribute compiler"],
  ["function getDomesticProductRatioClassName", "domestic product-ratio layout compiler"],
  ["domestic-subtitle-${pattern.videoTimelinePattern.subtitleDensity}", "subtitle density class"],
  ["domestic-ratio-large-material", "large-material product ratio class"],
  ["domestic-visual-material-focus", "material-focused visual cue class"],
  ["data-domestic-pattern-case", "root and scene expose domestic pattern case id"],
  ["data-domestic-subtitle-density", "root and scene expose domestic subtitle density"],
  ["data-domestic-product-ratio", "root exposes domestic product ratio"],
  ["data-domestic-visual-cue", "root and scene expose domestic visual cue"],
  ["data-domestic-timeline-beat", "scene exposes domestic timeline beat"],
];

for (const [expected, note] of helperChecks) {
  assertContains(composition, expected, note);
}

const compositionChecks = [
  ["const domesticCreativePattern = video.renderPackage.domesticCreativePattern", "composition reads selected domestic pattern"],
  ["domesticCreativePattern: video.renderPackage.domesticCreativePattern", "timeline metadata carries domestic pattern"],
  ["domesticPattern: domesticCreativePattern", "scene metadata carries domestic pattern"],
  ["${buildDomesticPatternClassName(domesticCreativePattern)}", "canvas class consumes domestic pattern"],
  ["${buildDomesticPatternDataAttributes(domesticCreativePattern)}", "root data consumes domestic pattern"],
  ["${buildDomesticPatternDataAttributes(hookDirective)}", "hook scene consumes directive domestic pattern"],
  ["${buildDomesticPatternDataAttributes(contrastDirective)}", "contrast scene consumes directive domestic pattern"],
  ["${buildDomesticPatternDataAttributes(macroDirective)}", "macro scene consumes directive domestic pattern"],
  ["${buildDomesticPatternDataAttributes(proofDirective)}", "proof scene consumes directive domestic pattern"],
  ["${buildDomesticPatternDataAttributes(dailyDirective)}", "daily scene consumes directive domestic pattern"],
  ["${buildDomesticPatternDataAttributes(closeDirective)}", "close scene consumes directive domestic pattern"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

const styleChecks = [
  [".domestic-subtitle-low .single-focus-caption", "low subtitle density lowers visible text"],
  [".domestic-subtitle-medium .single-focus-caption", "medium subtitle density keeps readable captions"],
  [".domestic-subtitle-high .single-focus-caption", "high subtitle density reserves proof-caption treatment"],
  [".domestic-ratio-large-material .layout-hero-fullscreen .sf-media", "large product ratio expands hero material"],
  [".domestic-visual-material-focus .template-directive-focus", "material-focused cue strengthens semantic focus"],
  [".domestic-visual-material-focus .signal-material-zoom", "material-focused cue uses material zoom"],
];

for (const [expected, note] of styleChecks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorJob", "connector job schema");
assertNotContains(composition, "attemptSchema", "attempt schema");
assertNotContains(composition, "credentialStore", "credential storage");
assertContains(packageJson, '"test:domestic-pattern-composition"', "package script");

console.log("domestic pattern composition contract verified");
