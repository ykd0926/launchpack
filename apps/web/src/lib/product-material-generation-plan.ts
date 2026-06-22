import { existsSync } from "node:fs";
import path from "node:path";

import type { DerivedProductTruth } from "./derived-product-truth";
import type { FirstSliceProject, SourceItem } from "./first-slice-project";
import {
  buildProductCreativeAiAnalysis,
  buildProductCreativeAnalysisTrace,
  type ProductCreativeAnalysisTrace,
} from "./product-creative-ai-analysis";
import {
  normalizeSoftwareCustomerMaterialText,
  type ProductCreativeRoute,
  type ProductMaterialRecipe,
  type ProductVideoTemplateMaterialSlot,
} from "./product-creative-router";

export type ProductMaterialImageStatus = "ready_to_generate" | "needs_source_image" | "generated";

export type ProductMaterialRecoveryReasonCode =
  | "generated"
  | "analysis_trace_missing_or_mismatch"
  | "stale_or_incompatible_manifest"
  | "ready_to_generate"
  | "needs_source_image";

export interface ProductMaterialRecoveryItem {
  recipeId: string;
  label: string;
  status: ProductMaterialImageStatus;
  reasonCode: ProductMaterialRecoveryReasonCode;
  reasonLabel: string;
  actionLabel: string;
  expectedPublicPath: string;
  existingGeneratedFilePresent: boolean;
  manifestAttached: boolean;
  productType: string;
  videoTemplateFamily: string;
  strategyId: string;
  analysisStrategyId: string;
}

export interface ProductMaterialRecoveryPlan {
  planKind: "product_material_recovery_plan";
  pendingCount: number;
  pendingRecipeIds: string[];
  generatedReadyCount: number;
  readyToGenerateCount: number;
  needsSourceImageCount: number;
  staleAnalysisTraceCount: number;
  recoveryItems: ProductMaterialRecoveryItem[];
  nextAction: string;
}

export interface ProductMaterialSourceHint {
  id: string;
  label: string;
  kind: "uploaded_file" | "source_url" | "screenshot_candidate" | "compiled_truth";
  value: string;
  usage: string;
}

export interface ProductMaterialReferenceImage {
  id: string;
  label: string;
  publicPath: string;
  localPath: string;
  role: "hero_reference" | "detail_reference" | "usage_reference" | "uploaded_reference";
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  usableForImageEdit: boolean;
  reason: string;
}

export interface VideoReadyMaterialSpec {
  shotType:
    | "full_screen_hero"
    | "macro_detail_focus"
    | "lifestyle_usage_scene"
    | "before_after_comparison"
    | "proof_stack_card";
  cameraFraming: string;
  safeZone: string;
  textOverlayPolicy: string;
  imageTextPolicy: string;
  editCue: string;
  qualityBar: string[];
  templateSlot: {
    id: string;
    label: string;
    scenePurpose: string;
    motionUse: string;
  } | null;
}

export interface ProductMaterialRoutingGuidance {
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  templateFamily: string;
  templateSlotId: string | null;
  templateSlotLabel: string | null;
  templateMoment: string;
  platformFit: string;
  distributionUse: string;
  sourceImageUse: string;
  visualRole: string;
}

export interface ProductMaterialVisualSystem {
  productType: ProductCreativeRoute["productType"];
  productTypeLabel: string;
  visualSystemId: string;
  shotLanguage: string;
  compositionCue: string;
  paletteCue: string;
  sourceImagePolicy: string;
  outputObjectFocus: string;
  negativePromptRules: string[];
}

export interface ProductMaterialGeneratedAssetManifest {
  manifestKind: "product_material_image_generation_manifest";
  manifestVersion: 1;
  projectId: string;
  recipeId: string;
  label: string;
  publicPath: string;
  manifestPublicPath: string;
  model: string;
  requestedSize: "1024x1024" | "1024x1536";
  targetAspectRatio: ProductMaterialRecipe["targetAspectRatio"];
  generationMode: "reference_image_edit" | "text_to_image";
  generatedAt: string;
  requestId: string | null;
  materialVisualSystem: ProductMaterialVisualSystem;
  creativeStrategy: ProductCreativeRoute["creativeStrategy"];
  routingGuidance: ProductMaterialRoutingGuidance;
  videoShotSpec: VideoReadyMaterialSpec;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  referenceImages: ProductMaterialReferenceImage[];
  sourceImageUse: string;
  visualRole: string;
}

export interface ProductMaterialBuiltInImagegenPackage {
  packageKind: "codex_built_in_imagegen_registration_package";
  generator: "codex-built-in-imagegen";
  projectId: string;
  recipeId: string;
  label: string;
  prompt: string;
  requestedSize: ProductMaterialGeneratedAssetManifest["requestedSize"];
  targetAspectRatio: ProductMaterialRecipe["targetAspectRatio"];
  sourcePathPlaceholder: string;
  targetPublicPath: string;
  manifestPublicPath: string;
  registerCommand: string;
  acceptanceChecklist: string[];
  workflowSteps: string[];
}

export function isGeneratedAssetManifestCompatible(
  manifest: ProductMaterialGeneratedAssetManifest | null | undefined,
  expected: {
    projectId: string;
    recipeId: string;
    requestedSize: ProductMaterialGeneratedAssetManifest["requestedSize"];
    targetAspectRatio: ProductMaterialGeneratedAssetManifest["targetAspectRatio"];
    generationMode: ProductMaterialGeneratedAssetManifest["generationMode"];
    materialVisualSystem: ProductMaterialVisualSystem;
    creativeStrategy: ProductCreativeRoute["creativeStrategy"];
    routingGuidance: ProductMaterialRoutingGuidance;
    videoShotSpec: VideoReadyMaterialSpec;
    productCreativeAnalysis: ProductCreativeAnalysisTrace;
    referenceImages?: ProductMaterialReferenceImage[];
  },
) {
  const manifestStrategyId =
    manifest?.creativeStrategy?.strategyId ?? manifest?.productCreativeAnalysis?.creativeStrategy?.strategyId ?? null;
  const strategyCompatible = manifestStrategyId ? manifestStrategyId === expected.creativeStrategy.strategyId : true;
  const referenceImagesCompatible =
    !expected.referenceImages?.length ||
    expected.referenceImages.every((expectedReference) =>
      (manifest?.referenceImages ?? []).some((manifestReference) =>
        isReferenceImageCompatible(manifestReference, expectedReference),
      ),
    );

  return Boolean(
    manifest &&
      manifest.manifestKind === "product_material_image_generation_manifest" &&
      manifest.projectId === expected.projectId &&
      manifest.recipeId === expected.recipeId &&
      manifest.requestedSize === expected.requestedSize &&
      manifest.targetAspectRatio === expected.targetAspectRatio &&
      manifest.generationMode === expected.generationMode &&
      manifest.materialVisualSystem.visualSystemId === expected.materialVisualSystem.visualSystemId &&
      manifest.materialVisualSystem.productType === expected.materialVisualSystem.productType &&
      strategyCompatible &&
      manifest.routingGuidance.templateFamily === expected.routingGuidance.templateFamily &&
      manifest.routingGuidance.templateSlotId === expected.routingGuidance.templateSlotId &&
      manifest.videoShotSpec.shotType === expected.videoShotSpec.shotType &&
      manifest.videoShotSpec.imageTextPolicy === expected.videoShotSpec.imageTextPolicy &&
      manifest.productCreativeAnalysis?.analysisKind === expected.productCreativeAnalysis.analysisKind &&
      manifest.productCreativeAnalysis?.productType === expected.productCreativeAnalysis.productType &&
      manifest.productCreativeAnalysis?.videoTemplateFamily === expected.productCreativeAnalysis.videoTemplateFamily &&
      referenceImagesCompatible,
  );
}

function normalizeReferencePath(value?: string) {
  return value?.replace(/\\/g, "/").toLowerCase() ?? "";
}

function isReferenceImageCompatible(
  manifestReference: ProductMaterialReferenceImage,
  expectedReference: ProductMaterialReferenceImage,
) {
  const expectedLocalPath = normalizeReferencePath(expectedReference.localPath);
  const manifestLocalPath = normalizeReferencePath(manifestReference.localPath);
  const expectedPublicPath = normalizeReferencePath(expectedReference.publicPath);
  const manifestPublicPath = normalizeReferencePath(manifestReference.publicPath);

  if (expectedLocalPath && manifestLocalPath && expectedLocalPath === manifestLocalPath) {
    return true;
  }

  if (expectedPublicPath && manifestPublicPath && expectedPublicPath === manifestPublicPath) {
    return true;
  }

  return Boolean(expectedReference.id && expectedReference.id === manifestReference.id);
}

function getMaterialRecoveryReason({
  generatedPublicPath,
  existingGeneratedFilePresent,
  manifest,
  hasRealImageHint,
  expectedAnalysis,
}: {
  generatedPublicPath: string | null;
  existingGeneratedFilePresent: boolean;
  manifest: ProductMaterialGeneratedAssetManifest | null;
  hasRealImageHint: boolean;
  expectedAnalysis: ProductCreativeAnalysisTrace;
}): {
  reasonCode: ProductMaterialRecoveryReasonCode;
  reasonLabel: string;
} {
  if (generatedPublicPath) {
    return {
      reasonCode: "generated",
      reasonLabel: "已生成且 manifest 与当前产品分析匹配。",
    };
  }

  const manifestTraceMissingOrMismatched =
    existingGeneratedFilePresent &&
    (!manifest?.productCreativeAnalysis ||
      manifest.productCreativeAnalysis.analysisKind !== expectedAnalysis.analysisKind ||
      manifest.productCreativeAnalysis.productType !== expectedAnalysis.productType ||
      manifest.productCreativeAnalysis.videoTemplateFamily !== expectedAnalysis.videoTemplateFamily);

  if (manifestTraceMissingOrMismatched) {
    return {
      reasonCode: "analysis_trace_missing_or_mismatch",
      reasonLabel: "已有生成图缺少或不匹配当前产品类型分析 trace，需要按当前类型重新生成。",
    };
  }

  if (existingGeneratedFilePresent || manifest) {
    return {
      reasonCode: "stale_or_incompatible_manifest",
      reasonLabel: "已有生成图或 manifest 与当前素材配方不兼容，需要重新生成。",
    };
  }

  if (!hasRealImageHint) {
    return {
      reasonCode: "needs_source_image",
      reasonLabel: "缺少可参考的商品图、截图或产品素材，需要先补资料。",
    };
  }

  return {
    reasonCode: "ready_to_generate",
    reasonLabel: "资料已足够，可按当前产品类型和模板生成素材图。",
  };
}

function buildMaterialRecoveryPlan(candidates: ProductMaterialImageCandidate[]): ProductMaterialRecoveryPlan {
  const recoveryItems = candidates.map<ProductMaterialRecoveryItem>((candidate) => ({
    recipeId: candidate.recipeId,
    label: candidate.label,
    status: candidate.status,
    reasonCode: candidate.materialRecoveryReason,
    reasonLabel: candidate.materialRecoveryReasonLabel,
    actionLabel:
      candidate.materialRecoveryReason === "needs_source_image"
        ? "补充产品图或截图"
        : candidate.materialRecoveryReason === "generated"
          ? "已可用于视频模板"
          : "重新生成这张素材",
    expectedPublicPath: candidate.expectedPublicPath,
    existingGeneratedFilePresent: candidate.existingGeneratedFilePresent,
    manifestAttached: Boolean(candidate.generatedAssetManifest),
    productType: candidate.productCreativeAnalysis.productType,
    videoTemplateFamily: candidate.productCreativeAnalysis.videoTemplateFamily,
    strategyId: candidate.creativeStrategy.strategyId,
    analysisStrategyId: candidate.productCreativeAnalysis.creativeStrategy.strategyId,
  }));
  const pendingItems = recoveryItems.filter((item) => item.reasonCode !== "generated");
  const generatedReadyCount = recoveryItems.length - pendingItems.length;
  const readyToGenerateCount = pendingItems.filter((item) => item.reasonCode === "ready_to_generate").length;
  const needsSourceImageCount = pendingItems.filter((item) => item.reasonCode === "needs_source_image").length;
  const staleAnalysisTraceCount = pendingItems.filter(
    (item) => item.reasonCode === "analysis_trace_missing_or_mismatch",
  ).length;
  const nextAction =
    needsSourceImageCount > 0
      ? "先补充缺少的产品图或截图，再生成剩余素材。"
      : pendingItems.length > 0
        ? "按当前产品类型分析重新生成待处理素材图。"
        : "素材图已与当前产品类型分析匹配，可进入视频渲染。";

  return {
    planKind: "product_material_recovery_plan",
    pendingCount: pendingItems.length,
    pendingRecipeIds: pendingItems.map((item) => item.recipeId),
    generatedReadyCount,
    readyToGenerateCount,
    needsSourceImageCount,
    staleAnalysisTraceCount,
    recoveryItems,
    nextAction,
  };
}

export interface ProductMaterialImageCandidate {
  id: string;
  recipeId: string;
  label: string;
  targetPlatform: ProductMaterialRecipe["targetPlatform"];
  outputObject: ProductMaterialRecipe["outputObject"];
  targetAspectRatio: ProductMaterialRecipe["targetAspectRatio"];
  requestedSize: "1024x1024" | "1024x1536";
  sourceImageUse: string;
  visualRole: string;
  requiredInputs: string[];
  sourceHints: ProductMaterialSourceHint[];
  referenceImages: ProductMaterialReferenceImage[];
  generationMode: "reference_image_edit" | "text_to_image";
  routingGuidance: ProductMaterialRoutingGuidance;
  materialVisualSystem: ProductMaterialVisualSystem;
  creativeStrategy: ProductCreativeRoute["creativeStrategy"];
  videoShotSpec: VideoReadyMaterialSpec;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  prompt: string;
  safetyBoundary: string;
  status: ProductMaterialImageStatus;
  expectedPublicPath: string;
  existingGeneratedFilePresent: boolean;
  materialRecoveryReason: ProductMaterialRecoveryReasonCode;
  materialRecoveryReasonLabel: string;
  builtInImagegenPackage: ProductMaterialBuiltInImagegenPackage;
  generatedPublicPath?: string | null;
  generatedAssetManifest?: ProductMaterialGeneratedAssetManifest | null;
}

export interface ProductMaterialGenerationPlan {
  projectId: string;
  productName: string;
  creativeRoute: ProductCreativeRoute;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  materialRecoveryPlan: ProductMaterialRecoveryPlan;
  generatorPreference: {
    primary: "built_in_image_generation";
    fallback: "openai_image_api";
    fallbackModel: string;
    note: string;
  };
  candidates: ProductMaterialImageCandidate[];
}

function toSafePathSegment(value: string) {
  return value
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function formatRoutingSentence(value: string) {
  const trimmed = value.trim();
  return trimmed.replace(/[。.!！?？]+$/u, "") || trimmed;
}

export function normalizeOpenAiImageModel(value?: string | null) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return "gpt-image-2";
  }

  if (trimmed === "image-2") {
    return "gpt-image-2";
  }

  return trimmed;
}

function getRequestedSize(recipe: ProductMaterialRecipe): ProductMaterialImageCandidate["requestedSize"] {
  if (recipe.targetAspectRatio === "1:1") {
    return "1024x1024";
  }

  return "1024x1536";
}

export function getProductMaterialGenerationMode(
  project: FirstSliceProject,
  recipe: ProductMaterialRecipe,
  productType?: ProductCreativeRoute["productType"],
): ProductMaterialImageCandidate["generationMode"] {
  return buildProductMaterialReferenceImages(project, recipe, productType).some((reference) => reference.usableForImageEdit)
    ? "reference_image_edit"
    : "text_to_image";
}

function getMimeType(filePath: string): ProductMaterialReferenceImage["mimeType"] | null {
  const extension = path.extname(filePath).toLowerCase();

  if (extension === ".png") {
    return "image/png";
  }

  if (extension === ".jpg" || extension === ".jpeg") {
    return "image/jpeg";
  }

  if (extension === ".webp") {
    return "image/webp";
  }

  return null;
}

function resolveWorkspaceFilePath(value: string) {
  if (!value) {
    return "";
  }

  return path.isAbsolute(value) ? value : path.join(process.cwd(), value);
}

function resolvePublicGeneratedImage(publicPath: string) {
  return path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
}

function normalizeMaterialPlanText(route: ProductCreativeRoute, value: string, fallback: string) {
  return route.productType === "software_tool" ? normalizeSoftwareCustomerMaterialText(value, fallback) : value;
}

function normalizeMaterialPlanLines(route: ProductCreativeRoute, values: string[], fallback: string) {
  return values.map((value) => normalizeMaterialPlanText(route, value, fallback));
}

function isImageLikeSource(source: SourceItem) {
  const value = `${source.title} ${source.summary} ${source.filePath ?? ""} ${source.sourceUrl ?? ""}`;

  if (/\b(screenshot|screen|homepage|workbench|handoff|export|ui)\b/i.test(value)) {
    return true;
  }

  return /\.(png|jpe?g|webp|gif|svg)$/i.test(value) || /商品图|产品图|截图|图片|海报|视觉/.test(value);
}

function normalizeSourceText(source: SourceItem) {
  return `${source.title} ${source.summary} ${source.filePath ?? ""} ${source.sourceUrl ?? ""}`.toLowerCase();
}

function countKeywordMatches(value: string, keywords: string[]) {
  return keywords.reduce((score, keyword) => score + (value.includes(keyword.toLowerCase()) ? 1 : 0), 0);
}

function scoreImageSourceForRecipe(source: SourceItem, recipe: ProductMaterialRecipe) {
  const value = normalizeSourceText(source);
  let score = 0;

  if (recipe.id === "software-result-screen") {
    score += countKeywordMatches(value, [
      "result",
      "screen",
      "homepage",
      "home",
      "page-home",
      "platform material preview",
      "launch distribution pack",
    ]);
  }

  if (recipe.id === "software-before-after") {
    score += countKeywordMatches(value, [
      "assets",
      "workbench",
      "before",
      "after",
      "page-assets",
      "material workbench",
      "generated material",
    ]);
  }

  if (recipe.id === "software-proof-card") {
    score += countKeywordMatches(value, [
      "handoff",
      "export",
      "submitted",
      "writeback",
      "receipt",
      "page-export",
      "distribution handoff",
    ]);
  }

  if (recipe.outputObject === "hero_image") {
    score += countKeywordMatches(value, [
      "hero",
      "main",
      "cover",
      "product",
      "packaging",
      "主图",
      "主视觉",
      "商品",
      "产品",
      "包装",
      "瓶身",
      "正面",
      "封面",
      "海报",
    ]);
  }

  if (recipe.outputObject === "macro_detail") {
    score += countKeywordMatches(value, [
      "detail",
      "macro",
      "texture",
      "ingredient",
      "closeup",
      "成分",
      "质地",
      "细节",
      "近景",
      "特写",
      "局部",
    ]);
  }

  if (recipe.outputObject === "usage_scene") {
    score += countKeywordMatches(value, [
      "usage",
      "scene",
      "daily",
      "handheld",
      "fit",
      "使用",
      "场景",
      "上身",
      "通勤",
      "手持",
      "生活",
      "空间",
    ]);
  }

  if (recipe.outputObject === "comparison_card") {
    score += countKeywordMatches(value, [
      "compare",
      "comparison",
      "before",
      "after",
      "vs",
      "对比",
      "前后",
      "反差",
      "替代",
    ]);
  }

  if (recipe.outputObject === "proof_card") {
    score += countKeywordMatches(value, [
      "proof",
      "result",
      "evidence",
      "review",
      "list",
      "证明",
      "结果",
      "证据",
      "清单",
      "截图",
      "反馈",
    ]);
  }

  return score;
}

export function rankProjectImageSourcesForRecipe(project: FirstSliceProject, recipe: ProductMaterialRecipe) {
  return project.sources
    .filter(isImageLikeSource)
    .map((source, index) => ({
      source,
      index,
      score: scoreImageSourceForRecipe(source, recipe),
    }))
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map((ranked) => ranked.source);
}

function findTemplateSlotForRecipe(
  route: ProductCreativeRoute,
  recipe: ProductMaterialRecipe,
): ProductVideoTemplateMaterialSlot | null {
  return (
    route.douyinVideoTemplate.materialSlots.find((slot) => slot.recipeOutputObject === recipe.outputObject) ?? null
  );
}

export function buildMaterialRoutingGuidance(
  route: ProductCreativeRoute,
  recipe: ProductMaterialRecipe,
): ProductMaterialRoutingGuidance {
  const slot = findTemplateSlotForRecipe(route, recipe);
  const platformFit =
    recipe.targetPlatform === "douyin"
      ? `优先服务 ${route.douyinVideoTemplate.label} 的短视频首屏和动作节奏。`
      : recipe.targetPlatform === "xiaohongshu"
        ? `优先服务 ${route.xiaohongshuTemplate.label} 的封面、正文配图和收藏理由。`
        : `同时服务 ${route.douyinVideoTemplate.label} 与 ${route.xiaohongshuTemplate.label}。`;

  return {
    productType: route.productType,
    productTypeLabel: route.productTypeLabel,
    templateFamily: route.douyinVideoTemplate.templateFamily,
    templateSlotId: slot?.id ?? null,
    templateSlotLabel: slot?.label ?? null,
    templateMoment: slot?.scenePurpose ?? recipe.visualRole,
    platformFit,
    distributionUse: slot
      ? `${formatRoutingSentence(slot.scenePurpose)}；视频中用于${formatRoutingSentence(slot.motionUse)}。`
      : `${formatRoutingSentence(recipe.visualRole)}；用于平台素材包的核心视觉。`,
    sourceImageUse: recipe.sourceImageUse,
    visualRole: recipe.visualRole,
  };
}

function buildOutputObjectFocus(recipe: ProductMaterialRecipe) {
  if (recipe.outputObject === "hero_image") {
    return "主视觉必须一眼看出是什么产品，主体完整，占据画面大部分，但给标题和视频字幕留安全区。";
  }

  if (recipe.outputObject === "macro_detail") {
    return "细节图必须把质地、界面字段、材料、结构或关键证明点放大，减少装饰和长文字。";
  }

  if (recipe.outputObject === "usage_scene") {
    return "使用场景必须展示产品在真实生活或工作流里的动作理由，避免摆拍感和空泛场景。";
  }

  if (recipe.outputObject === "comparison_card") {
    return "对比图必须形成清晰前后/左右差异，适合短视频滑动转场和小红书封面停留。";
  }

  return "证明卡必须把 1-3 个可信点做成终端用户能看懂的视觉块，避免内部结构标签。";
}

export function buildProductMaterialVisualSystem(
  route: ProductCreativeRoute,
  recipe: ProductMaterialRecipe,
): ProductMaterialVisualSystem {
  const outputObjectFocus = buildOutputObjectFocus(recipe);

  if (route.productType === "software_tool") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "software_ui_process_visual",
      shotLanguage: "真实界面截图、流程卡片、光标路径、字段高亮、结果面板，不做虚假 SaaS 仪表盘。",
      compositionCue: "把原始输入、结构化结果、证据链或操作步骤做成可扫读的 UI 画面，适合结果先行模板。",
      paletteCue: "深色界面底、青绿色高亮、少量橙色强调，保持工具感和可信度。",
      sourceImagePolicy: "优先复用用户截图或产品界面；没有真实截图时只生成明确示意 UI，不伪造真实客户数据。",
      outputObjectFocus,
      negativePromptRules: ["不要生成电商商品摆拍", "不要生成虚假数据大屏", "不要出现内部制作流程文字"],
    };
  }

  if (route.productType === "food_beverage") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "food_sensory_scene_visual",
      shotLanguage: "开袋、倒出、拉丝、气泡、咬开、杯壁水珠、食用瞬间，强调可感知质地。",
      compositionCue: "用大面积食物主体和近景质感抢前三秒，再给日常食用场景或成分证明。",
      paletteCue: "暖色食欲光、自然桌面、干净背景，避免过度广告棚拍。",
      sourceImagePolicy: "优先保留真实包装和食物形态；AI 只补光线、场景和竖屏构图。",
      outputObjectFocus,
      negativePromptRules: ["不要生成医疗功效暗示", "不要伪造营养认证", "不要让食物主体变形"],
    };
  }

  if (route.productType === "fashion_lifestyle") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "fashion_fit_grid_visual",
      shotLanguage: "上身全身/半身、面料微距、版型线、搭配网格、通勤或周末生活方式场景。",
      compositionCue: "先给上身比例和搭配结果，再补材质细节和适合场景。",
      paletteCue: "柔和街拍光、低饱和服饰色、干净留白，突出轮廓和质感。",
      sourceImagePolicy: "优先保留真实衣服版型、颜色和纹理；不随意改变款式、长度或材质。",
      outputObjectFocus,
      negativePromptRules: ["不要改变服装版型", "不要生成不真实身体比例", "不要过度杂志大片化"],
    };
  }

  if (route.productType === "home_lifestyle") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "home_before_after_visual",
      shotLanguage: "空间前后对比、收纳/清洁/布置动作、局部结构细节、自然居家光。",
      compositionCue: "用前后反差或局部改善建立停留，再展示真实空间里的使用理由。",
      paletteCue: "温暖自然光、米白木色、低噪点生活感，避免样板间虚假感。",
      sourceImagePolicy: "优先保留真实空间结构和产品尺寸关系；AI 只补整洁度、光线和构图。",
      outputObjectFocus,
      negativePromptRules: ["不要改变房间结构", "不要生成不可能的收纳容量", "不要让产品尺寸失真"],
    };
  }

  if (route.productType === "knowledge_service") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "knowledge_step_card_visual",
      shotLanguage: "结果预览、步骤卡片、清单、课程/方法输出物、适合保存的结构化视觉。",
      compositionCue: "先展示学完或拿到的结果，再用少量步骤解释为什么值得保存。",
      paletteCue: "纸张/白板/高亮笔质感，信息密度可读但不堆字。",
      sourceImagePolicy: "优先复用真实课件、案例或输出截图；没有素材时只生成示意结构，不伪造学员反馈。",
      outputObjectFocus,
      negativePromptRules: ["不要伪造学员收益", "不要生成夸张证书", "不要把课程大纲堆满画面"],
    };
  }

  if (route.productType === "generic_product") {
    return {
      productType: route.productType,
      productTypeLabel: route.productTypeLabel,
      visualSystemId: "generic_product_spotlight_visual",
      shotLanguage: "产品主体、关键细节、使用场景、可信证明四类镜头保持清楚分工。",
      compositionCue: "先确认产品是什么，再展示一个具体使用理由，避免空泛品牌海报。",
      paletteCue: "干净自然光、轻微景深、少文字，保持主体可识别。",
      sourceImagePolicy: "优先保留真实产品主体；缺少原图时只生成低风险示意图并提醒补图。",
      outputObjectFocus,
      negativePromptRules: ["不要伪造品牌背书", "不要生成平台数据", "不要把产品主体做成抽象符号"],
    };
  }

  return {
    productType: route.productType,
    productTypeLabel: route.productTypeLabel,
    visualSystemId: "skincare_texture_macro_visual",
    shotLanguage: "产品瓶身/质地微距/上脸或手背肤感/通勤补涂场景，强调清爽、保湿、防晒边界。",
    compositionCue: "先让产品和肤感结果占满画面，再用质地、成分和使用场景做证明。",
    paletteCue: "奶油白、浅橙、清透水感、高光柔和，避免医疗化冷感和夸张功效视觉。",
    sourceImagePolicy: "优先保留真实瓶身、包装和质地；AI 只补背景、光线、竖屏延展和场景。",
    outputObjectFocus,
    negativePromptRules: ["不要生成医疗功效暗示", "不要伪造真人反馈", "不要改变包装文字和瓶身形态"],
  };
}

export function buildVideoReadyMaterialSpec(
  route: ProductCreativeRoute,
  recipe: ProductMaterialRecipe,
): VideoReadyMaterialSpec {
  const templateSlot = findTemplateSlotForRecipe(route, recipe);
  const baseTemplateSlot = templateSlot
    ? {
        id: templateSlot.id,
        label: templateSlot.label,
        scenePurpose: templateSlot.scenePurpose,
        motionUse: templateSlot.motionUse,
      }
    : null;

  if (recipe.outputObject === "hero_image") {
    return {
      shotType: "full_screen_hero",
      cameraFraming: "竖屏 9:16 主体居中偏上，产品完整可见，背景可延展为大画面开场。",
      safeZone: "主体避开底部 22% 字幕区和右下角讲解人物区，顶部保留短钩子空间。",
      textOverlayPolicy: "短钩子由视频渲染层后期叠加，不把卖点列表写进图片。",
      imageTextPolicy: "不在素材图内生成任何文字、标签、字幕、参数框或说明卡片。",
      editCue: templateSlot?.motionUse || "开场推近 + 轻微镜头冲击，先让产品成为主画面。",
      qualityBar: ["主体完整", "竖屏安全留白", "第一眼能看懂是什么", "无内嵌文字"],
      templateSlot: baseTemplateSlot,
    };
  }

  if (recipe.outputObject === "macro_detail") {
    return {
      shotType: "macro_detail_focus",
      cameraFraming: "3:4 或竖屏近景，细节占画面 55% 以上，保留可圈选的证明区域。",
      safeZone: "关键细节不要贴边，预留中心 60% 给放大、圈选和扫光动效。",
      textOverlayPolicy: "证明文字、圈选和标签全部由视频渲染层叠加，图片只保留真实细节。",
      imageTextPolicy: "不在素材图内生成任何文字、标签、字幕、参数框或说明卡片。",
      editCue: templateSlot?.motionUse || "微距放大 + 圈选证明点，用画面解释而不是字幕堆叠。",
      qualityBar: ["细节清晰", "证明点可圈选", "无内嵌文字", "能承接中段解释"],
      templateSlot: baseTemplateSlot,
    };
  }

  if (recipe.outputObject === "usage_scene") {
    return {
      shotType: "lifestyle_usage_scene",
      cameraFraming: "真实使用场景中景，人物/手部/空间动作和产品同屏出现。",
      safeZone: "动作主体放在中部，底部留给字幕，右下角留给讲解人物。",
      textOverlayPolicy: "使用理由由视频字幕和动效解释，素材图不做广告海报式大字。",
      imageTextPolicy: "不在素材图内生成任何文字、标签、字幕、参数框或说明卡片。",
      editCue: templateSlot?.motionUse || "手持跟拍 + 轻微横移，让用户代入真实使用场景。",
      qualityBar: ["场景真实", "产品可识别", "无内嵌文字", "适合跟拍转场"],
      templateSlot: baseTemplateSlot,
    };
  }

  if (recipe.outputObject === "comparison_card") {
    return {
      shotType: "before_after_comparison",
      cameraFraming: "左右或上下对比构图，反差区域清楚，适合滑动对比转场。",
      safeZone: "对比线和关键变化放在中心，边缘避免重要文字。",
      textOverlayPolicy: "对比说明由视频渲染层叠加，不在素材图里写痛点/结论/卖点。",
      imageTextPolicy: "不在素材图内生成任何文字、标签、字幕、参数框或说明卡片。",
      editCue: templateSlot?.motionUse || "滑动对比 + 反差定格，突出变化而不是装饰动效。",
      qualityBar: ["前后差异明确", "对比线可动画", "无内嵌文字", "不夸大结果"],
      templateSlot: baseTemplateSlot,
    };
  }

  return {
    shotType: "proof_stack_card",
    cameraFraming: "卡片式证明堆叠，信息分成 3 个以内视觉块，便于逐个弹出。",
    safeZone: "核心证明块放在中部，留出边距给弹出和缩放动画。",
    textOverlayPolicy: "证明短句由视频渲染层后期叠加，素材图只提供干净证明背景。",
    imageTextPolicy: "不在素材图内生成任何文字、标签、字幕、参数框或说明卡片。",
    editCue: templateSlot?.motionUse || "证明块逐个弹出 + 重点划线，降低理解成本。",
    qualityBar: ["证明背景干净", "适合弹出动画", "无内嵌文字", "不伪造数据"],
    templateSlot: baseTemplateSlot,
  };
}

function buildBuiltInImagegenPackage({
  expectedPublicPath,
  project,
  prompt,
  recipe,
  videoShotSpec,
}: {
  expectedPublicPath: string;
  project: FirstSliceProject;
  prompt: string;
  recipe: ProductMaterialRecipe;
  videoShotSpec: VideoReadyMaterialSpec;
}): ProductMaterialBuiltInImagegenPackage {
  const safeProjectId = toSafePathSegment(project.id);
  const safeRecipeId = toSafePathSegment(recipe.id);
  const sourcePathPlaceholder = `%USERPROFILE%\\.codex\\generated_images\\${safeRecipeId}.png`;
  const manifestPublicPath = `/generated/material-images/${safeProjectId}/${safeRecipeId}.manifest.json`;

  return {
    packageKind: "codex_built_in_imagegen_registration_package",
    generator: "codex-built-in-imagegen",
    projectId: project.id,
    recipeId: recipe.id,
    label: recipe.label,
    prompt,
    requestedSize: getRequestedSize(recipe),
    targetAspectRatio: recipe.targetAspectRatio,
    sourcePathPlaceholder,
    targetPublicPath: expectedPublicPath,
    manifestPublicPath,
    registerCommand: `npm.cmd run register:built-in-material-image -- --project ${project.id} --recipe ${recipe.id} --source "${sourcePathPlaceholder}"`,
    acceptanceChecklist: [
      "画面内不要生成中文、字幕、标签、参数框或解释卡片。",
      `图片比例必须适合 ${recipe.targetAspectRatio}，并满足 ${videoShotSpec.shotType} 的视频镜头使用。`,
      videoShotSpec.safeZone,
      videoShotSpec.imageTextPolicy,
      ...videoShotSpec.qualityBar,
    ],
    workflowSteps: [
      "复制 prompt，用 Codex 内置图片生成先出图。",
      "选择最符合验收清单的一张图，确认它位于 Codex generated_images 目录。",
      "运行 registerCommand，将图片复制到项目素材包并写入现有 material manifest。",
      "刷新素材工作台，再重新渲染视频候选。",
    ],
  };
}

function buildDefaultReferenceImages(
  recipe: ProductMaterialRecipe,
  productType?: ProductCreativeRoute["productType"],
): ProductMaterialReferenceImage[] {
  if (productType === "software_tool") {
    const defaults = [
      {
        id: "default-software-homepage-screenshot",
        label: "Software product homepage UI screenshot",
        publicPath: "/generated/design-qa/homepage-option2-implementation.png",
        role: "hero_reference" as const,
        match: recipe.outputObject === "hero_image" || recipe.targetAspectRatio === "9:16",
      },
      {
        id: "default-software-reference-screen",
        label: "Software product reference UI screenshot",
        publicPath: "/generated/design-qa/homepage-option2-source.png",
        role: recipe.outputObject === "proof_card" ? ("usage_reference" as const) : ("detail_reference" as const),
        match: recipe.outputObject === "comparison_card" || recipe.outputObject === "proof_card",
      },
    ];

    return defaults
      .filter((reference) => reference.match)
      .map((reference) => {
        const localPath = resolvePublicGeneratedImage(reference.publicPath);
        const mimeType = getMimeType(localPath) ?? "image/png";

        return {
          id: reference.id,
          label: reference.label,
          publicPath: reference.publicPath,
          localPath,
          role: reference.role,
          mimeType,
          usableForImageEdit: existsSync(localPath),
          reason: existsSync(localPath)
            ? "Software products use UI screenshots as the reference surface before illustrative generation."
            : "Software screenshot reference is missing, so generation must clearly stay illustrative.",
        };
      });
  }

  const defaults = [
    {
      id: "default-product-hero",
      label: "现有商品主视觉",
      publicPath: "/generated/product-material-spf-hero-ai.png",
      role: "hero_reference" as const,
      match: recipe.outputObject === "hero_image" || recipe.targetAspectRatio === "9:16",
    },
    {
      id: "default-product-detail",
      label: "现有质地细节图",
      publicPath: "/generated/product-material-texture-detail-ai.png",
      role: "detail_reference" as const,
      match: recipe.outputObject === "macro_detail" || recipe.outputObject === "proof_card",
    },
    {
      id: "default-product-usage",
      label: "现有手持使用图",
      publicPath: "/generated/product-material-handheld-shot-ai.png",
      role: "usage_reference" as const,
      match: recipe.outputObject === "usage_scene" || recipe.outputObject === "comparison_card",
    },
  ];

  return defaults
    .filter((reference) => reference.match)
    .map((reference) => {
      const localPath = resolvePublicGeneratedImage(reference.publicPath);
      const mimeType = getMimeType(localPath) ?? "image/png";

      return {
        id: reference.id,
        label: reference.label,
        publicPath: reference.publicPath,
        localPath,
        role: reference.role,
        mimeType,
        usableForImageEdit: existsSync(localPath),
        reason: existsSync(localPath)
          ? "用于保持商品主体和视觉风格一致。"
          : "参考图文件暂不存在，生成时会退回纯提示词模式。",
      };
    });
}

function buildUploadedReferenceImages(project: FirstSliceProject, recipe: ProductMaterialRecipe) {
  return rankProjectImageSourcesForRecipe(project, recipe)
    .filter((source) => source.filePath)
    .slice(0, 2)
    .map<ProductMaterialReferenceImage>((source) => {
      const localPath = resolveWorkspaceFilePath(source.filePath ?? "");
      const mimeType = getMimeType(localPath);
      const isUsable = Boolean(mimeType && existsSync(localPath));

      return {
        id: source.id,
        label: source.title,
        publicPath: "",
        localPath,
        role: "uploaded_reference",
        mimeType: mimeType ?? "image/png",
        usableForImageEdit: isUsable,
        reason: isUsable
          ? recipe.sourceImageUse
          : "来源记录存在，但本地图片文件不可读取；生成时会使用提示词线索并提醒补图。",
      };
    });
}

export function buildProductMaterialReferenceImages(
  project: FirstSliceProject,
  recipe: ProductMaterialRecipe,
  productType?: ProductCreativeRoute["productType"],
) {
  const references = [
    ...buildUploadedReferenceImages(project, recipe),
    ...buildDefaultReferenceImages(recipe, productType),
  ];
  const seen = new Set<string>();

  return references.filter((reference) => {
    const key = reference.localPath || reference.publicPath || reference.id;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function buildSourceHints(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  recipe: ProductMaterialRecipe,
): ProductMaterialSourceHint[] {
  const sourceHints: ProductMaterialSourceHint[] = [];

  for (const source of rankProjectImageSourcesForRecipe(project, recipe).slice(0, 3)) {
    sourceHints.push({
      id: source.id,
      label: source.title,
      kind: source.filePath ? "uploaded_file" : "source_url",
      value: source.filePath ?? source.sourceUrl ?? source.summary,
      usage: recipe.sourceImageUse,
    });
  }

  for (const [index, screenshot] of project.screenshotCandidates.slice(0, 3).entries()) {
    sourceHints.push({
      id: `screenshot-${index + 1}`,
      label: `产品截图 ${index + 1}`,
      kind: "screenshot_candidate",
      value: screenshot,
      usage: recipe.sourceImageUse,
    });
  }

  if (sourceHints.length === 0) {
    sourceHints.push({
      id: "truth-model-visual-anchors",
      label: "产品资料提炼的视觉线索",
      kind: "compiled_truth",
      value: [...truth.visualAnchors, truth.heroBenefit].filter(Boolean).join(" / "),
      usage: "缺少原图时只生成低风险示意图，并提醒用户补真实产品图。",
    });
  }

  return sourceHints.slice(0, 4);
}

function buildPrompt({
  project,
  recipe,
  route,
  materialVisualSystem,
  routingGuidance,
  productCreativeAnalysis,
  sourceHints,
  truth,
}: {
  project: FirstSliceProject;
  recipe: ProductMaterialRecipe;
  route: ProductCreativeRoute;
  materialVisualSystem: ProductMaterialVisualSystem;
  routingGuidance: ProductMaterialRoutingGuidance;
  productCreativeAnalysis: ProductCreativeAnalysisTrace;
  sourceHints: ProductMaterialSourceHint[];
  truth: DerivedProductTruth;
}) {
  const videoShotSpec = buildVideoReadyMaterialSpec(route, recipe);
  const isSoftwareTool = route.productType === "software_tool";
  const promptSceneLabel = isSoftwareTool ? "中国短视频/小红书工具演示场景" : "中国短视频/小红书种草场景";
  const visualSurfaceRule = isSoftwareTool
    ? "文字和解释只由视频渲染层后期叠加，素材图本身保持真实产品界面截图、真实软件界面演示或真实操作流程，不要抽象信息图，不要虚假数据大屏，不要漂浮卡片堆叠"
    : "文字和解释只由视频渲染层后期叠加，素材图本身保持真实商品摄影或真实使用场景";
  const visualLanguageRule = isSoftwareTool
    ? "视觉语言：真实软件界面演示感、真实产品界面截图、像中国用户刷到的效率工具教程或产品演示、无内嵌文字、主体完整可见、竖屏安全留白。"
    : "视觉语言：真实商品摄影感、适合中国用户刷到的自然种草内容、无内嵌文字、主体完整可见、竖屏安全留白。";
  const visualPurityRules = [
    "No embedded text, no Chinese characters, no captions, no labels, no UI cards, no callout boxes inside the image",
    visualSurfaceRule,
  ];
  const routingPromptContext = {
    templateFamily: routingGuidance.templateFamily,
    templateSlotLabel: routingGuidance.templateSlotLabel,
  };
  const templateSlotLabel = routingPromptContext.templateSlotLabel ?? "通用素材槽位";
  const sourceLine = sourceHints
    .map(
      (source) =>
        `${source.label}: ${normalizeMaterialPlanText(route, source.value, "产品资料生成平台素材包")}`,
    )
    .filter(Boolean)
    .join("\n");
  const heroBenefit = normalizeMaterialPlanText(route, truth.heroBenefit, "产品资料变成平台素材包");
  const usageMoments = normalizeMaterialPlanLines(route, truth.usageMoments, "冷启动内容生成平台素材包");
  const proofPoints = normalizeMaterialPlanLines(route, truth.proofPoints, "可发布图文、短视频和发布清单");

  return [
    `为${promptSceneLabel}生成一张${recipe.label}。`,
    `产品：${project.name}，类型：${route.productTypeLabel}。`,
    `AI产品类型分析：${productCreativeAnalysis.productTypeLabel} / ${productCreativeAnalysis.confidence}；${productCreativeAnalysis.materialStrategySummary}`,
    `Product type strategy: ${route.creativeStrategy.strategyId}; visual hook ${route.creativeStrategy.visualHookPattern}; rhythm ${route.creativeStrategy.videoRhythmPattern}.`,
    `Generation focus: ${route.creativeStrategy.generationFocus.join(" / ")}.`,
    `主卖点：${heroBenefit}。`,
    truth.targetPersona ? `目标用户：${truth.targetPersona}。` : "",
    usageMoments.length > 0 ? `使用场景：${usageMoments.slice(0, 3).join(" / ")}。` : "",
    proofPoints.length > 0 ? `可信证明：${proofPoints.slice(0, 3).join(" / ")}。` : "",
    `画面目标：${recipe.visualRole}。`,
    `构图比例：${recipe.targetAspectRatio}，输出对象：${recipe.outputObject}，平台：${recipe.targetPlatform}。`,
    `路由指导：产品类型=${routingGuidance.productTypeLabel}，模板家族=${routingPromptContext.templateFamily}。`,
    `模板槽位：${templateSlotLabel}；模板时刻：${routingGuidance.templateMoment}。`,
    `平台适配：${routingGuidance.platformFit}`,
    `分发用途：${routingGuidance.distributionUse}`,
    `类型视觉系统：${materialVisualSystem.visualSystemId}；${materialVisualSystem.shotLanguage}`,
    `主体保真：${materialVisualSystem.sourceImagePolicy}`,
    `画面语汇：${materialVisualSystem.compositionCue}`,
    `色彩质感：${materialVisualSystem.paletteCue}`,
    `素材角色焦点：${materialVisualSystem.outputObjectFocus}`,
    `不要生成：${materialVisualSystem.negativePromptRules.join(" / ")}。`,
    `镜头规格：${videoShotSpec.shotType}；${videoShotSpec.cameraFraming}`,
    `字幕安全区：${videoShotSpec.safeZone}`,
    `文字策略：${videoShotSpec.textOverlayPolicy}`,
    `图片内文字禁令：${videoShotSpec.imageTextPolicy}`,
    `视觉纯净规则：${visualPurityRules.join(" / ")}。`,
    `短视频动效入口：${videoShotSpec.editCue}`,
    `质量检查：${videoShotSpec.qualityBar.join(" / ")}。`,
    `参考素材使用方式：${recipe.sourceImageUse}。`,
    sourceLine ? `参考素材线索：\n${sourceLine}` : "",
    `生成要求：${recipe.promptFrame}。`,
    visualLanguageRule,
    "禁止：不要伪造平台数据、不要伪造用户反馈、不要夸大功效、不要生成看起来像第三方截图搬运的画面、不要加入内部制作流程文字、不要在图片里生成文字框或说明卡片。",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildProductMaterialGenerationPlan(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  options?: {
    fallbackModel?: string;
    generatedPathsByRecipeId?: Record<string, string | null>;
    generatedAssetManifestsByRecipeId?: Record<string, ProductMaterialGeneratedAssetManifest | null>;
  },
): ProductMaterialGenerationPlan {
  const productCreativeAnalysis = buildProductCreativeAiAnalysis(project, truth);
  const productCreativeAnalysisTrace = buildProductCreativeAnalysisTrace(productCreativeAnalysis);
  const route = productCreativeAnalysis.route;
  const fallbackModel = normalizeOpenAiImageModel(options?.fallbackModel);
  const candidates = route.materialRecipes.map<ProductMaterialImageCandidate>((recipe) => {
    const sourceHints = buildSourceHints(project, truth, recipe);
    const referenceImages = buildProductMaterialReferenceImages(project, recipe, route.productType);
    const hasRealImageHint = sourceHints.some(
      (source) => source.kind === "uploaded_file" || source.kind === "source_url" || source.kind === "screenshot_candidate",
    );
    const routingGuidance = buildMaterialRoutingGuidance(route, recipe);
    const materialVisualSystem = buildProductMaterialVisualSystem(route, recipe);
    const requestedSize = getRequestedSize(recipe);
    const generationMode = getProductMaterialGenerationMode(project, recipe, route.productType);
    const videoShotSpec = buildVideoReadyMaterialSpec(route, recipe);
    const expectedPublicPath = `/generated/material-images/${toSafePathSegment(project.id)}/${toSafePathSegment(
      recipe.id,
    )}.png`;
    const expectedLocalPath = path.join(process.cwd(), "public", expectedPublicPath.replace(/^\/+/, ""));
    const existingGeneratedFilePresent = existsSync(expectedLocalPath);
    const candidateGeneratedAssetManifest = options?.generatedAssetManifestsByRecipeId?.[recipe.id] ?? null;
    const hasCompatibleGeneratedManifest = isGeneratedAssetManifestCompatible(candidateGeneratedAssetManifest, {
      projectId: project.id,
      recipeId: recipe.id,
      requestedSize,
      targetAspectRatio: recipe.targetAspectRatio,
      generationMode,
      materialVisualSystem,
      creativeStrategy: route.creativeStrategy,
      routingGuidance,
      videoShotSpec,
      productCreativeAnalysis: productCreativeAnalysisTrace,
      referenceImages,
    });
    const generatedPublicPath = hasCompatibleGeneratedManifest
      ? (options?.generatedPathsByRecipeId?.[recipe.id] ?? candidateGeneratedAssetManifest?.publicPath ?? null)
      : null;
    const generatedAssetManifest = hasCompatibleGeneratedManifest ? candidateGeneratedAssetManifest : null;
    const prompt = buildPrompt({
      project,
      recipe,
      route,
      materialVisualSystem,
      routingGuidance,
      productCreativeAnalysis: productCreativeAnalysisTrace,
      sourceHints,
      truth,
    });
    const materialRecoveryReason = getMaterialRecoveryReason({
      generatedPublicPath,
      existingGeneratedFilePresent,
      manifest: candidateGeneratedAssetManifest,
      hasRealImageHint,
      expectedAnalysis: productCreativeAnalysisTrace,
    });

    return {
      id: `${project.id}-${recipe.id}`,
      recipeId: recipe.id,
      label: recipe.label,
      targetPlatform: recipe.targetPlatform,
      outputObject: recipe.outputObject,
      targetAspectRatio: recipe.targetAspectRatio,
      requestedSize,
      sourceImageUse: recipe.sourceImageUse,
      visualRole: recipe.visualRole,
      requiredInputs: recipe.requiredInputs,
      sourceHints,
      referenceImages,
      generationMode,
      routingGuidance,
      materialVisualSystem,
      creativeStrategy: route.creativeStrategy,
      videoShotSpec,
      productCreativeAnalysis: productCreativeAnalysisTrace,
      prompt,
      safetyBoundary: route.complianceGuards.join("；"),
      status: generatedPublicPath ? "generated" : hasRealImageHint ? "ready_to_generate" : "needs_source_image",
      expectedPublicPath,
      existingGeneratedFilePresent,
      materialRecoveryReason: materialRecoveryReason.reasonCode,
      materialRecoveryReasonLabel: materialRecoveryReason.reasonLabel,
      builtInImagegenPackage: buildBuiltInImagegenPackage({
        expectedPublicPath,
        project,
        prompt,
        recipe,
        videoShotSpec,
      }),
      generatedPublicPath,
      generatedAssetManifest,
    };
  });

  return {
    projectId: project.id,
    productName: project.name,
    creativeRoute: route,
    productCreativeAnalysis: buildProductCreativeAnalysisTrace(productCreativeAnalysis),
    materialRecoveryPlan: buildMaterialRecoveryPlan(candidates),
    generatorPreference: {
      primary: "built_in_image_generation",
      fallback: "openai_image_api",
      fallbackModel,
      note: "产品内先生成配方与可复制提示词；需要真实消耗额度时，再由受控 API 使用 fallback model 生成图片文件。",
    },
    candidates,
  };
}
