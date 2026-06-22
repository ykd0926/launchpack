const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const projectId = process.env.AI_COLD_START_SOFTWARE_PROJECT_ID || "bugreplay-software-runtime-demo";

async function fetchJson(path, init) {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let payload = null;

  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = { raw: text };
  }

  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}: ${text.slice(0, 300)}`);
  }

  return payload;
}

function decodeHtml(value) {
  return String(value ?? "")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function assertIncludes(haystack, expected, note) {
  if (!haystack.includes(expected)) {
    throw new Error(`${note}: missing ${expected}`);
  }
}

const projects = await fetchJson("/api/projects");
const softwareProject = projects.projects?.find((project) => project.id === projectId);

if (!softwareProject) {
  throw new Error(`software runtime fixture is missing: ${projectId}`);
}

const videoPackage = await fetchJson(`/api/projects/${projectId}/video-package`);
const materialImages = await fetchJson(`/api/projects/${projectId}/material-images`);
const content = decodeHtml(videoPackage.content);
const summary = videoPackage.packageSummary ?? {};
const blueprintSummary = summary.productionBlueprintSummary ?? {};
const templateEvidenceProfile = blueprintSummary.templateEvidenceProfile ?? {};
const materialQueue = blueprintSummary.materialProductionQueue ?? {};
const softwareRecipePriority = ["software-result-screen", "software-before-after", "software-proof-card"];

if (!content) {
  throw new Error("video package is missing HTML content");
}

assertIncludes(content, 'data-product-creative-type="software_tool"', "runtime package product type");
assertIncludes(content, 'data-product-composition-skin="software_tool"', "runtime package composition skin");
assertIncludes(
  content,
  'data-video-template-family="result-first-demo"',
  "software runtime template family",
);
assertIncludes(
  content,
  'data-product-type-shot-system="software_tool:result-screen-walkthrough"',
  "software runtime shot system",
);
assertIncludes(
  content,
  'data-creative-template-playbook="douyin:software_tool:public-metadata"',
  "software runtime creative playbook",
);
assertIncludes(
  content,
  'data-creative-template-structure-sequence="fullscreen-material -> typewriter-proof -> micro-caption -> corner-guide -> save-export"',
  "software runtime playbook sequence",
);
assertIncludes(
  content,
  "show result screen before explanation",
  "software runtime motion directive",
);
assertIncludes(content, "原来要手工拼半天", "software runtime terminal-user value caption");
assertIncludes(content, "software-result-screen", "software material queue result screen recipe");
assertIncludes(content, "software-before-after", "software material queue before-after recipe");
assertIncludes(content, "software-proof-card", "software material queue proof card recipe");
assertIncludes(
  content,
  'data-production-blueprint-strategy="software_tool:result-first-demo"',
  "software production blueprint strategy",
);
assertIncludes(content, '"nextAction": "start_distribution"', "software runtime distribution next action");

if (blueprintSummary.templateFamily !== "result-first-demo") {
  throw new Error(`software template family summary mismatch: ${blueprintSummary.templateFamily}`);
}

if (templateEvidenceProfile.selectedPatternCaseId !== "software_tool_result_first_public_v1") {
  throw new Error(
    `software selected pattern case mismatch: ${templateEvidenceProfile.selectedPatternCaseId}`,
  );
}

const queuedRecipeIds = Array.isArray(materialQueue.queuedRecipeIds) ? materialQueue.queuedRecipeIds : [];
const generatedRecipeIds = Array.isArray(materialQueue.generatedRecipeIds) ? materialQueue.generatedRecipeIds : [];
const expectedNextRecipeId =
  softwareRecipePriority.find((recipeId) => queuedRecipeIds.includes(recipeId)) ?? null;

if ((materialQueue.nextRecipeId ?? null) !== expectedNextRecipeId) {
  throw new Error(
    `software material queue next recipe mismatch: expected ${expectedNextRecipeId}, got ${materialQueue.nextRecipeId}`,
  );
}

for (const recipeId of generatedRecipeIds) {
  if (!softwareRecipePriority.includes(recipeId)) {
    throw new Error(`software material queue generated unexpected recipe: ${recipeId}`);
  }
}

const materialPlan = materialImages.plan ?? materialImages;
const materialCandidates = Array.isArray(materialPlan.candidates) ? materialPlan.candidates : [];
const softwareMaterialCandidates = materialCandidates.filter(
  (candidate) => candidate?.productCreativeAnalysis?.productType === "software_tool",
);
const softwareReferenceImages = softwareMaterialCandidates.flatMap((candidate) =>
  Array.isArray(candidate.referenceImages) ? candidate.referenceImages : [],
);

if (softwareMaterialCandidates.length === 0) {
  throw new Error("software material candidates are missing from /material-images");
}

if (
  softwareReferenceImages.some((reference) =>
    String(reference.publicPath ?? reference.localPath ?? "").includes("/generated/product-material-"),
  )
) {
  throw new Error("software material references must not fall back to ecommerce/skincare default images");
}

if (content.includes("把输入到成品的变化放大")) {
  throw new Error("software runtime captions must not describe the producer workflow as the viewer-facing hook");
}

if (
  !softwareReferenceImages.some((reference) =>
    /software|screenshot|homepage|ui|design-qa/i.test(
      `${reference.id ?? ""} ${reference.label ?? ""} ${reference.publicPath ?? ""} ${reference.localPath ?? ""}`,
    ),
  )
) {
  throw new Error("software material references must include a product UI or screenshot reference");
}

console.log("software tool runtime playbook contract verified");
