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

const plan = "src/lib/product-material-generation-plan.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const distributionTask = "src/lib/browser-assisted-distribution-task.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const packageJson = "package.json";

const planChecks = [
  ["export type ProductMaterialRecoveryReasonCode", "material recovery reason code"],
  ["analysis_trace_missing_or_mismatch", "trace-aware stale generated image reason"],
  ["export interface ProductMaterialRecoveryPlan", "material recovery plan contract"],
  ["materialRecoveryPlan: ProductMaterialRecoveryPlan", "material plan exposes recovery plan"],
  ["existingGeneratedFilePresent", "candidate records generated file presence"],
  ["materialRecoveryReason", "candidate records recovery reason"],
  ["buildMaterialRecoveryPlan", "shared recovery plan builder"],
  ["staleAnalysisTraceCount", "recovery plan counts stale analysis trace files"],
  ["pendingRecipeIds", "recovery plan exposes executable pending recipe ids"],
];

for (const [expected, note] of planChecks) {
  assertContains(plan, expected, note);
}

const avatarChecks = [
  ["materialRecoveryPlan: ProductMaterialRecoveryPlan", "avatar render package exposes recovery plan"],
  ["const productMaterialGenerationPlan = buildProductMaterialGenerationPlan(project, truth)", "avatar builds current material plan"],
  ["materialRecoveryPlan: productMaterialGenerationPlan.materialRecoveryPlan", "avatar render package writes recovery plan"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const distributionChecks = [
  ["type BrowserAssistedMaterialRecoveryPlan", "distribution task aliases recovery plan"],
  ["recoveryPlan: BrowserAssistedMaterialRecoveryPlan", "material generation action carries recovery plan"],
  ["recoveryReason", "material action summarizes recovery reason"],
  ["recoveryItems", "material action exposes recovery items"],
  ["materialRecoveryPlan.staleAnalysisTraceCount", "material action reads trace stale count"],
  ["materialRecoveryPlan.pendingRecipeIds", "material action uses recovery pending ids"],
];

for (const [expected, note] of distributionChecks) {
  assertContains(distributionTask, expected, note);
}

const launchChecks = [
  ["materialRecoveryPlan", "launch plan exposes material recovery plan"],
  ["staleAnalysisTraceCount", "launch plan preserves trace stale count"],
  ["recoveryReason: task.mediaReadinessGate.materialGenerationAction.recoveryReason", "launch plan exports recovery reason"],
  ["recoveryItems: task.mediaReadinessGate.materialGenerationAction.recoveryItems", "launch plan exports recovery items"],
];

for (const [expected, note] of launchChecks) {
  assertContains(launchPlan, expected, note);
}

for (const file of [plan, avatarVideo, distributionTask, launchPlan]) {
  assertNotContains(file, "attempt schema", "attempt schema language in material recovery plan");
  assertNotContains(file, "connector schema", "connector schema language in material recovery plan");
  assertNotContains(file, "credentialStore", "credential store language in material recovery plan");
}

assertContains(packageJson, "\"test:material-recovery-plan\"", "package script");

console.log("material recovery plan contract verified");
