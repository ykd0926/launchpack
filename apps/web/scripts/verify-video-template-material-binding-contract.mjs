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

const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";

assertContains(avatarVideo, "export interface AvatarExplainerMaterialImageBinding", "material image binding contract");
assertContains(avatarVideo, "materialImageBindings: AvatarExplainerMaterialImageBinding[]", "render package material bindings");
assertContains(avatarVideo, "videoTemplate: {", "render package selected video template");
assertContains(avatarVideo, "templateFamily", "viral template family metadata");
assertContains(avatarVideo, "buildMaterialImageBindings", "material binding compiler");
assertContains(avatarVideo, "publicPathFromProjectFilePath", "uploaded file path to public path conversion");
assertContains(avatarVideo, 'sourceType: "uploaded_reference_image"', "uploaded product image source type");
assertContains(avatarVideo, 'sourceType: "generated_material_image"', "generated material image source type");
assertContains(avatarVideo, 'sourceType: "demo_fallback_image"', "safe demo fallback image source type");
assertContains(avatarVideo, "recipe.outputObject", "binding follows product material recipes");
assertContains(avatarVideo, "productCreativeRoute.douyinVideoTemplate", "binding follows product type video template");

assertContains(composition, "resolveMaterialImageBinding", "composition resolves bound material images");
assertContains(composition, "heroMaterial", "hero image binding object");
assertContains(composition, "textureMaterial", "texture/detail image binding object");
assertContains(composition, "handheldMaterial", "usage image binding object");
assertContains(composition, "heroMaterial.publicPath", "hero scene uses bound material public path");
assertContains(composition, "textureMaterial.publicPath", "texture scene uses bound material public path");
assertContains(composition, "handheldMaterial.publicPath", "usage scene uses bound material public path");
assertContains(composition, "data-video-template-family", "composition exposes selected template family");
assertContains(composition, "data-material-binding-source", "composition exposes material source priority");
assertContains(composition, "materialImageBindings: video.renderPackage.materialImageBindings", "timeline metadata includes material image bindings");

console.log("video template material binding contract verified");
