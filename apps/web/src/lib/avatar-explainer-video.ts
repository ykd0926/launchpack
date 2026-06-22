import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { buildAvatarExplainerCompositionHtml } from "./avatar-explainer-composition";
import {
  selectChinaCreativePattern,
  type SelectedChinaCreativePattern,
} from "./china-creative-intelligence";
import type { DerivedProductTruth } from "./derived-product-truth";
import type { AssetOutput, FirstSliceProject } from "./first-slice-project";
import { buildDouyinViralScript } from "./platform-viral-copy";
import {
  buildProductCreativeAiAnalysis,
  buildProductCreativeAnalysisTrace,
  type ProductCreativeAnalysisTrace,
} from "./product-creative-ai-analysis";
import {
  buildProductMaterialGenerationPlan,
  buildProductMaterialReferenceImages,
  buildProductMaterialVisualSystem,
  buildMaterialRoutingGuidance,
  buildVideoReadyMaterialSpec,
  getProductMaterialGenerationMode,
  isGeneratedAssetManifestCompatible,
  rankProjectImageSourcesForRecipe,
  type ProductMaterialGeneratedAssetManifest,
  type ProductMaterialVisualSystem,
  type ProductMaterialRoutingGuidance,
  type ProductMaterialRecoveryPlan,
  type VideoReadyMaterialSpec,
} from "./product-material-generation-plan";
import {
  type ProductCreativeRoute,
  type ProductMaterialRecipe,
  type ProductVideoTemplate,
} from "./product-creative-router";

export type AvatarExplainerSceneType =
  | "hook"
  | "pain-point"
  | "mechanism"
  | "scenario"
  | "proof"
  | "cta";

export interface AvatarExplainerScene {
  id: string;
  type: AvatarExplainerSceneType;
  durationSeconds: number;
  headline: string;
  supportLines: string[];
  voiceover: string;
  visualInstruction: string;
  assetRefs: string[];
  subtitle: string;
  avatarMotion: "enter" | "talk" | "emphasize" | "pause" | "close";
}

export interface AvatarExplainerNarrationPerformanceStep {
  sceneId: string;
  sceneType: AvatarExplainerSceneType;
  sceneIndex: number;
  sceneStartSeconds: number;
  sceneDurationSeconds: number;
  avatarGesture: AvatarExplainerScene["avatarMotion"];
  humanizedLine: string;
  emotionCue: "surprise" | "light_complaint" | "trust" | "soft_proof" | "friendly_save";
  pace: "fast_hook" | "conversational" | "emphasis" | "slow_proof" | "warm_close";
  pauseAfterMs: number;
  pitchShift: number;
  voiceDirection: string;
}

export interface AvatarExplainerReviewFlag {
  severity: "warning" | "blocker";
  message: string;
}

export interface AvatarExplainerProductionAudio {
  provider: "volcengine-doubao" | "openai-tts";
  providerLabel: string;
  status: "ready-to-generate" | "generated";
  voiceLabel: string;
  voiceType: "BV700_streaming";
  emotion: "happy";
  language: "cn";
  encoding: "mp3";
  sampleRateHz: 24000;
  speedRatio: number;
  volumeRatio: 1;
  pitchRatio: number;
  sourceField: "renderPackage.ttsScript" | "renderPackage.productionAudio.humanizedTtsScript";
  textByteLimit: number;
  scriptId: string;
  segmentCount: number;
  humanizedTtsScript: string[];
  narrationPerformancePlan: AvatarExplainerNarrationPerformanceStep[];
  voiceActingDirection: string;
  voicePerformancePrompt: string;
  silenceDurationMs: number;
  previewFallback: "browser-speech-synthesis";
  assetPath: string | null;
  envKeys: string[];
  generationNote: string;
}

export interface AvatarExplainerMaterialImageBinding {
  role: "hero" | "detail" | "usage";
  templateSlotId?: string;
  templateSlotLabel?: string;
  recipeId: string;
  recipeLabel: string;
  outputObject: ProductMaterialRecipe["outputObject"];
  targetAspectRatio: ProductMaterialRecipe["targetAspectRatio"];
  publicPath: string;
  sourceType: "generated_material_image" | "uploaded_reference_image" | "demo_fallback_image";
  scenePurpose?: string;
  motionUse?: string;
  routingGuidance: ProductMaterialRoutingGuidance;
  materialVisualSystem: ProductMaterialVisualSystem;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  generatedAssetManifest?: ProductMaterialGeneratedAssetManifest | null;
  videoShotSpec?: VideoReadyMaterialSpec;
  reason: string;
}

export interface AvatarExplainerMaterialGenerationReadiness {
  readinessKind: "video_material_generation_readiness";
  bindingCount: number;
  generatedMaterialCount: number;
  manifestBackedGeneratedCount: number;
  uploadedReferenceCount: number;
  fallbackMaterialCount: number;
  readyForTemplateRendering: boolean;
  manifestCoverageLabel: string;
  nextAction: string;
}

export interface AvatarExplainerSceneAssemblyStep {
  sceneId: string;
  sceneType: AvatarExplainerSceneType;
  sceneIndex: number;
  templateFamily: string;
  templateMoment: string;
  materialRole: AvatarExplainerMaterialImageBinding["role"];
  materialRecipeId: string;
  materialPublicPath: string;
  sourceType: AvatarExplainerMaterialImageBinding["sourceType"];
  shotType: VideoReadyMaterialSpec["shotType"];
  templateSlotId: string | null;
  templateSlotLabel: string | null;
  platformFit: string;
  distributionUse: string;
  editCue: string;
  semanticMotion: string;
  attentionTarget: string;
  safeZone: string;
  reason: string;
}

export interface AvatarExplainerProductTypeShotStep {
  sceneId: string;
  sceneType: AvatarExplainerSceneType;
  sceneIndex: number;
  sceneStartSeconds: number;
  sceneDurationSeconds: number;
  productType: ProductCreativeRoute["productType"];
  shotPattern: string;
  cameraDistance: string;
  materialScale: string;
  cameraMove: string;
  transitionMotif: string;
  captionPlacement: string;
  focusCue: string;
  overlayPrimitive: string;
  reason: string;
}

export interface AvatarExplainerProductTypeShotDirector {
  directorKind: "product_type_shot_director";
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  shotSystemId: string;
  openingShot: string;
  materialDominanceRule: string;
  captionDensityRule: string;
  sceneShotPlan: AvatarExplainerProductTypeShotStep[];
  renderReason: string;
}

export interface AvatarExplainerTemplateSceneDirective {
  sceneId: string;
  sceneType: AvatarExplainerSceneType;
  sceneIndex: number;
  sceneStartSeconds: number;
  sceneDurationSeconds: number;
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  templateFamily: string;
  visualMode: string;
  frameComposition: string;
  motionPrimitive: string;
  transition: string;
  materialRole: AvatarExplainerMaterialImageBinding["role"];
  materialPublicPath: string;
  templateSlotId: string | null;
  templateSlotLabel: string | null;
  distributionUse: string;
  platformFit: string;
  textDensity: "minimal" | "micro_caption" | "caption_plus_proof";
  domesticPatternCaseId: string;
  domesticVisualCue: string;
  domesticTimelineBeat: string;
  domesticSubtitleDensity: SelectedChinaCreativePattern["videoTimelinePattern"]["subtitleDensity"];
  templateVariantId: string;
  variantSceneRole: string;
  semanticEffect: string;
  materialFraming: string;
  focusTarget: string;
  avatarGesture: AvatarExplainerScene["avatarMotion"];
  renderReason: string;
}

export interface AvatarExplainerTemplateRenderSpec {
  specKind: "template_render_spec";
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  selectedFor: "douyin_short_video";
  templateId: string;
  templateLabel: string;
  templateFamily: string;
  templateEvidenceProfile: ProductVideoTemplate["evidenceProfile"];
  rankingAdaptation: ProductVideoTemplate["rankingAdaptation"];
  creativeTemplatePlaybook: ProductVideoTemplate["evidenceProfile"]["creativeTemplatePlaybook"];
  templateVariantProfile: ProductVideoTemplate["variantProfile"];
  firstThreeSeconds: string;
  domesticCreativePattern: SelectedChinaCreativePattern;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  creativeStrategy: ProductCreativeRoute["creativeStrategy"];
  productTypeShotDirector: AvatarExplainerProductTypeShotDirector;
  renderPrinciples: string[];
  sceneDirectives: AvatarExplainerTemplateSceneDirective[];
  hyperframesHandoff: {
    recommendedRenderer: "hyperframes_html_video";
    targetRatio: "1080x1920";
    usesMaterialImages: boolean;
    usesTtsScript: boolean;
    avoidsGenericSlideshow: true;
  };
}

export interface AvatarExplainerStrategySceneBlueprint {
  sceneId: string;
  sceneType: AvatarExplainerSceneType;
  sceneIndex: number;
  startSeconds: number;
  durationSeconds: number;
  storyboardRole: string;
  materialEmphasis: string;
  textDensityTarget: AvatarExplainerTemplateSceneDirective["textDensity"];
  motionIntent: string;
  focusReason: string;
}

export interface AvatarExplainerStrategyVideoStructure {
  structureKind: "strategy_video_structure";
  structureId: string;
  strategyId: string;
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  openingVisualRule: string;
  rhythmPattern: string;
  primaryMaterialRule: string;
  textDensityRule: string;
  avatarRole: string;
  sceneBlueprints: AvatarExplainerStrategySceneBlueprint[];
}

export interface AvatarExplainerVideo {
  videoTitle: string;
  hookLine: string;
  durationSeconds: number;
  voiceoverScript: string;
  subtitleLines: string[];
  avatarCue: {
    characterId: string;
    anchor: "bottom-right";
    voiceStyle: string;
    motionStyle: string;
  };
  visualAssetBindings: {
    sceneId: string;
    assetRef: string;
    reason: string;
  }[];
  reviewFlags: AvatarExplainerReviewFlag[];
  renderPackage: {
    compositionId: string;
    targetRatio: "1080x1920";
    durationSeconds: number;
    avatarAssetRef: string;
    previewTitle: string;
    previewPath: string;
    compositionHtml: string;
    ttsScript: string[];
    subtitleTrack: string[];
    productionAudio: AvatarExplainerProductionAudio;
    videoTemplate: {
      id: string;
      label: string;
      templateFamily: string;
      evidenceProfile: ProductVideoTemplate["evidenceProfile"];
      templateEvidenceProfile: ProductVideoTemplate["evidenceProfile"];
      rankingAdaptation: ProductVideoTemplate["rankingAdaptation"];
      creativeTemplatePlaybook: ProductVideoTemplate["evidenceProfile"]["creativeTemplatePlaybook"];
      variantProfile: ProductVideoTemplate["variantProfile"];
      firstThreeSeconds: string;
      motionGrammar: string[];
      whyItFits: string;
      materialSlots: ProductVideoTemplate["materialSlots"];
    };
    materialImageBindings: AvatarExplainerMaterialImageBinding[];
    materialGenerationReadiness: AvatarExplainerMaterialGenerationReadiness;
    sceneAssemblyPlan: AvatarExplainerSceneAssemblyStep[];
    domesticCreativePattern: SelectedChinaCreativePattern;
    productCreativeAnalysis: ProductCreativeAnalysisTrace;
    creativeStrategy: ProductCreativeRoute["creativeStrategy"];
    strategyVideoStructure: AvatarExplainerStrategyVideoStructure;
    productTypeShotDirector: AvatarExplainerProductTypeShotDirector;
    materialRecoveryPlan: ProductMaterialRecoveryPlan;
    templateRenderSpec: AvatarExplainerTemplateRenderSpec;
    sceneTimeline: {
      id: string;
      startSeconds: number;
      durationSeconds: number;
    }[];
  };
  scenes: AvatarExplainerScene[];
}

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function compactVideoLabel(value: string, fallback: string, maxLength = 12) {
  const firstPhrase =
    value
      .trim()
      .split(/[，。；、,.;:：]/)
      .map((part) => part.trim())
      .find(Boolean) ?? fallback;

  return firstPhrase.length > maxLength ? firstPhrase.slice(0, maxLength) : firstPhrase;
}

function isSunscreenProduct(sourceHookLine: string, truth: DerivedProductTruth) {
  return [sourceHookLine, truth.heroBenefit, ...truth.supportingBenefits]
    .join(" ")
    .includes("防晒");
}

function buildShortVideoHookLine(sourceHookLine: string, truth: DerivedProductTruth) {
  const isSunscreen = isSunscreenProduct(sourceHookLine, truth);

  if (isSunscreen) {
    return "高倍，也要清爽";
  }

  return compactVideoLabel(sourceHookLine || truth.heroBenefit, "先看真实体验", 12);
}

function buildConsumerHookLine(sourceHookLine: string, truth: DerivedProductTruth) {
  if (isSunscreenProduct(sourceHookLine, truth)) {
    return "怕闷脸的先看这支";
  }

  return compactVideoLabel(buildShortVideoHookLine(sourceHookLine, truth), "这个细节先看", 14);
}

function getVideoAsset(project: FirstSliceProject) {
  return (
    project.assetOutputs.find((asset) => asset.targetChannel === "抖音") ??
    project.assetOutputs.find((asset) => asset.assetType === "demo_post") ??
    project.assetOutputs[0] ??
    null
  );
}

function getGraphicAsset(project: FirstSliceProject) {
  return (
    project.assetOutputs.find((asset) => asset.targetChannel === "小红书") ??
    project.assetOutputs.find((asset) => asset.assetType === "free_asset_post") ??
    project.assetOutputs[0] ??
    null
  );
}

function buildHookLine(project: FirstSliceProject, truth: DerivedProductTruth, videoAsset: AssetOutput | null) {
  return buildDouyinViralScript(project.name, truth, videoAsset ?? undefined).hookLine;
}

function buildSceneAssetRefs(primaryRefs: string[], fallbackAsset: AssetOutput | null, maxCount = 2) {
  const refs = uniqueLines(primaryRefs, maxCount);

  if (refs.length > 0) {
    return refs;
  }

  return fallbackAsset ? uniqueLines([fallbackAsset.title, ...fallbackAsset.body], maxCount) : [];
}

function toSafePathSegment(value: string) {
  return value
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function resolveWorkspaceFilePath(value: string) {
  return path.isAbsolute(value) ? value : path.join(process.cwd(), value);
}

function publicPathFromProjectFilePath(filePath: string | undefined) {
  if (!filePath) {
    return "";
  }

  const normalizedPath = filePath.replace(/\\/g, "/");
  const publicPrefix = "public/";

  if (normalizedPath.startsWith("/generated/")) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith(publicPrefix)) {
    return `/${normalizedPath.slice(publicPrefix.length)}`;
  }

  const publicRoot = path.join(process.cwd(), "public").replace(/\\/g, "/");

  if (normalizedPath.startsWith(`${publicRoot}/`)) {
    return `/${normalizedPath.slice(publicRoot.length + 1)}`;
  }

  return "";
}

function getMaterialBindingRole(recipe: ProductMaterialRecipe): AvatarExplainerMaterialImageBinding["role"] {
  if (recipe.outputObject === "hero_image") {
    return "hero";
  }

  if (recipe.outputObject === "usage_scene" || recipe.outputObject === "comparison_card") {
    return "usage";
  }

  return "detail";
}

function getFallbackMaterialImagePath(role: AvatarExplainerMaterialImageBinding["role"]) {
  if (role === "detail") {
    return "/generated/product-material-texture-detail-ai.png";
  }

  if (role === "usage") {
    return "/generated/product-material-handheld-shot-ai.png";
  }

  return "/generated/product-material-spf-hero-ai.png";
}

function getGeneratedMaterialImagePath(projectId: string, recipeId: string) {
  const safeProjectId = toSafePathSegment(projectId);
  const safeRecipeId = toSafePathSegment(recipeId);
  const publicPath = `/generated/material-images/${safeProjectId}/${safeRecipeId}.png`;
  const filePath = path.join(process.cwd(), "public", "generated", "material-images", safeProjectId, `${safeRecipeId}.png`);

  return existsSync(filePath) ? publicPath : "";
}

function getGeneratedMaterialImageManifest(projectId: string, recipeId: string) {
  const safeProjectId = toSafePathSegment(projectId);
  const safeRecipeId = toSafePathSegment(recipeId);
  const filePath = path.join(
    process.cwd(),
    "public",
    "generated",
    "material-images",
    safeProjectId,
    `${safeRecipeId}.manifest.json`,
  );

  if (!existsSync(filePath)) {
    return null;
  }

  try {
    const manifest = JSON.parse(readFileSync(filePath, "utf8")) as ProductMaterialGeneratedAssetManifest;

    if (
      manifest.manifestKind !== "product_material_image_generation_manifest" ||
      manifest.projectId !== projectId ||
      manifest.recipeId !== recipeId
    ) {
      return null;
    }

    return manifest;
  } catch {
    return null;
  }
}

function getUploadedReferenceImagePaths(project: FirstSliceProject, recipe: ProductMaterialRecipe) {
  return rankProjectImageSourcesForRecipe(project, recipe)
    .filter((source) => source.sourceType === "image" && source.filePath)
    .map((source) => {
      const publicPath = publicPathFromProjectFilePath(source.filePath);
      const filePath = resolveWorkspaceFilePath(source.filePath ?? "");

      return {
        filePath,
        publicPath,
        title: source.title,
      };
    })
    .filter((source) => source.publicPath && existsSync(source.filePath));
}

function getTemplateFamily(videoTemplate: ProductVideoTemplate) {
  if (videoTemplate.templateFamily) {
    return videoTemplate.templateFamily;
  }

  if (videoTemplate.id.includes("software")) {
    return "result-first-demo";
  }

  if (videoTemplate.id.includes("food")) {
    return "sensory-first";
  }

  if (videoTemplate.id.includes("fashion")) {
    return "fit-check";
  }

  if (videoTemplate.id.includes("home")) {
    return "before-after";
  }

  if (videoTemplate.id.includes("knowledge")) {
    return "result-preview";
  }

  return "single-focus-seeding";
}

function getRecipeForMaterialSlot(
  slot: ProductVideoTemplate["materialSlots"][number],
  recipes: ProductMaterialRecipe[],
) {
  return (
    recipes.find((recipe) => recipe.outputObject === slot.recipeOutputObject) ??
    recipes.find((recipe) => getMaterialBindingRole(recipe) === slot.materialRole) ??
    recipes[0]
  );
}

function buildMaterialImageBindings(
  project: FirstSliceProject,
  productCreativeRoute: ProductCreativeRoute,
  selectedVideoTemplate: ProductVideoTemplate,
  fallbackProductCreativeAnalysis: ProductCreativeAnalysisTrace,
): AvatarExplainerMaterialImageBinding[] {
  return selectedVideoTemplate.materialSlots.map((slot) => {
    const recipe = getRecipeForMaterialSlot(slot, productCreativeRoute.materialRecipes);
    const role = slot.materialRole;
    const generatedPublicPath = getGeneratedMaterialImagePath(project.id, recipe.id);
    const uploadedReferenceImagesByRecipe = getUploadedReferenceImagePaths(project, recipe);
    const uploadedReference = uploadedReferenceImagesByRecipe[0] ?? null;
    const expectedReferenceImages = buildProductMaterialReferenceImages(project, recipe, productCreativeRoute.productType);
    const routingGuidance = buildMaterialRoutingGuidance(productCreativeRoute, recipe);
    const materialVisualSystem = buildProductMaterialVisualSystem(productCreativeRoute, recipe);
    const videoShotSpec = buildVideoReadyMaterialSpec(productCreativeRoute, recipe);
    const recipeMatch = {
      productCreativeAnalysis: fallbackProductCreativeAnalysis,
    };
    const generatedAssetManifest = generatedPublicPath ? getGeneratedMaterialImageManifest(project.id, recipe.id) : null;
    const hasCompatibleGeneratedManifest = isGeneratedAssetManifestCompatible(generatedAssetManifest, {
      projectId: project.id,
      recipeId: recipe.id,
      requestedSize: recipe.targetAspectRatio === "1:1" ? "1024x1024" : "1024x1536",
      targetAspectRatio: recipe.targetAspectRatio,
      generationMode: getProductMaterialGenerationMode(project, recipe),
      materialVisualSystem,
      creativeStrategy: productCreativeRoute.creativeStrategy,
      routingGuidance,
      videoShotSpec,
      productCreativeAnalysis: recipeMatch.productCreativeAnalysis,
      referenceImages: expectedReferenceImages,
    });

    if (generatedPublicPath && hasCompatibleGeneratedManifest) {
      return {
        role,
        templateSlotId: slot.id,
        templateSlotLabel: slot.label,
        recipeId: recipe.id,
        recipeLabel: recipe.label,
        outputObject: recipe.outputObject,
        targetAspectRatio: recipe.targetAspectRatio,
        publicPath: generatedPublicPath,
        sourceType: "generated_material_image",
        scenePurpose: slot.scenePurpose,
        motionUse: slot.motionUse,
        routingGuidance,
        materialVisualSystem,
        productCreativeAnalysis: recipeMatch.productCreativeAnalysis,
        generatedAssetManifest,
        videoShotSpec: videoShotSpec,
        reason: `使用已按${productCreativeRoute.productTypeLabel}配方生成的${recipe.label}，用于${slot.scenePurpose} ${slot.motionUse}`,
      };
    }

    if (uploadedReference) {
      return {
        role,
        templateSlotId: slot.id,
        templateSlotLabel: slot.label,
        recipeId: recipe.id,
        recipeLabel: recipe.label,
        outputObject: recipe.outputObject,
        targetAspectRatio: recipe.targetAspectRatio,
        publicPath: uploadedReference.publicPath,
        sourceType: "uploaded_reference_image",
        scenePurpose: slot.scenePurpose,
        motionUse: slot.motionUse,
        routingGuidance,
        materialVisualSystem,
        productCreativeAnalysis: recipeMatch.productCreativeAnalysis,
        videoShotSpec: videoShotSpec,
        reason: `优先使用用户上传的商品图“${uploadedReference.title || recipe.label}”，再按${recipe.sourceImageUse}做视频画面：${slot.motionUse}`,
      };
    }

    return {
      role,
      templateSlotId: slot.id,
      templateSlotLabel: slot.label,
      recipeId: recipe.id,
      recipeLabel: recipe.label,
      outputObject: recipe.outputObject,
      targetAspectRatio: recipe.targetAspectRatio,
      publicPath: getFallbackMaterialImagePath(role),
      sourceType: "demo_fallback_image",
      scenePurpose: slot.scenePurpose,
      motionUse: slot.motionUse,
      routingGuidance,
      materialVisualSystem,
      productCreativeAnalysis: fallbackProductCreativeAnalysis,
      videoShotSpec: videoShotSpec,
      reason: `暂未找到用户上传图或生成图，使用安全 demo 图承载${recipe.label}，保持${slot.scenePurpose}`,
    };
  });
}

function buildMaterialGenerationReadiness(
  materialImageBindings: AvatarExplainerMaterialImageBinding[],
): AvatarExplainerMaterialGenerationReadiness {
  const generatedMaterialCount = materialImageBindings.filter(
    (binding) => binding.sourceType === "generated_material_image",
  ).length;
  const manifestBackedGeneratedCount = materialImageBindings.filter(
    (binding) => binding.sourceType === "generated_material_image" && binding.generatedAssetManifest,
  ).length;
  const uploadedReferenceCount = materialImageBindings.filter(
    (binding) => binding.sourceType === "uploaded_reference_image",
  ).length;
  const fallbackMaterialCount = materialImageBindings.filter((binding) => binding.sourceType === "demo_fallback_image").length;
  const bindingCount = materialImageBindings.length;
  const realMaterialCount = generatedMaterialCount + uploadedReferenceCount;
  const readyForTemplateRendering = bindingCount > 0 && fallbackMaterialCount === 0;
  const manifestCoverageLabel =
    generatedMaterialCount > 0
      ? `${manifestBackedGeneratedCount}/${generatedMaterialCount} 张生成图带 manifest`
      : "当前还没有生成图 manifest";
  const nextAction = readyForTemplateRendering
    ? "素材已可进入模板渲染，发布前建议检查成片节奏。"
    : realMaterialCount > 0
      ? "仍有画面使用示例图，建议继续生成缺口素材。"
      : "先生成或上传关键产品图，再进入视频模板渲染。";

  return {
    readinessKind: "video_material_generation_readiness",
    bindingCount,
    generatedMaterialCount,
    manifestBackedGeneratedCount,
    uploadedReferenceCount,
    fallbackMaterialCount,
    readyForTemplateRendering,
    manifestCoverageLabel,
    nextAction,
  };
}

function chooseMaterialBindingForScene(
  scene: AvatarExplainerScene,
  materialImageBindings: AvatarExplainerMaterialImageBinding[],
): AvatarExplainerMaterialImageBinding | undefined {
  const softwareRecipeBySceneType: Partial<Record<AvatarExplainerSceneType, string>> = {
    cta: "software-result-screen",
    hook: "software-result-screen",
    mechanism: "software-result-screen",
    "pain-point": "software-before-after",
    proof: "software-proof-card",
    scenario: "software-before-after",
  };
  const preferredSoftwareRecipeId = softwareRecipeBySceneType[scene.type];
  const softwareBinding = preferredSoftwareRecipeId
    ? materialImageBindings.find((binding) => binding.recipeId === preferredSoftwareRecipeId)
    : undefined;

  if (softwareBinding) {
    return softwareBinding;
  }

  const preferredRoleBySceneType: Record<AvatarExplainerSceneType, AvatarExplainerMaterialImageBinding["role"]> = {
    cta: "hero",
    hook: "hero",
    mechanism: "detail",
    "pain-point": "detail",
    proof: "detail",
    scenario: "usage",
  };
  const preferredRole = preferredRoleBySceneType[scene.type];

  return (
    materialImageBindings.find((binding) => binding.role === preferredRole) ??
    materialImageBindings.find((binding) => binding.role === "hero") ??
    materialImageBindings[0]
  );
}

function getTemplateMoment(scene: AvatarExplainerScene, index: number) {
  if (index === 0 || scene.type === "hook") {
    return "3秒钩子：主素材先占住大画面";
  }

  if (scene.type === "pain-point") {
    return "反差识别：用细节素材解释为什么需要它";
  }

  if (scene.type === "mechanism" || scene.type === "proof") {
    return "证明放大：围绕一个可信点做聚焦";
  }

  if (scene.type === "scenario") {
    return "场景代入：用使用画面承接理解";
  }

  return "收口行动：回到主视觉让用户记住产品";
}

function buildSceneAssemblyPlan({
  materialImageBindings,
  scenes,
  videoTemplate,
}: {
  materialImageBindings: AvatarExplainerMaterialImageBinding[];
  scenes: AvatarExplainerScene[];
  videoTemplate: AvatarExplainerVideo["renderPackage"]["videoTemplate"];
}): AvatarExplainerSceneAssemblyStep[] {
  return scenes
    .map<AvatarExplainerSceneAssemblyStep | null>((scene, index) => {
      const materialBinding = chooseMaterialBindingForScene(scene, materialImageBindings);

      if (!materialBinding) {
        return null;
      }

      const videoShotSpec = materialBinding.videoShotSpec;
      const shotType =
        videoShotSpec?.shotType ??
        (materialBinding.role === "usage"
          ? "lifestyle_usage_scene"
          : materialBinding.role === "detail"
            ? "macro_detail_focus"
            : "full_screen_hero");
      const editCue = videoShotSpec?.editCue ?? materialBinding.motionUse ?? "按素材角色做轻量推近和重点聚焦";
      const safeZone = videoShotSpec?.safeZone ?? "底部留字幕区，右下角留讲解人物区，主体不要贴边。";
      const routingGuidance = materialBinding.routingGuidance;
      const semanticMotion = materialBinding.motionUse ?? routingGuidance.distributionUse ?? editCue;

      return {
        sceneId: scene.id,
        sceneType: scene.type,
        sceneIndex: index,
        templateFamily: videoTemplate.templateFamily,
        templateMoment: materialBinding.routingGuidance.templateMoment || getTemplateMoment(scene, index),
        materialRole: materialBinding.role,
        materialRecipeId: materialBinding.recipeId,
        materialPublicPath: materialBinding.publicPath,
        sourceType: materialBinding.sourceType,
        shotType,
        templateSlotId: materialBinding.routingGuidance.templateSlotId,
        templateSlotLabel: materialBinding.routingGuidance.templateSlotLabel,
        platformFit: materialBinding.routingGuidance.platformFit,
        distributionUse: materialBinding.routingGuidance.distributionUse,
        editCue,
        semanticMotion,
        attentionTarget: scene.headline || scene.subtitle,
        safeZone,
        reason: `${scene.headline} 使用 ${materialBinding.recipeLabel}，因为 ${materialBinding.reason}；分发用途：${routingGuidance.distributionUse}`,
      };
    })
    .filter((step): step is AvatarExplainerSceneAssemblyStep => Boolean(step));
}

function getSceneVisualMode(templateFamily: string, sceneType: AvatarExplainerSceneType, index: number) {
  const visualModesByFamily: Record<string, string[]> = {
    "result-first-demo": [
      "result-screen-pop",
      "before-after-swipe",
      "step-detail-zoom",
      "proof-scan-lock",
      "workflow-follow-pan",
      "proof-stack-close",
    ],
    "sensory-first": [
      "sensory-smash-open",
      "texture-swipe",
      "macro-focus-zoom",
      "ingredient-proof-scan",
      "lifestyle-follow-pan",
      "save-stack-close",
    ],
    "fit-check": [
      "fit-snap-open",
      "style-switch-swipe",
      "fabric-detail-zoom",
      "fit-proof-pin",
      "outfit-follow-pan",
      "save-outfit-close",
    ],
    "before-after": [
      "before-after-snap-open",
      "contrast-wipe-hold",
      "function-detail-zoom",
      "result-proof-scan",
      "space-follow-pan",
      "save-before-after-close",
    ],
    "result-preview": [
      "result-preview-open",
      "problem-to-result-swipe",
      "step-card-zoom",
      "proof-card-scan",
      "fit-audience-pan",
      "save-result-close",
    ],
    "single-focus-seeding": [
      "full-screen-smash-zoom",
      "split-screen-swipe",
      "macro-focus-zoom",
      "proof-scan-lock",
      "handheld-follow-pan",
      "save-card-close",
    ],
  };
  const fallbackBySceneType: Record<AvatarExplainerSceneType, string> = {
    cta: "save-card-close",
    hook: "full-screen-smash-zoom",
    mechanism: "macro-focus-zoom",
    "pain-point": "split-screen-swipe",
    proof: "proof-scan-lock",
    scenario: "handheld-follow-pan",
  };
  const visualModes = visualModesByFamily[templateFamily] ?? visualModesByFamily["single-focus-seeding"];

  return visualModes[index] ?? fallbackBySceneType[sceneType];
}

function getSceneTransition(templateFamily: string, sceneType: AvatarExplainerSceneType, index: number) {
  const transitionsByFamily: Record<string, string[]> = {
    "before-after": ["snap_zoom", "wipe_compare", "macro_push", "proof_hold", "space_pan", "save_pop"],
    "fit-check": ["fit_snap", "style_wipe", "fabric_zoom", "pin_hold", "outfit_pan", "save_pop"],
    "result-first-demo": ["result_pop", "messy_wipe", "field_zoom", "proof_scan", "workflow_pan", "save_pop"],
    "result-preview": ["result_pop", "problem_wipe", "step_zoom", "proof_scan", "audience_pan", "save_pop"],
    "sensory-first": ["sensory_pop", "texture_wipe", "macro_zoom", "ingredient_scan", "lifestyle_pan", "save_pop"],
    "single-focus-seeding": ["smash_zoom", "split_wipe", "macro_zoom", "proof_scan", "handheld_pan", "save_pop"],
  };
  const fallbackBySceneType: Record<AvatarExplainerSceneType, string> = {
    cta: "save_pop",
    hook: "smash_zoom",
    mechanism: "macro_zoom",
    "pain-point": "split_wipe",
    proof: "proof_scan",
    scenario: "handheld_pan",
  };
  const transitions = transitionsByFamily[templateFamily] ?? transitionsByFamily["single-focus-seeding"];

  return transitions[index] ?? fallbackBySceneType[sceneType];
}

function getTemplateMotionPrimitive(
  templateFamily: string,
  sceneType: AvatarExplainerSceneType,
  materialRole: AvatarExplainerMaterialImageBinding["role"],
  shotType: VideoReadyMaterialSpec["shotType"],
) {
  if (sceneType === "hook") {
    return templateFamily === "result-first-demo" ? "result_first_pop_in" : "full_material_attention_zoom";
  }

  if (sceneType === "pain-point") {
    return templateFamily === "before-after" ? "split_handle_compare" : "contrast_wipe_with_pause";
  }

  if (sceneType === "proof") {
    return "proof_scan_and_hold";
  }

  if (materialRole === "detail" || shotType === "macro_detail_focus") {
    return "macro_focus_ring_zoom";
  }

  if (materialRole === "usage" || shotType === "lifestyle_usage_scene") {
    return "scene_follow_pan_with_typewriter";
  }

  return "safe_frame_push_in";
}

function getTemplateFrameComposition(
  templateFamily: string,
  materialBinding: AvatarExplainerMaterialImageBinding,
  assemblyStep: AvatarExplainerSceneAssemblyStep,
) {
  if (assemblyStep.sceneType === "hook") {
    return templateFamily === "result-first-demo" ? "result occupies 76% frame with proof chip" : "material occupies 82% frame";
  }

  if (assemblyStep.sceneType === "pain-point") {
    return "two-zone contrast frame with one clear tension point";
  }

  if (assemblyStep.sceneType === "proof") {
    return "proof spotlight frame, detail area enlarged and held";
  }

  if (materialBinding.role === "usage") {
    return "lifestyle scene fills frame, bottom caption safe zone reserved";
  }

  if (materialBinding.role === "detail") {
    return "macro detail centered, focus ring and scan path reserved";
  }

  return "product-safe vertical frame with avatar corner reserved";
}

function getVariantSceneRule(
  variantProfile: ProductVideoTemplate["variantProfile"],
  sceneIndex: number,
): ProductVideoTemplate["variantProfile"]["sceneVariantRules"][number] {
  return (
    variantProfile.sceneVariantRules.find((rule) => rule.sceneIndex === sceneIndex) ??
    variantProfile.sceneVariantRules[sceneIndex] ??
    variantProfile.sceneVariantRules[variantProfile.sceneVariantRules.length - 1] ?? {
      sceneIndex,
      sceneRole: variantProfile.primaryFocus,
      semanticEffect: variantProfile.semanticEffectStack[0] ?? "product_spotlight_push",
      materialFraming: variantProfile.openingFrame,
    }
  );
}

function getDirectiveTextDensity(
  sceneType: AvatarExplainerSceneType,
  selectedChinaCreativePattern: SelectedChinaCreativePattern,
): AvatarExplainerTemplateSceneDirective["textDensity"] {
  const domesticSubtitleDensity = selectedChinaCreativePattern.videoTimelinePattern.subtitleDensity;

  if (domesticSubtitleDensity === "low" || sceneType === "hook" || sceneType === "cta") {
    return "minimal";
  }

  if (domesticSubtitleDensity === "high" || sceneType === "proof") {
    return "caption_plus_proof";
  }

  return "micro_caption";
}

function getProductTypeShotPreset(
  productType: ProductCreativeRoute["productType"],
  sceneType: AvatarExplainerSceneType,
  sceneIndex: number,
): Pick<
  AvatarExplainerProductTypeShotStep,
  "shotPattern" | "cameraDistance" | "materialScale" | "cameraMove" | "transitionMotif" | "captionPlacement" | "overlayPrimitive"
> {
  const sceneRoleIndex = sceneType === "hook" ? 0 : sceneType === "pain-point" ? 1 : sceneType === "mechanism" ? 2 : sceneIndex;

  if (productType === "software_tool") {
    const patterns = [
      "result-screen-walkthrough",
      "messy-input-before-after",
      "cursor-path-field-zoom",
      "structured-proof-scan",
      "workflow-card-pan",
      "result-typewriter-close",
    ];

    return {
      shotPattern: patterns[sceneRoleIndex] ?? "result-screen-walkthrough",
      cameraDistance: sceneType === "hook" ? "screen_capture_full" : "ui_detail_closeup",
      materialScale: "screen occupies 84% frame",
      cameraMove: sceneType === "hook" ? "cursor-led push in" : "field zoom with cursor trace",
      transitionMotif: "software cursor wipe",
      captionPlacement: "top-left one-line action label",
      overlayPrimitive: "cursor path + field ring",
    };
  }

  if (productType === "food_beverage") {
    const patterns = [
      "sensory-macro-smash",
      "texture-macro-sweep",
      "ingredient-pin-closeup",
      "comparison-bite-card",
      "handheld-scene-pan",
      "save-taste-card",
    ];

    return {
      shotPattern: patterns[sceneRoleIndex] ?? "sensory-macro-smash",
      cameraDistance: sceneType === "hook" ? "extreme_closeup" : "tabletop_closeup",
      materialScale: "food texture occupies 86% frame",
      cameraMove: "snap zoom then handheld drift",
      transitionMotif: "sensory pop cut",
      captionPlacement: "bottom bite-size taste word",
      overlayPrimitive: "taste burst + ingredient pin",
    };
  }

  if (productType === "fashion_lifestyle") {
    const patterns = [
      "fit-switch-reveal",
      "outfit-before-after-snap",
      "fabric-macro-glint",
      "style-compare-sticker",
      "street-scene-follow",
      "save-outfit-card",
    ];

    return {
      shotPattern: patterns[sceneRoleIndex] ?? "fit-switch-reveal",
      cameraDistance: sceneType === "mechanism" ? "fabric_detail_closeup" : "fit_result_midshot",
      materialScale: "fit result or item occupies 78% frame",
      cameraMove: "snap cut with garment follow",
      transitionMotif: "outfit switch wipe",
      captionPlacement: "side label beside fit detail",
      overlayPrimitive: "fit grid + fabric glint",
    };
  }

  if (productType === "home_lifestyle") {
    const patterns = [
      "before-after-split",
      "action-follow-line",
      "detail-zoom-pin",
      "before-after-progress",
      "space-scale-grid",
      "save-home-card",
    ];

    return {
      shotPattern: patterns[sceneRoleIndex] ?? "before-after-split",
      cameraDistance: sceneType === "scenario" ? "room_wide" : "object_action_midshot",
      materialScale: "before-after scene occupies 82% frame",
      cameraMove: "split reveal then action follow",
      transitionMotif: "before-after handle swipe",
      captionPlacement: "room-state tag near changed area",
      overlayPrimitive: "split handle + space scale grid",
    };
  }

  if (productType === "knowledge_service") {
    const patterns = [
      "deliverable-ladder",
      "problem-result-wipe",
      "step-card-pop",
      "proof-underline",
      "audience-tag-float",
      "save-result-card",
    ];

    return {
      shotPattern: patterns[sceneRoleIndex] ?? "deliverable-ladder",
      cameraDistance: sceneType === "hook" ? "deliverable_preview_full" : "card_stack_midshot",
      materialScale: "result preview occupies 80% frame",
      cameraMove: "step ladder rise",
      transitionMotif: "result card lift",
      captionPlacement: "right-side step label",
      overlayPrimitive: "step ladder + underline sweep",
    };
  }

  if (productType === "generic_product") {
    return {
      shotPattern: sceneType === "hook" ? "product-spotlight-frame" : "single-proof-pin",
      cameraDistance: "product_midshot",
      materialScale: "product occupies 76% frame",
      cameraMove: "spotlight push",
      transitionMotif: "simple focus cut",
      captionPlacement: "bottom one-line benefit",
      overlayPrimitive: "single proof pin",
    };
  }

  const skincarePatterns = [
    "hero-dominant-fullscreen",
    "skinfeel-soft-wipe",
    "texture-macro-orbit",
    "proof-soft-scan",
    "usage-light-pan",
    "save-skinfeel-card",
  ];

  return {
    shotPattern: skincarePatterns[sceneRoleIndex] ?? "hero-dominant-fullscreen",
    cameraDistance: sceneType === "mechanism" || sceneType === "proof" ? "macro_texture_closeup" : "full_product_closeup",
    materialScale: "product or texture occupies 82% frame",
    cameraMove: sceneType === "hook" ? "slow product push in" : "soft orbit with texture ring",
    transitionMotif: "skinfeel soft wipe",
    captionPlacement: "bottom safe-zone micro caption",
    overlayPrimitive: "texture ring + soft proof scan",
  };
}

function buildProductTypeShotDirector({
  productCreativeRoute,
  scenes,
  sceneAssemblyPlan,
  sceneTimeline,
}: {
  productCreativeRoute: ProductCreativeRoute;
  scenes: AvatarExplainerScene[];
  sceneAssemblyPlan: AvatarExplainerSceneAssemblyStep[];
  sceneTimeline: AvatarExplainerVideo["renderPackage"]["sceneTimeline"];
}): AvatarExplainerProductTypeShotDirector {
  const sceneShotPlan = scenes.map<AvatarExplainerProductTypeShotStep>((scene, sceneIndex) => {
    const preset = getProductTypeShotPreset(productCreativeRoute.productType, scene.type, sceneIndex);
    const timeline = sceneTimeline.find((step) => step.id === scene.id);
    const assemblyStep = sceneAssemblyPlan.find((step) => step.sceneId === scene.id) ?? sceneAssemblyPlan[sceneIndex];

    return {
      sceneId: scene.id,
      sceneType: scene.type,
      sceneIndex,
      sceneStartSeconds: timeline?.startSeconds ?? 0,
      sceneDurationSeconds: timeline?.durationSeconds ?? scene.durationSeconds,
      productType: productCreativeRoute.productType,
      focusCue: scene.headline,
      reason: `${productCreativeRoute.creativeStrategy.visualHookPattern} -> ${assemblyStep?.shotType ?? "scene"} -> ${preset.shotPattern}`,
      ...preset,
    };
  });

  const openingShot = sceneShotPlan[0]?.shotPattern ?? "hero-dominant-fullscreen";

  return {
    directorKind: "product_type_shot_director",
    productType: productCreativeRoute.productType,
    productTypeLabel: productCreativeRoute.productTypeLabel,
    shotSystemId: `${productCreativeRoute.productType}:${openingShot}`,
    openingShot,
    materialDominanceRule: productCreativeRoute.creativeStrategy.sourceAssetPolicy,
    captionDensityRule: "Keep each scene to one visible thought; camera and material motion carry the explanation.",
    sceneShotPlan,
    renderReason: productCreativeRoute.creativeStrategy.templateSelectionReason,
  };
}

function getStrategyStructureRules(productCreativeRoute: ProductCreativeRoute) {
  const productType = productCreativeRoute.productType;

  if (productType === "software_tool") {
    return {
      openingVisualRule: "Show the finished screen or structured result first, then reveal the messy before-state.",
      primaryMaterialRule: "screen-capture-dominant",
      textDensityRule: "Use short action labels and result badges, never paragraph UI explanations.",
      avatarRole: "bottom-right operator guide who points at the transformed result.",
    };
  }

  if (productType === "skincare_beauty") {
    return {
      openingVisualRule: "Let the product occupy the first screen and make the skin-feel promise visible before details.",
      primaryMaterialRule: "dominant-material",
      textDensityRule: "Keep captions low-density; let texture and usage proof do the explaining.",
      avatarRole: "bottom-right friend-style guide who reacts to texture and usage moments.",
    };
  }

  if (productType === "food_beverage") {
    return {
      openingVisualRule: "Open with appetite or texture close-up before nutrition or ingredient proof.",
      primaryMaterialRule: "sensory-closeup-dominant",
      textDensityRule: "Use taste words as short bursts; avoid dense ingredient paragraphs.",
      avatarRole: "bottom-right tasting guide who cues sensory beats.",
    };
  }

  if (productType === "fashion_lifestyle") {
    return {
      openingVisualRule: "Open with the styled result or fit check before fabric and detail proof.",
      primaryMaterialRule: "fit-result-dominant",
      textDensityRule: "Use outfit-save labels and one-line detail notes.",
      avatarRole: "bottom-right stylist guide who points at fit and pairing changes.",
    };
  }

  if (productType === "home_lifestyle") {
    return {
      openingVisualRule: "Open with before-after space contrast, then show the action detail.",
      primaryMaterialRule: "scene-transformation-dominant",
      textDensityRule: "Use room-state labels and one clear save reason.",
      avatarRole: "bottom-right home guide who walks through the transformation.",
    };
  }

  if (productType === "knowledge_service") {
    return {
      openingVisualRule: "Open with the final output preview, then explain who it helps and the steps.",
      primaryMaterialRule: "deliverable-preview-dominant",
      textDensityRule: "Use step cards with minimal captions and one proof line.",
      avatarRole: "bottom-right teacher guide who moves through the method.",
    };
  }

  return {
    openingVisualRule: "Open with a clear product identity shot before benefit and proof.",
    primaryMaterialRule: "dominant-material",
    textDensityRule: "Use one concrete benefit per scene and avoid stacked claims.",
    avatarRole: "bottom-right guide who keeps attention on the product.",
  };
}

function getStrategyStoryboardRole(
  productType: ProductCreativeRoute["productType"],
  sceneType: AvatarExplainerSceneType,
  sceneIndex: number,
) {
  if (sceneType === "hook") {
    if (productType === "software_tool" || productType === "knowledge_service") {
      return "result-demo";
    }

    if (productType === "food_beverage") {
      return "sensory-hook";
    }

    if (productType === "fashion_lifestyle") {
      return "fit-check";
    }

    if (productType === "home_lifestyle") {
      return "before-after";
    }

    return "product-first-hook";
  }

  if (sceneType === "pain-point") {
    return "contrast-turn";
  }

  if (sceneType === "mechanism") {
    return productType === "software_tool" || productType === "knowledge_service" ? "workflow-step" : "macro-proof";
  }

  if (sceneType === "proof") {
    return "proof-stack";
  }

  if (sceneType === "scenario") {
    return productType === "home_lifestyle" ? "scene-transformation" : "usage-moment";
  }

  if (sceneType === "cta") {
    return "save-reason";
  }

  return `story-beat-${sceneIndex + 1}`;
}

function getStrategyMaterialEmphasis(
  productType: ProductCreativeRoute["productType"],
  sceneType: AvatarExplainerSceneType,
) {
  if (sceneType === "hook") {
    if (productType === "software_tool" || productType === "knowledge_service") {
      return "result-screen";
    }

    if (productType === "food_beverage") {
      return "sensory-closeup";
    }

    return "dominant-material";
  }

  if (sceneType === "mechanism" || sceneType === "proof") {
    return "proof-detail";
  }

  if (sceneType === "scenario") {
    return "usage-context";
  }

  if (sceneType === "cta") {
    return "save-card";
  }

  return "supporting-material";
}

function buildStrategyVideoStructure({
  productCreativeRoute,
  scenes,
  sceneAssemblyPlan,
  sceneTimeline,
  selectedChinaCreativePattern,
}: {
  productCreativeRoute: ProductCreativeRoute;
  scenes: AvatarExplainerScene[];
  sceneAssemblyPlan: AvatarExplainerSceneAssemblyStep[];
  sceneTimeline: AvatarExplainerVideo["renderPackage"]["sceneTimeline"];
  selectedChinaCreativePattern: SelectedChinaCreativePattern;
}): AvatarExplainerStrategyVideoStructure {
  const strategy = productCreativeRoute.creativeStrategy;
  const structureRules = getStrategyStructureRules(productCreativeRoute);

  return {
    structureKind: "strategy_video_structure",
    structureId: `${strategy.strategyId}:video-structure`,
    strategyId: strategy.strategyId,
    productType: productCreativeRoute.productType,
    productTypeLabel: productCreativeRoute.productTypeLabel,
    openingVisualRule: structureRules.openingVisualRule,
    rhythmPattern: strategy.videoRhythmPattern,
    primaryMaterialRule: structureRules.primaryMaterialRule,
    textDensityRule: structureRules.textDensityRule,
    avatarRole: structureRules.avatarRole,
    sceneBlueprints: scenes.map((scene, index) => {
      const assemblyStep =
        sceneAssemblyPlan.find((step) => step.sceneId === scene.id) ??
        sceneAssemblyPlan[index] ??
        sceneAssemblyPlan[0] ??
        null;
      const timeline = sceneTimeline.find((step) => step.id === scene.id);
      const storyboardRole = getStrategyStoryboardRole(productCreativeRoute.productType, scene.type, index);
      const materialEmphasis = getStrategyMaterialEmphasis(productCreativeRoute.productType, scene.type);

      return {
        sceneId: scene.id,
        sceneType: scene.type,
        sceneIndex: index,
        startSeconds: timeline?.startSeconds ?? 0,
        durationSeconds: timeline?.durationSeconds ?? scene.durationSeconds,
        storyboardRole,
        materialEmphasis,
        textDensityTarget: getDirectiveTextDensity(scene.type, selectedChinaCreativePattern),
        motionIntent: assemblyStep?.semanticMotion ?? strategy.visualHookPattern,
        focusReason: `${strategy.visualHookPattern} -> ${storyboardRole} -> ${materialEmphasis}`,
      };
    }),
  };
}

function buildTemplateRenderSpec({
  productCreativeRoute,
  videoTemplate,
  scenes,
  materialImageBindings,
  sceneAssemblyPlan,
  sceneTimeline,
  selectedChinaCreativePattern,
  productCreativeAnalysis,
  productTypeShotDirector,
}: {
  productCreativeRoute: ProductCreativeRoute;
  videoTemplate: AvatarExplainerVideo["renderPackage"]["videoTemplate"];
  scenes: AvatarExplainerScene[];
  materialImageBindings: AvatarExplainerMaterialImageBinding[];
  sceneAssemblyPlan: AvatarExplainerSceneAssemblyStep[];
  sceneTimeline: AvatarExplainerVideo["renderPackage"]["sceneTimeline"];
  selectedChinaCreativePattern: SelectedChinaCreativePattern;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  productTypeShotDirector: AvatarExplainerProductTypeShotDirector;
}): AvatarExplainerTemplateRenderSpec {
  const domesticTimelineBeats = [
    selectedChinaCreativePattern.videoTimelinePattern.firstThreeSeconds,
    ...selectedChinaCreativePattern.videoTimelinePattern.middleBeats,
    selectedChinaCreativePattern.videoTimelinePattern.endingBeat,
  ];
  const sceneDirectives = scenes
    .map<AvatarExplainerTemplateSceneDirective | null>((scene, index) => {
      const assemblyStep =
        sceneAssemblyPlan.find((step) => step.sceneId === scene.id) ??
        sceneAssemblyPlan[index] ??
        sceneAssemblyPlan[0] ??
        null;
      const materialBinding =
        materialImageBindings.find(
          (binding) =>
            binding.recipeId === assemblyStep?.materialRecipeId && binding.role === assemblyStep.materialRole,
        ) ??
        chooseMaterialBindingForScene(scene, materialImageBindings) ??
        null;
      const timeline = sceneTimeline.find((step) => step.id === scene.id);

      if (!assemblyStep || !materialBinding) {
        return null;
      }

      const routingGuidance = materialBinding.routingGuidance;
      const variantSceneRule = getVariantSceneRule(videoTemplate.variantProfile, index);

      return {
        sceneId: scene.id,
        sceneType: scene.type,
        sceneIndex: index,
        sceneStartSeconds: timeline?.startSeconds ?? 0,
        sceneDurationSeconds: timeline?.durationSeconds ?? scene.durationSeconds,
        productType: productCreativeRoute.productType,
        productTypeLabel: productCreativeRoute.productTypeLabel,
        templateFamily: videoTemplate.templateFamily,
        visualMode: getSceneVisualMode(videoTemplate.templateFamily, scene.type, index),
        frameComposition: getTemplateFrameComposition(videoTemplate.templateFamily, materialBinding, assemblyStep),
        motionPrimitive: getTemplateMotionPrimitive(
          videoTemplate.templateFamily,
          scene.type,
          materialBinding.role,
          assemblyStep.shotType,
        ),
        transition: getSceneTransition(videoTemplate.templateFamily, scene.type, index),
        materialRole: materialBinding.role,
        materialPublicPath: materialBinding.publicPath,
        templateSlotId: materialBinding.routingGuidance.templateSlotId,
        templateSlotLabel: materialBinding.routingGuidance.templateSlotLabel,
        distributionUse: materialBinding.routingGuidance.distributionUse,
        platformFit: materialBinding.routingGuidance.platformFit,
        textDensity: getDirectiveTextDensity(scene.type, selectedChinaCreativePattern),
        domesticPatternCaseId: selectedChinaCreativePattern.caseId,
        domesticVisualCue: selectedChinaCreativePattern.visualPattern.motionCue,
        domesticTimelineBeat:
          domesticTimelineBeats[index] ?? selectedChinaCreativePattern.videoTimelinePattern.endingBeat,
        domesticSubtitleDensity: selectedChinaCreativePattern.videoTimelinePattern.subtitleDensity,
        templateVariantId: videoTemplate.variantProfile.variantId,
        variantSceneRole: variantSceneRule.sceneRole,
        semanticEffect: variantSceneRule.semanticEffect,
        materialFraming: variantSceneRule.materialFraming,
        focusTarget: scene.headline || assemblyStep.attentionTarget,
        avatarGesture: scene.avatarMotion,
        renderReason: `${routingGuidance.visualRole} -> ${routingGuidance.distributionUse}`,
      };
    })
    .filter((directive): directive is AvatarExplainerTemplateSceneDirective => Boolean(directive));

  return {
    specKind: "template_render_spec",
    productType: productCreativeRoute.productType,
    productTypeLabel: productCreativeRoute.productTypeLabel,
    selectedFor: "douyin_short_video",
    templateId: videoTemplate.id,
    templateLabel: videoTemplate.label,
    templateFamily: videoTemplate.templateFamily,
    templateEvidenceProfile: videoTemplate.evidenceProfile,
    rankingAdaptation: videoTemplate.rankingAdaptation,
    creativeTemplatePlaybook: videoTemplate.evidenceProfile.creativeTemplatePlaybook,
    templateVariantProfile: videoTemplate.variantProfile,
    firstThreeSeconds: videoTemplate.firstThreeSeconds,
    domesticCreativePattern: selectedChinaCreativePattern,
    productCreativeAnalysis,
    creativeStrategy: productCreativeAnalysis.creativeStrategy,
    productTypeShotDirector,
    renderPrinciples: [
      "material-first-frame",
      "semantic-motion-only",
      "low-text-density",
      "avatar-corner-safe-zone",
      "platform-ready-9x16",
      productCreativeAnalysis.creativeStrategy.visualHookPattern,
      productCreativeAnalysis.creativeStrategy.videoRhythmPattern,
      `template-variant:${videoTemplate.variantProfile.variantId}`,
      `shot-system:${productTypeShotDirector.shotSystemId}`,
      productTypeShotDirector.openingShot,
      videoTemplate.variantProfile.openingFrame,
      ...videoTemplate.variantProfile.semanticEffectStack.slice(0, 2),
      `domestic-pattern:${selectedChinaCreativePattern.caseId}`,
      selectedChinaCreativePattern.visualPattern.motionCue,
      selectedChinaCreativePattern.videoTimelinePattern.firstThreeSeconds,
      ...videoTemplate.rankingAdaptation.motionDirectives.slice(0, 2),
      ...videoTemplate.evidenceProfile.creativeTemplatePlaybook.structureSequence,
      ...selectedChinaCreativePattern.complianceGuards.slice(0, 2),
    ],
    sceneDirectives,
    hyperframesHandoff: {
      recommendedRenderer: "hyperframes_html_video",
      targetRatio: "1080x1920",
      usesMaterialImages: materialImageBindings.length > 0,
      usesTtsScript: scenes.some((scene) => Boolean(scene.voiceover)),
      avoidsGenericSlideshow: true,
    },
  };
}

function buildReviewFlags(truth: DerivedProductTruth) {
  const flags: AvatarExplainerReviewFlag[] = [];

  if (!truth.heroBenefit.trim()) {
    flags.push({
      severity: "blocker",
      message: "缺少主卖点，视频钩子无法稳定成立。",
    });
  }

  if (truth.visualAnchors.length === 0) {
    flags.push({
      severity: "warning",
      message: "缺少视觉锚点，视频只能先生成结构，画面仍待补图。",
    });
  }

  if (truth.proofPoints.length === 0) {
    flags.push({
      severity: "warning",
      message: "缺少证据点，证明幕需要降级为待补资料。",
    });
  }

  if (!truth.ctaTarget.trim()) {
    flags.push({
      severity: "blocker",
      message: "缺少 CTA，结尾收束不完整。",
    });
  }

  if (truth.riskClaims.length > 0) {
    flags.push({
      severity: "warning",
      message: `存在待复核表述：${truth.riskClaims.join(" / ")}`,
    });
  }

  return flags;
}

function buildCreativeImportVideoStrategy(truth: DerivedProductTruth) {
  const creativeImportSignals = [
    ...truth.creativeImportSignals,
    ...truth.creativeImportCaseTitles,
  ];
  const joinedSignals = creativeImportSignals.join(" ");
  const importedSignalLabel = uniqueLines(creativeImportSignals, 1)[0] || "导入案例节奏";

  return {
    hasHookCue: /前三秒钩子|前三秒|强钩子/.test(joinedSignals),
    hasTypingCue: /打字机字幕|打字机|短字幕/.test(joinedSignals),
    hasLargeMaterialCue: /大画面素材|素材占画面|主素材/.test(joinedSignals),
    hasCollectCue: /收藏型标题|高收藏|收藏理由|收藏/.test(joinedSignals),
    importedSignalLabel,
    hookDurationSeconds: /前三秒钩子|前三秒|强钩子/.test(joinedSignals) ? 2.4 : 2.8,
  };
}

interface ConsumerViralSceneLabels {
  consumerHookLine: string;
  isSunscreen: boolean;
  isSoftwareTool: boolean;
  usageMomentLabel: string;
  productMechanism: string;
  productMechanismLabel: string;
  targetPersonaLabel: string;
  heroBenefitLabel: string;
  dailyUseLine: string;
  proofLabel: string;
  ctaLine: string;
  ctaLabel: string;
  hasTypingCue: boolean;
  hasLargeMaterialCue: boolean;
  importedSignalLabel: string;
  hookDurationSeconds: number;
  productTypeLabel: string;
  videoTemplateLabel: string;
  domesticVisualCue: string;
  domesticTimelineBeat: string;
  domesticSubtitleDensity: SelectedChinaCreativePattern["videoTimelinePattern"]["subtitleDensity"];
}

function buildConsumerViralScenes(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  videoAsset: AssetOutput | null,
  graphicAsset: AssetOutput | null,
  labels: ConsumerViralSceneLabels,
): AvatarExplainerScene[] {
  const {
    consumerHookLine,
    isSunscreen,
    isSoftwareTool,
    usageMomentLabel,
    productMechanism,
    productMechanismLabel,
    targetPersonaLabel,
    heroBenefitLabel,
    dailyUseLine,
    proofLabel,
    ctaLine,
    ctaLabel,
    hasTypingCue,
    hasLargeMaterialCue,
    importedSignalLabel,
    hookDurationSeconds,
    productTypeLabel,
    videoTemplateLabel,
    domesticVisualCue,
    domesticTimelineBeat,
    domesticSubtitleDensity,
  } = labels;
  const templateSupportLine = `${productTypeLabel}模板：${videoTemplateLabel}`;
  const importedSupportLine = `导入案例节奏：${importedSignalLabel}`;
  const typingInstruction = hasTypingCue ? "打字机标出关键字，" : "";
  const largeMaterialInstruction = hasLargeMaterialCue ? "素材占画面大部分，" : "";
  const domesticMotionInstruction = domesticVisualCue ? `国内模式提示：${domesticVisualCue}，` : "";
  const subtitleInstruction =
    domesticSubtitleDensity === "low" ? "字幕只保留一句短钩子，" : "字幕跟随画面分段出现，";

  return [
    {
      id: "scene-hook",
      type: "hook",
      durationSeconds: hookDurationSeconds,
      headline: "等一下",
      supportLines: uniqueLines([heroBenefitLabel, templateSupportLine, domesticTimelineBeat], 2),
      voiceover: isSunscreen
        ? `等一下，先别划走。怕闷脸的，真的可以先看这支。`
        : isSoftwareTool
          ? `等一下，先别划走。先看它最后能产出什么。`
        : `等一下，先别划走。${consumerHookLine}。`,
      visualInstruction: `${domesticMotionInstruction}${largeMaterialInstruction}${typingInstruction}${subtitleInstruction}产品主图快速推近，右下角讲解员入场，画面只留一个强钩子。`,
      assetRefs: buildSceneAssetRefs(truth.visualAnchors, graphicAsset, 2),
      subtitle: consumerHookLine,
      avatarMotion: "enter",
    },
    {
      id: "scene-pain-point",
      type: "pain-point",
      durationSeconds: 3.4,
      headline: isSoftwareTool ? "最怕资料散" : "我最怕这个",
      supportLines: uniqueLines([usageMomentLabel, importedSupportLine], 2),
      voiceover: isSunscreen
        ? "我最怕那种，一上脸就闷。中午补涂的时候，还黏手。"
        : isSoftwareTool
          ? "产品官网、截图、说明文档和用户反馈散在一起，最容易卡在不知道先发什么。"
        : `我会先看它，能不能真的解决${usageMomentLabel}。`,
      visualInstruction: `${typingInstruction}${subtitleInstruction}用真实使用困扰做快切，字幕只出现三个短词，不堆长句。`,
      assetRefs: buildSceneAssetRefs([...truth.usageMoments, ...truth.visualAnchors], videoAsset, 2),
      subtitle: isSunscreen ? "怕厚、怕白、怕黏" : usageMomentLabel,
      avatarMotion: "talk",
    },
    {
      id: "scene-mechanism",
      type: "mechanism",
      durationSeconds: 3.7,
      headline: isSoftwareTool ? "看素材包" : "先看肤感",
      supportLines: [productMechanismLabel],
      voiceover: isSunscreen
        ? `这支我会先看肤感。${productMechanismLabel}，日常才会想继续涂。`
        : isSoftwareTool
          ? `核心不是多写几句文案，而是把产品资料变成平台能直接用的素材包。`
        : `核心看这个细节：${productMechanismLabel}，别只看包装。`,
      visualInstruction: isSoftwareTool
        ? `${largeMaterialInstruction}结果页、素材包、发布结果轮流压到画面中心，讲解员做指向动作。`
        : `${largeMaterialInstruction}质地、瓶身、核心卖点轮流压到画面中心，讲解员做指向动作。`,
      assetRefs: buildSceneAssetRefs([productMechanism, ...truth.visualAnchors], graphicAsset, 2),
      subtitle: productMechanismLabel,
      avatarMotion: "emphasize",
    },
    {
      id: "scene-proof",
      type: "proof",
      durationSeconds: 3.7,
      headline: isSoftwareTool ? "别只看功能" : "别只看参数",
      supportLines: uniqueLines([proofLabel, productMechanismLabel], 2),
      voiceover: isSunscreen
        ? "别只看参数。看上脸，看补涂，也看自己愿不愿意天天用。"
        : isSoftwareTool
          ? "别只看功能清单。要看它能不能把产品亮点、图文、视频和发布结果串起来。"
        : "别只看参数。看细节，看场景，也看自己会不会持续用。",
      visualInstruction: `${typingInstruction}用对比卡和证明素材做左右反差，避免大段解释。`,
      assetRefs: buildSceneAssetRefs(truth.proofPoints, videoAsset, 2),
      subtitle: proofLabel,
      avatarMotion: "emphasize",
    },
    {
      id: "scene-scenario",
      type: "scenario",
      durationSeconds: 3.7,
      headline: isSoftwareTool ? "放进发布流程" : "放进一天里",
      supportLines: uniqueLines([targetPersonaLabel, dailyUseLine], 2),
      voiceover: isSunscreen
        ? "通勤、户外、妆前，都能放进一天的节奏里。"
        : isSoftwareTool
          ? "放到真实发布流程里看，才知道它是不是能帮你少猜一步。"
        : `放到${dailyUseLine}这些场景里看，会更接近真实体验。`,
      visualInstruction: `${largeMaterialInstruction}生活场景和产品细节交替出现，节奏比说明文更快。`,
      assetRefs: buildSceneAssetRefs(truth.visualAnchors, graphicAsset, 2),
      subtitle: dailyUseLine,
      avatarMotion: "talk",
    },
    {
      id: "scene-cta",
      type: "cta",
      durationSeconds: 3.2,
      headline: "先收藏",
      supportLines: uniqueLines([project.name, heroBenefitLabel, templateSupportLine], 2),
      voiceover: isSunscreen
        ? `如果你也怕闷脸，先收藏。下次选防晒，拿它做个对比。`
        : isSoftwareTool
          ? `如果你也在做产品冷启动，可以先收藏。下次上新前，直接用资料生成素材包。`
        : `如果你也需要${heroBenefitLabel}，可以先${ctaLabel}，再慢慢对比。`,
      visualInstruction: "产品主图回到中心，讲解员收尾，CTA 像真实短视频收藏提醒。",
      assetRefs: buildSceneAssetRefs([ctaLine, ...truth.visualAnchors], graphicAsset, 2),
      subtitle: ctaLabel,
      avatarMotion: "close",
    },
  ];
}

function humanizeTtsLine(value: string) {
  return value
    .replace(/。/g, "。\n")
    .replace(/！/g, "！\n")
    .replace(/？/g, "？\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function buildNarrationPerformancePreset(
  scene: AvatarExplainerScene,
): Pick<
  AvatarExplainerNarrationPerformanceStep,
  "emotionCue" | "pace" | "pauseAfterMs" | "pitchShift" | "voiceDirection"
> {
  if (scene.type === "hook") {
    return {
      emotionCue: "surprise",
      pace: "fast_hook",
      pauseAfterMs: 120,
      pitchShift: 0.04,
      voiceDirection: "开头像刷到好东西时立刻提醒朋友，语气轻快、有一点惊喜，但不要喊叫。",
    };
  }

  if (scene.type === "pain-point") {
    return {
      emotionCue: "light_complaint",
      pace: "conversational",
      pauseAfterMs: 180,
      pitchShift: -0.01,
      voiceDirection: "像轻轻吐槽一个常见困扰，语气贴近生活，让用户觉得这就是自己的场景。",
    };
  }

  if (scene.type === "mechanism") {
    return {
      emotionCue: "trust",
      pace: "emphasis",
      pauseAfterMs: 160,
      pitchShift: 0.02,
      voiceDirection: "解释卖点时稍微放慢并上扬关键词，像把好用的原因讲清楚。",
    };
  }

  if (scene.type === "proof") {
    return {
      emotionCue: "soft_proof",
      pace: "slow_proof",
      pauseAfterMs: 220,
      pitchShift: -0.02,
      voiceDirection: "证明段不要像广告背书，要像真实使用后的补一句重点，稳一点、可信一点。",
    };
  }

  if (scene.type === "cta") {
    return {
      emotionCue: "friendly_save",
      pace: "warm_close",
      pauseAfterMs: 260,
      pitchShift: 0.03,
      voiceDirection: "结尾像朋友式提醒收藏或下次对比，轻快收住，不要强销售。",
    };
  }

  return {
    emotionCue: "trust",
    pace: "conversational",
    pauseAfterMs: 180,
    pitchShift: 0,
    voiceDirection: "场景段保持自然聊天感，跟随画面变化轻轻推进，不要机械朗读。",
  };
}

function buildNarrationPerformancePlan(scenes: AvatarExplainerScene[]): AvatarExplainerNarrationPerformanceStep[] {
  let sceneStartSeconds = 0;

  return scenes.map((scene, sceneIndex) => {
    const preset = buildNarrationPerformancePreset(scene);
    const step: AvatarExplainerNarrationPerformanceStep = {
      sceneId: scene.id,
      sceneType: scene.type,
      sceneIndex,
      sceneStartSeconds: Number(sceneStartSeconds.toFixed(2)),
      sceneDurationSeconds: scene.durationSeconds,
      avatarGesture: scene.avatarMotion,
      humanizedLine: humanizeTtsLine(scene.voiceover),
      ...preset,
    };

    sceneStartSeconds += scene.durationSeconds;

    return step;
  });
}

function buildVoicePerformancePrompt(narrationPerformancePlan: AvatarExplainerNarrationPerformanceStep[]) {
  return narrationPerformancePlan
    .map(
      (step) =>
        `${step.sceneIndex + 1}. ${step.emotionCue}/${step.pace}: ${step.voiceDirection} Pause ${step.pauseAfterMs}ms, pitch ${step.pitchShift >= 0 ? "+" : ""}${step.pitchShift}.`,
    )
    .join("\n");
}

function buildProductionAudio(
  project: FirstSliceProject,
  scenes: AvatarExplainerScene[],
): AvatarExplainerProductionAudio {
  const narrationPerformancePlan = buildNarrationPerformancePlan(scenes);
  const humanizedTtsScript = narrationPerformancePlan.map((step) => step.humanizedLine);

  return {
    provider: "volcengine-doubao",
    providerLabel: "豆包拟人口播",
    status: "ready-to-generate",
    voiceLabel: "灿灿",
    voiceType: "BV700_streaming",
    emotion: "happy",
    language: "cn",
    encoding: "mp3",
    sampleRateHz: 24000,
    speedRatio: 1.04,
    volumeRatio: 1,
    pitchRatio: 1,
    sourceField: "renderPackage.productionAudio.humanizedTtsScript",
    textByteLimit: 1200,
    scriptId: `${project.id}-avatar-narration-v2`,
    segmentCount: scenes.length,
    humanizedTtsScript,
    narrationPerformancePlan,
    voiceActingDirection:
      "像真人种草博主在和朋友分享：开头要有惊喜感，痛点处像轻微吐槽，卖点处语调明显上扬，结尾轻快催收藏；句尾自然停顿，不要新闻播报腔。",
    voicePerformancePrompt: buildVoicePerformancePrompt(narrationPerformancePlan),
    silenceDurationMs: 180,
    previewFallback: "browser-speech-synthesis",
    assetPath: null,
    envKeys: [
      "VOLCENGINE_TTS_APP_ID",
      "VOLCENGINE_TTS_ACCESS_TOKEN",
      "VOLCENGINE_TTS_CLUSTER",
      "VOLCENGINE_TTS_VOICE_TYPE",
    ],
    generationNote: "正式发布前使用豆包 TTS 生成 MP3 口播；浏览器 speechSynthesis 只作为低成本试听兜底。",
  };
}

export function buildAvatarExplainerVideo(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
): AvatarExplainerVideo {
  const videoAsset = getVideoAsset(project);
  const graphicAsset = getGraphicAsset(project);
  const creativeImportVideoStrategy = buildCreativeImportVideoStrategy(truth);
  const productCreativeAnalysis = buildProductCreativeAiAnalysis(project, truth);
  const productCreativeAnalysisTrace = buildProductCreativeAnalysisTrace(productCreativeAnalysis);
  const productCreativeRoute = productCreativeAnalysis.route;
  const productMaterialGenerationPlan = buildProductMaterialGenerationPlan(project, truth);
  const selectedChinaCreativePattern = selectChinaCreativePattern(truth, "douyin");
  const selectedVideoTemplate = productCreativeRoute.douyinVideoTemplate;
  const materialImageBindings = buildMaterialImageBindings(
    project,
    productCreativeRoute,
    selectedVideoTemplate,
    productCreativeAnalysisTrace,
  );
  const materialGenerationReadiness = buildMaterialGenerationReadiness(materialImageBindings);
  const videoTemplate = {
    id: selectedVideoTemplate.id,
    label: selectedVideoTemplate.label,
    templateFamily: getTemplateFamily(selectedVideoTemplate),
    evidenceProfile: selectedVideoTemplate.evidenceProfile,
    templateEvidenceProfile: selectedVideoTemplate.evidenceProfile,
    rankingAdaptation: selectedVideoTemplate.rankingAdaptation,
    creativeTemplatePlaybook: selectedVideoTemplate.evidenceProfile.creativeTemplatePlaybook,
    variantProfile: selectedVideoTemplate.variantProfile,
    firstThreeSeconds: selectedVideoTemplate.firstThreeSeconds,
    motionGrammar: selectedVideoTemplate.motionGrammar,
    whyItFits: selectedVideoTemplate.whyItFits,
    materialSlots: selectedVideoTemplate.materialSlots,
  };
  const sourceHookLine = buildHookLine(project, truth, videoAsset);
  const consumerHookLine = buildConsumerHookLine(sourceHookLine, truth);
  const isSunscreen =
    productCreativeRoute.productType === "skincare_beauty" || isSunscreenProduct(sourceHookLine, truth);
  const isSoftwareTool = productCreativeRoute.productType === "software_tool";
  const productMechanism =
    truth.ingredientAnchors[0] || truth.supportingBenefits[0] || truth.heroBenefit;
  const usageMoment = truth.usageMoments[0] || `${truth.targetPersona}想更快看懂产品价值`;
  const usageMomentLabel = compactVideoLabel(usageMoment, "通勤补涂", 10);
  const productMechanismLabel = compactVideoLabel(productMechanism, "轻薄成膜", 10);
  const targetPersonaLabel = compactVideoLabel(truth.targetPersona, "怕闷脸人群", 10);
  const heroBenefitLabel = compactVideoLabel(truth.heroBenefit, "清爽高倍", 10);
  const dailyUseLine =
    uniqueLines(truth.usageMoments.map((moment) => compactVideoLabel(moment, usageMomentLabel, 8)), 2).join(
      " / ",
    ) || usageMomentLabel;
  const proofLine = uniqueLines(truth.proofPoints, 1)[0] || productMechanism;
  const proofLabel = compactVideoLabel(proofLine, "看上脸肤感", 10);
  const ctaLine = truth.ctaTarget || `了解${project.name}`;
  const ctaLabel = compactVideoLabel(ctaLine, "先收藏", 8);
  const domesticVisualCue = selectedChinaCreativePattern.visualPattern.motionCue;
  const domesticCueCorpus = [
    selectedChinaCreativePattern.visualPattern.coverLayout,
    selectedChinaCreativePattern.visualPattern.productRatio,
    selectedChinaCreativePattern.visualPattern.motionCue,
    selectedChinaCreativePattern.videoTimelinePattern.firstThreeSeconds,
    ...selectedChinaCreativePattern.videoTimelinePattern.middleBeats,
  ].join(" ");
  const hasDomesticLargeMaterialCue = /大画面|占画面|主素材|60%|65%/.test(domesticCueCorpus);
  const hasDomesticTypingCue = /打字机|短字幕|字幕/.test(domesticCueCorpus);

  const activeScenes = buildConsumerViralScenes(project, truth, videoAsset, graphicAsset, {
    consumerHookLine,
    isSunscreen,
    isSoftwareTool,
    usageMomentLabel,
    productMechanism,
    productMechanismLabel,
    targetPersonaLabel,
    heroBenefitLabel,
    dailyUseLine,
    proofLabel,
    ctaLine,
    ctaLabel,
    hasTypingCue: creativeImportVideoStrategy.hasTypingCue || hasDomesticTypingCue,
    hasLargeMaterialCue: creativeImportVideoStrategy.hasLargeMaterialCue || hasDomesticLargeMaterialCue,
    importedSignalLabel: creativeImportVideoStrategy.importedSignalLabel,
    hookDurationSeconds: creativeImportVideoStrategy.hookDurationSeconds,
    productTypeLabel: productCreativeRoute.productTypeLabel,
    videoTemplateLabel: productCreativeRoute.douyinVideoTemplate.label,
    domesticVisualCue,
    domesticTimelineBeat: selectedChinaCreativePattern.videoTimelinePattern.firstThreeSeconds,
    domesticSubtitleDensity: selectedChinaCreativePattern.videoTimelinePattern.subtitleDensity,
  });

  const sceneTimeline = activeScenes.reduce<
    {
      id: string;
      startSeconds: number;
      durationSeconds: number;
    }[]
  >((timeline, scene) => {
    const startSeconds =
      timeline.length === 0
        ? 0
        : timeline[timeline.length - 1].startSeconds + timeline[timeline.length - 1].durationSeconds;

    timeline.push({
      id: scene.id,
      startSeconds,
      durationSeconds: scene.durationSeconds,
    });

    return timeline;
  }, []);

  const durationSeconds = sceneTimeline.reduce((total, scene) => total + scene.durationSeconds, 0);
  const visualAssetBindings = activeScenes.flatMap((scene) =>
    scene.assetRefs.map((assetRef) => ({
      sceneId: scene.id,
      assetRef,
      reason: scene.visualInstruction,
    })),
  );
  const reviewFlags = buildReviewFlags(truth);
  const previewTitle = `${project.name} 终端用户短视频预览`;
  const previewPath = `/projects/${project.id}/video-preview`;
  const productionAudio = buildProductionAudio(project, activeScenes);
  const sceneAssemblyPlan = buildSceneAssemblyPlan({
    materialImageBindings,
    scenes: activeScenes,
    videoTemplate,
  });
  const productTypeShotDirector = buildProductTypeShotDirector({
    productCreativeRoute,
    scenes: activeScenes,
    sceneAssemblyPlan,
    sceneTimeline,
  });
  const templateRenderSpec = buildTemplateRenderSpec({
    productCreativeRoute,
    videoTemplate,
    scenes: activeScenes,
    materialImageBindings,
    sceneAssemblyPlan,
    sceneTimeline,
    selectedChinaCreativePattern,
    productCreativeAnalysis: productCreativeAnalysisTrace,
    productTypeShotDirector,
  });
  const strategyVideoStructure = buildStrategyVideoStructure({
    productCreativeRoute,
    scenes: activeScenes,
    sceneAssemblyPlan,
    sceneTimeline,
    selectedChinaCreativePattern,
  });

  const avatarCue: AvatarExplainerVideo["avatarCue"] = {
    characterId: "female-creator-guide-v1",
    anchor: "bottom-right",
    voiceStyle: "clear-friendly",
    motionStyle: "light-breathe-talk",
  };

  const compositionHtml = buildAvatarExplainerCompositionHtml(
    project.name,
    truth,
    {
      videoTitle: `${project.name} 口播种草短视频`,
      hookLine: consumerHookLine,
      durationSeconds,
      voiceoverScript: activeScenes.map((scene) => scene.voiceover).join("\n"),
      subtitleLines: activeScenes.map((scene) => scene.subtitle),
      avatarCue,
      visualAssetBindings,
      reviewFlags,
      renderPackage: {
        compositionId: "avatar-explainer-vertical-v1",
        targetRatio: "1080x1920",
        durationSeconds,
        avatarAssetRef: "female-creator-guide-v1",
        previewTitle,
        previewPath,
        compositionHtml: "",
        ttsScript: activeScenes.map((scene) => scene.voiceover),
        subtitleTrack: activeScenes.map((scene) => scene.subtitle),
        productionAudio,
        videoTemplate,
        materialImageBindings,
        materialGenerationReadiness,
        sceneAssemblyPlan,
        domesticCreativePattern: selectedChinaCreativePattern,
        productCreativeAnalysis: buildProductCreativeAnalysisTrace(productCreativeAnalysis),
        creativeStrategy: productCreativeAnalysisTrace.creativeStrategy,
        strategyVideoStructure,
        productTypeShotDirector,
        materialRecoveryPlan: productMaterialGenerationPlan.materialRecoveryPlan,
        templateRenderSpec,
        sceneTimeline,
      },
      scenes: activeScenes,
    },
    productCreativeRoute,
  );

  return {
    videoTitle: `${project.name} 口播种草短视频`,
    hookLine: consumerHookLine,
    durationSeconds,
    voiceoverScript: activeScenes.map((scene) => scene.voiceover).join("\n"),
    subtitleLines: activeScenes.map((scene) => scene.subtitle),
    avatarCue,
    visualAssetBindings,
    reviewFlags,
    renderPackage: {
      compositionId: "avatar-explainer-vertical-v1",
      targetRatio: "1080x1920",
      durationSeconds,
      avatarAssetRef: "female-creator-guide-v1",
      previewTitle,
      previewPath,
      compositionHtml,
      ttsScript: activeScenes.map((scene) => scene.voiceover),
      subtitleTrack: activeScenes.map((scene) => scene.subtitle),
      productionAudio,
      videoTemplate,
      materialImageBindings,
      materialGenerationReadiness,
      sceneAssemblyPlan,
      domesticCreativePattern: selectedChinaCreativePattern,
      productCreativeAnalysis: buildProductCreativeAnalysisTrace(productCreativeAnalysis),
      creativeStrategy: productCreativeRoute.creativeStrategy,
      strategyVideoStructure,
      productTypeShotDirector,
      materialRecoveryPlan: productMaterialGenerationPlan.materialRecoveryPlan,
      templateRenderSpec,
      sceneTimeline,
    },
    scenes: activeScenes,
  };
}
