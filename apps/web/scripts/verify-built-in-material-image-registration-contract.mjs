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

const registerScript = "scripts/register-built-in-material-image.mjs";
const packageJson = "package.json";
const panel = "src/components/material-image-generation-panel.tsx";
const route = "src/app/api/projects/[projectId]/material-images/route.ts";
const materialPlan = "src/lib/product-material-generation-plan.ts";

const scriptChecks = [
  ["const BUILT_IN_IMAGE_MODEL = \"codex-built-in-imagegen\"", "built-in imagegen model marker"],
  ["generated_images", "script only registers Codex generated image outputs"],
  ["assertInsideGeneratedImagesRoot", "script validates source image root"],
  ["fetchMaterialImagePlan", "script reads current material image plan"],
  ["/api/projects/${projectId}/material-images", "script reuses existing material image plan endpoint"],
  ["candidate.productCreativeAnalysis", "manifest preserves product creative analysis trace"],
  ["candidate.materialVisualSystem", "manifest preserves material visual system"],
  ["candidate.routingGuidance", "manifest preserves routing guidance"],
  ["candidate.videoShotSpec", "manifest preserves video shot spec"],
  ["copyFile(sourcePath, outputPath)", "script copies selected built-in image into project generated material path"],
  ["product_material_image_generation_manifest", "script writes existing material image manifest kind"],
  ["codex-imagegen:${path.basename(sourcePath)}", "script records built-in image request id"],
  ["public\", \"generated\", \"material-images\"", "script writes into existing project material image directory"],
];

for (const [expected, note] of scriptChecks) {
  assertContains(registerScript, expected, note);
}

const planChecks = [
  ["export interface ProductMaterialBuiltInImagegenPackage", "built-in imagegen package contract"],
  ["packageKind: \"codex_built_in_imagegen_registration_package\"", "stable built-in package kind"],
  ["generator: \"codex-built-in-imagegen\"", "candidate package uses Codex built-in imagegen"],
  ["acceptanceChecklist: string[]", "candidate package exposes image acceptance checklist"],
  ["registerCommand: string", "candidate package exposes registration command"],
  ["builtInImagegenPackage: ProductMaterialBuiltInImagegenPackage", "candidate carries built-in package"],
  ["buildBuiltInImagegenPackage", "plan builder creates built-in package"],
  ["sourcePathPlaceholder", "package tells user where Codex generated image should come from"],
  ["targetPublicPath: expectedPublicPath", "package points to current manifest-compatible output path"],
];

for (const [expected, note] of planChecks) {
  assertContains(materialPlan, expected, note);
}

assertContains(packageJson, "\"register:built-in-material-image\"", "package script for built-in image registration");
assertContains(panel, "先用 Codex 内置生图", "panel makes built-in imagegen the primary path");
assertContains(panel, "登记到素材包", "panel explains registration into material pack");
assertContains(panel, "data-built-in-imagegen-package", "panel exposes built-in imagegen package");
assertContains(panel, "builtInImagegenPackage.registerCommand", "panel renders current registration command");
assertContains(panel, "builtInImagegenPackage.acceptanceChecklist", "panel renders acceptance checklist before registration");
assertContains(route, "needs_provider_config", "API fallback still guards missing provider");

for (const file of [registerScript]) {
  assertNotContains(file, "OPENAI_API_KEY", "OpenAI API key usage in built-in registration path");
  assertNotContains(file, "api.openai.com/v1/images", "external image API call in built-in registration path");
  assertNotContains(file, "confirmCost: true", "external API cost confirmation in built-in registration path");
  assertNotContains(file, "connectorJob", "connector job schema in built-in registration path");
  assertNotContains(file, "attemptSchema", "attempt schema in built-in registration path");
}

console.log("built-in material image registration contract verified");
