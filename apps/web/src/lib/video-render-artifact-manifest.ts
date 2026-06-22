import { createHash } from "node:crypto";

import type { AvatarExplainerVideo } from "./avatar-explainer-video";
import type { LaunchDistributionCompilationPlan } from "./launch-distribution-compilation-plan";

export type VideoRenderProductionBlueprint = LaunchDistributionCompilationPlan["productionBlueprint"];

export const VIDEO_RENDER_COMPOSITION_VERSION = "single-focus-product-type-shot-director-v4";

export interface VideoRenderArtifactManifest {
  manifestKind: "video_render_artifact_manifest";
  manifestVersion: 1;
  compositionRendererVersion: string;
  projectId: string;
  publicPath: string;
  fileName: string;
  manifestPublicPath: string;
  generatedAt: string;
  renderFingerprint: string;
  productionBlueprint: VideoRenderProductionBlueprint;
  productionBlueprintFingerprint: string;
  templateEvidenceProfile: AvatarExplainerVideo["renderPackage"]["videoTemplate"]["evidenceProfile"];
  creativeTemplatePlaybook: AvatarExplainerVideo["renderPackage"]["videoTemplate"]["evidenceProfile"]["creativeTemplatePlaybook"];
  templateRankingAdaptation: AvatarExplainerVideo["renderPackage"]["videoTemplate"]["rankingAdaptation"];
  templateVariantProfile: AvatarExplainerVideo["renderPackage"]["videoTemplate"]["variantProfile"];
  domesticCreativePattern: AvatarExplainerVideo["renderPackage"]["domesticCreativePattern"];
  strategyVideoStructure: AvatarExplainerVideo["renderPackage"]["strategyVideoStructure"];
  productTypeShotDirector: AvatarExplainerVideo["renderPackage"]["productTypeShotDirector"];
  narrationPerformancePlan: AvatarExplainerVideo["renderPackage"]["productionAudio"]["narrationPerformancePlan"];
  materialGenerationReadiness: AvatarExplainerVideo["renderPackage"]["materialGenerationReadiness"];
  materialImageBindings: Array<{
    recipeId: string;
    sourceType: string;
    publicPath: string;
    manifestPublicPath: string | null;
    requestId: string | null;
    shotType: string;
  }>;
  sceneAssemblyPlan: Array<{
    sceneId: string;
    materialRecipeId: string;
    materialPublicPath: string;
    sourceType: string;
    shotType: string;
    templateSlotId: string | null;
  }>;
}

export function buildProductionBlueprintFingerprint(productionBlueprint: VideoRenderProductionBlueprint) {
  return createHash("sha256")
    .update(JSON.stringify(productionBlueprint))
    .digest("hex")
    .slice(0, 16);
}

function buildCompositionHtmlHash(compositionHtml: string) {
  return createHash("sha256").update(compositionHtml).digest("hex").slice(0, 16);
}

function buildFingerprintPayload(projectId: string, video: AvatarExplainerVideo) {
  return {
    projectId,
    compositionRendererVersion: VIDEO_RENDER_COMPOSITION_VERSION,
    compositionHtmlHash: buildCompositionHtmlHash(video.renderPackage.compositionHtml),
    compositionId: video.renderPackage.compositionId,
    targetRatio: video.renderPackage.targetRatio,
    durationSeconds: video.renderPackage.durationSeconds,
    template: {
      id: video.renderPackage.videoTemplate.id,
      templateFamily: video.renderPackage.videoTemplate.templateFamily,
      templateEvidenceProfile: video.renderPackage.videoTemplate.evidenceProfile,
      creativeTemplatePlaybook: video.renderPackage.videoTemplate.evidenceProfile.creativeTemplatePlaybook,
      templateRankingAdaptation: video.renderPackage.videoTemplate.rankingAdaptation,
      templateVariantProfile: video.renderPackage.videoTemplate.variantProfile,
    },
    strategyVideoStructure: video.renderPackage.strategyVideoStructure,
    productTypeShotDirector: video.renderPackage.productTypeShotDirector,
    narrationPerformancePlan: video.renderPackage.productionAudio.narrationPerformancePlan,
    domesticCreativePattern: {
      platform: video.renderPackage.domesticCreativePattern.platform,
      caseId: video.renderPackage.domesticCreativePattern.caseId,
      evidenceSummary: video.renderPackage.domesticCreativePattern.evidenceSummary,
      visualPattern: video.renderPackage.domesticCreativePattern.visualPattern,
      videoTimelinePattern: video.renderPackage.domesticCreativePattern.videoTimelinePattern,
    },
    strategyStructureId: video.renderPackage.strategyVideoStructure.structureId,
    sceneBlueprints: video.renderPackage.strategyVideoStructure.sceneBlueprints.map((blueprint) => ({
      sceneId: blueprint.sceneId,
      sceneType: blueprint.sceneType,
      storyboardRole: blueprint.storyboardRole,
      materialEmphasis: blueprint.materialEmphasis,
      textDensityTarget: blueprint.textDensityTarget,
      motionIntent: blueprint.motionIntent,
    })),
    materialGenerationReadiness: video.renderPackage.materialGenerationReadiness,
    materialImageBindings: video.renderPackage.materialImageBindings.map((binding) => ({
      recipeId: binding.recipeId,
      role: binding.role,
      sourceType: binding.sourceType,
      publicPath: binding.publicPath,
      manifestPublicPath: binding.generatedAssetManifest?.manifestPublicPath ?? null,
      requestId: binding.generatedAssetManifest?.requestId ?? null,
      shotType: binding.videoShotSpec?.shotType ?? "unavailable",
    })),
    sceneAssemblyPlan: video.renderPackage.sceneAssemblyPlan.map((step) => ({
      sceneId: step.sceneId,
      materialRecipeId: step.materialRecipeId,
      materialPublicPath: step.materialPublicPath,
      sourceType: step.sourceType,
      shotType: step.shotType,
      templateSlotId: step.templateSlotId,
      templateMoment: step.templateMoment,
    })),
  };
}

export function buildVideoRenderArtifactFingerprint(projectId: string, video: AvatarExplainerVideo) {
  return createHash("sha256")
    .update(JSON.stringify(buildFingerprintPayload(projectId, video)))
    .digest("hex")
    .slice(0, 16);
}

export function buildVideoRenderArtifactManifest({
  fileName,
  generatedAt = new Date().toISOString(),
  manifestPublicPath,
  productionBlueprint,
  projectId,
  publicPath,
  video,
}: {
  fileName: string;
  generatedAt?: string;
  manifestPublicPath: string;
  productionBlueprint: VideoRenderProductionBlueprint;
  projectId: string;
  publicPath: string;
  video: AvatarExplainerVideo;
}): VideoRenderArtifactManifest {
  return {
    manifestKind: "video_render_artifact_manifest",
    manifestVersion: 1,
    compositionRendererVersion: VIDEO_RENDER_COMPOSITION_VERSION,
    projectId,
    publicPath,
    fileName,
    manifestPublicPath,
    generatedAt,
    renderFingerprint: buildVideoRenderArtifactFingerprint(projectId, video),
    productionBlueprint,
    productionBlueprintFingerprint: buildProductionBlueprintFingerprint(productionBlueprint),
    templateEvidenceProfile: video.renderPackage.videoTemplate.evidenceProfile,
    creativeTemplatePlaybook: video.renderPackage.videoTemplate.evidenceProfile.creativeTemplatePlaybook,
    templateRankingAdaptation: video.renderPackage.videoTemplate.rankingAdaptation,
    templateVariantProfile: video.renderPackage.videoTemplate.variantProfile,
    domesticCreativePattern: video.renderPackage.domesticCreativePattern,
    strategyVideoStructure: video.renderPackage.strategyVideoStructure,
    productTypeShotDirector: video.renderPackage.productTypeShotDirector,
    narrationPerformancePlan: video.renderPackage.productionAudio.narrationPerformancePlan,
    materialGenerationReadiness: video.renderPackage.materialGenerationReadiness,
    materialImageBindings: video.renderPackage.materialImageBindings.map((binding) => ({
      recipeId: binding.recipeId,
      sourceType: binding.sourceType,
      publicPath: binding.publicPath,
      manifestPublicPath: binding.generatedAssetManifest?.manifestPublicPath ?? null,
      requestId: binding.generatedAssetManifest?.requestId ?? null,
      shotType: binding.videoShotSpec?.shotType ?? "unavailable",
    })),
    sceneAssemblyPlan: video.renderPackage.sceneAssemblyPlan.map((step) => ({
      sceneId: step.sceneId,
      materialRecipeId: step.materialRecipeId,
      materialPublicPath: step.materialPublicPath,
      sourceType: step.sourceType,
      shotType: step.shotType,
      templateSlotId: step.templateSlotId,
    })),
  };
}

export function isVideoRenderArtifactManifestCompatible(
  manifest: VideoRenderArtifactManifest | null | undefined,
  expected: {
    projectId: string;
    renderFingerprint: string;
  },
) {
  return Boolean(
    manifest &&
      manifest.manifestKind === "video_render_artifact_manifest" &&
      manifest.manifestVersion === 1 &&
      manifest.projectId === expected.projectId &&
      manifest.renderFingerprint === expected.renderFingerprint &&
      manifest.materialGenerationReadiness.readyForTemplateRendering,
  );
}
