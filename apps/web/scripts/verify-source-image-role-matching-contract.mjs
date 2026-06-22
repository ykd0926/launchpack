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

const materialPlan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const packageJson = "package.json";

const materialPlanChecks = [
  ["export function rankProjectImageSourcesForRecipe", "shared source image role matcher"],
  ["scoreImageSourceForRecipe", "source image scoring helper"],
  ['recipe.outputObject === "hero_image"', "hero image matching"],
  ['recipe.outputObject === "macro_detail"', "detail image matching"],
  ['recipe.outputObject === "usage_scene"', "usage scene image matching"],
  ['recipe.outputObject === "comparison_card"', "comparison card image matching"],
  ['recipe.outputObject === "proof_card"', "proof card image matching"],
  ["rankProjectImageSourcesForRecipe(project, recipe)", "material plan uses ranked source images"],
];

for (const [expected, note] of materialPlanChecks) {
  assertContains(materialPlan, expected, note);
}

const avatarChecks = [
  ["rankProjectImageSourcesForRecipe", "avatar video reuses source image role matcher"],
  ["getUploadedReferenceImagePaths(project, recipe)", "avatar binding passes recipe into source selection"],
  ["rankProjectImageSourcesForRecipe(project, recipe)", "avatar binding ranks uploaded images per recipe"],
  ["uploadedReferenceImagesByRecipe", "bindings calculate image candidates per material recipe"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

assertContains(packageJson, '"test:source-image-role-matching"', "package script");

console.log("source image role matching contract verified");
