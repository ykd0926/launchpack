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

function assertOrder(file, earlier, later, note) {
  const content = read(file);
  const earlierIndex = content.indexOf(earlier);
  const laterIndex = content.indexOf(later);

  if (earlierIndex < 0 || laterIndex < 0 || laterIndex <= earlierIndex) {
    throw new Error(`${file} has invalid order for ${note}`);
  }
}

function findLatestRenderHtml(basePath) {
  const fullBasePath = join(root, basePath);

  if (!existsSync(fullBasePath)) {
    return null;
  }

  const renderDirs = readdirSync(fullBasePath)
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
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  return renderDirs[0]?.htmlPath ?? null;
}

const composition = "src/lib/avatar-explainer-composition.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const compositionChecks = [
  ["function buildSemanticSceneMotionPlan", "semantic effect scene motion planner"],
  ["data-semantic-effect-motion-plan", "composition exposes semantic scene motion plan marker"],
  ["data-scene-semantic-effect", "each scene exposes its semantic effect for render QA"],
  ["semanticSceneMotionPlan", "timeline metadata carries semantic motion plan"],
  ["semantic-effect-texture-ring-zoom", "texture ring zoom scene class"],
  ["semantic-effect-skinfeel-soft-wipe", "skinfeel soft wipe scene class"],
  ["semantic-effect-ingredient-orbit", "ingredient orbit scene class"],
  ["semantic-effect-scenario-light-pan", "scenario light pan scene class"],
  ["semantic-effect-proof-soft-scan", "proof soft scan scene class"],
  ["semantic-effect-save-skinfeel-card", "save skinfeel card scene class"],
  ["material-first-motion-system", "active renderer opts into material-first motion"],
  ["data-material-first-scene", "each active scene exposes material-first scene marker"],
  ["full-frame-material-stage", "active renderer uses full-frame material stage"],
  ["semantic-typewriter-caption", "active renderer uses semantic typewriter captions"],
  ["semantic-focus-scan", "active renderer uses material-linked focus scan"],
  ["function buildMaterialFirstMotionCue", "material-first motion cue compiler"],
  ["materialFirstMotionCue", "scene markup carries material-first motion cue"],
  ["function buildSceneLensMotionPlan", "scene-specific lens motion planner"],
  ["sceneLensMotionPlan", "timeline metadata carries scene lens motion plan"],
  ["data-scene-lens-motion", "each scene exposes its scene-specific lens motion"],
  ["semantic-lens-hero-reveal", "hero scene has reveal lens mode"],
  ["semantic-lens-macro-inspect", "macro/detail scene has inspect lens mode"],
  ["semantic-lens-proof-compare", "proof scene has compare lens mode"],
  ["semantic-lens-usage-handheld", "usage scene has handheld lens mode"],
  ["semantic-material-lens", "scene-specific material lens overlay"],
  ["semantic-callout-line", "scene-specific material callout line"],
  ["semantic-focus-spot-label", "visible focus label tied to the material hotspot"],
  ["data-focus-label", "scene focus label is exposed on the visible hotspot"],
  ["product-type-shot-visible-focus-layer", "active product-type-shot renderer emits visible focus layer styles"],
  ["semantic-lens-scene-specific-active-renderer-qa-v1", "active renderer emits scene-specific lens styles after the generic orange proof frame"],
  ["semantic-callout-line-scene-specific-active-renderer-qa-v1", "active renderer emits scene-specific callout lines instead of one long orange connector"],
  ["semantic-focus-scan-local-active-renderer-qa-v1", "active renderer localizes focus scans so they do not cut across the whole frame"],
  ["macro-scan-band-local-active-renderer-qa-v1", "active renderer localizes macro scan bands instead of spanning the whole frame"],
  ["semantic-lens-hero-reveal .semantic-material-lens::after", "hero lens has a soft reveal glow instead of the generic outline"],
  ["semantic-lens-macro-inspect .semantic-material-lens::after", "macro lens has a magnifier crop treatment"],
  ["semantic-lens-proof-compare .semantic-material-lens::after", "proof lens has a scan/cutaway treatment"],
  ["semantic-lens-usage-handheld .semantic-material-lens::after", "usage lens has a handheld tracking treatment"],
  ["semantic-lens-macro-inspect .semantic-callout-line", "macro scene uses a short local pointer instead of a full-width orange line"],
  ["semantic-lens-proof-compare .semantic-callout-line", "proof scene uses a teal evidence connector"],
  ["semantic-lens-usage-handheld .semantic-callout-line", "usage scene uses a soft handheld connector"],
  ["semantic-lens-macro-inspect .semantic-focus-scan", "macro focus scan stays near the inspected texture"],
  ["semantic-lens-proof-compare .semantic-focus-scan", "proof focus scan stays near the evidence crop"],
  ["semantic-lens-macro-inspect .macro-scan-band", "macro scan band stays near the inspected texture"],
  ["border-style: dashed;", "proof lens uses a different evidence style from the macro/hero frames"],
  ["border-radius: 999px;", "macro lens can render as a circular inspection lens"],
  ["const lensStart = Math.max(Number(step.start || 0) - 0.06, 0);", "material focus appears before the first sampled beat"],
  ["const isBrightDetailScene = /sf-scene-(contrast|macro|proof)/.test(sceneSelector);", "bright detail scenes are detected for first-beat focus treatment"],
  ["const lensOpacityFrom = isBrightDetailScene ? 0.72 : 0;", "bright detail lenses start visible instead of fading in from nothing"],
  ["const lensOpacityTo = isBrightDetailScene ? 1 : 0.94;", "bright detail lenses reach full emphasis on generated product footage"],
  ["product-type-shot-readable-caption-band", "active product-type-shot renderer hardens caption readability"],
  ["product-type-shot-full-bleed-material-stage-v5", "active product-type-shot renderer uses a full-bleed material stage"],
  ["product-type-shot-meaningful-material-effects", "active product-type-shot renderer keeps material-linked effects visible"],
  ["calloutLabel: index === 0 ? \"上脸不闷\" : \"先收藏\"", "lens labels are consumer-facing rather than production-facing"],
  ["height: 1512px !important;", "hero material dominates the vertical frame"],
  ["height: 1468px !important;", "detail material keeps a large proof-focused frame"],
  ["height: 1438px !important;", "usage material keeps a large lifestyle frame"],
  ["background: linear-gradient(90deg, rgba(8, 12, 16, 0.92)", "caption band stays readable over bright product footage"],
  ["product-type-shot-macro-high-contrast-lens", "macro/detail lens stays legible on bright white product footage"],
  ["product-type-shot-macro-high-contrast-lens-active-renderer", "active renderer applies the bright-footage macro/detail lens"],
  ["border-color: rgba(255, 88, 37, 0.98)", "macro/detail lens uses a high-contrast orange stroke"],
  ["mix-blend-mode: normal;", "material lens remains visible on bright product footage"],
  ["tl.fromTo(sceneSelector + \" .semantic-typewriter-caption\"", "runtime animates per-scene typewriter caption"],
  ["const captionStart = motionStart + (isBrightDetailScene ? 0.04 : 0.22);", "bright detail captions appear on the first viewer beat"],
  ["duration: isBrightDetailScene ? 0.22 : 0.48", "bright detail caption reveal is fast enough for short-video sampling"],
  ["const isBrightDetailCue = [\"pain-contrast\", \"proof-macro\", \"proof-spotlight\"].includes(scene.id);", "CSS fallback treats detail captions as first-beat cues"],
  ["const revealEnd = ((scene.start + (isBrightDetailCue ? 0.34 : Math.min(1.18, scene.duration * 0.45))) / totalSeconds) * 100;", "CSS fallback does not dim detail captions at sampled beats"],
  ["const isBrightDetailCaption = [\"pain-contrast\", \"proof-macro\", \"proof-spotlight\"].includes(scene.id);", "active scene caption keyframes treat detail scenes as first-beat cues"],
  ["const start = ((scene.start + (isBrightDetailCaption ? 0.16 : 0.28)) / totalDuration) * 100;", "active detail caption keyframes start early enough for short-video sampling"],
  ["const revealEnd = ((scene.start + (isBrightDetailCaption ? 0.42 : 1.05)) / totalDuration) * 100;", "active detail caption keyframes are fully readable on the first sampled beat"],
  ["tl.fromTo(sceneSelector + \" .semantic-focus-scan\"", "runtime animates semantic focus scan"],
  ["tl.fromTo(sceneSelector + \" .semantic-material-lens\"", "runtime animates scene-specific material lens"],
  ["tl.fromTo(sceneSelector + \" .semantic-callout-line\"", "runtime animates scene-specific callout line"],
  ["tl.fromTo(sceneSelector + \" .semantic-focus-spot-label\"", "runtime animates visible focus label"],
  ["const semanticSceneMotionPlan = window.__timelineMeta", "runtime reads semantic motion plan"],
  ["semanticMotionPlan.forEach", "runtime iterates semantic motion per scene"],
  ["tl.fromTo(sceneSelector", "semantic motion is bound to scene selectors"],
  ['tl.fromTo(sceneSelector + " .sf-media"', "semantic motion animates material media, not only labels"],
  ["semantic-effect-spotlight-wipe", "semantic effect has material-linked spotlight overlay"],
];

for (const [expected, note] of compositionChecks) {
  assertContains(composition, expected, note);
}

for (const file of [composition]) {
  assertNotContains(file, "connectorSchema", "connector schema in semantic scene motion");
  assertNotContains(file, "attemptSchema", "attempt schema in semantic scene motion");
  assertNotContains(file, "credentialStore", "credential store in semantic scene motion");
  assertNotContains(
    file,
    'tl.set(".semantic-material-lens, .semantic-callout-line", { opacity: 0 }, 0);',
    "global lens hide that prevents CSS render fallback",
  );
  assertNotContains(
    file,
    ".product-type-shot-system.single-focus-template .focus-zoom-window,\n        [data-composition-id=\"avatar-explainer-preview\"] .product-type-shot-system.single-focus-template .signal-typewriter-burst",
    "focus zoom hidden together with production-only signal widgets",
  );
  assertNotContains(
    file,
    ".product-type-shot-system.single-focus-template .macro-scan-band,\n        [data-composition-id=\"avatar-explainer-preview\"] .product-type-shot-system.single-focus-template .macro-focus-orbit,\n        [data-composition-id=\"avatar-explainer-preview\"] .product-type-shot-system.single-focus-template .sketch-proof-path,\n        [data-composition-id=\"avatar-explainer-preview\"] .product-type-shot-system.single-focus-template .guide-bubble {\n          display: none !important;",
    "macro proof effects hidden in the active product-type-shot renderer",
  );
}

assertContains(renderManifest, '"single-focus-product-type-shot-director-v4"', "semantic motion render fingerprint version");
assertContains(packageJson, '"test:semantic-scene-motion"', "package script");

const latestRenderHtml = findLatestRenderHtml("public/generated/video-renders/bugreplay");

if (latestRenderHtml) {
  assertContains(
    latestRenderHtml,
    "product-type-shot-full-bleed-material-stage-v5",
    "latest rendered artifact carries the full-bleed material stage",
  );
  assertContains(
    latestRenderHtml,
    "product-type-shot-meaningful-material-effects",
    "latest rendered artifact keeps material-linked effects visible",
  );
  assertContains(
    latestRenderHtml,
    "semantic-lens-scene-specific-active-renderer-qa-v1",
    "latest rendered artifact carries active scene-specific lens styles",
  );
  assertContains(
    latestRenderHtml,
    "semantic-callout-line-scene-specific-active-renderer-qa-v1",
    "latest rendered artifact carries active scene-specific callout line styles",
  );
  assertContains(
    latestRenderHtml,
    "semantic-focus-scan-local-active-renderer-qa-v1",
    "latest rendered artifact carries active localized focus scan styles",
  );
  assertContains(
    latestRenderHtml,
    "macro-scan-band-local-active-renderer-qa-v1",
    "latest rendered artifact carries active localized macro scan band styles",
  );
  assertOrder(
    latestRenderHtml,
    ".product-type-shot-system.single-focus-template .sf-scene-hook .hero-shot.sf-media",
    "product-type-shot-full-bleed-material-stage-v5",
    "full-bleed override must be emitted after the old card-stage rule",
  );
  assertOrder(
    latestRenderHtml,
    "product-type-shot-macro-high-contrast-lens-active-renderer",
    "semantic-lens-scene-specific-active-renderer-qa-v1",
    "scene-specific lens override must be emitted after the generic orange proof frame",
  );
  assertOrder(
    latestRenderHtml,
    "semantic-lens-scene-specific-active-renderer-qa-v1",
    "semantic-callout-line-scene-specific-active-renderer-qa-v1",
    "scene-specific callout lines should refine the scene-specific lens layer",
  );
  assertOrder(
    latestRenderHtml,
    "semantic-callout-line-scene-specific-active-renderer-qa-v1",
    "semantic-focus-scan-local-active-renderer-qa-v1",
    "localized focus scans should refine the scene-specific callout layer",
  );
  assertOrder(
    latestRenderHtml,
    "semantic-focus-scan-local-active-renderer-qa-v1",
    "macro-scan-band-local-active-renderer-qa-v1",
    "localized macro scan band should refine the localized focus scan layer",
  );
}

console.log("semantic scene motion contract verified");
