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

const continueRoute = "src/app/api/projects/[projectId]/production-pipeline/continue/route.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const packageJson = "package.json";

const routeChecks = [
  ["type PipelineMaterialStageVerificationReport", "material verification report contract"],
  ["reportKind: \"pipeline_material_stage_verification_report\"", "stable material verification report kind"],
  ["function buildPipelineMaterialStageVerificationReport", "material verification report builder"],
  ["materialStageVerificationReport", "route returns material verification report"],
  ["materialReadyForTemplateRendering", "report exposes template material readiness"],
  ["canRenderVideo", "report exposes whether MP4 render can be next"],
  ["missingRecipeIds", "report exposes missing recipe ids"],
  ["generatedRecipeIds", "report exposes generated recipe ids"],
  ["nextRecommendedAction", "report tells frontend what to do next"],
  ["stopBeforeExternalSubmit: true", "report preserves stop-before-submit boundary"],
  ["willClickExternalSubmit: false", "report preserves no external submit click"],
  ["storesCredentials: false", "report preserves no credential storage"],
];

for (const [expected, note] of routeChecks) {
  assertContains(continueRoute, expected, note);
}

const componentChecks = [
  ["type PipelineMaterialStageVerificationReport", "client-side material verification report contract"],
  ["materialStageVerificationReport", "client stores material verification report"],
  ["data-production-pipeline-material-verification", "client exposes material verification marker"],
  ["materialReadyForTemplateRendering", "client renders template material readiness"],
  ["canRenderVideo", "client renders render readiness"],
  ["missingRecipeIds", "client renders missing recipe ids"],
  ["generatedRecipeIds", "client renders generated recipe ids"],
  ["nextRecommendedAction", "client renders next recommended action"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

for (const file of [continueRoute, exportComponent]) {
  for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
    assertNotContains(file, unexpected, "new platform execution schema");
  }
}

assertContains(packageJson, "\"test:production-pipeline-material-verification\"", "package script");

console.log("production pipeline material verification contract verified");
