import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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

function findLatestRenderHtml(basePath) {
  const fullBasePath = join(root, basePath);

  if (!existsSync(fullBasePath)) {
    return null;
  }

  return readdirSync(fullBasePath)
    .filter((name) => name.startsWith("render-"))
    .map((name) => {
      const htmlPath = join(basePath, name, "index.html");
      const fullHtmlPath = join(root, htmlPath);

      if (!existsSync(fullHtmlPath)) {
        return null;
      }

      return {
        htmlPath,
        mtimeMs: statSync(fullHtmlPath).mtimeMs,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.mtimeMs - a.mtimeMs)[0]?.htmlPath ?? null;
}

const composition = "src/lib/avatar-explainer-composition.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const compositionChecks = [
  ["interface SceneCompositionVariantPlanStep", "scene composition variant plan step contract"],
  ["function buildSceneCompositionVariantPlan", "scene composition variant planner"],
  ["function buildSceneCompositionVariantId", "scene composition variant resolver"],
  ["sceneCompositionVariantPlan", "timeline metadata carries scene composition variants"],
  ["data-scene-composition-variant-plan", "composition exposes scene composition variant plan marker"],
  ["data-scene-composition-variant", "each scene exposes its composition variant"],
  ["composition-variant-product-poster-open", "product poster opening scene variant"],
  ["composition-variant-soft-contrast-wipe", "soft contrast scene variant"],
  ["composition-variant-orbit-macro-proof", "macro orbit proof scene variant"],
  ["composition-variant-proof-scan-stack", "proof scan stack scene variant"],
  ["composition-variant-lifestyle-light-pan", "lifestyle light pan scene variant"],
  ["composition-variant-save-card-collage", "save card collage scene variant"],
  ["composition-depth-panel", "composition variant has depth panel layer"],
  ["composition-variant-foreground-card", "composition variant has foreground card layer"],
  ["const sceneCompositionVariantPlan = window.__timelineMeta", "runtime reads scene composition variant plan"],
  ["compositionVariantPlan.forEach", "runtime iterates scene composition variants"],
  ['tl.fromTo(sceneSelector + " .composition-depth-panel"', "runtime animates variant depth panels"],
  ['tl.fromTo(sceneSelector + " .composition-variant-foreground-card"', "runtime animates variant foreground cards"],
  ["product-type-shot-contrast-hero-detail-pair", "contrast scene uses a hero/detail material pair instead of repeating one texture frame"],
  ["data-scene-material-contrast=\"hero-detail-pair\"", "contrast scene exposes material-pair intent for render QA"],
  ["sf-contrast-hero-anchor", "contrast scene keeps the product hero visible"],
  ["sf-contrast-detail-window", "contrast scene shows the detail material as a distinct proof window"],
  ["product-type-shot-hide-split-panels-in-contrast-pair", "contrast material-pair layout hides old gray split panels"],
  ["product-type-shot-proof-evidence-cutaway", "proof scene has a different evidence cutaway layout"],
  ["sf-proof-evidence-cutaway", "proof scene exposes cutaway thumbnails instead of only repeating the texture background"],
  ["product-type-shot-proof-labeled-cutaways", "proof cutaways carry consumer-readable evidence labels"],
  ["data-proof-label", "proof cutaway thumbnails expose the reason each detail matters"],
  ["product-type-shot-hide-random-proof-lines", "proof cutaway scene removes decorative lines that do not explain the material"],
  ["product-type-shot-hide-random-usage-lines", "usage scene removes decorative lines that do not explain the lifestyle material"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

for (const file of [composition]) {
  assertNotContains(file, "connectorSchema", "connector schema in scene composition variants");
  assertNotContains(file, "attemptSchema", "attempt schema in scene composition variants");
  assertNotContains(file, "credentialStore", "credential store in scene composition variants");
}

assertContains(renderManifest, '"single-focus-product-type-shot-director-v4"', "scene composition render fingerprint version");
assertContains(packageJson, '"test:scene-composition-variants"', "package script");

const latestRenderHtml = findLatestRenderHtml("public/generated/video-renders/bugreplay");

if (latestRenderHtml) {
  assertContains(
    latestRenderHtml,
    "product-type-shot-contrast-hero-detail-pair",
    "latest rendered artifact contains the contrast material-pair layout",
  );
  assertContains(
    latestRenderHtml,
    "sf-proof-evidence-cutaway",
    "latest rendered artifact contains the proof evidence cutaway layout",
  );
  assertContains(
    latestRenderHtml,
    "data-proof-label",
    "latest rendered artifact contains labeled proof cutaways",
  );
}

console.log("scene composition variants contract verified");
