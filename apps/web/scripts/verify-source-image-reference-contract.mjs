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

const firstSlice = "src/lib/first-slice-project.ts";
const importRoute = "src/app/api/projects/[projectId]/sources/import/route.ts";
const sourceEditor = "src/components/source-editor.tsx";
const homeIngest = "src/components/home-ingest-panel.tsx";
const materialPlan = "src/lib/product-material-generation-plan.ts";

assertContains(firstSlice, "sourceType?: SourceType", "source import draft source type metadata");
assertContains(firstSlice, "filePath?: string", "source import draft persisted file path");
assertContains(firstSlice, "findAppliedImageDraft", "applied image draft lookup");
assertContains(firstSlice, "filePath: imageDraft.filePath", "applied uploaded image source path");
assertContains(firstSlice, "sourceType: imageDraft.sourceType", "applied uploaded image source type");
assertContains(firstSlice, "draft.filePath", "source import draft normalization preserves file path");

assertContains(importRoute, "IMAGE_UPLOAD_MIME_TYPES", "image upload MIME allowlist");
assertContains(importRoute, "saveUploadedSourceImage", "stable image upload persistence helper");
assertContains(importRoute, "file.arrayBuffer()", "binary upload read instead of text extraction");
assertContains(importRoute, 'sourceType: "image"', "image draft source type");
assertContains(importRoute, "filePath: savedImage.filePath", "image draft file path");
assertContains(importRoute, "sourceLabel: savedImage.publicPath", "image draft public source label");
assertNotContains(importRoute, "const imported = importSourceFromText(await file.text(), file.name);", "image uploads forced through text extraction");

assertContains(sourceEditor, "draft.sourceType === \"image\"", "source editor treats image drafts separately");
assertContains(sourceEditor, "nextPayload.screenshotCandidates", "image draft applied to visual candidates");
assertContains(homeIngest, "商品图", "home upload copy tells users product images are supported");

assertContains(materialPlan, "rankProjectImageSourcesForRecipe(project, recipe)", "material plan ranks image sources by recipe");
assertContains(materialPlan, ".filter((source) => source.filePath)", "material plan consumes filePath image sources after ranking");
assertContains(materialPlan, 'role: "uploaded_reference"', "material plan marks uploaded product images");

console.log("source image reference contract verified");
