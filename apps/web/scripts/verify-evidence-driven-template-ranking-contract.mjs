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

const router = "src/lib/product-creative-router.ts";
const analysis = "src/lib/product-creative-ai-analysis.ts";
const avatarVideo = "src/lib/avatar-explainer-video.ts";
const composition = "src/lib/avatar-explainer-composition.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const videoPackage = "src/app/api/projects/[projectId]/video-package/route.ts";
const renderManifest = "src/lib/video-render-artifact-manifest.ts";
const packageJson = "package.json";

const routerChecks = [
  ["import { selectChinaCreativePattern", "router reads domestic evidence selector"],
  ["export interface ProductVideoTemplateEvidenceProfile", "template evidence profile contract"],
  ["export interface ProductVideoTemplateRankingAdaptation", "template ranking adaptation contract"],
  ['profileKind: "product_video_template_evidence_profile"', "stable profile kind"],
  ['rankingMode: "seed_baseline" | "public_metadata_ranked" | "authorized_export_ranked"', "ranking mode enum"],
  ["templateScore: number", "template score"],
  ["strongestEvidenceLevel", "template profile records evidence level"],
  ["evidenceCaseCount: number", "template profile records candidate count"],
  ["analysisObservationCount: number", "template profile records analysis count"],
  ["rankingSignals: string[]", "template profile records ranking signals"],
  ["evidenceProfile: ProductVideoTemplateEvidenceProfile", "video template carries evidence profile"],
  ["rankingAdaptation: ProductVideoTemplateRankingAdaptation", "video template carries evidence-driven adaptation"],
  ["function buildProductVideoTemplateEvidenceProfile", "evidence profile builder"],
  ["function buildProductVideoTemplateRankingAdaptation", "ranking adaptation builder"],
  ["function applyEvidenceDrivenTemplateRanking", "template ranking adaptation is applied to the selected template"],
  ["selectChinaCreativePattern(truth, \"douyin\")", "route selects Douyin domestic evidence"],
  ["buildVideoTemplate(matched.productType, templateEvidenceProfile)", "template selection consumes evidence profile"],
  ["evidenceProfile: templateEvidenceProfile", "template writes evidence profile"],
  ["motionGrammar: uniqueLines([...base.motionGrammar, ...rankingAdaptation.motionDirectives]", "evidence directives alter motion grammar"],
  ["rankingMode !== \"seed_baseline\"", "stronger evidence changes opening and rhythm"],
];

for (const [expected, note] of routerChecks) {
  assertContains(router, expected, note);
}

const downstreamChecks = [
  [analysis, "evidenceProfile: route.douyinVideoTemplate.evidenceProfile", "AI analysis exposes template evidence profile"],
  [analysis, "templateEvidenceProfile", "analysis trace carries template evidence profile"],
  [avatarVideo, "templateEvidenceProfile: ProductVideoTemplate[\"evidenceProfile\"]", "avatar video imports template evidence profile type"],
  [avatarVideo, "rankingAdaptation: ProductVideoTemplate[\"rankingAdaptation\"]", "avatar video imports template ranking adaptation type"],
  [avatarVideo, "templateEvidenceProfile: selectedVideoTemplate.evidenceProfile", "render package writes template evidence profile"],
  [avatarVideo, "rankingAdaptation: selectedVideoTemplate.rankingAdaptation", "render package writes template ranking adaptation"],
  [avatarVideo, "templateEvidenceProfile: videoTemplate.evidenceProfile", "template render spec writes template evidence profile"],
  [avatarVideo, "rankingAdaptation: videoTemplate.rankingAdaptation", "template render spec writes template ranking adaptation"],
  [avatarVideo, "...videoTemplate.rankingAdaptation.motionDirectives.slice(0, 2)", "render principles consume ranking-driven motion directives"],
  [composition, "type TemplateEvidenceProfile", "composition imports template evidence profile"],
  [composition, "type TemplateRankingAdaptation", "composition imports template ranking adaptation"],
  [composition, "interface TemplateRankingDirector", "composition has visible ranking director contract"],
  [composition, "function buildTemplateRankingDirector", "composition compiles ranking adaptation into visible direction"],
  [composition, "function buildTemplateRankingDataAttributes", "composition exposes ranking adaptation data attributes"],
  [composition, "const templateRankingDirector = buildTemplateRankingDirector", "composition builds director from render package ranking fields"],
  [composition, "templateRankingDirector,", "timeline metadata carries ranking director"],
  [composition, "data-template-ranking-mode", "composition root exposes ranking mode"],
  [composition, "data-template-ranking-material-focus", "composition root exposes material focus"],
  [composition, "${escapeHtml(templateRankingDirector.className)}", "composition class list consumes ranking director"],
  [composition, ".ranking-director-ranked", "ranked evidence changes visible composition"],
  [composition, ".ranking-material-dominant", "ranking director can enlarge material composition"],
  [composition, ".ranking-text-compact", "ranking director can reduce caption density"],
  [composition, ".ranking-evidence-authorized-export", "authorized evidence has visible treatment"],
  [launchPlan, "templateEvidenceProfile: ReturnType<typeof buildProductCreativeAiAnalysis>[\"route\"][\"douyinVideoTemplate\"][\"evidenceProfile\"]", "blueprint product analysis carries evidence profile"],
  [launchPlan, "templateEvidenceProfile: videoTemplate.evidenceProfile", "blueprint video assembly writes evidence profile"],
  [launchPlan, "templateRankingAdaptation: videoTemplate.rankingAdaptation", "blueprint video assembly writes ranking adaptation"],
  [videoPackage, "templateEvidenceProfile: productionBlueprint.videoAssembly.templateEvidenceProfile", "video package summary includes template evidence profile"],
  [videoPackage, "templateRankingAdaptation: productionBlueprint.videoAssembly.templateRankingAdaptation", "video package summary includes ranking adaptation"],
  [videoPackage, "data-template-ranking-mode", "standalone package exposes ranking mode marker"],
  [videoPackage, "data-template-ranking-adaptation", "standalone package exposes ranking adaptation marker"],
  [videoPackage, "productionBlueprintSummary.templateEvidenceProfile.rankingMode", "standalone package renders ranking mode"],
  [videoPackage, "productionBlueprintSummary.templateRankingAdaptation.openingRewrite", "standalone package renders ranking adaptation"],
  [renderManifest, "templateEvidenceProfile: AvatarExplainerVideo[\"renderPackage\"][\"videoTemplate\"][\"evidenceProfile\"]", "render manifest records template evidence profile"],
  [renderManifest, "templateRankingAdaptation: AvatarExplainerVideo[\"renderPackage\"][\"videoTemplate\"][\"rankingAdaptation\"]", "render manifest records ranking adaptation"],
  [renderManifest, "templateEvidenceProfile: video.renderPackage.videoTemplate.evidenceProfile", "render fingerprint payload includes template evidence profile"],
  [renderManifest, "templateRankingAdaptation: video.renderPackage.videoTemplate.rankingAdaptation", "render fingerprint payload includes ranking adaptation"],
];

for (const [file, expected, note] of downstreamChecks) {
  assertContains(file, expected, note);
}

for (const file of [router, analysis, avatarVideo, composition, launchPlan, videoPackage, renderManifest]) {
  assertNotContains(file, "connectorSchema", "connector schema in evidence-driven template ranking");
  assertNotContains(file, "attemptSchema", "attempt schema in evidence-driven template ranking");
  assertNotContains(file, "credentialStore", "credential store in evidence-driven template ranking");
}

assertContains(packageJson, '"test:evidence-driven-template-ranking"', "package script");

console.log("evidence-driven template ranking contract verified");
