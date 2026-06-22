import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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
  ["type SceneAssemblyStep", "scene assembly step alias"],
  ["function resolveAssemblyStepByType", "scene type to assembly step resolver"],
  ["function buildAssemblyClassName", "assembly class compiler"],
  ["function buildAssemblyDataAttributes", "assembly data attribute compiler"],
  ["assembly-role-${step.materialRole}", "material role class"],
  ["assembly-shot-${step.shotType}", "shot type class"],
  ["assembly-source-${step.sourceType}", "source type class"],
  ["data-scene-assembly-role", "scene assembly role data attribute"],
  ["data-scene-assembly-shot", "scene assembly shot data attribute"],
  ["data-scene-assembly-motion", "scene assembly motion data attribute"],
  ["data-scene-assembly-attention", "scene assembly attention data attribute"],
];

for (const [expected, note] of helperChecks) {
  assertContains(composition, expected, note);
}

const sceneChecks = [
  ["const hookAssembly = resolveAssemblyStepByType(video, \"hook\", 0)", "hook scene reads assembly plan"],
  ["const contrastAssembly = resolveAssemblyStepByType(video, \"pain-point\", 1)", "contrast scene reads assembly plan"],
  ["const macroAssembly = resolveAssemblyStepByType(video, \"mechanism\", 2)", "macro scene reads assembly plan"],
  ["const dailyAssembly = resolveAssemblyStepByType(video, \"scenario\", 4)", "daily scene reads assembly plan"],
  ["const closeAssembly = resolveAssemblyStepByType(video, \"cta\", 5)", "close scene reads assembly plan"],
  ["${buildAssemblyClassName(hookAssembly)}", "hook scene class consumes assembly plan"],
  ["${buildAssemblyDataAttributes(hookAssembly)}", "hook scene data consumes assembly plan"],
  ["scene-assembly-focus", "visual focus layer derived from assembly plan"],
  ["assembly-shot-full_screen_hero", "hero shot visual treatment"],
  ["assembly-shot-macro_detail_focus", "macro/detail shot visual treatment"],
  ["assembly-shot-lifestyle_usage_scene", "usage shot visual treatment"],
  ["assembly-source-generated_material_image", "generated material source treatment"],
  ["assembly-source-uploaded_reference_image", "uploaded material source treatment"],
  ["assembly-source-demo_fallback_image", "fallback material source treatment"],
];

for (const [expected, note] of sceneChecks) {
  assertContains(composition, expected, note);
}

const softwareDogfoodPolishChecks = [
  ["data-software-dogfood-render-polish", "software dogfood render polish data marker"],
  ["software-material-clarity", "software dogfood material clarity class"],
  ["software-overlay-reduction", "software dogfood overlay reduction class"],
  [
    ".product-type-skin-software_tool.software-material-clarity .sf-media",
    "software dogfood clear material staging",
  ],
  [
    ".product-type-skin-software_tool.software-overlay-reduction .scene-assembly-focus",
    "software dogfood reduced assembly focus overlay",
  ],
  [
    ".product-type-skin-software_tool.software-overlay-reduction .material-role-chip",
    "software dogfood reduced material role chip clutter",
  ],
  [
    ".product-type-skin-software_tool.software-overlay-reduction .material-role-chip {\n          display: none !important;",
    "software dogfood hides production-style labels in reduced-overlay mode",
  ],
];

for (const [expected, note] of softwareDogfoodPolishChecks) {
  assertContains(composition, expected, note);
}

const aiRenderRoot = "public/generated/video-renders/ai";
const aiRenderRootPath = join(root, aiRenderRoot);
if (existsSync(aiRenderRootPath)) {
  const latestRender = readdirSync(aiRenderRootPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("render-"))
    .map((entry) => {
      const indexPath = join(aiRenderRootPath, entry.name, "index.html");
      return existsSync(indexPath)
        ? { name: entry.name, indexPath, mtimeMs: statSync(indexPath).mtimeMs }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.mtimeMs - a.mtimeMs)[0];

  if (latestRender) {
    const latestRenderHtml = readFileSync(latestRender.indexPath, "utf8");
    if (latestRenderHtml.includes('data-product-creative-type="software_tool"')) {
      for (const expected of [
        'data-software-dogfood-render-polish="material-clarity-v1"',
        "software-material-clarity",
        "software-overlay-reduction",
        "software-dogfood-material-clarity-v1",
        ".product-type-skin-software_tool.software-overlay-reduction .material-role-chip {\n          display: none !important;",
      ]) {
        if (!latestRenderHtml.includes(expected)) {
          throw new Error(`latest software dogfood render is missing polish evidence: ${expected}`);
        }
      }
    }
  }
}

assertNotContains(composition, "connectorJob", "connector job schema in composition assembly");
assertNotContains(composition, "attemptSchema", "attempt schema in composition assembly");
assertContains(packageJson, '"test:scene-assembly-driven-composition"', "package script");

console.log("scene assembly driven composition contract verified");
