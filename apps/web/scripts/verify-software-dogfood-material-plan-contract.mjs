const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";

async function fetchJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}: ${text.slice(0, 300)}`);
  }

  return JSON.parse(text);
}

function assertEquals(actual, expected, note) {
  if (actual !== expected) {
    throw new Error(`${note}: expected ${expected}, got ${actual}`);
  }
}

function assertTruthy(value, note) {
  if (!value) {
    throw new Error(note);
  }
}

function assertIncludes(value, expected, note) {
  if (!String(value ?? "").includes(expected)) {
    throw new Error(`${note}: missing ${expected}`);
  }
}

function assertNotMatches(value, pattern, note) {
  if (pattern.test(String(value ?? ""))) {
    throw new Error(`${note}: matched ${pattern}`);
  }
}

function assertCustomerSafeSoftwareMaterialText(value, note) {
  const blockedPatterns = [
    /\bproduct materials\b/i,
    /\btruth model\b/i,
    /\blaunch distribution pack\b/i,
    /\blaunch pack\b/i,
    /\bpublishReceipt\b/i,
    /\bsubmitted\b/i,
  ];

  for (const pattern of blockedPatterns) {
    assertNotMatches(value, pattern, note);
  }
}

const materialImages = await fetchJson(`/api/projects/${projectId}/material-images`);
const plan = materialImages.plan ?? {};
const route = plan.creativeRoute ?? {};
const recipes = Array.isArray(route.materialRecipes) ? route.materialRecipes : [];
const candidates = Array.isArray(plan.candidates) ? plan.candidates : [];
const candidateByRecipeId = new Map(candidates.map((candidate) => [candidate.recipeId, candidate]));

assertEquals(route.productType, "software_tool", "dogfood material plan product type");

for (const expectedRecipeId of ["software-result-screen", "software-before-after", "software-proof-card"]) {
  const recipe = recipes.find((item) => item.id === expectedRecipeId);
  const candidate = candidateByRecipeId.get(expectedRecipeId);

  assertTruthy(recipe, `software recipe should exist: ${expectedRecipeId}`);
  assertTruthy(candidate, `software candidate should exist: ${expectedRecipeId}`);
  assertEquals(candidate.status, "generated", `software candidate status for ${expectedRecipeId}`);

  assertCustomerSafeSoftwareMaterialText(
    [recipe.label, recipe.sourceImageUse, recipe.promptFrame, recipe.visualRole, ...(recipe.requiredInputs ?? [])].join("\n"),
    `software recipe must be customer-safe: ${expectedRecipeId}`,
  );
  assertCustomerSafeSoftwareMaterialText(candidate.prompt, `software material prompt must be customer-safe: ${expectedRecipeId}`);
  assertNotMatches(
    candidate.prompt,
    /真实商品摄影/,
    `software material prompt must not use ecommerce visual language: ${expectedRecipeId}`,
  );
  assertIncludes(
    candidate.prompt,
    "真实软件界面演示感",
    `software material prompt uses software visual language: ${expectedRecipeId}`,
  );
  assertIncludes(
    candidate.prompt,
    "真实产品界面截图",
    `software material prompt must stay close to captured product pages: ${expectedRecipeId}`,
  );
  assertIncludes(
    candidate.prompt,
    "不要抽象信息图",
    `software material prompt must avoid abstract infographic output: ${expectedRecipeId}`,
  );
  assertIncludes(candidate.prompt, "平台素材包", `software material prompt keeps product result promise: ${expectedRecipeId}`);

  const referencePaths = (candidate.referenceImages ?? [])
    .map((reference) => `${reference.publicPath ?? ""} ${reference.localPath ?? ""}`)
    .join("\n");

  assertIncludes(referencePaths, "generated\\source-images\\ai", `software candidate uses ai page captures: ${expectedRecipeId}`);
}

console.log("software dogfood material plan contract verified");
