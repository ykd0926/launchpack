import type { AvatarExplainerMaterialImageBinding, AvatarExplainerVideo } from "./avatar-explainer-video";
import type { DerivedProductTruth } from "./derived-product-truth";
import { buildProductCreativeRoute, type ProductCreativeRoute } from "./product-creative-router";

type SceneAssemblyStep = AvatarExplainerVideo["renderPackage"]["sceneAssemblyPlan"][number];
type SceneAssemblyType = AvatarExplainerVideo["scenes"][number]["type"];
type TemplateSceneDirective = AvatarExplainerVideo["renderPackage"]["templateRenderSpec"]["sceneDirectives"][number];
type DomesticCreativePattern = AvatarExplainerVideo["renderPackage"]["domesticCreativePattern"];
type TemplateEvidenceProfile = AvatarExplainerVideo["renderPackage"]["videoTemplate"]["evidenceProfile"];
type TemplateRankingAdaptation = AvatarExplainerVideo["renderPackage"]["videoTemplate"]["rankingAdaptation"];
type StrategySceneBlueprint =
  AvatarExplainerVideo["renderPackage"]["strategyVideoStructure"]["sceneBlueprints"][number];

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildFallbackRoutingGuidance(
  video: AvatarExplainerVideo,
  role: AvatarExplainerMaterialImageBinding["role"],
): AvatarExplainerMaterialImageBinding["routingGuidance"] {
  const productType: ProductCreativeRoute["productType"] = "generic_product";
  const matchingSlot = video.renderPackage.videoTemplate.materialSlots.find((slot) => slot.materialRole === role) ?? null;

  return {
    productType,
    productTypeLabel: "通用产品",
    templateFamily: video.renderPackage.videoTemplate.templateFamily,
    templateSlotId: matchingSlot?.id ?? null,
    templateSlotLabel: matchingSlot?.label ?? null,
    templateMoment: matchingSlot?.scenePurpose ?? "兜底素材保持画面连续",
    platformFit: `服务 ${video.renderPackage.videoTemplate.label} 的兜底画面。`,
    distributionUse: matchingSlot
      ? `${matchingSlot.scenePurpose}；视频中用于${matchingSlot.motionUse}。`
      : "用于视频兜底画面，避免素材缺失中断预览。",
    sourceImageUse: "没有可用生成图或上传参考图时，使用安全 demo 图兜底。",
    visualRole: "兜底视觉素材",
  };
}

function buildFallbackMaterialVisualSystem(
  role: AvatarExplainerMaterialImageBinding["role"],
): AvatarExplainerMaterialImageBinding["materialVisualSystem"] {
  return {
    productType: "generic_product",
    productTypeLabel: "通用产品",
    visualSystemId: "generic_product_spotlight_visual",
    shotLanguage: "产品主体、关键细节、使用场景、可信证明四类镜头保持清楚分工。",
    compositionCue: "先确认产品是什么，再展示一个具体使用理由，避免空泛品牌海报。",
    paletteCue: "干净自然光、轻微景深、少文字，保持主体可识别。",
    sourceImagePolicy: "缺少原图时只使用低风险示意图兜底，并提醒后续补充真实产品图。",
    outputObjectFocus:
      role === "usage"
        ? "优先展示使用场景和真实动作，给字幕留安全区。"
        : role === "detail"
          ? "优先展示关键细节或证明点，避免堆叠过多文字。"
          : "主视觉必须一眼看出是什么产品，主体完整，占据画面大部分。",
    negativePromptRules: ["不要伪造品牌背书", "不要生成平台数据", "不要把产品主体做成抽象符号"],
  };
}

function resolveMaterialImageBinding(
  video: AvatarExplainerVideo,
  role: AvatarExplainerMaterialImageBinding["role"],
  fallbackPath: string,
): AvatarExplainerMaterialImageBinding {
  return (
    video.renderPackage.materialImageBindings.find((binding) => binding.role === role) ?? {
      role,
      recipeId: `${role}-fallback`,
      recipeLabel: "安全兜底素材",
      outputObject: role === "usage" ? "usage_scene" : role === "detail" ? "macro_detail" : "hero_image",
      targetAspectRatio: role === "hero" ? "9:16" : "3:4",
      publicPath: fallbackPath,
      sourceType: "demo_fallback_image",
      routingGuidance: buildFallbackRoutingGuidance(video, role),
      materialVisualSystem: buildFallbackMaterialVisualSystem(role),
      productCreativeAnalysis: video.renderPackage.productCreativeAnalysis,
      reason: "视频编译器没有收到素材绑定，使用安全 demo 图兜底。",
    }
  );
}

function resolveAssemblyStepByType(
  video: AvatarExplainerVideo,
  sceneType: SceneAssemblyType,
  fallbackIndex: number,
): SceneAssemblyStep {
  return (
    video.renderPackage.sceneAssemblyPlan.find((step) => step.sceneType === sceneType) ??
    video.renderPackage.sceneAssemblyPlan[fallbackIndex] ??
    video.renderPackage.sceneAssemblyPlan[0] ?? {
      attentionTarget: video.hookLine,
      editCue: "按素材角色做轻量推近和重点聚焦",
      materialPublicPath: "",
      materialRecipeId: "fallback-scene-assembly",
      materialRole: "hero",
      reason: "视频装配计划缺失时使用安全主视觉兜底。",
      safeZone: "底部留字幕区，右下角留讲解人物区，主体不要贴边。",
      sceneId: `fallback-${sceneType}`,
      sceneIndex: fallbackIndex,
      sceneType,
      semanticMotion: "focus",
      shotType: "full_screen_hero",
      sourceType: "demo_fallback_image",
      templateFamily: video.renderPackage.videoTemplate.templateFamily,
      templateSlotId: null,
      templateSlotLabel: null,
      platformFit: `服务 ${video.renderPackage.videoTemplate.label} 的兜底装配。`,
      distributionUse: "用于视频兜底场景，避免场景装配缺失中断预览。",
      templateMoment: "兜底镜头：主素材先占住大画面",
    }
  );
}

function resolveTemplateDirectiveByType(
  video: AvatarExplainerVideo,
  sceneType: SceneAssemblyType,
  fallbackIndex: number,
): TemplateSceneDirective {
  const fallbackScene = video.scenes[fallbackIndex] ?? video.scenes[0];
  const fallbackAssembly = resolveAssemblyStepByType(video, sceneType, fallbackIndex);

  return (
    video.renderPackage.templateRenderSpec.sceneDirectives.find((directive) => directive.sceneType === sceneType) ??
    video.renderPackage.templateRenderSpec.sceneDirectives[fallbackIndex] ??
    video.renderPackage.templateRenderSpec.sceneDirectives[0] ?? {
      avatarGesture: fallbackScene?.avatarMotion ?? "talk",
      distributionUse: fallbackAssembly.distributionUse,
      focusTarget: fallbackAssembly.attentionTarget,
      frameComposition: "safe_full_frame_material",
      materialPublicPath: fallbackAssembly.materialPublicPath,
      materialRole: fallbackAssembly.materialRole,
      motionPrimitive: fallbackAssembly.semanticMotion,
      platformFit: fallbackAssembly.platformFit,
      productType: video.renderPackage.templateRenderSpec.productType,
      productTypeLabel: video.renderPackage.templateRenderSpec.productTypeLabel,
      renderReason: "Render spec directive missing; composition falls back to scene assembly intent.",
      sceneDurationSeconds: fallbackScene?.durationSeconds ?? 3,
      sceneId: fallbackScene?.id ?? `fallback-${sceneType}`,
      sceneIndex: fallbackIndex,
      sceneStartSeconds: video.renderPackage.sceneTimeline[fallbackIndex]?.startSeconds ?? 0,
      sceneType,
      templateFamily: video.renderPackage.templateRenderSpec.templateFamily,
      templateSlotId: fallbackAssembly.templateSlotId,
      templateSlotLabel: fallbackAssembly.templateSlotLabel,
      textDensity: "minimal",
      domesticPatternCaseId: video.renderPackage.domesticCreativePattern.caseId,
      domesticVisualCue: video.renderPackage.domesticCreativePattern.visualPattern.motionCue,
      domesticTimelineBeat: video.renderPackage.domesticCreativePattern.videoTimelinePattern.firstThreeSeconds,
      domesticSubtitleDensity: video.renderPackage.domesticCreativePattern.videoTimelinePattern.subtitleDensity,
      templateVariantId: video.renderPackage.videoTemplate.variantProfile.variantId,
      variantSceneRole: fallbackAssembly.templateMoment,
      semanticEffect: fallbackAssembly.semanticMotion,
      materialFraming: "fallback material framing follows scene assembly safe zone",
      transition: "soft_focus_cut",
      visualMode: fallbackAssembly.semanticMotion,
    }
  );
}

function toCssToken(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

function buildAssemblyClassName(step: SceneAssemblyStep) {
  return [
    `assembly-role-${step.materialRole}`,
    `assembly-shot-${step.shotType}`,
    `assembly-source-${step.sourceType}`,
    `assembly-motion-${toCssToken(step.semanticMotion) || "focus"}`,
  ].join(" ");
}

function buildAssemblyDataAttributes(step: SceneAssemblyStep) {
  return [
    `data-scene-assembly-role="${escapeHtml(step.materialRole)}"`,
    `data-scene-assembly-shot="${escapeHtml(step.shotType)}"`,
    `data-scene-assembly-motion="${escapeHtml(step.semanticMotion)}"`,
    `data-scene-assembly-attention="${escapeHtml(step.attentionTarget)}"`,
    `data-scene-assembly-template-moment="${escapeHtml(step.templateMoment)}"`,
    `data-scene-assembly-source="${escapeHtml(step.sourceType)}"`,
  ].join(" ");
}

function buildTemplateDirectiveClassName(directive: TemplateSceneDirective) {
  const compositionVariantId = buildSceneCompositionVariantId(directive);

  return [
    `directive-motion-${toCssToken(directive.motionPrimitive) || "focus"}`,
    `directive-frame-${toCssToken(directive.frameComposition) || "safe-frame"}`,
    `directive-transition-${toCssToken(directive.transition) || "cut"}`,
    `directive-text-density-${directive.textDensity}`,
    `directive-variant-${toCssToken(directive.templateVariantId) || "generic"}`,
    `directive-semantic-${toCssToken(directive.semanticEffect) || "focus"}`,
    `semantic-effect-${(toCssToken(directive.semanticEffect) || "focus").replace(/_/g, "-")}`,
    `composition-variant-${compositionVariantId}`,
  ].join(" ");
}

function buildMaterialFirstMotionCue(
  scene: TemplateSceneRhythmStep,
  materialRole: string,
) {
  const materialFirstMotionCue =
    toCssToken(scene.transition) || toCssToken(scene.rhythmIntent) || toCssToken(scene.id) || "material-focus";

  return [
    `data-material-first-scene="${escapeHtml(scene.id)}"`,
    `data-material-first-motion-cue="${escapeHtml(materialFirstMotionCue)}"`,
    `data-material-first-role="${escapeHtml(materialRole)}"`,
  ].join(" ");
}

function getDomesticProductRatioClassName(pattern: DomesticCreativePattern) {
  return /60|65|大画面|占画面|主素材/.test(pattern.visualPattern.productRatio + pattern.visualPattern.coverLayout)
    ? "domestic-ratio-large-material"
    : "domestic-ratio-balanced-material";
}

function getDomesticVisualCueClassName(visualCue: string) {
  return /卖点|证明|细节|素材|产品|主素材/.test(visualCue)
    ? "domestic-visual-material-focus"
    : "domestic-visual-scene-focus";
}

function buildDomesticPatternClassName(pattern: DomesticCreativePattern) {
  return [
    `domestic-subtitle-${pattern.videoTimelinePattern.subtitleDensity}`,
    getDomesticProductRatioClassName(pattern),
    getDomesticVisualCueClassName(pattern.visualPattern.motionCue),
  ].join(" ");
}

function buildDomesticPatternDataAttributes(source: DomesticCreativePattern | TemplateSceneDirective) {
  if ("caseId" in source) {
    return [
      `data-domestic-pattern-case="${escapeHtml(source.caseId)}"`,
      `data-domestic-subtitle-density="${escapeHtml(source.videoTimelinePattern.subtitleDensity)}"`,
      `data-domestic-product-ratio="${escapeHtml(source.visualPattern.productRatio)}"`,
      `data-domestic-visual-cue="${escapeHtml(source.visualPattern.motionCue)}"`,
      `data-domestic-timeline-beat="${escapeHtml(source.videoTimelinePattern.firstThreeSeconds)}"`,
    ].join(" ");
  }

  return [
    `data-domestic-pattern-case="${escapeHtml(source.domesticPatternCaseId)}"`,
    `data-domestic-subtitle-density="${escapeHtml(source.domesticSubtitleDensity)}"`,
    `data-domestic-product-ratio=""`,
    `data-domestic-visual-cue="${escapeHtml(source.domesticVisualCue)}"`,
    `data-domestic-timeline-beat="${escapeHtml(source.domesticTimelineBeat)}"`,
  ].join(" ");
}

function buildTemplateRankingDirector(
  evidenceProfile: TemplateEvidenceProfile,
  rankingAdaptation: TemplateRankingAdaptation,
): TemplateRankingDirector {
  const isRanked = rankingAdaptation.rankingMode !== "seed_baseline";
  const joinedDirectives = rankingAdaptation.motionDirectives.join(" ");
  const wantsCompactText = isRanked || /subtitle|caption|one line|low text|80|label/i.test(joinedDirectives);
  const wantsDominantMaterial =
    isRanked || /hero|material|asset|full|screen|result|detail|80/i.test(`${rankingAdaptation.materialFocus} ${joinedDirectives}`);
  const firstMotionDirective = rankingAdaptation.motionDirectives[0] ?? evidenceProfile.rankingSignals[0] ?? "";
  const modeClass = `ranking-mode-${toCssToken(rankingAdaptation.rankingMode) || "seed-baseline"}`;
  const evidenceClass = `ranking-evidence-${toCssToken(evidenceProfile.strongestEvidenceLevel) || "seed"}`;
  const confidenceClass = `ranking-confidence-${toCssToken(rankingAdaptation.confidence).replace(/_/g, "-") || "seed-reference"}`;
  const directiveClass = isRanked ? "ranking-director-ranked" : "ranking-director-seed";
  const textClass = wantsCompactText ? "ranking-text-compact" : "ranking-text-balanced";
  const materialClass = wantsDominantMaterial ? "ranking-material-dominant" : "ranking-material-balanced";

  return {
    className: [directiveClass, modeClass, evidenceClass, confidenceClass, textClass, materialClass].join(" "),
    openingCue: rankingAdaptation.openingRewrite,
    signalCue: firstMotionDirective || rankingAdaptation.openingRewrite,
    motionCue: firstMotionDirective,
    motionDirectiveCount: rankingAdaptation.motionDirectives.length,
  };
}

function buildTemplateRankingDataAttributes(
  evidenceProfile: TemplateEvidenceProfile,
  rankingAdaptation: TemplateRankingAdaptation,
  rankingDirector: TemplateRankingDirector,
) {
  return [
    `data-template-ranking-mode="${escapeHtml(rankingAdaptation.rankingMode)}"`,
    `data-template-ranking-confidence="${escapeHtml(rankingAdaptation.confidence)}"`,
    `data-template-evidence-level="${escapeHtml(evidenceProfile.strongestEvidenceLevel)}"`,
    `data-template-evidence-case="${escapeHtml(evidenceProfile.selectedPatternCaseId)}"`,
    `data-template-ranking-score="${evidenceProfile.templateScore}"`,
    `data-template-ranking-opening="${escapeHtml(rankingAdaptation.openingRewrite)}"`,
    `data-template-ranking-rhythm="${escapeHtml(rankingAdaptation.rhythmRewrite)}"`,
    `data-template-ranking-material-focus="${escapeHtml(rankingAdaptation.materialFocus)}"`,
    `data-template-ranking-motion-cue="${escapeHtml(rankingDirector.motionCue)}"`,
    `data-template-ranking-motion-count="${rankingDirector.motionDirectiveCount}"`,
  ].join(" ");
}

function resolveEvidenceStructureId(
  beat: string,
  sceneType: SceneAssemblyType | TemplateSceneDirective["sceneType"],
): EvidenceTemplateStructurePlanStep["structureId"] {
  const signal = `${beat} ${sceneType}`;

  if (sceneType === "hook") {
    return "fullscreen-material";
  }

  if (sceneType === "cta") {
    return "save-export";
  }

  if (/抖音|导出|收藏|save|export|close|cta/i.test(signal)) {
    return "save-export";
  }

  if (/右下角|讲解|avatar|corner|guide/i.test(signal)) {
    return "corner-guide";
  }

  if (/短字幕|字幕|caption|micro/i.test(signal)) {
    return "micro-caption";
  }

  if (/打字机|动效|proof|typewriter|证明/i.test(signal)) {
    return "typewriter-proof";
  }

  return "fullscreen-material";
}

function buildEvidenceTemplateStructurePlan(
  scenes: Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>,
  sceneDirectives: TemplateSceneDirective[],
  domesticPattern: DomesticCreativePattern,
): EvidenceTemplateStructurePlanStep[] {
  const middleBeats = domesticPattern.videoTimelinePattern.middleBeats ?? [];

  return scenes.map((scene, index) => {
    const directive = sceneDirectives[index];
    const sceneType = directive?.sceneType ?? (index === 0 ? "hook" : index === scenes.length - 1 ? "cta" : "proof");
    const beat =
      index === 0
        ? domesticPattern.videoTimelinePattern.firstThreeSeconds
        : middleBeats[index - 1] ?? domesticPattern.videoTimelinePattern.endingBeat ?? scene.rhythmIntent;
    const structureId = resolveEvidenceStructureId(beat, sceneType);

    return {
      sceneId: directive?.sceneId ?? scene.id,
      sceneClassName: scene.className,
      sceneSelector: `.${scene.className}`,
      sceneType,
      structureId,
      className: `evidence-structure-${structureId}`,
      beat,
      start: scene.start,
      duration: scene.duration,
    };
  });
}

function buildEvidenceTemplateStructureDataAttributes(step: EvidenceTemplateStructurePlanStep) {
  return [
    `data-evidence-template-structure="${escapeHtml(step.structureId)}"`,
    `data-evidence-template-beat="${escapeHtml(step.beat)}"`,
  ].join(" ");
}

function buildTemplateDirectiveDataAttributes(directive: TemplateSceneDirective) {
  return [
    `data-template-directive-id="${escapeHtml(directive.sceneId)}"`,
    `data-template-visual-mode="${escapeHtml(directive.visualMode)}"`,
    `data-template-motion-primitive="${escapeHtml(directive.motionPrimitive)}"`,
    `data-template-frame-composition="${escapeHtml(directive.frameComposition)}"`,
    `data-template-transition="${escapeHtml(directive.transition)}"`,
    `data-template-text-density="${escapeHtml(directive.textDensity)}"`,
    `data-template-focus-target="${escapeHtml(directive.focusTarget)}"`,
    `data-template-distribution-use="${escapeHtml(directive.distributionUse)}"`,
    `data-template-variant-scene-role="${escapeHtml(directive.variantSceneRole)}"`,
    `data-template-variant-semantic-effect="${escapeHtml(directive.semanticEffect)}"`,
    `data-scene-semantic-effect="${escapeHtml(directive.semanticEffect)}"`,
    `data-scene-composition-variant="${escapeHtml(buildSceneCompositionVariantId(directive))}"`,
    `data-template-variant-material-framing="${escapeHtml(directive.materialFraming)}"`,
  ].join(" ");
}

function buildProductTypeShotClassName(
  shotStep: AvatarExplainerVideo["renderPackage"]["productTypeShotDirector"]["sceneShotPlan"][number],
) {
  return [
    `shot-pattern-${toCssToken(shotStep.shotPattern)}`,
    `shot-camera-${toCssToken(shotStep.cameraDistance)}`,
    `shot-move-${toCssToken(shotStep.cameraMove)}`,
    `shot-caption-${toCssToken(shotStep.captionPlacement)}`,
  ].join(" ");
}

function buildProductTypeShotDataAttributes(
  shotStep: AvatarExplainerVideo["renderPackage"]["productTypeShotDirector"]["sceneShotPlan"][number],
) {
  return [
    `data-product-type-shot-pattern="${escapeHtml(shotStep.shotPattern)}"`,
    `data-product-type-camera-distance="${escapeHtml(shotStep.cameraDistance)}"`,
    `data-product-type-camera-move="${escapeHtml(shotStep.cameraMove)}"`,
    `data-product-type-transition-motif="${escapeHtml(shotStep.transitionMotif)}"`,
    `data-product-type-caption-placement="${escapeHtml(shotStep.captionPlacement)}"`,
    `data-product-type-overlay-primitive="${escapeHtml(shotStep.overlayPrimitive)}"`,
    `data-product-type-shot-focus="${escapeHtml(shotStep.focusCue)}"`,
  ].join(" ");
}

function resolveProductTypeShotStep(
  video: AvatarExplainerVideo,
  sceneType: SceneAssemblyType,
  fallbackIndex: number,
): AvatarExplainerVideo["renderPackage"]["productTypeShotDirector"]["sceneShotPlan"][number] {
  const fallbackScene = video.scenes[fallbackIndex] ?? video.scenes[0];
  const fallbackTimeline = video.renderPackage.sceneTimeline[fallbackIndex] ?? video.renderPackage.sceneTimeline[0];
  const fallbackDirector = video.renderPackage.productTypeShotDirector;

  return (
    fallbackDirector.sceneShotPlan.find((step) => step.sceneType === sceneType) ??
    fallbackDirector.sceneShotPlan[fallbackIndex] ??
    fallbackDirector.sceneShotPlan[0] ?? {
      sceneId: fallbackScene?.id ?? `fallback-${sceneType}`,
      sceneType,
      sceneIndex: fallbackIndex,
      sceneStartSeconds: fallbackTimeline?.startSeconds ?? 0,
      sceneDurationSeconds: fallbackTimeline?.durationSeconds ?? fallbackScene?.durationSeconds ?? 3,
      productType: fallbackDirector.productType,
      shotPattern: "hero-dominant-fullscreen",
      cameraDistance: "full_product_closeup",
      materialScale: "product occupies 82% frame",
      cameraMove: "slow product push in",
      transitionMotif: "safe focus cut",
      captionPlacement: "bottom safe-zone micro caption",
      focusCue: fallbackScene?.headline ?? "聚焦产品主画面",
      overlayPrimitive: "single proof pin",
      reason: "Fallback shot step keeps the product-type render contract safe.",
    }
  );
}

function resolveStrategySceneBlueprint(
  video: AvatarExplainerVideo,
  sceneType: SceneAssemblyType,
  fallbackIndex: number,
): StrategySceneBlueprint {
  return (
    video.renderPackage.strategyVideoStructure.sceneBlueprints.find((blueprint) => blueprint.sceneType === sceneType) ??
    video.renderPackage.strategyVideoStructure.sceneBlueprints[fallbackIndex] ??
    video.renderPackage.strategyVideoStructure.sceneBlueprints[0] ?? {
      durationSeconds: video.scenes[fallbackIndex]?.durationSeconds ?? 3,
      focusReason: "Fallback strategy scene blueprint keeps the scene renderable.",
      materialEmphasis: "dominant-material",
      motionIntent: "focus",
      sceneId: video.scenes[fallbackIndex]?.id ?? `fallback-${sceneType}`,
      sceneIndex: fallbackIndex,
      sceneType,
      startSeconds: video.renderPackage.sceneTimeline[fallbackIndex]?.startSeconds ?? 0,
      storyboardRole: "product-first-hook",
      textDensityTarget: "minimal",
    }
  );
}

function buildStrategySceneClassName(blueprint: StrategySceneBlueprint) {
  return [
    `strategy-storyboard-${toCssToken(blueprint.storyboardRole) || "story-beat"}`,
    `strategy-emphasis-${toCssToken(blueprint.materialEmphasis) || "dominant-material"}`,
    `strategy-text-${blueprint.textDensityTarget}`,
  ].join(" ");
}

function buildStrategySceneDataAttributes(blueprint: StrategySceneBlueprint) {
  return [
    `data-strategy-storyboard-role="${escapeHtml(blueprint.storyboardRole)}"`,
    `data-strategy-material-emphasis="${escapeHtml(blueprint.materialEmphasis)}"`,
    `data-strategy-motion-intent="${escapeHtml(blueprint.motionIntent)}"`,
    `data-strategy-focus-reason="${escapeHtml(blueprint.focusReason)}"`,
  ].join(" ");
}

function compactLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function compactVisualLabel(value: string, fallback: string, maxLength = 10) {
  const firstPhrase =
    value
      .trim()
      .split(/[，。；、,.;:：]/)
      .map((part) => part.trim())
      .find(Boolean) ?? fallback;

  return firstPhrase.length > maxLength ? firstPhrase.slice(0, maxLength) : firstPhrase;
}

const internalSoftwarePipelineLabelPattern = new RegExp(
  [
    ["product", "materials"].join(" "),
    ["truth", "model"].join(" "),
    ["launch", "distribution", "pack"].join(" "),
    ["launch", "pack"].join(" "),
    ["publish", "Receipt"].join(""),
    ["sub", "mitted"].join(""),
  ].join("|"),
  "i",
);

function normalizeSoftwareCustomerProofChip(value: string, fallback: string, maxLength = 8) {
  const normalized = value.trim().replace(/\s+/g, " ");

  if (!normalized || internalSoftwarePipelineLabelPattern.test(normalized)) {
    return fallback;
  }

  return normalizeConsumerProofChip(normalized, fallback, maxLength);
}

function normalizeConsumerProofChip(value: string, fallback: string, maxLength = 8) {
  const normalized = value.trim().replace(/\s+/g, " ");

  if (!normalized) {
    return fallback;
  }

  const spfMatch = normalized.match(/SPF\s*50\+?\s*PA\+{2,5}/i);

  if (spfMatch) {
    return spfMatch[0].replace(/\s+/g, " ");
  }

  if (normalized.includes("玻尿酸")) return "玻尿酸保湿";
  if (normalized.includes("轻薄成膜")) return "轻薄成膜";
  if (normalized.includes("清爽不黏")) return "清爽不黏";
  if (normalized.includes("拔干")) return "减少拔干";
  if (normalized.includes("敏感")) return "敏感肌可用";

  return compactVisualLabel(normalized, fallback, maxLength);
}

function buildConsumerProofChips(
  truth: DerivedProductTruth,
  singleFocusCopy: ReturnType<typeof buildSingleFocusCopyByProductType>,
  productType: ProductCreativeRoute["productType"],
) {
  if (productType === "software_tool") {
    return compactLines(
      [
        normalizeSoftwareCustomerProofChip(truth.proofPoints[0] ?? "", "亮点提炼", 12),
        normalizeSoftwareCustomerProofChip(truth.supportingBenefits[0] ?? "", "平台素材包", 8),
        normalizeSoftwareCustomerProofChip(truth.heroBenefit, "可发布成片", 8),
        normalizeSoftwareCustomerProofChip(singleFocusCopy.contrastCaption, "成品变化", 8),
      ],
      2,
    );
  }

  return compactLines(
    [
      normalizeConsumerProofChip(truth.proofPoints[0] ?? "", "可信证明", 12),
      normalizeConsumerProofChip(truth.supportingBenefits[0] ?? "", "上脸舒服", 8),
      normalizeConsumerProofChip(truth.heroBenefit, "轻薄成膜", 8),
      normalizeConsumerProofChip(singleFocusCopy.contrastCaption, "上脸舒服", 8),
    ],
    2,
  );
}

function buildProductTypeCalloutLabels(productType: ProductCreativeRoute["productType"]) {
  if (productType === "software_tool") {
    return {
      hero: "素材包就绪",
      contrast: "资料变成品",
      macro: "结果放大",
      proof: "亮点提炼",
      daily: "发布结果",
      close: "可直接发布",
    };
  }

  return {
    hero: "上脸不闷",
    contrast: "不卡粉感",
    macro: "质地轻薄",
    proof: "这点关键",
    daily: "日常好用",
    close: "先收藏",
  };
}

function buildChipMarkup(values: string[]) {
  return compactLines(values.map((value) => compactVisualLabel(value, "真实体验")), 4)
    .map((value) => `<span>${escapeHtml(value)}</span>`)
    .join("");
}

function buildImportSignalMotionProfile(truth: DerivedProductTruth) {
  const creativeImportSignals = compactLines(
    [...truth.creativeImportSignals, ...truth.creativeImportCaseTitles],
    8,
  );
  const joinedSignals = creativeImportSignals.join(" ");
  const hasTypewriterSignal = /打字机字幕|打字机|短字幕/.test(joinedSignals);
  const hasMaterialZoomSignal = /大画面素材|素材占画面|主素材|放大/.test(joinedSignals);
  const hasFocusRingSignal = /圈选|重点|证明|可信|高收藏/.test(joinedSignals);
  const hasRhythmSignal = /前三秒钩子|前三秒|强钩子|节奏/.test(joinedSignals);
  const isActive = creativeImportSignals.length > 0;

  return {
    creativeImportSignals,
    hasFocusRingSignal,
    hasMaterialZoomSignal,
    hasRhythmSignal,
    hasTypewriterSignal,
    headline: isActive ? "成片节奏" : "基础节奏",
    isActive,
    typewriterLabel: hasTypewriterSignal ? "短字幕节奏" : "短字幕节奏",
    materialZoomLabel: hasMaterialZoomSignal ? "素材主画面" : "素材主画面",
    focusRingLabel: hasFocusRingSignal ? "圈选证明点" : "圈选证明点",
    rhythmLabel: hasRhythmSignal ? "视频节奏线" : "视频节奏线",
  };
}

interface TemplateMaterialLayoutProfile {
  id: string;
  familyClass: string;
  rhythmLabel: string;
  materialRoleLayouts: {
    hero: string;
    detail: string;
    usage: string;
    close: string;
  };
  sceneVisualModes: string[];
}

interface TemplateSceneRhythmStep {
  id: string;
  className: string;
  animationName: string;
  captionName: string;
  duration: number;
  transition: string;
  rhythmIntent: string;
}

interface TemplateSceneRhythmPlan {
  id: string;
  label: string;
  steps: TemplateSceneRhythmStep[];
}

interface TemplateFamilyEffectOverlay {
  id: string;
  markup: string;
}

interface ProductTypeCompositionSkin {
  id: ProductCreativeRoute["productType"];
  label: string;
  className: string;
  accent: string;
  markup: string;
}

interface TemplateRankingDirector {
  className: string;
  openingCue: string;
  signalCue: string;
  motionCue: string;
  motionDirectiveCount: number;
}

interface EvidenceTemplateStructurePlanStep {
  sceneId: string;
  sceneClassName: string;
  sceneSelector: string;
  sceneType: SceneAssemblyType | TemplateSceneDirective["sceneType"];
  structureId:
    | "fullscreen-material"
    | "typewriter-proof"
    | "corner-guide"
    | "micro-caption"
    | "save-export";
  className: string;
  beat: string;
  start: number;
  duration: number;
}

interface SemanticSceneMotionPlanStep {
  sceneId: string;
  sceneClassName: string;
  sceneSelector: string;
  semanticEffect: string;
  className: string;
  start: number;
  duration: number;
  mediaFrom: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  mediaTo: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  spotlightFrom: {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
  };
  spotlightTo: {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
  };
  ease: string;
}

interface SceneLensMotionPlanStep {
  sceneId: string;
  sceneClassName: string;
  sceneSelector: string;
  lensMode: "hero-reveal" | "macro-inspect" | "proof-compare" | "usage-handheld";
  lensClassName: string;
  calloutLabel: string;
  start: number;
  duration: number;
  lensFrom: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  lensTo: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  calloutFrom: {
    x: number;
    y: number;
    scaleX: number;
    rotation: number;
  };
  calloutTo: {
    x: number;
    y: number;
    scaleX: number;
    rotation: number;
  };
  ease: string;
}

interface SceneCompositionVariantPlanStep {
  sceneId: string;
  sceneClassName: string;
  sceneSelector: string;
  variantId: string;
  className: string;
  start: number;
  duration: number;
  depthFrom: {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
  };
  depthTo: {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
  };
  foregroundFrom: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  foregroundTo: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  ease: string;
}

interface GuideAvatarPerformancePlanStep {
  sceneId: string;
  sceneClassName: string;
  sceneSelector: string;
  pose: AvatarExplainerVideo["scenes"][number]["avatarMotion"];
  poseSelector: string;
  performanceRole: string;
  attentionTarget: "hero-product" | "macro-lens" | "proof-cutaway" | "usage-focus";
  attentionClassName: string;
  gestureClassName: string;
  start: number;
  duration: number;
  avatarFrom: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  avatarTo: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  pulseFrom: {
    x: number;
    y: number;
    scale: number;
  };
  pulseTo: {
    x: number;
    y: number;
    scale: number;
  };
  trailFrom: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  trailTo: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  attentionFrom: {
    x: number;
    y: number;
    scaleX: number;
    rotation: number;
  };
  attentionTo: {
    x: number;
    y: number;
    scaleX: number;
    rotation: number;
  };
  ease: string;
}

function buildProductTypeCompositionSkin(productType: ProductCreativeRoute["productType"]): ProductTypeCompositionSkin {
  if (productType === "software_tool") {
    return {
      id: "software_tool",
      label: "软件工具结果演示",
      className: "product-type-skin-software_tool",
      accent: "ui-cursor",
      markup: `
        <div class="product-skin-effect-layer software-ui-cursor-scan" aria-hidden="true">
          <span class="software-ui-cursor-scan__panel"></span>
          <span class="software-ui-cursor-scan__path"></span>
          <i></i><i></i><i></i>
        </div>
      `,
    };
  }

  if (productType === "food_beverage") {
    return {
      id: "food_beverage",
      label: "食品饮料感官爆点",
      className: "product-type-skin-food_beverage",
      accent: "sensory-pop",
      markup: `
        <div class="product-skin-effect-layer food-sensory-burst" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i>
        </div>
      `,
    };
  }

  if (productType === "fashion_lifestyle") {
    return {
      id: "fashion_lifestyle",
      label: "服饰上身对比",
      className: "product-type-skin-fashion_lifestyle",
      accent: "fit-grid",
      markup: `
        <div class="product-skin-effect-layer fashion-fit-grid" aria-hidden="true">
          <i></i><i></i><i></i><i></i>
          <span></span>
        </div>
      `,
    };
  }

  if (productType === "home_lifestyle") {
    return {
      id: "home_lifestyle",
      label: "家居前后反差",
      className: "product-type-skin-home_lifestyle",
      accent: "before-after",
      markup: `
        <div class="product-skin-effect-layer home-before-after-split" aria-hidden="true">
          <i></i>
          <span></span>
          <b></b>
        </div>
      `,
    };
  }

  if (productType === "knowledge_service") {
    return {
      id: "knowledge_service",
      label: "知识服务步骤结果",
      className: "product-type-skin-knowledge_service",
      accent: "step-ladder",
      markup: `
        <div class="product-skin-effect-layer knowledge-step-ladder" aria-hidden="true">
          <i>01</i><i>02</i><i>03</i>
          <span></span>
        </div>
      `,
    };
  }

  if (productType === "generic_product") {
    return {
      id: "generic_product",
      label: "通用产品聚焦",
      className: "product-type-skin-generic_product",
      accent: "spotlight",
      markup: `
        <div class="product-skin-effect-layer generic-product-spotlight" aria-hidden="true">
          <i></i><i></i>
        </div>
      `,
    };
  }

  return {
    id: "skincare_beauty",
    label: "护肤美妆肤感证明",
    className: "product-type-skin-skincare_beauty",
    accent: "ingredient-orbit",
    markup: `
      <div class="product-skin-effect-layer skincare-ingredient-orbit" aria-hidden="true">
        <i></i><i></i><i></i>
        <span></span>
      </div>
    `,
  };
}

function buildTemplateMaterialLayoutProfile(templateFamily: string): TemplateMaterialLayoutProfile {
  if (templateFamily === "result-first-demo") {
    return {
      id: "result-first-demo",
      familyClass: "template-family-result-first-demo",
      rhythmLabel: "结果先行",
      materialRoleLayouts: {
        hero: "layout-hero-fullscreen layout-software-result-screen",
        detail: "layout-detail-macro-orbit layout-software-before-after",
        usage: "layout-usage-follow-pan layout-software-workflow-pan",
        close: "layout-save-stack layout-software-proof-close",
      },
      sceneVisualModes: [
        "result-screen-pop",
        "before-after-swipe",
        "step-detail-zoom",
        "proof-scan-lock",
        "workflow-follow-pan",
        "proof-stack-close",
      ],
    };
  }

  if (templateFamily === "sensory-first") {
    return {
      id: "sensory-first",
      familyClass: "template-family-sensory-first",
      rhythmLabel: "感官先行",
      materialRoleLayouts: {
        hero: "layout-hero-fullscreen layout-food-sensory-closeup",
        detail: "layout-detail-macro-orbit layout-food-texture-detail",
        usage: "layout-usage-follow-pan layout-food-handheld-scene",
        close: "layout-save-stack layout-food-save-stack",
      },
      sceneVisualModes: [
        "sensory-smash-open",
        "texture-swipe",
        "macro-focus-zoom",
        "ingredient-proof-scan",
        "lifestyle-follow-pan",
        "save-stack-close",
      ],
    };
  }

  if (templateFamily === "fit-check") {
    return {
      id: "fit-check",
      familyClass: "template-family-fit-check",
      rhythmLabel: "上身先行",
      materialRoleLayouts: {
        hero: "layout-hero-fullscreen layout-fashion-fit-result",
        detail: "layout-detail-macro-orbit layout-fashion-fabric-detail",
        usage: "layout-usage-follow-pan layout-fashion-outfit-switch",
        close: "layout-save-stack layout-fashion-save-outfit",
      },
      sceneVisualModes: [
        "fit-snap-open",
        "style-switch-swipe",
        "fabric-detail-zoom",
        "fit-proof-pin",
        "outfit-follow-pan",
        "save-outfit-close",
      ],
    };
  }

  if (templateFamily === "before-after") {
    return {
      id: "before-after",
      familyClass: "template-family-before-after",
      rhythmLabel: "反差先行",
      materialRoleLayouts: {
        hero: "layout-hero-fullscreen layout-home-before-after",
        detail: "layout-detail-macro-orbit layout-home-action-detail",
        usage: "layout-usage-follow-pan layout-home-space-scene",
        close: "layout-save-stack layout-home-save-contrast",
      },
      sceneVisualModes: [
        "before-after-snap-open",
        "contrast-wipe-hold",
        "function-detail-zoom",
        "result-proof-scan",
        "space-follow-pan",
        "save-before-after-close",
      ],
    };
  }

  if (templateFamily === "result-preview") {
    return {
      id: "result-preview",
      familyClass: "template-family-result-preview",
      rhythmLabel: "成果预览",
      materialRoleLayouts: {
        hero: "layout-hero-fullscreen layout-knowledge-result-preview",
        detail: "layout-detail-macro-orbit layout-knowledge-step-ladder",
        usage: "layout-usage-follow-pan layout-knowledge-audience-fit",
        close: "layout-save-stack layout-knowledge-save-result",
      },
      sceneVisualModes: [
        "result-preview-open",
        "problem-to-result-swipe",
        "step-card-zoom",
        "proof-card-scan",
        "fit-audience-pan",
        "save-result-close",
      ],
    };
  }

  return {
    id: "single-focus-seeding",
    familyClass: "template-family-single-focus-seeding",
    rhythmLabel: "单点种草",
    materialRoleLayouts: {
      hero: "layout-hero-fullscreen layout-skincare-product-hero",
      detail: "layout-detail-macro-orbit layout-skincare-texture-proof",
      usage: "layout-usage-follow-pan layout-skincare-usage-scenario",
      close: "layout-save-stack layout-skincare-save-reason",
    },
    sceneVisualModes: [
      "full-screen-smash-zoom",
      "split-screen-swipe",
      "macro-focus-zoom",
      "proof-scan-lock",
      "handheld-follow-pan",
      "save-card-close",
    ],
  };
}

function rhythmStep(
  id: string,
  className: string,
  animationName: string,
  captionName: string,
  duration: number,
  transition: string,
  rhythmIntent: string,
): TemplateSceneRhythmStep {
  return {
    id,
    className,
    animationName,
    captionName,
    duration,
    rhythmIntent,
    transition,
  };
}

function buildTemplateSceneRhythmPlan(templateFamily: string): TemplateSceneRhythmPlan {
  if (templateFamily === "result-first-demo") {
    return {
      id: "result-first-demo-rhythm",
      label: "结果 2 秒先出来，再解释前后差异",
      steps: [
        rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 2.6, "result-screen-pop", "先给结果界面，快速建立价值"),
        rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 4.4, "before-after-swipe", "切回原始混乱输入，制造差异"),
        rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 4.2, "step-detail-zoom", "放大关键字段和前后变化"),
        rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.2, "proof-scan-lock", "单独锁定可信证明，避免和细节镜头混在一起"),
        rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.0, "workflow-follow-pan", "用真实工作流说明怎么用"),
        rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 3.8, "proof-stack-close", "收束成可转发的结果理由"),
      ],
    };
  }

  if (templateFamily === "sensory-first") {
    return {
      id: "sensory-first-rhythm",
      label: "前三秒先给感官瞬间，再补口味/成分",
      steps: [
        rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 2.4, "sensory-smash-open", "用开袋/入口瞬间抢注意力"),
        rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 3.7, "texture-swipe", "用口感反差解释为什么想尝"),
        rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 4.0, "macro-focus-zoom", "放大配料或质地证明"),
        rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.1, "ingredient-proof-scan", "把配料或口感证明单独扫出来"),
        rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.5, "lifestyle-follow-pan", "放进早餐/办公室/运动后场景"),
        rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 3.4, "save-stack-close", "用收藏理由收尾"),
      ],
    };
  }

  if (templateFamily === "fit-check") {
    return {
      id: "fit-check-rhythm",
      label: "先看上身，再看质感和搭配",
      steps: [
        rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 2.8, "fit-snap-open", "先给上身效果和整体比例"),
        rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 3.8, "style-switch-swipe", "快速切出不好搭和好搭的差别"),
        rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 4.0, "fabric-detail-zoom", "放大材质、版型或细节"),
        rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.1, "fit-proof-pin", "把版型或材质证明钉在画面上"),
        rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.4, "outfit-follow-pan", "把单品放进通勤/周末场景"),
        rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 3.6, "save-outfit-close", "收成可收藏搭配建议"),
      ],
    };
  }

  if (templateFamily === "before-after") {
    return {
      id: "before-after-rhythm",
      label: "先给前后反差，再解释使用动作",
      steps: [
        rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 2.7, "before-after-snap-open", "开场先定格前后变化"),
        rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 4.5, "contrast-wipe-hold", "用滑动对比拉住注意力"),
        rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 3.8, "function-detail-zoom", "放大结构或动作细节"),
        rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.2, "result-proof-scan", "把前后变化的证明点单独停住"),
        rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.3, "space-follow-pan", "放进真实空间判断是否需要"),
        rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 3.7, "save-before-after-close", "用一个生活改善理由收尾"),
      ],
    };
  }

  if (templateFamily === "result-preview") {
    return {
      id: "result-preview-rhythm",
      label: "先看最终成果，再拆步骤和适合人群",
      steps: [
        rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 2.8, "result-preview-open", "先展示学完/拿到的结果"),
        rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 3.9, "problem-to-result-swipe", "从看不懂切到结果可见"),
        rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 4.2, "step-card-zoom", "把方法拆成少量步骤"),
        rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.1, "proof-card-scan", "把成果证明单独变成可停留的一屏"),
        rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.0, "fit-audience-pan", "让用户判断自己能不能马上用"),
        rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 4.1, "save-result-close", "收成领取/收藏理由"),
      ],
    };
  }

  return {
    id: "single-focus-seeding-rhythm",
    label: "一个主卖点贯穿，细节证明后收收藏",
    steps: [
      rhythmStep("hook-material", "sf-scene-hook", "sf-hook-scene", "sf-hook-caption", 3.4, "full-screen-smash-zoom", "先让产品和主卖点占满画面"),
      rhythmStep("pain-contrast", "sf-scene-contrast", "sf-contrast-scene", "sf-contrast-caption", 4.1, "split-screen-swipe", "用一个反差解释为什么停留"),
      rhythmStep("proof-macro", "sf-scene-macro", "sf-macro-scene", "sf-macro-caption", 4.1, "macro-focus-zoom", "放大证明点减少长文字"),
      rhythmStep("proof-spotlight", "sf-scene-proof", "sf-proof-scene", "sf-proof-caption", 3.2, "proof-scan-lock", "把可信证明单独停一屏"),
      rhythmStep("daily-proof", "sf-scene-daily", "sf-daily-scene", "sf-daily-caption", 4.2, "handheld-follow-pan", "放进真实日常使用场景"),
      rhythmStep("save-close", "sf-scene-close", "sf-close-scene", "sf-close-caption", 4.2, "save-card-close", "用收藏理由结束"),
    ],
  };
}

function buildTemplateFamilyEffectOverlay(templateFamily: string): TemplateFamilyEffectOverlay {
  if (templateFamily === "result-first-demo") {
    return {
      id: "result-cursor-path",
      markup: `
        <div class="template-family-effect-layer result-cursor-path" aria-hidden="true">
          <div class="result-cursor-path__panel">
            <i></i><i></i><i></i>
          </div>
          <span class="result-cursor-path__scan"></span>
          <span class="result-cursor-path__cursor"></span>
        </div>
      `,
    };
  }

  if (templateFamily === "sensory-first") {
    return {
      id: "sensory-burst-lines",
      markup: `
        <div class="template-family-effect-layer sensory-burst-lines" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i>
        </div>
      `,
    };
  }

  if (templateFamily === "fit-check") {
    return {
      id: "fit-check-snap-grid",
      markup: `
        <div class="template-family-effect-layer fit-check-snap-grid" aria-hidden="true">
          <i></i><i></i><i></i><i></i>
        </div>
      `,
    };
  }

  if (templateFamily === "before-after") {
    return {
      id: "before-after-split-handle",
      markup: `
        <div class="template-family-effect-layer before-after-split-handle" aria-hidden="true">
          <i></i>
          <span></span>
          <b></b>
        </div>
      `,
    };
  }

  if (templateFamily === "result-preview") {
    return {
      id: "result-preview-step-stack",
      markup: `
        <div class="template-family-effect-layer result-preview-step-stack" aria-hidden="true">
          <i>01</i><i>02</i><i>03</i>
        </div>
      `,
    };
  }

  return {
    id: "seeding-focus-pulse",
    markup: `
      <div class="template-family-effect-layer seeding-focus-pulse" aria-hidden="true">
        <i></i><i></i><i></i>
      </div>
    `,
  };
}

function buildSingleFocusCopyByProductType(
  productType: ProductCreativeRoute["productType"],
  truth: DerivedProductTruth,
  projectName?: string,
) {
  const productDisplayName = compactVisualLabel(projectName ?? truth.productCategory, truth.productCategory, 14);
  if (productType === "software_tool") {
    return {
      openingBadge: "先看成品",
      hookCaption: "产品资料直接变成平台素材包",
      contrastNegative: "资料散乱",
      contrastCaption: "先看最后能发出去什么",
      macroBadge: "看素材包",
      macroCaption: "原来要手工拼半天，现在直接看成品变化",
      dailyFrame: "资料 / 亮点 / 图文 / 视频",
      dailyCaption: "从资料到分发，用户一眼能看懂",
      closeLine: `内容冷启动时，先用${productDisplayName}生成一套可发布素材。`,
      closeCaption: "上传资料，拿到可发布图文和视频",
    };
  }

  if (productType === "food_beverage") {
    return {
      openingBadge: "先馋一下",
      hookCaption: "第一眼先看想不想入口",
      contrastNegative: "没胃口",
      contrastCaption: "不是参数多，是第一眼想尝",
      macroBadge: "看口感",
      macroCaption: "质地和入口瞬间，要比文字更有说服力",
      dailyFrame: "早餐 / 办公 / 运动后",
      dailyCaption: "把它放进真实一天，才像会被收藏的内容",
      closeLine: "下次不知道吃什么，可以先把这个记下来。",
      closeCaption: "让用户先想象使用，再考虑购买",
    };
  }

  if (productType === "fashion_lifestyle") {
    return {
      openingBadge: "先看上身",
      hookCaption: "穿上效果先给你看",
      contrastNegative: "不好搭",
      contrastCaption: "不是款式多，是穿上之后对不对",
      macroBadge: "看质感",
      macroCaption: "材质、版型和搭配场景一起给答案",
      dailyFrame: "通勤 / 周末 / 出游",
      dailyCaption: "一件单品要进场景，用户才知道怎么用",
      closeLine: "下次搭配前，先看它适不适合自己的日常。",
      closeCaption: "用搭配结果替代空泛形容词",
    };
  }

  if (productType === "home_lifestyle") {
    return {
      openingBadge: "先看变化",
      hookCaption: "先看家里会不会真的变轻松",
      contrastNegative: "太占地",
      contrastCaption: "不是介绍功能，是先看到生活变轻松",
      macroBadge: "看细节",
      macroCaption: "结构和使用动作，要服务前后对比",
      dailyFrame: "厨房 / 客厅 / 卧室",
      dailyCaption: "放到真实空间，用户才会判断是否需要",
      closeLine: "下次整理生活，可以先看这个细节值不值。",
      closeCaption: "前后对比越清楚，理解成本越低",
    };
  }

  if (productType === "knowledge_service") {
    return {
      openingBadge: "先看成果",
      hookCaption: "先看最后能拿到什么",
      contrastNegative: "看不懂",
      contrastCaption: "不是先讲课程，是先展示学完得到什么",
      macroBadge: "看步骤",
      macroCaption: "方法要拆成可执行的小动作",
      dailyFrame: "问题 / 方法 / 结果",
      dailyCaption: "把抽象知识变成屏幕上可见的变化",
      closeLine: "下次想系统学，可以先看它最后能交付什么。",
      closeCaption: "成果先出现，用户才愿意听过程",
    };
  }

  if (productType === "skincare_beauty") {
    return {
      openingBadge: "夏天出门前",
      hookCaption: "先看上脸会不会闷",
      contrastNegative: "怕闷",
      contrastCaption: "不是参数多，是上脸舒服",
      macroBadge: "看质地",
      macroCaption: "重点只圈这里，别分散注意力",
      dailyFrame: "通勤 / 妆前 / 补涂",
      dailyCaption: "真实使用感，比堆卖点更容易停留",
      closeLine: "下次买防晒，先看肤感。",
      closeCaption: "这类肤感，先收藏再说",
    };
  }

  return {
    openingBadge: "先看这一点",
    hookCaption: "先看第一眼能不能懂",
    contrastNegative: "不确定",
    contrastCaption: "不是卖点多，是第一眼要看懂",
    macroBadge: "看细节",
    macroCaption: "把证明点放大，不靠长文字解释",
    dailyFrame: "场景 / 细节 / 结果",
    dailyCaption: "把产品放进真实使用场景里",
    closeLine: "下次选择前，可以先拿它做个对比。",
    closeCaption: "只保留一个清楚的行动理由",
  };
}

function buildStoryboardCards(video: AvatarExplainerVideo) {
  return video.scenes
    .slice(0, 4)
    .map(
      (scene, index) => `
        <article class="story-card">
          <span>0${index + 1}</span>
          <strong>${escapeHtml(scene.subtitle)}</strong>
        </article>
      `,
    )
    .join("");
}

const MIXED_MODE_SCENES = [
  {
    id: "opening-product",
    className: "scene-opening",
    animationName: "scene-opening-cycle",
    start: 0,
    duration: 3,
    transition: "snap-zoom",
  },
  {
    id: "texture-test",
    className: "scene-texture-test",
    animationName: "scene-texture-test-cycle",
    start: 3,
    duration: 3.5,
    transition: "macro-wipe",
  },
  {
    id: "handheld-proof",
    className: "scene-handheld-proof",
    animationName: "scene-handheld-proof-cycle",
    start: 6.5,
    duration: 3.5,
    transition: "handheld-pan",
  },
  {
    id: "compare-proof",
    className: "scene-compare-proof",
    animationName: "scene-compare-proof-cycle",
    start: 10,
    duration: 3.5,
    transition: "split-pop",
  },
  {
    id: "daily-routine",
    className: "scene-daily-routine",
    animationName: "scene-daily-routine-cycle",
    start: 13.5,
    duration: 4,
    transition: "phone-swipe",
  },
  {
    id: "save-cue",
    className: "scene-save-cue",
    animationName: "scene-save-cue-cycle",
    start: 17.5,
    duration: 4.5,
    transition: "warm-close",
  },
];

const AI_TOOL_DEMO_SCENES = [
  {
    id: "result-hook",
    className: "scene-opening",
    animationName: "ai-demo-result-hook-cycle",
    start: 0,
    duration: 5,
    transition: "progress-snap",
  },
  {
    id: "material-intake",
    className: "scene-texture-test",
    animationName: "ai-demo-material-intake-cycle",
    start: 5,
    duration: 6,
    transition: "screen-wipe",
  },
  {
    id: "compiler-workbench",
    className: "scene-handheld-proof",
    animationName: "ai-demo-compiler-workbench-cycle",
    start: 11,
    duration: 7,
    transition: "card-stack",
  },
  {
    id: "video-render",
    className: "scene-compare-proof",
    animationName: "ai-demo-video-render-cycle",
    start: 18,
    duration: 7,
    transition: "timeline-zoom",
  },
  {
    id: "distribution-confirm",
    className: "scene-daily-routine",
    animationName: "ai-demo-distribution-confirm-cycle",
    start: 25,
    duration: 7,
    transition: "queue-scan",
  },
  {
    id: "result-feedback",
    className: "scene-save-cue",
    animationName: "ai-demo-result-feedback-cycle",
    start: 32,
    duration: 8,
    transition: "receipt-close",
  },
];

function formatPercent(value: number) {
  return `${Number(value.toFixed(3))}%`;
}

function buildSceneCompositionVariantId(directive: TemplateSceneDirective) {
  const semanticToken = (toCssToken(directive.semanticEffect) || "").replace(/_/g, "-");

  if (directive.sceneType === "hook" || semanticToken.includes("texture-ring")) {
    return "product-poster-open";
  }

  if (directive.sceneType === "pain-point" || semanticToken.includes("skinfeel") || semanticToken.includes("wipe")) {
    return "soft-contrast-wipe";
  }

  if (directive.sceneType === "mechanism" || semanticToken.includes("ingredient") || semanticToken.includes("orbit")) {
    return "orbit-macro-proof";
  }

  if (directive.sceneType === "proof" || semanticToken.includes("proof") || semanticToken.includes("scan")) {
    return "proof-scan-stack";
  }

  if (directive.sceneType === "scenario" || semanticToken.includes("scenario") || semanticToken.includes("light")) {
    return "lifestyle-light-pan";
  }

  if (directive.sceneType === "cta" || semanticToken.includes("save") || semanticToken.includes("card")) {
    return "save-card-collage";
  }

  return "material-focus-frame";
}

function buildSceneCompositionVariantPlan(
  scenes: Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>,
  sceneDirectives: TemplateSceneDirective[],
): SceneCompositionVariantPlanStep[] {
  return scenes.map((scene, index) => {
    const directive = sceneDirectives[index];
    const fallbackDirective = sceneDirectives[0];
    const variantId = directive ? buildSceneCompositionVariantId(directive) : "material-focus-frame";
    const base = {
      sceneId: directive?.sceneId || fallbackDirective?.sceneId || scene.id,
      sceneClassName: scene.className,
      sceneSelector: `.${scene.className}`,
      variantId,
      className: `composition-variant-${variantId}`,
      start: scene.start,
      duration: scene.duration,
    };

    if (variantId === "soft-contrast-wipe") {
      return {
        ...base,
        depthFrom: { x: -260, y: 0, scaleX: 0.42, scaleY: 1.08, rotation: -3 },
        depthTo: { x: 280, y: 0, scaleX: 1.12, scaleY: 1.08, rotation: 3 },
        foregroundFrom: { x: -48, y: 26, scale: 0.88, rotation: -4 },
        foregroundTo: { x: 0, y: 0, scale: 1, rotation: 0 },
        ease: "sine.inOut",
      };
    }

    if (variantId === "orbit-macro-proof") {
      return {
        ...base,
        depthFrom: { x: 80, y: 180, scaleX: 0.62, scaleY: 0.62, rotation: -28 },
        depthTo: { x: -90, y: -120, scaleX: 1.18, scaleY: 1.18, rotation: 28 },
        foregroundFrom: { x: 36, y: 62, scale: 0.78, rotation: 8 },
        foregroundTo: { x: -10, y: 0, scale: 1, rotation: -2 },
        ease: "power1.inOut",
      };
    }

    if (variantId === "proof-scan-stack") {
      return {
        ...base,
        depthFrom: { x: -300, y: -80, scaleX: 0.22, scaleY: 0.78, rotation: 0 },
        depthTo: { x: 300, y: 88, scaleX: 1.14, scaleY: 0.82, rotation: 0 },
        foregroundFrom: { x: 62, y: 34, scale: 0.82, rotation: 4 },
        foregroundTo: { x: 0, y: -6, scale: 1, rotation: 0 },
        ease: "power3.inOut",
      };
    }

    if (variantId === "lifestyle-light-pan") {
      return {
        ...base,
        depthFrom: { x: 300, y: -160, scaleX: 0.72, scaleY: 1.2, rotation: 16 },
        depthTo: { x: -320, y: 160, scaleX: 1.25, scaleY: 1.08, rotation: -10 },
        foregroundFrom: { x: 44, y: 40, scale: 0.88, rotation: -3 },
        foregroundTo: { x: -18, y: 0, scale: 1, rotation: 0 },
        ease: "power2.inOut",
      };
    }

    if (variantId === "save-card-collage") {
      return {
        ...base,
        depthFrom: { x: 160, y: 220, scaleX: 0.46, scaleY: 0.66, rotation: -18 },
        depthTo: { x: -100, y: -120, scaleX: 1.04, scaleY: 1.02, rotation: 10 },
        foregroundFrom: { x: 96, y: 84, scale: 0.7, rotation: 9 },
        foregroundTo: { x: 0, y: 0, scale: 1, rotation: -1 },
        ease: "back.out(1.35)",
      };
    }

    return {
      ...base,
      depthFrom: { x: -60, y: 160, scaleX: 0.68, scaleY: 0.68, rotation: -12 },
      depthTo: { x: 70, y: -92, scaleX: 1.06, scaleY: 1.06, rotation: 10 },
      foregroundFrom: { x: -28, y: 42, scale: 0.82, rotation: -5 },
      foregroundTo: { x: 0, y: 0, scale: 1, rotation: 0 },
      ease: "expo.out",
    };
  });
}

function buildGuideAvatarAttentionCue(
  sceneType: SceneAssemblyType | AvatarExplainerVideo["scenes"][number]["type"] | undefined,
  sceneClassName: string,
): Pick<
  GuideAvatarPerformancePlanStep,
  "attentionTarget" | "attentionClassName" | "attentionFrom" | "attentionTo"
> {
  if (sceneType === "mechanism" || sceneClassName.includes("macro")) {
    return {
      attentionTarget: "macro-lens",
      attentionClassName: "guide-attention-target-macro-lens",
      attentionFrom: { x: 34, y: 18, scaleX: 0.18, rotation: -22 },
      attentionTo: { x: -172, y: -94, scaleX: 1, rotation: -17 },
    };
  }

  if (sceneType === "proof" || sceneClassName.includes("proof") || sceneClassName.includes("contrast")) {
    return {
      attentionTarget: "proof-cutaway",
      attentionClassName: "guide-attention-target-proof-cutaway",
      attentionFrom: { x: 28, y: 16, scaleX: 0.16, rotation: -30 },
      attentionTo: { x: -212, y: -112, scaleX: 1, rotation: -24 },
    };
  }

  if (sceneType === "scenario" || sceneClassName.includes("daily")) {
    return {
      attentionTarget: "usage-focus",
      attentionClassName: "guide-attention-target-usage-focus",
      attentionFrom: { x: 18, y: 8, scaleX: 0.2, rotation: 34 },
      attentionTo: { x: -32, y: -46, scaleX: 1.12, rotation: 46 },
    };
  }

  return {
    attentionTarget: "hero-product",
    attentionClassName: "guide-attention-target-hero-product",
    attentionFrom: { x: 32, y: 18, scaleX: 0.18, rotation: -18 },
    attentionTo: { x: -188, y: -102, scaleX: 1, rotation: -12 },
  };
}

function buildGuideAvatarPerformancePlan(
  scenes: Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>,
  sceneDirectives: TemplateSceneDirective[],
  videoScenes: AvatarExplainerVideo["scenes"],
): GuideAvatarPerformancePlanStep[] {
  return scenes.map((scene, index) => {
    const directive = sceneDirectives[index];
    const videoScene = videoScenes[index];
    const sceneType = directive?.sceneType ?? videoScene?.type;
    const attentionCue = buildGuideAvatarAttentionCue(sceneType, scene.className);
    const pose: AvatarExplainerVideo["scenes"][number]["avatarMotion"] =
      directive?.avatarGesture ?? videoScene?.avatarMotion ?? (sceneType === "cta" ? "close" : "talk");
    const roleToken = toCssToken(directive?.variantSceneRole || sceneType || scene.id) || "scene";
    const base = {
      sceneId: directive?.sceneId || videoScene?.id || scene.id,
      sceneClassName: scene.className,
      sceneSelector: `.${scene.className}`,
      pose,
      poseSelector: `.guide-character-${pose}`,
      performanceRole: roleToken,
      ...attentionCue,
      start: scene.start,
      duration: scene.duration,
    };

    if (pose === "enter") {
      return {
        ...base,
        gestureClassName: "guide-avatar-point-sweep",
        avatarFrom: { x: 86, y: 32, scale: 0.9, rotation: 5 },
        avatarTo: { x: -10, y: -12, scale: 1.04, rotation: -2 },
        pulseFrom: { x: 34, y: 18, scale: 0.52 },
        pulseTo: { x: -32, y: -20, scale: 1.18 },
        trailFrom: { x: 58, y: 32, scale: 0.7, rotation: -18 },
        trailTo: { x: -92, y: -38, scale: 1.12, rotation: 12 },
        ease: "back.out(1.35)",
      };
    }

    if (pose === "emphasize") {
      return {
        ...base,
        gestureClassName: "guide-avatar-hand-pop",
        avatarFrom: { x: 28, y: 20, scale: 0.94, rotation: 3 },
        avatarTo: { x: -18, y: -24, scale: 1.1, rotation: -4 },
        pulseFrom: { x: 18, y: 4, scale: 0.56 },
        pulseTo: { x: -44, y: -24, scale: 1.28 },
        trailFrom: { x: 38, y: 22, scale: 0.58, rotation: 8 },
        trailTo: { x: -68, y: -50, scale: 1.2, rotation: -20 },
        ease: "elastic.out(1, 0.62)",
      };
    }

    if (pose === "pause") {
      return {
        ...base,
        gestureClassName: "guide-avatar-nod-bounce",
        avatarFrom: { x: 18, y: 10, scale: 0.96, rotation: 1 },
        avatarTo: { x: 2, y: -14, scale: 1.02, rotation: 2 },
        pulseFrom: { x: 8, y: 10, scale: 0.46 },
        pulseTo: { x: -18, y: -14, scale: 0.96 },
        trailFrom: { x: 28, y: 10, scale: 0.52, rotation: -6 },
        trailTo: { x: -24, y: -44, scale: 0.9, rotation: 8 },
        ease: "sine.inOut",
      };
    }

    if (pose === "close") {
      return {
        ...base,
        gestureClassName: "guide-avatar-close-wave",
        avatarFrom: { x: 44, y: 22, scale: 0.92, rotation: 4 },
        avatarTo: { x: -24, y: -18, scale: 1.08, rotation: -5 },
        pulseFrom: { x: 24, y: 16, scale: 0.48 },
        pulseTo: { x: -58, y: -28, scale: 1.12 },
        trailFrom: { x: 50, y: 24, scale: 0.5, rotation: 18 },
        trailTo: { x: -82, y: -46, scale: 1.08, rotation: -18 },
        ease: "power3.out",
      };
    }

    return {
      ...base,
      gestureClassName: "guide-avatar-breath-loop",
      avatarFrom: { x: 24, y: 14, scale: 0.96, rotation: 2 },
      avatarTo: { x: -8, y: -18, scale: 1.04, rotation: -1 },
      pulseFrom: { x: 18, y: 8, scale: 0.5 },
      pulseTo: { x: -22, y: -18, scale: 1.06 },
      trailFrom: { x: 34, y: 14, scale: 0.48, rotation: -10 },
      trailTo: { x: -44, y: -34, scale: 0.98, rotation: 10 },
      ease: "power2.inOut",
    };
  });
}

function buildSceneLensMotionPlan(
  scenes: Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>,
  sceneDirectives: TemplateSceneDirective[],
  productType: ProductCreativeRoute["productType"],
): SceneLensMotionPlanStep[] {
  const calloutLabels = buildProductTypeCalloutLabels(productType);

  return scenes.map((scene, index) => {
    const directive = sceneDirectives[index];
    const sceneType = directive?.sceneType;
    const base = {
      sceneId: directive?.sceneId || scene.id,
      sceneClassName: scene.className,
      sceneSelector: `.${scene.className}`,
      start: scene.start,
      duration: scene.duration,
    };

    if (sceneType === "mechanism" || scene.className.includes("macro")) {
      return {
        ...base,
        lensMode: "macro-inspect",
        lensClassName: "semantic-lens-macro-inspect",
        calloutLabel: calloutLabels.macro,
        lensFrom: { x: -34, y: 28, scale: 0.78, rotation: -8 },
        lensTo: { x: 18, y: -12, scale: 1.08, rotation: 4 },
        calloutFrom: { x: 110, y: -24, scaleX: 0.18, rotation: -10 },
        calloutTo: { x: 12, y: 0, scaleX: 1, rotation: -4 },
        ease: "power2.inOut",
      };
    }

    if (sceneType === "proof" || scene.className.includes("proof")) {
      return {
        ...base,
        lensMode: "proof-compare",
        lensClassName: "semantic-lens-proof-compare",
        calloutLabel: calloutLabels.proof,
        lensFrom: { x: -120, y: -18, scale: 0.72, rotation: 0 },
        lensTo: { x: 120, y: 12, scale: 1.04, rotation: 0 },
        calloutFrom: { x: -140, y: 12, scaleX: 0.16, rotation: 0 },
        calloutTo: { x: 18, y: 0, scaleX: 1, rotation: 0 },
        ease: "power3.inOut",
      };
    }

    if (sceneType === "scenario" || scene.className.includes("daily")) {
      return {
        ...base,
        lensMode: "usage-handheld",
        lensClassName: "semantic-lens-usage-handheld",
        calloutLabel: calloutLabels.daily,
        lensFrom: { x: 80, y: 40, scale: 0.86, rotation: 6 },
        lensTo: { x: -42, y: -18, scale: 1.08, rotation: -3 },
        calloutFrom: { x: 120, y: 30, scaleX: 0.18, rotation: -18 },
        calloutTo: { x: -16, y: 0, scaleX: 1, rotation: -12 },
        ease: "sine.inOut",
      };
    }

    return {
      ...base,
      lensMode: "hero-reveal",
      lensClassName: "semantic-lens-hero-reveal",
      calloutLabel: index === 0 ? calloutLabels.hero : calloutLabels.close,
      lensFrom: { x: 42, y: 58, scale: 0.82, rotation: 4 },
      lensTo: { x: -18, y: -12, scale: 1.06, rotation: -2 },
      calloutFrom: { x: 92, y: 24, scaleX: 0.22, rotation: -8 },
      calloutTo: { x: 0, y: 0, scaleX: 1, rotation: -3 },
      ease: "back.out(1.18)",
    };
  });
}

function buildSemanticSceneMotionPlan(
  scenes: Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>,
  sceneDirectives: TemplateSceneDirective[],
): SemanticSceneMotionPlanStep[] {
  return scenes.map((scene, index) => {
    const directive = sceneDirectives[index];
    const semanticEffect = directive?.semanticEffect || scene.transition;
    const token = toCssToken(semanticEffect) || "focus";
    const base = {
      sceneId: directive?.sceneId || scene.id,
      sceneClassName: scene.className,
      sceneSelector: `.${scene.className}`,
      semanticEffect,
      className: `semantic-effect-${token}`,
      start: scene.start,
      duration: scene.duration,
    };

    if (token.includes("skinfeel") || token.includes("wipe") || token.includes("contrast")) {
      return {
        ...base,
        mediaFrom: { x: -18, y: 0, scale: 1.05, rotation: -0.6 },
        mediaTo: { x: 22, y: 0, scale: 1.14, rotation: 0.3 },
        spotlightFrom: { x: -330, y: 42, scaleX: 0.34, scaleY: 1.1, rotation: -5 },
        spotlightTo: { x: 310, y: -18, scaleX: 1.04, scaleY: 1.16, rotation: 4 },
        ease: "sine.inOut",
      };
    }

    if (token.includes("ingredient") || token.includes("orbit") || token.includes("macro")) {
      return {
        ...base,
        mediaFrom: { x: 8, y: 26, scale: 1.14, rotation: -1.8 },
        mediaTo: { x: -18, y: -22, scale: 1.28, rotation: 1.4 },
        spotlightFrom: { x: -70, y: 165, scaleX: 0.54, scaleY: 0.54, rotation: -22 },
        spotlightTo: { x: 92, y: -116, scaleX: 1.18, scaleY: 1.18, rotation: 24 },
        ease: "power1.inOut",
      };
    }

    if (token.includes("scenario") || token.includes("light") || token.includes("pan")) {
      return {
        ...base,
        mediaFrom: { x: 34, y: 10, scale: 1.08, rotation: 0.5 },
        mediaTo: { x: -48, y: -10, scale: 1.17, rotation: -0.4 },
        spotlightFrom: { x: 280, y: -150, scaleX: 0.7, scaleY: 1.3, rotation: 18 },
        spotlightTo: { x: -290, y: 156, scaleX: 1.2, scaleY: 1.1, rotation: -12 },
        ease: "power2.inOut",
      };
    }

    if (token.includes("proof") || token.includes("scan")) {
      return {
        ...base,
        mediaFrom: { x: 0, y: 18, scale: 1.1, rotation: 0 },
        mediaTo: { x: 0, y: -18, scale: 1.18, rotation: 0 },
        spotlightFrom: { x: -260, y: -84, scaleX: 0.32, scaleY: 0.9, rotation: 0 },
        spotlightTo: { x: 270, y: 74, scaleX: 1.1, scaleY: 0.9, rotation: 0 },
        ease: "power3.inOut",
      };
    }

    if (token.includes("save") || token.includes("card") || token.includes("close")) {
      return {
        ...base,
        mediaFrom: { x: -20, y: 14, scale: 1.04, rotation: -0.8 },
        mediaTo: { x: 12, y: -20, scale: 1.16, rotation: 0.8 },
        spotlightFrom: { x: 180, y: 210, scaleX: 0.45, scaleY: 0.68, rotation: -18 },
        spotlightTo: { x: -80, y: -96, scaleX: 1, scaleY: 1.02, rotation: 8 },
        ease: "back.out(1.25)",
      };
    }

    return {
      ...base,
      mediaFrom: { x: 0, y: 16, scale: 1.02, rotation: -0.4 },
      mediaTo: { x: 0, y: -16, scale: 1.16, rotation: 0.4 },
      spotlightFrom: { x: -120, y: 130, scaleX: 0.48, scaleY: 0.72, rotation: -12 },
      spotlightTo: { x: 120, y: -80, scaleX: 1.04, scaleY: 1.04, rotation: 10 },
      ease: "expo.out",
    };
  });
}

function buildSceneVisibilityCss(totalSeconds: number) {
  return MIXED_MODE_SCENES.map((scene, index) => {
    const start = (scene.start / totalSeconds) * 100;
    const fadeInEnd = ((scene.start + Math.min(0.45, scene.duration * 0.22)) / totalSeconds) * 100;
    const fadeOutStart =
      ((scene.start + Math.max(scene.duration - 0.45, scene.duration * 0.78)) / totalSeconds) * 100;
    const end = ((scene.start + scene.duration) / totalSeconds) * 100;
    const hiddenBefore =
      scene.start === 0
        ? `0%, ${formatPercent(fadeOutStart)}`
        : `0%, ${formatPercent(start)} {
          opacity: 0;
          transform: scale(1.06) translateY(34px);
          filter: blur(8px);
        }

        ${formatPercent(fadeInEnd)}, ${formatPercent(fadeOutStart)}`;

    return `
        [data-composition-id="avatar-explainer-preview"] .${scene.className} {
          z-index: ${index + 2};
          animation-name: ${scene.animationName};
        }

        @keyframes ${scene.animationName} {
          ${hiddenBefore} {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0);
          }

          ${formatPercent(end)}, 100% {
            opacity: 0;
            transform: scale(0.97) translateY(-24px);
            filter: blur(5px);
          }
        }
      `;
  }).join("");
}

function buildTypewriterCueCss(totalSeconds: number) {
  const cueNames = ["opening", "texture", "proof", "compare", "routine", "save"];

  return MIXED_MODE_SCENES.map((scene, index) => {
    const cueName = cueNames[index] ?? scene.id;
    const isBrightDetailCue = ["pain-contrast", "proof-macro", "proof-spotlight"].includes(scene.id);
    const start = (scene.start / totalSeconds) * 100;
    const revealStart = ((scene.start + 0.16) / totalSeconds) * 100;
    const revealEnd = ((scene.start + (isBrightDetailCue ? 0.34 : Math.min(1.18, scene.duration * 0.45))) / totalSeconds) * 100;
    const holdEnd = ((scene.start + Math.max(scene.duration - 0.44, scene.duration * 0.78)) / totalSeconds) * 100;
    const end = ((scene.start + scene.duration) / totalSeconds) * 100;

    return `
        @keyframes typewriter-${cueName} {
          0%, ${formatPercent(start)} {
            opacity: 0;
            clip-path: inset(0 100% 0 0);
            transform: translateY(10px);
          }

          ${formatPercent(revealStart)} {
            opacity: 1;
            clip-path: inset(0 100% 0 0);
            transform: translateY(0);
          }

          ${formatPercent(revealEnd)}, ${formatPercent(holdEnd)} {
            opacity: 1;
            clip-path: inset(0 0 0 0);
            transform: translateY(0);
          }

          ${formatPercent(end)}, 100% {
            opacity: 0;
            clip-path: inset(0 0 0 0);
            transform: translateY(-8px);
          }
        }
      `;
  }).join("");
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Kept as a CSS fallback reference; render timing now uses GSAP.
function buildAiToolDemoSceneVisibilityCss(totalSeconds: number) {
  return AI_TOOL_DEMO_SCENES.map((scene, index) => {
    const start = (scene.start / totalSeconds) * 100;
    const fadeInEnd = ((scene.start + Math.min(0.5, scene.duration * 0.2)) / totalSeconds) * 100;
    const holdEnd = ((scene.start + scene.duration - 0.45) / totalSeconds) * 100;
    const end = ((scene.start + scene.duration) / totalSeconds) * 100;
    const hiddenBefore =
      scene.start === 0
        ? `0%, ${formatPercent(holdEnd)}`
        : `0%, ${formatPercent(start)} {
          opacity: 0;
          transform: scale(1.04) translateY(42px);
          filter: blur(10px);
        }

        ${formatPercent(fadeInEnd)}, ${formatPercent(holdEnd)}`;

    return `
        [data-composition-id="avatar-explainer-preview"] .${scene.className} {
          z-index: ${index + 2};
          animation-name: ${scene.animationName};
        }

        @keyframes ${scene.animationName} {
          ${hiddenBefore} {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0);
          }

          ${formatPercent(end)}, 100% {
            opacity: 0;
            transform: scale(0.985) translateY(-20px);
            filter: blur(5px);
          }
        }
      `;
  }).join("");
}

export function buildAvatarExplainerCompositionHtml(
  projectName: string,
  truth: DerivedProductTruth,
  video: AvatarExplainerVideo,
  confirmedCreativeRoute?: ProductCreativeRoute,
) {
  return buildSingleFocusAvatarExplainerCompositionHtml(projectName, truth, video, confirmedCreativeRoute);
}

function buildSingleFocusAvatarExplainerCompositionHtml(
  projectName: string,
  truth: DerivedProductTruth,
  video: AvatarExplainerVideo,
  confirmedCreativeRoute?: ProductCreativeRoute,
) {
  const creativeRoute = confirmedCreativeRoute ?? buildProductCreativeRoute(truth);
  const compositionSkin = buildProductTypeCompositionSkin(creativeRoute.productType);
  const materialLayoutProfile = buildTemplateMaterialLayoutProfile(video.renderPackage.videoTemplate.templateFamily);
  const sceneRhythmPlan = buildTemplateSceneRhythmPlan(video.renderPackage.videoTemplate.templateFamily);
  const templateFamilyEffect = buildTemplateFamilyEffectOverlay(video.renderPackage.videoTemplate.templateFamily);
  const domesticCreativePattern = video.renderPackage.domesticCreativePattern;
  const templateEvidenceProfile = video.renderPackage.videoTemplate.evidenceProfile;
  const creativeTemplatePlaybook = templateEvidenceProfile.creativeTemplatePlaybook;
  const templateRankingAdaptation = video.renderPackage.videoTemplate.rankingAdaptation;
  const templateVariantProfile = video.renderPackage.videoTemplate.variantProfile;
  const templateRankingDirector = buildTemplateRankingDirector(templateEvidenceProfile, templateRankingAdaptation);
  const creativeStrategy = video.renderPackage.creativeStrategy;
  const strategyVideoStructure = video.renderPackage.strategyVideoStructure;
  const productTypeShotDirector = video.renderPackage.productTypeShotDirector;
  const strategySceneBlueprints = strategyVideoStructure.sceneBlueprints;
  const strategyMotionClass = `strategy-motion-${toCssToken(creativeStrategy.visualHookPattern)}`;
  const strategyRhythmClass = `strategy-rhythm-${toCssToken(creativeStrategy.videoRhythmPattern)}`;
  const singleFocusCopy = buildSingleFocusCopyByProductType(creativeRoute.productType, truth, projectName);
  const calloutLabels = buildProductTypeCalloutLabels(creativeRoute.productType);
  const isSoftwareTool = creativeRoute.productType === "software_tool";
  const softwareDogfoodRenderPolish = isSoftwareTool ? "material-clarity-v1" : "";
  const softwareDogfoodRenderPolishAttribute = softwareDogfoodRenderPolish
    ? `data-software-dogfood-render-polish="${softwareDogfoodRenderPolish}"`
    : "";
  const softwareDogfoodPolishClass = isSoftwareTool ? "software-material-clarity software-overlay-reduction" : "";
  const rawHeroLabel = truth.heroBenefit;
  const rawProofLabel = truth.proofPoints[0] ?? truth.supportingBenefits[0] ?? truth.heroBenefit;
  const hasEnglishSoftwarePipeline = new RegExp(
    [
      ["product", "materials"].join(" "),
      ["truth", "model"].join(" "),
      ["launch", "distribution", "pack"].join(" "),
    ].join("|"),
    "i",
  );
  const heroLabel = isSoftwareTool && hasEnglishSoftwarePipeline.test(rawHeroLabel)
    ? "资料变素材包"
    : compactVisualLabel(
    rawHeroLabel,
    video.subtitleLines[0] ?? (isSoftwareTool ? "平台素材包" : "清爽防晒"),
    isSoftwareTool ? 12 : 9,
  );
  const proofLabel = isSoftwareTool && hasEnglishSoftwarePipeline.test(rawProofLabel)
    ? "亮点提炼"
    : compactVisualLabel(
    rawProofLabel,
    isSoftwareTool ? "亮点提炼" : "肤感舒服",
    isSoftwareTool ? 12 : 9,
  );
  const proofChips = buildConsumerProofChips(truth, singleFocusCopy, creativeRoute.productType);
  const proofEvidenceLabels = [
    compactVisualLabel(proofChips[0] ?? proofLabel, isSoftwareTool ? "亮点" : "肤感", 6),
    compactVisualLabel(proofChips[1] ?? singleFocusCopy.macroBadge, isSoftwareTool ? "素材" : "质地", 6),
    compactVisualLabel(singleFocusCopy.dailyFrame, isSoftwareTool ? "发布" : "场景", 7),
  ];
  const materialRoleLabels = isSoftwareTool
    ? {
        hero: "成品预览",
        detail: "素材包",
        macro: "放大看",
        proof: "证据",
        usage: "分发",
        close: "可发布",
      }
    : {
        hero: "主视觉",
        detail: "细节",
        macro: "放大看",
        proof: "证据",
        usage: "场景",
        close: "先收藏",
      };
  const importedSignalMotionProfile = buildImportSignalMotionProfile(truth);
  const singleFocusBurstLabel = compactVisualLabel(
    templateRankingDirector.signalCue || video.hookLine,
    video.hookLine || "先看这一点",
    templateRankingAdaptation.rankingMode === "seed_baseline" ? 15 : 18,
  );
  const heroMaterial = resolveMaterialImageBinding(
    video,
    "hero",
    "/generated/product-material-spf-hero-ai.png",
  );
  const textureMaterial = resolveMaterialImageBinding(
    video,
    "detail",
    "/generated/product-material-texture-detail-ai.png",
  );
  const handheldMaterial = resolveMaterialImageBinding(
    video,
    "usage",
    "/generated/product-material-handheld-shot-ai.png",
  );
  const heroImageSrc = heroMaterial.publicPath;
  const textureImageSrc = textureMaterial.publicPath;
  const handheldImageSrc = handheldMaterial.publicPath;
  const heroShotSpec = heroMaterial.videoShotSpec;
  const textureShotSpec = textureMaterial.videoShotSpec;
  const handheldShotSpec = handheldMaterial.videoShotSpec;
  const materialShotSpecs = {
    hero: heroMaterial.videoShotSpec,
    detail: textureMaterial.videoShotSpec,
    usage: handheldMaterial.videoShotSpec,
  };
  const materialBindingSource = compactLines(
    [heroMaterial.sourceType, textureMaterial.sourceType, handheldMaterial.sourceType],
    3,
  ).join(" ");
  const sceneAssemblySource = compactLines(
    video.renderPackage.sceneAssemblyPlan.map((step) => step.sourceType),
    3,
  ).join(" ");
  const materialRoleLayouts = materialLayoutProfile.materialRoleLayouts;
  const materialRoleLayoutsAttribute = escapeHtml(JSON.stringify(materialRoleLayouts));
  const scenes = sceneRhythmPlan.steps.reduce<
    Array<TemplateSceneRhythmStep & { start: number; visualMode: string }>
  >((timeline, step, index) => {
    const previous = timeline[timeline.length - 1];
    const start = previous ? previous.start + previous.duration : 0;

    timeline.push({
      ...step,
      start,
      visualMode: materialLayoutProfile.sceneVisualModes[index] ?? step.transition,
    });

    return timeline;
  }, []);
  const hookScene = scenes[0];
  const contrastScene = scenes[1];
  const macroScene = scenes[2];
  const proofScene = scenes[3];
  const dailyScene = scenes[4];
  const closeScene = scenes[5];
  const hookAssembly = resolveAssemblyStepByType(video, "hook", 0);
  const contrastAssembly = resolveAssemblyStepByType(video, "pain-point", 1);
  const macroAssembly = resolveAssemblyStepByType(video, "mechanism", 2);
  const proofAssembly = resolveAssemblyStepByType(video, "proof", 3);
  const dailyAssembly = resolveAssemblyStepByType(video, "scenario", 4);
  const closeAssembly = resolveAssemblyStepByType(video, "cta", 5);
  const hookDirective = resolveTemplateDirectiveByType(video, "hook", 0);
  const contrastDirective = resolveTemplateDirectiveByType(video, "pain-point", 1);
  const macroDirective = resolveTemplateDirectiveByType(video, "mechanism", 2);
  const proofDirective = resolveTemplateDirectiveByType(video, "proof", 3);
  const dailyDirective = resolveTemplateDirectiveByType(video, "scenario", 4);
  const closeDirective = resolveTemplateDirectiveByType(video, "cta", 5);
  const hookShotStep = resolveProductTypeShotStep(video, "hook", 0);
  const contrastShotStep = resolveProductTypeShotStep(video, "pain-point", 1);
  const macroShotStep = resolveProductTypeShotStep(video, "mechanism", 2);
  const proofShotStep = resolveProductTypeShotStep(video, "proof", 3);
  const dailyShotStep = resolveProductTypeShotStep(video, "scenario", 4);
  const closeShotStep = resolveProductTypeShotStep(video, "cta", 5);
  const hookBlueprint = resolveStrategySceneBlueprint(video, "hook", 0);
  const contrastBlueprint = resolveStrategySceneBlueprint(video, "pain-point", 1);
  const macroBlueprint = resolveStrategySceneBlueprint(video, "mechanism", 2);
  const proofBlueprint = resolveStrategySceneBlueprint(video, "proof", 3);
  const dailyBlueprint = resolveStrategySceneBlueprint(video, "scenario", 4);
  const closeBlueprint = resolveStrategySceneBlueprint(video, "cta", 5);
  const templateSceneDirectives = video.renderPackage.templateRenderSpec.sceneDirectives;
  const evidenceTemplateStructurePlan = buildEvidenceTemplateStructurePlan(
    scenes,
    templateSceneDirectives,
    domesticCreativePattern,
  );
  const hookEvidenceStructure = evidenceTemplateStructurePlan[0];
  const contrastEvidenceStructure = evidenceTemplateStructurePlan[1];
  const macroEvidenceStructure = evidenceTemplateStructurePlan[2];
  const proofEvidenceStructure = evidenceTemplateStructurePlan[3];
  const dailyEvidenceStructure = evidenceTemplateStructurePlan[4];
  const closeEvidenceStructure = evidenceTemplateStructurePlan[5];
  const semanticSceneMotionPlan = buildSemanticSceneMotionPlan(scenes, templateSceneDirectives);
  const sceneCompositionVariantPlan = buildSceneCompositionVariantPlan(scenes, templateSceneDirectives);
  const materialFirstMotionCues = scenes.map((scene, index) =>
    buildMaterialFirstMotionCue(scene, ["hero", "detail", "detail", "detail", "usage", "hero"][index] ?? "hero"),
  );
  const sceneLensMotionPlan = buildSceneLensMotionPlan(scenes, templateSceneDirectives, creativeRoute.productType);
  const guideAvatarPerformancePlan = buildGuideAvatarPerformancePlan(scenes, templateSceneDirectives, video.scenes);
  const narrationPerformancePlan = video.renderPackage.productionAudio.narrationPerformancePlan;
  const templateVariantEffectStackMarkup = templateVariantProfile.semanticEffectStack
    .slice(0, 4)
    .map(
      (effect, index) =>
        `<span data-template-variant-semantic-effect="${escapeHtml(effect)}" style="--variant-effect-index:${index}"></span>`,
    )
    .join("");
  const totalDuration = scenes.reduce((duration, scene) => Math.max(duration, scene.start + scene.duration), 0);
  const sceneVisibilityCss = scenes
    .map((scene, index) => {
      const start = (scene.start / totalDuration) * 100;
      const revealEnd = ((scene.start + Math.min(0.45, scene.duration * 0.22)) / totalDuration) * 100;
      const holdEnd = ((scene.start + Math.max(scene.duration - 0.5, scene.duration * 0.76)) / totalDuration) * 100;
      const end = ((scene.start + scene.duration) / totalDuration) * 100;
      const beforeBlock =
        scene.start === 0
          ? `0%, ${formatPercent(holdEnd)}`
          : `0%, ${formatPercent(start)} {
              opacity: 0;
              transform: scale(1.08) translateY(34px);
              filter: blur(10px);
            }

            ${formatPercent(revealEnd)}, ${formatPercent(holdEnd)}`;

      return `
        [data-composition-id="avatar-explainer-preview"] .${scene.className} {
          z-index: ${index + 2};
          animation-name: ${scene.animationName};
        }

        @keyframes ${scene.animationName} {
          ${beforeBlock} {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0);
          }

          ${formatPercent(end)}, 100% {
            opacity: 0;
            transform: scale(0.97) translateY(-30px);
            filter: blur(6px);
          }
        }
      `;
    })
    .join("");
  const captionCss = scenes
    .map((scene) => {
      const isBrightDetailCaption = ["pain-contrast", "proof-macro", "proof-spotlight"].includes(scene.id);
      const start = ((scene.start + (isBrightDetailCaption ? 0.16 : 0.28)) / totalDuration) * 100;
      const revealEnd = ((scene.start + (isBrightDetailCaption ? 0.42 : 1.05)) / totalDuration) * 100;
      const holdEnd = ((scene.start + Math.max(scene.duration - 0.55, 1.2)) / totalDuration) * 100;
      const end = ((scene.start + scene.duration) / totalDuration) * 100;

      return `
        [data-composition-id="avatar-explainer-preview"] .${scene.captionName} {
          animation-name: ${scene.captionName};
        }

        @keyframes ${scene.captionName} {
          0%, ${formatPercent(start)} {
            opacity: 0;
            clip-path: inset(0 100% 0 0);
            transform: translateY(24px) scale(0.98);
          }

          ${formatPercent(revealEnd)}, ${formatPercent(holdEnd)} {
            opacity: 1;
            clip-path: inset(0 0 0 0);
            transform: translateY(0) scale(1);
          }

          ${formatPercent(end)}, 100% {
            opacity: 0;
            clip-path: inset(0 0 0 0);
            transform: translateY(-16px) scale(0.99);
          }
        }
      `;
    })
    .join("");
  const timelinePayload = JSON.stringify({
    paused: true,
    kind: "single-focus-cut-v4",
    productCompositionSkin: compositionSkin,
    videoTemplate: video.renderPackage.videoTemplate,
    templateEvidenceProfile,
    creativeTemplatePlaybook,
    templateRankingAdaptation,
    templateVariantProfile,
    templateRankingDirector,
    creativeStrategy,
    strategyMotionClass,
    strategyRhythmClass,
    strategyVideoStructure,
    strategySceneBlueprints,
    productTypeShotDirector,
    domesticCreativePattern: video.renderPackage.domesticCreativePattern,
    templateRenderSpec: video.renderPackage.templateRenderSpec,
    templateSceneDirectives,
    evidenceTemplateStructurePlan,
    semanticSceneMotionPlan,
    sceneCompositionVariantPlan,
    materialFirstMotionCues,
    sceneLensMotionPlan,
    guideAvatarPerformancePlan,
    narrationPerformancePlan,
    materialLayoutProfile,
    materialRoleLayouts,
    materialShotSpecs,
    templateFamilyEffect: {
      id: templateFamilyEffect.id,
      templateFamily: video.renderPackage.videoTemplate.templateFamily,
    },
    sceneRhythmPlan,
    sceneRhythmSteps: sceneRhythmPlan.steps,
    sceneVisualModes: materialLayoutProfile.sceneVisualModes,
    materialSlots: video.renderPackage.videoTemplate.materialSlots,
    materialImageBindings: video.renderPackage.materialImageBindings,
    sceneAssemblyPlan: video.renderPackage.sceneAssemblyPlan,
    scenes: scenes.map((scene, index) => ({
      id: scene.id,
      rhythmIntent: scene.rhythmIntent,
      start: scene.start,
      duration: scene.duration,
      transition: scene.transition,
      visualMode: materialLayoutProfile.sceneVisualModes[index] ?? scene.transition,
      templateDirective: templateSceneDirectives[index] ?? null,
      domesticPattern: domesticCreativePattern,
    })),
  });

  return `
    <!-- data-import-signal-motion="active" means imported creative cases shape timing, not visible label walls. -->
    <div
      data-composition-id="avatar-explainer-preview"
      data-preview-style="douyin-single-focus-cut-v4"
      data-template-mode="single-focus"
      data-video-template-family="${escapeHtml(video.renderPackage.videoTemplate.templateFamily)}"
      data-template-render-spec-kind="${escapeHtml(video.renderPackage.templateRenderSpec.specKind)}"
      data-template-render-family="${escapeHtml(video.renderPackage.templateRenderSpec.templateFamily)}"
      data-template-directive-count="${video.renderPackage.templateRenderSpec.sceneDirectives.length}"
      data-product-composition-skin="${escapeHtml(compositionSkin.id)}"
      data-product-composition-skin-label="${escapeHtml(compositionSkin.label)}"
      data-template-rhythm-plan="${escapeHtml(sceneRhythmPlan.id)}"
      data-template-rhythm-label="${escapeHtml(sceneRhythmPlan.label)}"
      data-template-family-effect="${escapeHtml(templateFamilyEffect.id)}"
      data-template-variant-profile="${escapeHtml(templateVariantProfile.variantId)}"
      data-template-variant-opening-frame="${escapeHtml(templateVariantProfile.openingFrame)}"
      data-product-type-shot-director="${escapeHtml(productTypeShotDirector.directorKind)}"
      data-product-type-shot-system="${escapeHtml(productTypeShotDirector.shotSystemId)}"
      data-product-type-opening-shot="${escapeHtml(productTypeShotDirector.openingShot)}"
      data-semantic-effect-motion-plan="${escapeHtml(semanticSceneMotionPlan.map((step) => step.semanticEffect).join(" -> "))}"
      data-scene-composition-variant-plan="${escapeHtml(sceneCompositionVariantPlan.map((step) => step.variantId).join(" -> "))}"
      data-evidence-template-structure-plan="${escapeHtml(evidenceTemplateStructurePlan.map((step) => step.structureId).join(" -> "))}"
      data-creative-template-playbook="${escapeHtml(creativeTemplatePlaybook.playbookId)}"
      data-creative-template-structure-sequence="${escapeHtml(creativeTemplatePlaybook.structureSequence.join(" -> "))}"
      data-scene-lens-motion-plan="${escapeHtml(sceneLensMotionPlan.map((step) => step.lensMode).join(" -> "))}"
      data-guide-avatar-performance-plan="${escapeHtml(guideAvatarPerformancePlan.map((step) => `${step.pose}:${step.gestureClassName}`).join(" -> "))}"
      data-guide-avatar-attention-target="${escapeHtml(guideAvatarPerformancePlan.map((step) => step.attentionTarget).join(" -> "))}"
      data-narration-performance-plan="${escapeHtml(narrationPerformancePlan.map((step) => `${step.emotionCue}:${step.pace}`).join(" -> "))}"
      data-material-layout-profile="${escapeHtml(materialLayoutProfile.id)}"
      data-creative-strategy-id="${escapeHtml(creativeStrategy.strategyId)}"
      data-creative-visual-hook="${escapeHtml(creativeStrategy.visualHookPattern)}"
      data-creative-video-rhythm="${escapeHtml(creativeStrategy.videoRhythmPattern)}"
      data-strategy-video-structure="${escapeHtml(strategyVideoStructure.structureId)}"
      data-strategy-opening-visual-rule="${escapeHtml(strategyVideoStructure.openingVisualRule)}"
      data-strategy-primary-material-rule="${escapeHtml(strategyVideoStructure.primaryMaterialRule)}"
      data-material-role-layouts="${materialRoleLayoutsAttribute}"
      data-template-material-slots="${video.renderPackage.videoTemplate.materialSlots.length}"
      data-scene-assembly-count="${video.renderPackage.sceneAssemblyPlan.length}"
      data-scene-assembly-source="${escapeHtml(sceneAssemblySource)}"
      data-product-creative-type="${creativeRoute.productType}"
      data-material-binding-source="${escapeHtml(materialBindingSource)}"
      data-import-signal-motion="${importedSignalMotionProfile.isActive ? "active" : "seed"}"
      ${buildTemplateRankingDataAttributes(templateEvidenceProfile, templateRankingAdaptation, templateRankingDirector)}
      ${buildDomesticPatternDataAttributes(domesticCreativePattern)}
      ${softwareDogfoodRenderPolishAttribute}
      data-start="0"
      data-duration="${totalDuration}"
      data-track-index="0"
      data-width="1080"
      data-height="1920"
    >
      <div class="v2-canvas visual-diversity-system semantic-effect-system scene-composition-system guide-character-performance-system product-type-shot-system material-first-motion-system single-focus-template single-focus-cleanup ${softwareDogfoodPolishClass} ${compositionSkin.className} ${materialLayoutProfile.familyClass} material-layout-profile-${escapeHtml(materialLayoutProfile.id)} template-variant-${escapeHtml(toCssToken(templateVariantProfile.variantId))} shot-system-${escapeHtml(toCssToken(productTypeShotDirector.shotSystemId))} ${escapeHtml(templateRankingDirector.className)} strategy-structure-${escapeHtml(toCssToken(strategyVideoStructure.structureId))} ${escapeHtml(strategyMotionClass)} ${escapeHtml(strategyRhythmClass)} ${buildDomesticPatternClassName(domesticCreativePattern)}">
        <div class="sf-bg-grain"></div>
        <div class="sf-rhythm-pulse"></div>
        <div class="signal-rhythm-bar"><i></i></div>
        <div class="signal-typewriter-burst">
          ${escapeHtml(singleFocusBurstLabel)}
          <span class="typing-cursor"></span>
        </div>
        <div class="signal-material-zoom"></div>
        <div class="signal-focus-ring focus-ring-no-label"></div>
        ${compositionSkin.markup}
        ${templateFamilyEffect.markup}
        <div class="template-variant-effect-stack" data-template-variant-profile="${escapeHtml(templateVariantProfile.variantId)}" aria-hidden="true">
          ${templateVariantProfile.semanticEffectStack.length ? templateVariantEffectStackMarkup : "<span></span>"}
        </div>

        <div class="template-layout-rail material-safe-frame">
          <span>${escapeHtml(materialLayoutProfile.rhythmLabel)}</span>
          <i></i>
          <span>素材跟随节奏</span>
        </div>

        <section class="sf-scene sf-scene-hook ${hookEvidenceStructure.className} ${materialRoleLayouts.hero} ${buildAssemblyClassName(hookAssembly)} ${buildTemplateDirectiveClassName(hookDirective)} ${buildStrategySceneClassName(hookBlueprint)} ${buildProductTypeShotClassName(hookShotStep)}" ${buildAssemblyDataAttributes(hookAssembly)} ${buildTemplateDirectiveDataAttributes(hookDirective)} ${buildEvidenceTemplateStructureDataAttributes(hookEvidenceStructure)} ${buildDomesticPatternDataAttributes(hookDirective)} ${buildStrategySceneDataAttributes(hookBlueprint)} ${buildProductTypeShotDataAttributes(hookShotStep)} data-material-role-layout="${escapeHtml(materialRoleLayouts.hero)}" data-video-shot-type="${escapeHtml(heroShotSpec?.shotType ?? "full_screen_hero")}" data-edit-cue="${escapeHtml(heroShotSpec?.editCue ?? "开场推近")}" data-scene-rhythm-intent="${escapeHtml(hookScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(hookScene.visualMode)}" data-start="${hookScene.start}" data-duration="${hookScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${heroImageSrc}')"></div>
          <img class="sf-media hero-shot full-frame-material image-safe-contain camera-push" src="${heroImageSrc}" alt="${escapeHtml(projectName)} 主素材画面" />
          <span class="material-role-chip material-role-hero">${escapeHtml(materialRoleLabels.hero)}</span>
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.hero)}" aria-hidden="true"></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <div class="sf-dark-gradient"></div>
          <div class="sf-big-hook">
            <span>${escapeHtml(singleFocusCopy.openingBadge)}</span>
            <strong>${escapeHtml(video.hookLine)}</strong>
          </div>
          <div class="typewriter-line single-focus-caption sf-hook-caption">${escapeHtml(singleFocusCopy.hookCaption)}<span class="typing-cursor"></span></div>
        </section>

        <section class="sf-scene sf-scene-contrast product-type-shot-contrast-hero-detail-pair ${contrastEvidenceStructure.className} ${materialRoleLayouts.detail} ${buildAssemblyClassName(contrastAssembly)} ${buildTemplateDirectiveClassName(contrastDirective)} ${buildStrategySceneClassName(contrastBlueprint)} ${buildProductTypeShotClassName(contrastShotStep)}" ${buildAssemblyDataAttributes(contrastAssembly)} ${buildTemplateDirectiveDataAttributes(contrastDirective)} ${buildEvidenceTemplateStructureDataAttributes(contrastEvidenceStructure)} ${buildDomesticPatternDataAttributes(contrastDirective)} ${buildStrategySceneDataAttributes(contrastBlueprint)} ${buildProductTypeShotDataAttributes(contrastShotStep)} data-scene-material-contrast="hero-detail-pair" data-material-role-layout="${escapeHtml(materialRoleLayouts.detail)}" data-video-shot-type="${escapeHtml(textureShotSpec?.shotType ?? "macro_detail_focus")}" data-edit-cue="${escapeHtml(textureShotSpec?.editCue ?? "滑动对比")}" data-scene-rhythm-intent="${escapeHtml(contrastScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(contrastScene.visualMode)}" data-start="${contrastScene.start}" data-duration="${contrastScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${textureImageSrc}')"></div>
          <img class="sf-media texture-shot full-frame-material image-safe-contain parallax-drift" src="${textureImageSrc}" alt="${escapeHtml(projectName)} 细节素材" />
          <img class="sf-contrast-hero-anchor" src="${heroImageSrc}" alt="${escapeHtml(projectName)} product hero contrast anchor" />
          <div class="sf-contrast-detail-window" style="background-image: url('${textureImageSrc}')" aria-hidden="true"></div>
          <span class="material-role-chip material-role-detail">${escapeHtml(materialRoleLabels.detail)}</span>
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.contrast)}" aria-hidden="true"></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <div class="sf-split-panel sf-split-muted">
            <span>${escapeHtml(singleFocusCopy.contrastNegative)}</span>
          </div>
          <div class="sf-split-panel sf-split-bright">
            <span>${escapeHtml(heroLabel)}</span>
          </div>
          <div class="sf-wipe-line"></div>
          <div class="typewriter-line single-focus-caption sf-contrast-caption">${escapeHtml(singleFocusCopy.contrastCaption)}<span class="typing-cursor"></span></div>
        </section>

        <section class="sf-scene sf-scene-macro ${macroEvidenceStructure.className} ${materialRoleLayouts.detail} ${buildAssemblyClassName(macroAssembly)} ${buildTemplateDirectiveClassName(macroDirective)} ${buildStrategySceneClassName(macroBlueprint)} ${buildProductTypeShotClassName(macroShotStep)}" ${buildAssemblyDataAttributes(macroAssembly)} ${buildTemplateDirectiveDataAttributes(macroDirective)} ${buildEvidenceTemplateStructureDataAttributes(macroEvidenceStructure)} ${buildDomesticPatternDataAttributes(macroDirective)} ${buildStrategySceneDataAttributes(macroBlueprint)} ${buildProductTypeShotDataAttributes(macroShotStep)} data-material-role-layout="${escapeHtml(materialRoleLayouts.detail)}" data-video-shot-type="${escapeHtml(textureShotSpec?.shotType ?? "macro_detail_focus")}" data-edit-cue="${escapeHtml(textureShotSpec?.editCue ?? "微距放大")}" data-scene-rhythm-intent="${escapeHtml(macroScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(macroScene.visualMode)}" data-start="${macroScene.start}" data-duration="${macroScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${textureImageSrc}')"></div>
          <img class="sf-media texture-shot full-frame-material image-safe-contain camera-push" src="${textureImageSrc}" alt="${escapeHtml(projectName)} 局部放大" />
          <span class="material-role-chip material-role-detail">${escapeHtml(materialRoleLabels.macro)}</span>
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.macro)}" aria-hidden="true"></span>
          <span class="macro-scan-band" aria-hidden="true"></span>
          <span class="macro-focus-orbit" aria-hidden="true"></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <div class="macro-orbit-ring material-safe-frame"><i></i><i></i><i></i></div>
          <div class="sf-macro-card">
            <span>${escapeHtml(singleFocusCopy.macroBadge)}</span>
            <strong>${escapeHtml(proofLabel)}</strong>
          </div>
          <div class="typewriter-line single-focus-caption sf-macro-caption">${escapeHtml(singleFocusCopy.macroCaption)}<span class="typing-cursor"></span></div>
        </section>

        <section class="sf-scene sf-scene-proof product-type-shot-proof-evidence-cutaway product-type-shot-proof-labeled-cutaways product-type-shot-hide-random-proof-lines ${proofEvidenceStructure.className} ${materialRoleLayouts.detail} ${buildAssemblyClassName(proofAssembly)} ${buildTemplateDirectiveClassName(proofDirective)} ${buildStrategySceneClassName(proofBlueprint)} ${buildProductTypeShotClassName(proofShotStep)}" ${buildAssemblyDataAttributes(proofAssembly)} ${buildTemplateDirectiveDataAttributes(proofDirective)} ${buildEvidenceTemplateStructureDataAttributes(proofEvidenceStructure)} ${buildDomesticPatternDataAttributes(proofDirective)} ${buildStrategySceneDataAttributes(proofBlueprint)} ${buildProductTypeShotDataAttributes(proofShotStep)} data-material-role-layout="${escapeHtml(materialRoleLayouts.detail)}" data-video-shot-type="${escapeHtml(textureShotSpec?.shotType ?? "macro_detail_focus")}" data-edit-cue="${escapeHtml(textureShotSpec?.editCue ?? "proof spotlight")}" data-scene-rhythm-intent="${escapeHtml(proofScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(proofScene.visualMode)}" data-start="${proofScene.start}" data-duration="${proofScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${textureImageSrc}')"></div>
          <img class="sf-media texture-shot full-frame-material image-safe-contain parallax-drift" src="${textureImageSrc}" alt="${escapeHtml(projectName)} proof material" />
          <div class="sf-proof-evidence-cutaway" aria-hidden="true">
            <span data-proof-label="${escapeHtml(proofEvidenceLabels[0])}" style="background-image: url('${textureImageSrc}')"></span>
            <span data-proof-label="${escapeHtml(proofEvidenceLabels[1])}" style="background-image: url('${heroImageSrc}')"></span>
            <span data-proof-label="${escapeHtml(proofEvidenceLabels[2])}" style="background-image: url('${handheldImageSrc}')"></span>
          </div>
          <span class="material-role-chip material-role-proof">${escapeHtml(materialRoleLabels.proof)}</span>
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.proof)}" aria-hidden="true"></span>
          <span class="macro-scan-band proof-scan-band" aria-hidden="true"></span>
          <span class="sketch-proof-path" aria-hidden="true"><i class="sketch-line sketch-line-a"></i><i class="sketch-line sketch-line-b"></i></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <span class="sf-proof-scan" aria-hidden="true"></span>
          <div class="sf-proof-stack material-safe-frame">
            ${proofChips.map(
                (chip, index) => `
                  <article>
                    <em>${String(index + 1).padStart(2, "0")}</em>
                    <strong>${escapeHtml(chip)}</strong>
                  </article>
                `,
              )
              .join("")}
          </div>
          <div class="typewriter-line single-focus-caption sf-proof-caption">${escapeHtml(singleFocusCopy.macroCaption)}<span class="typing-cursor"></span></div>
        </section>

        <section class="sf-scene sf-scene-daily product-type-shot-hide-random-usage-lines ${dailyEvidenceStructure.className} ${materialRoleLayouts.usage} ${buildAssemblyClassName(dailyAssembly)} ${buildTemplateDirectiveClassName(dailyDirective)} ${buildStrategySceneClassName(dailyBlueprint)} ${buildProductTypeShotClassName(dailyShotStep)}" ${buildAssemblyDataAttributes(dailyAssembly)} ${buildTemplateDirectiveDataAttributes(dailyDirective)} ${buildEvidenceTemplateStructureDataAttributes(dailyEvidenceStructure)} ${buildDomesticPatternDataAttributes(dailyDirective)} ${buildStrategySceneDataAttributes(dailyBlueprint)} ${buildProductTypeShotDataAttributes(dailyShotStep)} data-material-role-layout="${escapeHtml(materialRoleLayouts.usage)}" data-video-shot-type="${escapeHtml(handheldShotSpec?.shotType ?? "lifestyle_usage_scene")}" data-edit-cue="${escapeHtml(handheldShotSpec?.editCue ?? "手持跟拍")}" data-scene-rhythm-intent="${escapeHtml(dailyScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(dailyScene.visualMode)}" data-start="${dailyScene.start}" data-duration="${dailyScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${handheldImageSrc}')"></div>
          <img class="sf-media handheld-shot full-frame-material image-safe-contain parallax-drift" src="${handheldImageSrc}" alt="${escapeHtml(projectName)} 使用场景" />
          <span class="material-role-chip material-role-usage">${escapeHtml(materialRoleLabels.usage)}</span>
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.daily)}" aria-hidden="true"></span>
          <span class="sketch-proof-path usage-motion-path" aria-hidden="true"><i class="sketch-line sketch-line-a"></i><i class="sketch-line sketch-line-b"></i></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <div class="sf-handheld-frame">
            <span>${escapeHtml(singleFocusCopy.dailyFrame)}</span>
          </div>
          <div class="typewriter-line single-focus-caption sf-daily-caption">${escapeHtml(singleFocusCopy.dailyCaption)}<span class="typing-cursor"></span></div>
        </section>

        <section class="sf-scene sf-scene-close ${closeEvidenceStructure.className} ${materialRoleLayouts.close} ${buildAssemblyClassName(closeAssembly)} ${buildTemplateDirectiveClassName(closeDirective)} ${buildStrategySceneClassName(closeBlueprint)} ${buildProductTypeShotClassName(closeShotStep)}" ${buildAssemblyDataAttributes(closeAssembly)} ${buildTemplateDirectiveDataAttributes(closeDirective)} ${buildEvidenceTemplateStructureDataAttributes(closeEvidenceStructure)} ${buildDomesticPatternDataAttributes(closeDirective)} ${buildStrategySceneDataAttributes(closeBlueprint)} ${buildProductTypeShotDataAttributes(closeShotStep)} data-material-role-layout="${escapeHtml(materialRoleLayouts.close)}" data-video-shot-type="${escapeHtml(heroShotSpec?.shotType ?? "full_screen_hero")}" data-edit-cue="${escapeHtml(heroShotSpec?.editCue ?? "收尾定格")}" data-scene-rhythm-intent="${escapeHtml(closeScene.rhythmIntent)}" data-scene-visual-mode="${escapeHtml(closeScene.visualMode)}" data-start="${closeScene.start}" data-duration="${closeScene.duration}">
          <div class="sf-media-backdrop" style="background-image: url('${heroImageSrc}')"></div>
          <img class="sf-media close-shot full-frame-material image-safe-contain camera-push" src="${heroImageSrc}" alt="${escapeHtml(projectName)} 收尾画面" />
          <span class="scene-assembly-focus" aria-hidden="true"></span>
          <span class="template-directive-focus" aria-hidden="true"></span>
          <span class="semantic-effect-spotlight-wipe" aria-hidden="true"></span>
          <span class="semantic-material-lens" aria-hidden="true"></span>
          <span class="semantic-callout-line" data-callout-label="${escapeHtml(calloutLabels.close)}" aria-hidden="true"></span>
          <span class="composition-depth-panel" aria-hidden="true"></span>
          <span class="composition-variant-foreground-card" aria-hidden="true"></span>
          <div class="closing-material-stack material-safe-frame">
            <img src="${heroImageSrc}" alt="${escapeHtml(projectName)} 主图缩略" />
            <img src="${textureImageSrc}" alt="${escapeHtml(projectName)} 细节缩略" />
            <img src="${handheldImageSrc}" alt="${escapeHtml(projectName)} 场景缩略" />
          </div>
          <div class="sf-save-card">
            <span>${escapeHtml(materialRoleLabels.close)}</span>
            <strong>${escapeHtml(heroLabel)}</strong>
            <p>${escapeHtml(singleFocusCopy.closeLine)}</p>
          </div>
          <div class="typewriter-line single-focus-caption sf-close-caption">${escapeHtml(singleFocusCopy.closeCaption)}<span class="typing-cursor"></span></div>
        </section>

        <span class="guide-voice-pulse" aria-hidden="true"></span>
        <span class="guide-gesture-trail" aria-hidden="true"></span>
        <span class="guide-avatar-attention-ray guide-attention-target-hero-product" data-guide-avatar-attention-target="hero-product" aria-hidden="true"></span>
        <img class="guide-character guide-character-enter guide-avatar-point-sweep" data-guide-avatar-pose="enter" data-guide-avatar-performance-role="opening-hook" src="/generated/ai-female-guide-character-pose-enter-image2-v1.png" alt="Female guide character entering" />
        <img class="guide-character guide-character-talk guide-avatar-breath-loop" data-guide-avatar-pose="talk" data-guide-avatar-performance-role="spoken-explainer" src="/generated/ai-female-guide-character-pose-talk-image2-v1.png" alt="Female guide character talking" />
        <img class="guide-character guide-character-emphasize guide-avatar-hand-pop" data-guide-avatar-pose="emphasize" data-guide-avatar-performance-role="key-proof" src="/generated/ai-female-guide-character-pose-emphasize-image2-v1.png" alt="Female guide character emphasizing" />
        <img class="guide-character guide-character-pause guide-avatar-nod-bounce" data-guide-avatar-pose="pause" data-guide-avatar-performance-role="thinking-beat" src="/generated/ai-female-guide-character-pose-pause-image2-v1.png" alt="Female guide character thinking" />
        <img class="guide-character guide-character-close guide-avatar-close-wave" data-guide-avatar-pose="close" data-guide-avatar-performance-role="closing-cta" src="/generated/ai-female-guide-character-pose-close-image2-v1.png" alt="Female guide character closing" />

        <footer class="subtitle-band subtitle-safe-zone">
          <p>${escapeHtml(video.subtitleLines[0] ?? video.hookLine)}</p>
          <span>${totalDuration}s</span>
        </footer>
      </div>

      <style>
        [data-composition-id="avatar-explainer-preview"] {
          --stage-scale: 0.385;
          position: relative;
          width: 100%;
          aspect-ratio: 1080 / 1920;
          overflow: hidden;
          border-radius: 32px;
          background: #070b0f;
          color: #fff9ef;
          font-family: "Microsoft YaHei UI", "HarmonyOS Sans SC", sans-serif;
          box-shadow: 0 28px 60px rgba(7, 12, 16, 0.38);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        [data-composition-id="avatar-explainer-preview"] * {
          box-sizing: border-box;
        }

        [data-composition-id="avatar-explainer-preview"] .v2-canvas {
          position: relative;
          width: 1080px;
          height: 1920px;
          overflow: hidden;
          transform: scale(var(--stage-scale));
          transform-origin: top left;
          background: #070b0f;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-bg-grain {
          position: absolute;
          inset: 0;
          z-index: 30;
          pointer-events: none;
          opacity: 0.14;
          mix-blend-mode: overlay;
          background-image:
            radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0) 22%),
            repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 1px, transparent 2px, transparent 5px);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-rhythm-pulse {
          position: absolute;
          inset: -20%;
          z-index: 1;
          pointer-events: none;
          background:
            radial-gradient(circle at 18% 12%, rgba(255, 93, 50, 0.38), rgba(255, 93, 50, 0) 28%),
            radial-gradient(circle at 90% 62%, rgba(18, 186, 177, 0.24), rgba(18, 186, 177, 0) 32%);
          animation: sf-rhythm-pulse ${totalDuration}s linear infinite both;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene {
          position: absolute;
          inset: 0;
          overflow: hidden;
          opacity: 0;
          animation-duration: ${totalDuration}s;
          animation-timing-function: linear;
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-hook {
          z-index: 2;
          animation-name: scene-opening-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-contrast {
          z-index: 3;
          animation-name: scene-texture-test-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-macro {
          z-index: 4;
          animation-name: scene-handheld-proof-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-proof {
          z-index: 5;
          animation-name: scene-compare-proof-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-daily {
          z-index: 6;
          animation-name: scene-daily-routine-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-close {
          z-index: 7;
          animation-name: scene-save-cue-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .material-safe-frame {
          pointer-events: none;
          box-sizing: border-box;
        }

        [data-composition-id="avatar-explainer-preview"] .template-layout-rail {
          position: absolute;
          left: 56px;
          right: 248px;
          top: 42px;
          z-index: 25;
          display: flex;
          align-items: center;
          gap: 14px;
          border-radius: 999px;
          background: rgba(7, 11, 15, 0.46);
          padding: 12px 16px;
          color: rgba(255, 249, 239, 0.82);
          font-size: 18px;
          font-weight: 900;
          letter-spacing: -0.02em;
          backdrop-filter: blur(16px);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.22);
        }

        [data-composition-id="avatar-explainer-preview"] .template-layout-rail i {
          flex: 1;
          height: 5px;
          overflow: hidden;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
          box-shadow: 0 0 22px rgba(255, 93, 50, 0.38);
        }

        [data-composition-id="avatar-explainer-preview"] .material-role-chip {
          position: absolute;
          z-index: 12;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 104px;
          border-radius: 999px;
          background: rgba(255, 249, 239, 0.9);
          padding: 12px 18px;
          color: #11181d;
          font-size: 24px;
          line-height: 1;
          font-weight: 1000;
          letter-spacing: -0.04em;
          box-shadow: 0 20px 42px rgba(0, 0, 0, 0.25);
          transform: rotate(-4deg);
        }

        [data-composition-id="avatar-explainer-preview"] .material-role-hero {
          right: 72px;
          top: 374px;
          background: #ff5d32;
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .material-role-detail {
          left: 80px;
          top: 394px;
          color: #fff9ef;
          background: rgba(20, 137, 117, 0.94);
        }

        [data-composition-id="avatar-explainer-preview"] .material-role-usage {
          right: 72px;
          top: 330px;
          background: rgba(255, 189, 79, 0.94);
        }

        [data-composition-id="avatar-explainer-preview"] .material-role-proof {
          right: 86px;
          top: 448px;
          color: #fff9ef;
          background: rgba(255, 93, 50, 0.94);
          transform: rotate(5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-hero-fullscreen .sf-media {
          top: 360px;
          height: 900px;
          width: calc(100% - 52px);
          border-radius: 54px;
        }

        [data-composition-id="avatar-explainer-preview"] .layout-detail-macro-orbit .sf-media {
          top: 410px;
          height: 760px;
          width: calc(100% - 86px);
          border-radius: 999px;
          clip-path: inset(0 0 0 0 round 999px);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-usage-follow-pan .sf-media {
          top: 330px;
          height: 900px;
          width: calc(100% - 70px);
          border-radius: 52px 52px 120px 52px;
        }

        /* Template-family-specific material stages keep product categories from collapsing into one slideshow. */
        [data-composition-id="avatar-explainer-preview"] .layout-software-result-screen .sf-media {
          top: 300px;
          height: 820px;
          border-radius: 34px;
          box-shadow: 0 28px 84px rgba(12, 28, 46, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-software-before-after .sf-media {
          border-radius: 32px;
          clip-path: inset(0 0 0 0 round 32px);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-food-sensory-closeup .sf-media {
          top: 250px;
          height: 980px;
          width: calc(100% + 80px);
          transform: translateX(-50%) scale(1.08);
          border-radius: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .layout-fashion-fit-result .sf-media {
          top: 250px;
          height: 1040px;
          width: calc(100% - 32px);
          border-radius: 40px 40px 160px 160px;
        }

        [data-composition-id="avatar-explainer-preview"] .layout-home-before-after .sf-media {
          top: 300px;
          height: 880px;
          width: calc(100% - 34px);
          border-radius: 42px;
          clip-path: polygon(0 0, 48% 0, 54% 100%, 0 100%, 0 0, 100% 0, 100% 100%, 54% 100%, 48% 0);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-knowledge-result-preview .sf-media {
          top: 286px;
          height: 800px;
          width: calc(100% - 72px);
          border-radius: 30px;
          box-shadow: 0 24px 70px rgba(23, 34, 48, 0.2);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-skincare-product-hero .sf-media {
          top: 320px;
          height: 940px;
          width: calc(100% - 42px);
          border-radius: 58px;
        }

        [data-composition-id="avatar-explainer-preview"] .layout-skincare-texture-proof .sf-media {
          top: 360px;
          height: 850px;
          width: calc(100% - 46px);
          border-radius: 62px;
          clip-path: inset(0 0 0 0 round 62px);
        }

        [data-composition-id="avatar-explainer-preview"] .layout-skincare-usage-scenario .sf-media {
          top: 270px;
          height: 1030px;
          width: calc(100% - 48px);
          border-radius: 52px;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-assembly-focus {
          position: absolute;
          z-index: 7;
          pointer-events: none;
          opacity: 0.84;
          border: 4px solid rgba(255, 249, 239, 0.74);
          box-shadow:
            0 0 0 2px rgba(255, 93, 50, 0.2),
            0 0 54px rgba(255, 93, 50, 0.24);
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-shot-full_screen_hero .scene-assembly-focus {
          left: 44px;
          right: 44px;
          top: 338px;
          height: 920px;
          border-radius: 64px;
          animation: assembly-hero-focus 3.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-shot-macro_detail_focus .scene-assembly-focus {
          left: 156px;
          top: 438px;
          width: 610px;
          height: 610px;
          border-radius: 999px;
          border-color: rgba(255, 189, 79, 0.84);
          box-shadow:
            inset 0 0 0 2px rgba(255, 249, 239, 0.54),
            0 0 70px rgba(255, 189, 79, 0.28);
          animation: assembly-macro-focus 3.1s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-shot-lifestyle_usage_scene .scene-assembly-focus {
          left: 64px;
          right: 84px;
          top: 312px;
          height: 890px;
          border-radius: 42px 42px 116px 42px;
          transform: rotate(-2deg);
          border-color: rgba(18, 186, 177, 0.78);
          box-shadow: 0 0 68px rgba(18, 186, 177, 0.28);
          animation: assembly-usage-focus 4.2s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-source-generated_material_image .scene-assembly-focus {
          border-color: rgba(18, 186, 177, 0.86);
          box-shadow: 0 0 72px rgba(18, 186, 177, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-source-uploaded_reference_image .scene-assembly-focus {
          border-color: rgba(255, 189, 79, 0.86);
          box-shadow: 0 0 72px rgba(255, 189, 79, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .assembly-source-demo_fallback_image .scene-assembly-focus {
          border-style: dashed;
          opacity: 0.56;
          box-shadow: 0 0 44px rgba(255, 249, 239, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .template-directive-focus {
          position: absolute;
          z-index: 8;
          pointer-events: none;
          opacity: 0.78;
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-full-screen-smash-zoom .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-full_material_attention_zoom .template-directive-focus {
          left: 50%;
          top: 306px;
          width: 840px;
          height: 1040px;
          border-radius: 72px;
          transform: translateX(-50%);
          background:
            radial-gradient(circle at 50% 50%, rgba(255, 93, 50, 0.22), rgba(255, 93, 50, 0) 62%),
            linear-gradient(135deg, rgba(255, 249, 239, 0.16), rgba(255, 249, 239, 0));
          box-shadow: 0 0 76px rgba(255, 93, 50, 0.28);
          animation: directive-smash-zoom 2.6s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-split-screen-swipe .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-contrast_wipe_with_pause .template-directive-focus {
          left: 96px;
          right: 96px;
          top: 452px;
          height: 5px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255, 249, 239, 0), #ff5d32, rgba(255, 249, 239, 0));
          box-shadow: 0 0 44px rgba(255, 93, 50, 0.44);
          animation: directive-split-swipe 2.8s ease-in-out infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-macro-focus-zoom .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-macro_focus_ring_zoom .template-directive-focus {
          left: 210px;
          top: 490px;
          width: 500px;
          height: 500px;
          border: 5px solid rgba(255, 189, 79, 0.86);
          border-radius: 999px;
          box-shadow:
            inset 0 0 34px rgba(255, 189, 79, 0.14),
            0 0 84px rgba(255, 189, 79, 0.36);
          animation: directive-macro-zoom 2.9s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-proof-scan-lock .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-proof_scan_and_hold .template-directive-focus {
          left: 122px;
          right: 122px;
          top: 560px;
          height: 86px;
          border-radius: 26px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), rgba(18, 186, 177, 0.56), rgba(18, 186, 177, 0));
          box-shadow: 0 0 64px rgba(18, 186, 177, 0.32);
          animation: directive-proof-scan 2.4s ease-in-out infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-handheld-follow-pan .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-scene_follow_pan_with_typewriter .template-directive-focus {
          left: 78px;
          right: 108px;
          top: 318px;
          height: 920px;
          border: 4px solid rgba(18, 186, 177, 0.52);
          border-radius: 48px 48px 132px 48px;
          transform: rotate(-2deg);
          box-shadow: 0 0 74px rgba(18, 186, 177, 0.24);
          animation: directive-handheld-pan 3.6s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-motion-save-card-close .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .directive-motion-safe_frame_push_in .template-directive-focus {
          left: 124px;
          right: 124px;
          bottom: 330px;
          height: 310px;
          border-radius: 42px;
          background: linear-gradient(135deg, rgba(255, 93, 50, 0.2), rgba(255, 189, 79, 0.18));
          box-shadow: 0 0 80px rgba(255, 93, 50, 0.28);
          animation: directive-save-card 2.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-frame-hero-dominant-close-up .sf-media,
        [data-composition-id="avatar-explainer-preview"] .directive-frame-full-bleed-product-stage .sf-media,
        [data-composition-id="avatar-explainer-preview"] .directive-frame-safe-full-frame-material .sf-media {
          object-fit: contain;
          background-color: rgba(255, 249, 239, 0.08);
        }

        [data-composition-id="avatar-explainer-preview"] .directive-text-density-minimal .single-focus-caption {
          max-width: 560px;
          padding-inline: 28px;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-text-density-micro_caption .single-focus-caption {
          max-width: 660px;
          padding-inline: 30px;
        }

        [data-composition-id="avatar-explainer-preview"] .directive-text-density-caption_plus_proof .single-focus-caption {
          max-width: 780px;
          border-color: rgba(18, 186, 177, 0.32);
          box-shadow: 0 18px 46px rgba(18, 186, 177, 0.16);
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-subtitle-low .single-focus-caption {
          max-width: 520px;
          padding: 16px 24px;
          font-size: 28px;
          line-height: 1.12;
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-subtitle-medium .single-focus-caption {
          max-width: 650px;
          padding: 18px 30px;
          font-size: 30px;
          line-height: 1.18;
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-subtitle-high .single-focus-caption {
          max-width: 760px;
          padding: 20px 34px;
          font-size: 31px;
          line-height: 1.22;
          border-color: rgba(18, 186, 177, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-ratio-large-material .layout-hero-fullscreen .sf-media {
          left: 20px;
          right: 20px;
          top: 278px;
          width: calc(100% - 40px);
          height: 1010px;
          border-radius: 60px;
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-visual-material-focus .template-directive-focus {
          opacity: 0.92;
          filter: saturate(1.18);
        }

        [data-composition-id="avatar-explainer-preview"] .domestic-visual-material-focus .signal-material-zoom {
          border-color: rgba(255, 249, 239, 0.38);
          box-shadow:
            0 0 0 18px rgba(255, 93, 50, 0.18),
            0 44px 88px rgba(0, 0, 0, 0.34),
            inset 0 0 72px rgba(255, 189, 79, 0.14);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .template-layout-rail {
          opacity: 0.58;
          transform: translateY(-12px) scale(0.96);
          transform-origin: left top;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .material-role-chip {
          min-width: 78px;
          padding: 9px 13px;
          font-size: 18px;
          opacity: 0.54;
          filter: saturate(0.82);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked.ranking-material-dominant .sf-scene-hook .sf-media {
          top: 198px;
          width: calc(100% - 18px);
          height: 1220px;
          border-radius: 74px;
          object-fit: contain;
          background:
            radial-gradient(circle at 50% 18%, rgba(255, 249, 239, 0.2), rgba(255, 249, 239, 0) 36%),
            linear-gradient(180deg, rgba(255, 249, 239, 0.14), rgba(255, 189, 79, 0.05));
          box-shadow:
            0 0 0 16px rgba(255, 249, 239, 0.055),
            0 50px 130px rgba(0, 0, 0, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .sf-big-hook {
          top: auto;
          left: 52px;
          right: 238px;
          bottom: 318px;
          gap: 12px;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .sf-big-hook span {
          padding: 10px 17px;
          font-size: 23px;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .sf-big-hook strong {
          max-width: 790px;
          font-size: 72px;
          line-height: 0.98;
          letter-spacing: -0.08em;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked.ranking-text-compact .single-focus-caption {
          left: 64px;
          right: 260px;
          bottom: 176px;
          max-width: 650px;
          padding: 15px 21px;
          font-size: 29px;
          line-height: 1.12;
          border-radius: 24px;
          background: rgba(8, 12, 16, 0.72);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .signal-typewriter-burst {
          left: 62px;
          right: 262px;
          bottom: 276px;
          padding: 16px 20px;
          font-size: 30px;
          border-radius: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .signal-material-zoom {
          left: 22px;
          right: 22px;
          top: 206px;
          height: 1220px;
          border-width: 6px;
          border-radius: 74px;
          box-shadow:
            0 0 0 14px rgba(255, 93, 50, 0.12),
            0 46px 100px rgba(0, 0, 0, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-director-ranked .signal-focus-ring {
          right: 216px;
          top: 548px;
          width: 260px;
          height: 260px;
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-evidence-authorized-export .template-directive-focus {
          opacity: 0.96;
          filter: saturate(1.24);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-evidence-authorized-export .signal-rhythm-bar i {
          background: linear-gradient(90deg, #12bab1, #fff9ef 44%, #ff5d32);
          box-shadow: 0 0 30px rgba(18, 186, 177, 0.4);
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-fullscreen-material .sf-media {
          filter: saturate(1.08) contrast(1.03);
          transform-origin: 50% 50%;
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-fullscreen-material .single-focus-caption {
          max-width: 610px;
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-typewriter-proof .single-focus-caption {
          padding-left: 28px;
          border-left: 8px solid rgba(255, 93, 50, 0.82);
          letter-spacing: -0.04em;
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-typewriter-proof .typing-cursor {
          width: 5px;
          background: #ff5d32;
          box-shadow: 0 0 18px rgba(255, 93, 50, 0.52);
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-corner-guide .template-directive-focus {
          opacity: 0.86;
          border-color: rgba(18, 186, 177, 0.78);
          box-shadow: 0 0 0 12px rgba(18, 186, 177, 0.12), 0 34px 72px rgba(0, 0, 0, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-corner-guide .single-focus-caption {
          right: 286px;
          max-width: 600px;
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-micro-caption .single-focus-caption {
          max-width: 560px;
          padding: 12px 18px;
          font-size: 27px;
          line-height: 1.08;
          background: rgba(8, 12, 16, 0.66);
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-micro-caption .semantic-callout-line {
          opacity: 0.48;
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-save-export .closing-material-stack {
          transform: translateY(-10px) rotate(-2deg);
          filter: drop-shadow(0 28px 42px rgba(0, 0, 0, 0.24));
        }

        [data-composition-id="avatar-explainer-preview"] .evidence-structure-save-export .sf-save-card {
          box-shadow: 0 30px 80px rgba(255, 93, 50, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .ranking-confidence-ranked-reference .sf-rhythm-pulse {
          opacity: 0.82;
          background:
            radial-gradient(circle at 22% 12%, rgba(255, 93, 50, 0.44), rgba(255, 93, 50, 0) 30%),
            radial-gradient(circle at 86% 58%, rgba(18, 186, 177, 0.32), rgba(18, 186, 177, 0) 34%);
        }

        [data-composition-id="avatar-explainer-preview"] .product-skin-effect-layer {
          position: absolute;
          z-index: 9;
          pointer-events: none;
          opacity: 0.76;
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool .sf-media {
          border-radius: 34px;
          border: 2px solid rgba(18, 186, 177, 0.28);
          background:
            linear-gradient(180deg, rgba(9, 22, 28, 0.96), rgba(18, 33, 38, 0.72)),
            radial-gradient(circle at 18% 14%, rgba(18, 186, 177, 0.2), transparent 34%);
          padding: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-skincare_beauty .sf-media {
          border-radius: 58px;
          filter: saturate(1.08) contrast(1.04) brightness(1.02);
          box-shadow: 0 34px 90px rgba(255, 189, 79, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-food_beverage .sf-media {
          border-radius: 78px 78px 46px 46px;
          filter: saturate(1.2) contrast(1.08);
          box-shadow: 0 34px 84px rgba(255, 93, 50, 0.22);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-fashion_lifestyle .sf-media {
          border-radius: 28px 84px 28px 84px;
          box-shadow: 0 32px 80px rgba(18, 186, 177, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-home_lifestyle .sf-media {
          border-radius: 28px;
          clip-path: polygon(0 0, 100% 0, 96% 100%, 4% 100%);
          box-shadow: 0 32px 82px rgba(255, 189, 79, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-knowledge_service .sf-media {
          border-radius: 36px;
          border: 2px solid rgba(255, 249, 239, 0.18);
          padding: 34px;
          background:
            linear-gradient(160deg, rgba(255, 249, 239, 0.12), rgba(255, 249, 239, 0.02)),
            rgba(10, 19, 24, 0.86);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-generic_product .sf-media {
          border-radius: 54px;
          box-shadow: 0 32px 84px rgba(255, 249, 239, 0.14);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-result-screen-first .sf-scene-hook .sf-media {
          top: 292px;
          height: 1010px;
          object-fit: contain;
          border-radius: 36px;
          background: linear-gradient(180deg, rgba(10, 20, 25, 0.95), rgba(12, 34, 38, 0.72));
          box-shadow:
            0 0 0 3px rgba(18, 186, 177, 0.2),
            0 42px 110px rgba(18, 186, 177, 0.2);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-result-screen-first .sf-big-hook {
          bottom: 224px;
          max-width: 820px;
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-skin-feel-product-first .sf-scene-hook .sf-media {
          top: 248px;
          height: 1110px;
          width: calc(100% - 26px);
          border-radius: 76px;
          object-fit: contain;
          background:
            radial-gradient(circle at 50% 18%, rgba(255, 249, 239, 0.18), rgba(255, 249, 239, 0) 36%),
            linear-gradient(180deg, rgba(255, 249, 239, 0.12), rgba(255, 189, 79, 0.06));
          box-shadow:
            0 0 0 18px rgba(255, 249, 239, 0.05),
            0 46px 120px rgba(255, 189, 79, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-skin-feel-product-first .skincare-ingredient-orbit {
          opacity: 0.88;
          transform: scale(1.08);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-sensory-first-closeup .sf-scene-hook .sf-media {
          top: 228px;
          height: 1150px;
          object-fit: cover;
          border-radius: 84px 84px 42px 42px;
          filter: saturate(1.25) contrast(1.12);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-sensory-first-closeup .food-sensory-burst {
          opacity: 0.95;
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-fit-before-after-first .sf-scene-contrast .sf-media {
          top: 298px;
          height: 980px;
          border-radius: 26px 92px 26px 92px;
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-fit-before-after-first .sf-scene-contrast .sf-wipe-line {
          height: 8px;
          box-shadow: 0 0 54px rgba(255, 93, 50, 0.58);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-home-scene-transformation .sf-scene-daily .sf-media {
          top: 260px;
          height: 1040px;
          border-radius: 38px;
          clip-path: polygon(0 0, 100% 0, 96% 100%, 4% 100%);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-motion-home-scene-transformation .home-before-after-split {
          opacity: 0.9;
          transform: rotate(-1.5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-rhythm-screen-result-pain-result-workflow-social-proof .signal-rhythm-bar i {
          background: linear-gradient(90deg, #12bab1, #fff9ef, #ff5d32);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-rhythm-screen-result-pain-result-workflow-social-proof .sf-proof-stack article {
          border-color: rgba(18, 186, 177, 0.42);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-rhythm-full-product-pain-contrast-macro-texture-usage-moment-save-reason .signal-rhythm-bar i {
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-rhythm-full-product-pain-contrast-macro-texture-usage-moment-save-reason .sf-macro-card {
          border-color: rgba(255, 189, 79, 0.48);
          box-shadow:
            0 22px 60px rgba(255, 189, 79, 0.18),
            0 34px 90px rgba(0, 0, 0, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-emphasis-dominant-material .sf-media {
          top: 240px;
          height: 1120px;
          width: calc(100% - 30px);
          object-fit: contain;
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-emphasis-result-screen .sf-media {
          object-fit: contain;
          border-radius: 34px;
          background: rgba(6, 18, 24, 0.9);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-emphasis-sensory-closeup .sf-media {
          object-fit: cover;
          filter: saturate(1.24) contrast(1.1);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-emphasis-proof-detail .template-directive-focus {
          opacity: 0.96;
          filter: saturate(1.2);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-storyboard-proof-stack .sf-proof-stack {
          bottom: 300px;
          gap: 10px;
          transform: rotate(-1deg);
        }

        [data-composition-id="avatar-explainer-preview"] .strategy-storyboard-save-reason .sf-save-card {
          border-color: rgba(255, 189, 79, 0.5);
          box-shadow:
            0 28px 76px rgba(255, 93, 50, 0.24),
            0 48px 120px rgba(0, 0, 0, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan {
          left: 92px;
          right: 92px;
          top: 430px;
          height: 560px;
          border-radius: 34px;
          border: 1px solid rgba(18, 186, 177, 0.24);
          background: linear-gradient(180deg, rgba(18, 186, 177, 0.12), rgba(18, 186, 177, 0.02));
          animation: software-cursor-scan 3.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan__panel,
        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan__path {
          position: absolute;
          inset: 44px;
          border-radius: 24px;
          border: 1px solid rgba(255, 249, 239, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan__path {
          inset: auto auto 86px 88px;
          width: 420px;
          height: 5px;
          border: 0;
          background: linear-gradient(90deg, #12bab1, transparent);
          box-shadow: 0 0 28px rgba(18, 186, 177, 0.46);
        }

        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan i {
          position: absolute;
          left: 88px;
          right: 88px;
          height: 18px;
          border-radius: 999px;
          background: rgba(255, 249, 239, 0.12);
        }

        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan i:nth-of-type(1) { top: 98px; width: 48%; }
        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan i:nth-of-type(2) { top: 154px; width: 68%; }
        [data-composition-id="avatar-explainer-preview"] .software-ui-cursor-scan i:nth-of-type(3) { top: 210px; width: 56%; }

        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit {
          left: 104px;
          right: 104px;
          top: 388px;
          height: 760px;
          border-radius: 999px;
          animation: skincare-orbit-float 4.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit i,
        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit span {
          position: absolute;
          width: 68px;
          height: 68px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(255, 249, 239, 0.88), rgba(255, 189, 79, 0.22));
          box-shadow: 0 0 42px rgba(255, 189, 79, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit i:nth-child(1) { left: 70px; top: 94px; }
        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit i:nth-child(2) { right: 96px; top: 280px; }
        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit i:nth-child(3) { left: 190px; bottom: 108px; }
        [data-composition-id="avatar-explainer-preview"] .skincare-ingredient-orbit span { right: 190px; bottom: 72px; width: 38px; height: 38px; }

        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst {
          left: 50%;
          top: 510px;
          width: 620px;
          height: 620px;
          transform: translateX(-50%);
          animation: food-sensory-pop 2.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 8px;
          height: 180px;
          border-radius: 999px;
          background: linear-gradient(#ffbd4f, rgba(255, 93, 50, 0));
          transform-origin: center bottom;
        }

        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(1) { transform: rotate(0deg) translateY(-260px); }
        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(2) { transform: rotate(60deg) translateY(-260px); }
        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(3) { transform: rotate(120deg) translateY(-260px); }
        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(4) { transform: rotate(180deg) translateY(-260px); }
        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(5) { transform: rotate(240deg) translateY(-260px); }
        [data-composition-id="avatar-explainer-preview"] .food-sensory-burst i:nth-child(6) { transform: rotate(300deg) translateY(-260px); }

        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid {
          left: 72px;
          right: 72px;
          top: 330px;
          height: 920px;
          animation: fashion-grid-snap 3.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid i {
          position: absolute;
          border: 2px solid rgba(255, 249, 239, 0.2);
          border-radius: 28px;
        }

        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid i:nth-child(1) { left: 0; top: 0; width: 45%; height: 44%; }
        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid i:nth-child(2) { right: 0; top: 8%; width: 42%; height: 38%; }
        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid i:nth-child(3) { left: 8%; bottom: 0; width: 38%; height: 42%; }
        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid i:nth-child(4) { right: 5%; bottom: 6%; width: 48%; height: 44%; }
        [data-composition-id="avatar-explainer-preview"] .fashion-fit-grid span {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 4px;
          height: 86%;
          background: rgba(18, 186, 177, 0.5);
          transform: translate(-50%, -50%) rotate(12deg);
          box-shadow: 0 0 30px rgba(18, 186, 177, 0.38);
        }

        [data-composition-id="avatar-explainer-preview"] .home-before-after-split {
          left: 74px;
          right: 74px;
          top: 340px;
          height: 920px;
          border-radius: 34px;
          overflow: hidden;
          animation: home-split-swipe 3.6s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .home-before-after-split i {
          position: absolute;
          inset: 0 50% 0 0;
          background: rgba(255, 249, 239, 0.08);
        }

        [data-composition-id="avatar-explainer-preview"] .home-before-after-split span {
          position: absolute;
          left: 50%;
          top: 0;
          width: 5px;
          height: 100%;
          background: #ff5d32;
          box-shadow: 0 0 34px rgba(255, 93, 50, 0.46);
        }

        [data-composition-id="avatar-explainer-preview"] .home-before-after-split b {
          position: absolute;
          left: calc(50% - 42px);
          top: 48%;
          width: 84px;
          height: 84px;
          border-radius: 999px;
          border: 3px solid rgba(255, 249, 239, 0.74);
          background: rgba(255, 93, 50, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder {
          right: 86px;
          top: 438px;
          width: 330px;
          height: 560px;
          animation: knowledge-step-rise 3.2s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder i {
          position: absolute;
          right: 0;
          width: 230px;
          height: 86px;
          display: grid;
          place-items: center;
          border-radius: 28px;
          background: rgba(255, 249, 239, 0.14);
          color: #fff9ef;
          font-size: 34px;
          font-style: normal;
          font-weight: 1000;
        }

        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder i:nth-child(1) { top: 0; }
        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder i:nth-child(2) { top: 122px; right: 46px; }
        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder i:nth-child(3) { top: 244px; right: 92px; }
        [data-composition-id="avatar-explainer-preview"] .knowledge-step-ladder span {
          position: absolute;
          right: 112px;
          top: 40px;
          width: 5px;
          height: 320px;
          border-radius: 999px;
          background: linear-gradient(#12bab1, rgba(18, 186, 177, 0));
        }

        [data-composition-id="avatar-explainer-preview"] .generic-product-spotlight {
          left: 116px;
          right: 116px;
          top: 376px;
          height: 760px;
          border-radius: 72px;
          background: radial-gradient(circle at 50% 50%, rgba(255, 249, 239, 0.16), rgba(255, 249, 239, 0));
          animation: generic-spotlight-breathe 3.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .macro-orbit-ring {
          position: absolute;
          left: 96px;
          right: 96px;
          top: 386px;
          z-index: 6;
          height: 820px;
          border-radius: 999px;
          border: 4px solid rgba(255, 249, 239, 0.55);
          box-shadow:
            inset 0 0 0 2px rgba(255, 93, 50, 0.18),
            0 0 60px rgba(255, 93, 50, 0.22);
          animation: macro-orbit-breathe 3.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .macro-orbit-ring i {
          position: absolute;
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: #ffbd4f;
          box-shadow: 0 0 26px rgba(255, 189, 79, 0.78);
        }

        [data-composition-id="avatar-explainer-preview"] .macro-orbit-ring i:nth-child(1) { left: 18%; top: 8%; }
        [data-composition-id="avatar-explainer-preview"] .macro-orbit-ring i:nth-child(2) { right: 12%; top: 36%; background: #12bab1; }
        [data-composition-id="avatar-explainer-preview"] .macro-orbit-ring i:nth-child(3) { left: 42%; bottom: 8%; background: #ff5d32; }

        [data-composition-id="avatar-explainer-preview"] .closing-material-stack {
          position: absolute;
          right: 56px;
          top: 332px;
          z-index: 11;
          display: grid;
          gap: 14px;
        }

        [data-composition-id="avatar-explainer-preview"] .closing-material-stack img {
          width: 168px;
          height: 220px;
          border-radius: 26px;
          object-fit: cover;
          background: rgba(255, 249, 239, 0.2);
          border: 3px solid rgba(255, 249, 239, 0.72);
          box-shadow: 0 20px 44px rgba(0, 0, 0, 0.26);
          transform: rotate(5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .closing-material-stack img:nth-child(2) {
          transform: translateX(-36px) rotate(-4deg);
        }

        [data-composition-id="avatar-explainer-preview"] .closing-material-stack img:nth-child(3) {
          transform: translateX(-4px) rotate(3deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack {
          position: absolute;
          left: 64px;
          right: 64px;
          bottom: 342px;
          z-index: 11;
          display: grid;
          gap: 14px;
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack article {
          display: grid;
          grid-template-columns: 76px 1fr;
          align-items: center;
          gap: 16px;
          min-height: 94px;
          border-radius: 30px;
          border: 2px solid rgba(255, 249, 239, 0.26);
          background: rgba(7, 11, 15, 0.58);
          padding: 18px 22px;
          color: #fff9ef;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.24);
          backdrop-filter: blur(16px);
          transform: rotate(-1deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack article:nth-child(2) {
          margin-left: 54px;
          transform: rotate(1.5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack article:nth-child(3) {
          margin-left: 18px;
          margin-right: 62px;
          transform: rotate(-2.5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack em {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 62px;
          height: 62px;
          border-radius: 22px;
          background: #ff5d32;
          color: #fff9ef;
          font-size: 26px;
          font-style: normal;
          font-weight: 1000;
          letter-spacing: -0.04em;
          box-shadow: 0 12px 30px rgba(255, 93, 50, 0.32);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-stack strong {
          max-width: 720px;
          overflow: hidden;
          color: #fff9ef;
          font-size: 42px;
          line-height: 1.06;
          font-weight: 1000;
          letter-spacing: -0.06em;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-proof-scan {
          position: absolute;
          left: 112px;
          right: 112px;
          top: 476px;
          z-index: 13;
          height: 7px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255, 249, 239, 0), rgba(255, 249, 239, 0.96), rgba(255, 249, 239, 0));
          box-shadow:
            0 0 28px rgba(255, 249, 239, 0.76),
            0 0 58px rgba(255, 93, 50, 0.38);
          animation: sf-proof-scan 2.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .template-family-result-first-demo .sf-dark-gradient {
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0.03), rgba(6, 9, 12, 0.48) 68%, rgba(6, 9, 12, 0.78)),
            linear-gradient(90deg, rgba(18, 186, 177, 0.42), rgba(6, 9, 12, 0.04) 58%);
        }

        [data-composition-id="avatar-explainer-preview"] .template-family-single-focus-seeding .sf-big-hook strong {
          text-shadow:
            0 8px 26px rgba(255, 255, 255, 0.58),
            0 0 42px rgba(255, 189, 79, 0.26);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-media-backdrop {
          position: absolute;
          inset: -12%;
          z-index: 0;
          background-position: center;
          background-size: cover;
          filter: blur(42px) saturate(1.18) brightness(0.82);
          opacity: 0.86;
          transform: scale(1.12);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-media-backdrop::after {
          content: "";
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 50% 22%, rgba(255, 249, 239, 0.42), rgba(255, 249, 239, 0) 30%),
            linear-gradient(180deg, rgba(7, 11, 15, 0.08), rgba(7, 11, 15, 0.72));
        }

        [data-composition-id="avatar-explainer-preview"] .sf-media {
          position: absolute;
          left: 50%;
          top: 470px;
          z-index: 1;
          width: calc(100% - 72px);
          height: 720px;
          object-fit: contain;
          object-position: center;
          border-radius: 46px;
          background:
            linear-gradient(135deg, rgba(255, 249, 239, 0.28), rgba(255, 249, 239, 0.08)),
            rgba(255, 249, 239, 0.2);
          box-shadow:
            0 34px 78px rgba(0, 0, 0, 0.34),
            0 0 0 1px rgba(255, 249, 239, 0.22);
          filter: saturate(1.08) contrast(1.02);
          transform: translateX(-50%) scale(1);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-macro .sf-media {
          top: 430px;
          height: 760px;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-proof .sf-media {
          top: 360px;
          height: 720px;
          width: calc(100% - 104px);
          border-radius: 42px;
          clip-path: polygon(0 0, 100% 0, 96% 100%, 4% 100%);
          filter: saturate(1.12) contrast(1.08);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-daily .sf-media {
          top: 380px;
          height: 820px;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-scene-close .sf-media {
          top: 560px;
          height: 700px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-hero-dominant-fullscreen .sf-media {
          top: 210px;
          width: calc(100% - 32px);
          height: 1180px;
          object-fit: cover;
          border-radius: 72px;
          box-shadow:
            0 54px 140px rgba(255, 112, 54, 0.25),
            0 0 0 16px rgba(255, 249, 239, 0.07);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-skinfeel-soft-wipe .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-texture-macro-orbit .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-sensory-macro-smash .sf-media {
          top: 260px;
          width: calc(100% - 42px);
          height: 1040px;
          object-fit: cover;
          border-radius: 92px 46px 92px 46px;
          transform: translateX(-50%) scale(1.04) rotate(-1.2deg);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-result-screen-walkthrough .sf-media {
          top: 258px;
          width: calc(100% - 92px);
          height: 1060px;
          object-fit: contain;
          border-radius: 38px;
          background:
            linear-gradient(180deg, rgba(9, 22, 28, 0.96), rgba(10, 30, 34, 0.82)),
            radial-gradient(circle at 20% 18%, rgba(18, 186, 177, 0.18), transparent 38%);
          box-shadow:
            0 0 0 4px rgba(18, 186, 177, 0.18),
            0 48px 124px rgba(18, 186, 177, 0.22);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-fit-switch-reveal .sf-media {
          top: 236px;
          width: calc(100% - 34px);
          height: 1140px;
          object-fit: cover;
          border-radius: 42px 108px 42px 108px;
          transform: translateX(-50%) scale(1.02) rotate(1.4deg);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-before-after-split .sf-media {
          top: 270px;
          width: calc(100% - 58px);
          height: 1010px;
          object-fit: cover;
          border-radius: 34px;
          clip-path: polygon(0 0, 48% 0, 54% 100%, 0% 100%, 0 0, 54% 0, 100% 0, 100% 100%, 56% 100%);
          box-shadow:
            inset 0 0 0 5px rgba(255, 249, 239, 0.22),
            0 48px 120px rgba(255, 189, 79, 0.22);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-deliverable-ladder .sf-media {
          top: 292px;
          width: calc(100% - 80px);
          height: 980px;
          object-fit: contain;
          border-radius: 48px;
          transform: translateX(-50%) perspective(900px) rotateX(4deg);
          box-shadow:
            0 40px 104px rgba(18, 186, 177, 0.2),
            0 0 0 2px rgba(255, 249, 239, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-proof-soft-scan .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-structured-proof-scan .sf-media {
          top: 318px;
          width: calc(100% - 72px);
          height: 900px;
          object-fit: cover;
          border-radius: 54px;
          filter: saturate(1.14) contrast(1.08) brightness(1.04);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-usage-light-pan .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-workflow-card-pan .sf-media {
          top: 330px;
          width: calc(100% - 48px);
          height: 950px;
          object-fit: cover;
          border-radius: 62px;
          transform: translateX(-50%) scale(1.02);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-save-skinfeel-card .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-save-result-card .sf-media {
          top: 420px;
          width: calc(100% - 120px);
          height: 790px;
          object-fit: cover;
          border-radius: 60px;
          transform: translateX(-50%) rotate(-2deg);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-result-screen-walkthrough .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-deliverable-ladder .scene-assembly-focus {
          inset: 246px 58px auto 58px;
          height: 112px;
          border-radius: 999px;
          opacity: 0.78;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), rgba(18, 186, 177, 0.72), rgba(255, 249, 239, 0));
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-sensory-macro-smash .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .shot-pattern-texture-macro-orbit .scene-assembly-focus {
          inset: auto 78px 392px 78px;
          height: 148px;
          border-radius: 999px;
          opacity: 0.7;
          background: radial-gradient(circle, rgba(255, 249, 239, 0.72), rgba(255, 112, 54, 0.18) 58%, transparent 72%);
        }

        [data-composition-id="avatar-explainer-preview"] .camera-push {
          animation: sf-camera-push 4.2s ease-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .parallax-drift {
          animation: sf-parallax-drift 5.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-dark-gradient {
          position: absolute;
          inset: 0;
          z-index: 2;
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0.05), rgba(6, 9, 12, 0.56) 74%, rgba(6, 9, 12, 0.78)),
            linear-gradient(90deg, rgba(6, 9, 12, 0.55), rgba(6, 9, 12, 0.04) 58%);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-big-hook,
        [data-composition-id="avatar-explainer-preview"] .sf-macro-card,
        [data-composition-id="avatar-explainer-preview"] .sf-handheld-frame,
        [data-composition-id="avatar-explainer-preview"] .sf-save-card {
          position: absolute;
          z-index: 8;
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-big-hook {
          left: 64px;
          right: 64px;
          top: 156px;
          display: grid;
          gap: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-big-hook span,
        [data-composition-id="avatar-explainer-preview"] .sf-save-card span,
        [data-composition-id="avatar-explainer-preview"] .sf-macro-card span,
        [data-composition-id="avatar-explainer-preview"] .sf-handheld-frame span {
          width: fit-content;
          border-radius: 999px;
          background: rgba(20, 137, 117, 0.92);
          padding: 14px 22px;
          color: #fff9ef;
          font-size: 28px;
          font-weight: 1000;
          letter-spacing: -0.02em;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-big-hook strong {
          max-width: 760px;
          color: #14171a;
          font-size: 86px;
          line-height: 1.02;
          font-weight: 1000;
          letter-spacing: -0.075em;
          text-shadow: 0 8px 26px rgba(255, 255, 255, 0.58);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-panel {
          position: absolute;
          top: 470px;
          z-index: 7;
          display: grid;
          place-items: center;
          width: 50%;
          height: 720px;
          transform: translateX(0);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-panel span {
          border-radius: 30px;
          padding: 20px 28px;
          font-size: 48px;
          font-weight: 1000;
          letter-spacing: -0.06em;
          box-shadow: 0 28px 62px rgba(0, 0, 0, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-muted {
          left: 0;
          background: rgba(11, 14, 17, 0.46);
          clip-path: inset(0 0 0 0);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-muted span {
          background: rgba(14, 14, 14, 0.78);
          color: rgba(255, 249, 239, 0.78);
          transform: rotate(-7deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-bright {
          right: 0;
          background: rgba(255, 249, 239, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-split-bright span {
          background: #ff5d32;
          color: #fff9ef;
          transform: rotate(4deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-wipe-line {
          position: absolute;
          top: -10%;
          bottom: -10%;
          left: 50%;
          z-index: 9;
          width: 10px;
          border-radius: 999px;
          background: #fff9ef;
          box-shadow: 0 0 32px rgba(255, 93, 50, 0.7);
          transform: rotate(8deg);
          animation: sf-wipe-line 4.1s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-macro-card {
          left: 64px;
          top: 138px;
          display: grid;
          gap: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-macro-card strong {
          width: fit-content;
          border-radius: 34px;
          background: rgba(255, 249, 239, 0.92);
          padding: 22px 28px;
          color: #14171a;
          font-size: 58px;
          font-weight: 1000;
          letter-spacing: -0.06em;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-handheld-frame {
          left: 56px;
          right: 56px;
          top: 120px;
          display: flex;
          justify-content: center;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-handheld-frame span {
          background: rgba(255, 249, 239, 0.92);
          color: #14171a;
          box-shadow: 0 22px 50px rgba(0, 0, 0, 0.26);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-save-card {
          left: 70px;
          right: 70px;
          top: 170px;
          display: grid;
          gap: 20px;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-save-card span {
          background: #ff5d32;
        }

        [data-composition-id="avatar-explainer-preview"] .sf-save-card strong {
          color: #14171a;
          font-size: 80px;
          line-height: 1.02;
          font-weight: 1000;
          letter-spacing: -0.08em;
          text-shadow: 0 10px 32px rgba(255, 255, 255, 0.74);
        }

        [data-composition-id="avatar-explainer-preview"] .sf-save-card p {
          max-width: 620px;
          margin: 0;
          border-radius: 30px;
          background: rgba(255, 249, 239, 0.86);
          padding: 20px 24px;
          color: #14171a;
          font-size: 34px;
          line-height: 1.28;
          font-weight: 850;
        }

        [data-composition-id="avatar-explainer-preview"] .typewriter-line,
        [data-composition-id="avatar-explainer-preview"] .single-focus-caption {
          position: absolute;
          left: 56px;
          right: 56px;
          bottom: 210px;
          z-index: 18;
          overflow: hidden;
          border-radius: 30px;
          background: rgba(8, 12, 16, 0.76);
          padding: 21px 24px;
          color: #fff9ef;
          font-size: 38px;
          line-height: 1.18;
          font-weight: 1000;
          letter-spacing: -0.04em;
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.32);
          backdrop-filter: blur(14px);
          opacity: 0;
          animation-duration: ${totalDuration}s;
          animation-timing-function: steps(16, end);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .typing-cursor {
          display: inline-block;
          width: 4px;
          height: 1.04em;
          margin-left: 8px;
          border-radius: 999px;
          background: #ffbd4f;
          box-shadow: 0 0 22px rgba(255, 189, 79, 0.78);
          animation: cursor-blink 0.68s steps(1, end) infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-typewriter-burst,
        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom,
        [data-composition-id="avatar-explainer-preview"] .signal-focus-ring,
        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar {
          position: absolute;
          z-index: 22;
          pointer-events: none;
          opacity: 0;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-typewriter-burst {
          left: 56px;
          right: 56px;
          bottom: 348px;
          overflow: hidden;
          border-radius: 30px;
          background: rgba(255, 249, 239, 0.92);
          padding: 20px 24px;
          color: #11181d;
          font-size: 36px;
          line-height: 1.12;
          font-weight: 1000;
          letter-spacing: -0.05em;
          box-shadow: 0 26px 58px rgba(0, 0, 0, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom {
          left: 44px;
          right: 44px;
          top: 314px;
          height: 760px;
          border-radius: 44px;
          border: 7px solid rgba(255, 249, 239, 0.86);
          box-shadow: 0 0 0 16px rgba(255, 93, 50, 0.16), 0 36px 70px rgba(0, 0, 0, 0.32);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background:
            radial-gradient(circle at 26% 28%, rgba(255, 255, 255, 0.52), rgba(255, 255, 255, 0) 28%),
            linear-gradient(135deg, rgba(255, 93, 50, 0.24), rgba(18, 186, 177, 0.2));
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-focus-ring {
          right: 130px;
          top: 610px;
          width: 290px;
          height: 290px;
          border-radius: 999px;
          border: 9px solid rgba(255, 93, 50, 0.95);
          box-shadow:
            0 0 0 14px rgba(255, 93, 50, 0.13),
            0 0 62px rgba(255, 93, 50, 0.48),
            inset 0 0 0 2px rgba(255, 249, 239, 0.76);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar {
          left: 56px;
          right: 232px;
          bottom: 152px;
          height: 8px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.18);
          opacity: 0.72;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar i {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
          transform: scaleX(0);
          transform-origin: left center;
        }

        [data-composition-id="avatar-explainer-preview"] .template-family-effect-layer {
          position: absolute;
          z-index: 21;
          pointer-events: none;
          opacity: 0;
          will-change: transform, opacity, clip-path, filter;
          animation-duration: ${totalDuration}s;
          animation-timing-function: cubic-bezier(0.18, 0.86, 0.24, 1);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-spotlight-wipe {
          position: absolute;
          left: 50%;
          top: 46%;
          z-index: 19;
          width: 520px;
          height: 520px;
          border-radius: 999px;
          pointer-events: none;
          opacity: 0;
          mix-blend-mode: screen;
          background:
            radial-gradient(circle at 50% 50%, rgba(255, 249, 239, 0.76), rgba(255, 189, 79, 0.28) 34%, rgba(255, 106, 61, 0) 68%);
          box-shadow:
            0 0 70px rgba(255, 106, 61, 0.18),
            inset 0 0 0 2px rgba(255, 249, 239, 0.38);
          transform: translate(-50%, -50%) scale(0.6);
          will-change: opacity, transform, filter;
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-texture-ring-zoom .semantic-effect-spotlight-wipe {
          width: 480px;
          height: 480px;
          border: 7px solid rgba(255, 249, 239, 0.52);
          background: radial-gradient(circle, rgba(255, 249, 239, 0.22), rgba(255, 106, 61, 0.22) 48%, rgba(255, 106, 61, 0) 72%);
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-skinfeel-soft-wipe .semantic-effect-spotlight-wipe {
          width: 760px;
          height: 240px;
          border-radius: 180px;
          background: linear-gradient(90deg, rgba(255, 249, 239, 0), rgba(255, 249, 239, 0.66), rgba(18, 186, 177, 0));
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-ingredient-orbit .semantic-effect-spotlight-wipe {
          width: 390px;
          height: 390px;
          border: 5px dashed rgba(255, 189, 79, 0.78);
          background: radial-gradient(circle, rgba(255, 189, 79, 0.32), rgba(18, 186, 177, 0.2) 42%, rgba(18, 186, 177, 0) 72%);
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-scenario-light-pan .semantic-effect-spotlight-wipe {
          width: 880px;
          height: 340px;
          border-radius: 999px;
          background: linear-gradient(105deg, rgba(255, 249, 239, 0), rgba(255, 249, 239, 0.58), rgba(255, 106, 61, 0.06));
          filter: blur(2px);
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-proof-soft-scan .semantic-effect-spotlight-wipe {
          width: 700px;
          height: 120px;
          border-radius: 38px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), rgba(18, 186, 177, 0.44), rgba(255, 249, 239, 0.68), rgba(18, 186, 177, 0));
        }

        [data-composition-id="avatar-explainer-preview"] .semantic-effect-save-skinfeel-card .semantic-effect-spotlight-wipe {
          width: 560px;
          height: 560px;
          border-radius: 34%;
          background: radial-gradient(circle at 36% 30%, rgba(255, 249, 239, 0.68), rgba(255, 106, 61, 0.24) 46%, rgba(255, 106, 61, 0) 74%);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-depth-panel,
        [data-composition-id="avatar-explainer-preview"] .composition-variant-foreground-card {
          position: absolute;
          z-index: 18;
          pointer-events: none;
          opacity: 0;
          will-change: opacity, transform, clip-path, filter;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-depth-panel {
          left: 74px;
          top: 250px;
          width: 620px;
          height: 890px;
          border-radius: 54px;
          background:
            linear-gradient(135deg, rgba(255, 249, 239, 0.16), rgba(255, 106, 61, 0.2)),
            radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0) 48%);
          border: 2px solid rgba(255, 249, 239, 0.24);
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-foreground-card {
          right: 62px;
          bottom: 252px;
          width: 340px;
          height: 150px;
          border-radius: 28px;
          background:
            linear-gradient(135deg, rgba(19, 36, 45, 0.68), rgba(19, 36, 45, 0.16)),
            linear-gradient(90deg, rgba(255, 106, 61, 0.45), rgba(18, 186, 177, 0.34));
          border: 1px solid rgba(255, 249, 239, 0.34);
          box-shadow: 0 20px 70px rgba(19, 36, 45, 0.22);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-product-poster-open .composition-depth-panel {
          inset: 104px 68px 210px;
          width: auto;
          height: auto;
          border-radius: 72px 72px 36px 36px;
          clip-path: polygon(0 0, 100% 0, 92% 100%, 7% 100%);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-product-poster-open .composition-variant-foreground-card {
          right: 82px;
          bottom: 360px;
          width: 268px;
          height: 268px;
          border-radius: 999px;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-soft-contrast-wipe .composition-depth-panel {
          left: -80px;
          top: 420px;
          width: 1240px;
          height: 260px;
          border-radius: 999px;
          clip-path: polygon(0 12%, 100% 0, 94% 100%, 6% 92%);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-soft-contrast-wipe .composition-variant-foreground-card {
          left: 70px;
          bottom: 470px;
          width: 420px;
          height: 128px;
          border-radius: 38px;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-orbit-macro-proof .composition-depth-panel {
          left: 150px;
          top: 390px;
          width: 580px;
          height: 580px;
          border-radius: 999px;
          border-style: dashed;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-orbit-macro-proof .composition-variant-foreground-card {
          right: 86px;
          top: 720px;
          width: 330px;
          height: 220px;
          border-radius: 42px 18px 42px 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-proof-scan-stack .composition-depth-panel {
          left: 92px;
          top: 460px;
          width: 880px;
          height: 138px;
          border-radius: 26px;
          clip-path: polygon(0 0, 94% 0, 100% 100%, 8% 100%);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-proof-scan-stack .composition-variant-foreground-card {
          left: 94px;
          bottom: 350px;
          width: 500px;
          height: 250px;
          border-radius: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-lifestyle-light-pan .composition-depth-panel {
          left: -140px;
          top: 180px;
          width: 1320px;
          height: 520px;
          border-radius: 999px;
          filter: blur(1px);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-lifestyle-light-pan .composition-variant-foreground-card {
          right: 74px;
          top: 290px;
          width: 300px;
          height: 560px;
          border-radius: 999px 999px 34px 34px;
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-save-card-collage .composition-depth-panel {
          left: 102px;
          top: 250px;
          width: 760px;
          height: 760px;
          border-radius: 42px;
          clip-path: polygon(10% 0, 100% 8%, 90% 100%, 0 88%);
        }

        [data-composition-id="avatar-explainer-preview"] .composition-variant-save-card-collage .composition-variant-foreground-card {
          left: 126px;
          bottom: 260px;
          width: 640px;
          height: 190px;
          border-radius: 38px;
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-effect-stack {
          position: absolute;
          inset: 132px 54px auto;
          z-index: 23;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          pointer-events: none;
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-effect-stack span {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255, 93, 50, 0.88), rgba(255, 189, 79, 0.68), rgba(18, 186, 177, 0.58));
          box-shadow: 0 0 24px rgba(255, 93, 50, 0.24);
          opacity: 0;
          transform: scaleX(0.22) translateY(calc(var(--variant-effect-index, 0) * 7px));
          transform-origin: left center;
          animation: template-variant-effect-pulse ${totalDuration}s cubic-bezier(0.2, 0.9, 0.2, 1) infinite both;
          animation-delay: calc(var(--variant-effect-index, 0) * 0.16s);
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-software_result_walkthrough .template-variant-effect-stack {
          inset: 178px 72px auto;
          grid-template-columns: 1.4fr 0.8fr 1fr 0.7fr;
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-food_sensory_pop .template-variant-effect-stack span {
          height: 14px;
          border-radius: 999px 999px 44px 44px;
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-home_before_after_transform .template-variant-effect-stack {
          inset: 210px 78px auto;
          grid-template-columns: 1fr 2px 1fr 0.5fr;
        }

        [data-composition-id="avatar-explainer-preview"] .template-variant-knowledge_result_ladder .template-variant-effect-stack {
          grid-template-columns: 0.55fr 0.85fr 1.15fr 1.45fr;
        }

        @keyframes template-variant-effect-pulse {
          0%, 8% {
            opacity: 0;
            transform: scaleX(0.16) translateY(calc(var(--variant-effect-index, 0) * 7px));
          }

          16%, 72% {
            opacity: 0.78;
            transform: scaleX(1) translateY(calc(var(--variant-effect-index, 0) * 7px));
          }

          92%, 100% {
            opacity: 0;
            transform: scaleX(0.72) translateY(calc(var(--variant-effect-index, 0) * 7px));
          }
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path {
          left: 78px;
          right: 78px;
          top: 412px;
          height: 560px;
          animation-name: result-cursor-scan;
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__panel {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 44px;
          border: 4px solid rgba(255, 249, 239, 0.72);
          background:
            linear-gradient(180deg, rgba(255, 249, 239, 0.9), rgba(255, 249, 239, 0.74)),
            radial-gradient(circle at 18% 20%, rgba(255, 93, 50, 0.18), transparent 32%);
          box-shadow: 0 34px 76px rgba(0, 0, 0, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__panel i {
          position: absolute;
          left: 62px;
          right: 62px;
          height: 56px;
          border-radius: 18px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0.24), rgba(255, 93, 50, 0.16));
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__panel i:nth-child(1) {
          top: 78px;
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__panel i:nth-child(2) {
          top: 178px;
          right: 180px;
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__panel i:nth-child(3) {
          top: 278px;
          right: 112px;
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__scan {
          position: absolute;
          left: 48px;
          right: 48px;
          top: 64px;
          height: 88px;
          border-radius: 28px;
          background: linear-gradient(90deg, rgba(255, 93, 50, 0), rgba(255, 93, 50, 0.44), rgba(18, 186, 177, 0.3), rgba(255, 93, 50, 0));
          transform: translateY(0);
          box-shadow: 0 0 40px rgba(255, 93, 50, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .result-cursor-path__cursor {
          position: absolute;
          left: 680px;
          top: 138px;
          width: 58px;
          height: 58px;
          border-radius: 18px 18px 18px 4px;
          background: #070b0f;
          box-shadow: 0 0 0 8px rgba(255, 189, 79, 0.38), 0 20px 46px rgba(0, 0, 0, 0.36);
          transform: rotate(-12deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines {
          left: 50%;
          top: 650px;
          width: 520px;
          height: 520px;
          margin-left: -260px;
          border-radius: 999px;
          animation-name: sensory-burst-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 16px;
          height: 170px;
          margin-left: -8px;
          margin-top: -230px;
          border-radius: 999px;
          background: linear-gradient(180deg, #ffbd4f, rgba(255, 93, 50, 0));
          transform-origin: 8px 230px;
          box-shadow: 0 0 26px rgba(255, 189, 79, 0.42);
        }

        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(1) { transform: rotate(0deg); }
        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(2) { transform: rotate(48deg); }
        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(3) { transform: rotate(106deg); }
        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(4) { transform: rotate(178deg); }
        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(5) { transform: rotate(244deg); }
        [data-composition-id="avatar-explainer-preview"] .sensory-burst-lines i:nth-child(6) { transform: rotate(306deg); }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid {
          left: 70px;
          right: 70px;
          top: 382px;
          height: 890px;
          overflow: hidden;
          border-radius: 54px;
          border: 4px solid rgba(255, 249, 239, 0.76);
          box-shadow: inset 0 0 0 12px rgba(255, 93, 50, 0.1), 0 30px 70px rgba(0, 0, 0, 0.28);
          animation-name: fit-check-grid-snap;
        }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i {
          position: absolute;
          background: rgba(255, 249, 239, 0.64);
          box-shadow: 0 0 24px rgba(255, 249, 239, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(1),
        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(2) {
          top: 0;
          bottom: 0;
          width: 3px;
        }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(1) { left: 33.333%; }
        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(2) { left: 66.666%; }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(3),
        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(4) {
          left: 0;
          right: 0;
          height: 3px;
        }

        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(3) { top: 33.333%; }
        [data-composition-id="avatar-explainer-preview"] .fit-check-snap-grid i:nth-child(4) { top: 66.666%; }

        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle {
          left: 96px;
          right: 96px;
          top: 400px;
          height: 820px;
          animation-name: before-after-handle-swipe;
        }

        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle i {
          position: absolute;
          left: 48%;
          top: 0;
          bottom: 0;
          width: 8px;
          border-radius: 999px;
          background: #fff9ef;
          box-shadow: 0 0 0 10px rgba(255, 93, 50, 0.22), 0 0 44px rgba(255, 93, 50, 0.52);
        }

        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle span,
        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle b {
          position: absolute;
          top: 50%;
          width: 88px;
          height: 88px;
          margin-top: -44px;
          border-radius: 999px;
          background: #ff5d32;
          box-shadow: 0 22px 44px rgba(0, 0, 0, 0.26);
        }

        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle span { left: calc(48% - 110px); }
        [data-composition-id="avatar-explainer-preview"] .before-after-split-handle b { left: calc(48% + 32px); background: #12bab1; }

        [data-composition-id="avatar-explainer-preview"] .result-preview-step-stack {
          right: 62px;
          top: 486px;
          display: grid;
          gap: 18px;
          animation-name: result-preview-step-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .result-preview-step-stack i {
          display: grid;
          place-items: center;
          width: 178px;
          height: 118px;
          border-radius: 34px;
          background: rgba(255, 249, 239, 0.9);
          color: #11181d;
          font-size: 42px;
          font-style: normal;
          font-weight: 1000;
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.26);
          transform: rotate(-3deg);
        }

        [data-composition-id="avatar-explainer-preview"] .result-preview-step-stack i:nth-child(2) {
          transform: translateX(-34px) rotate(4deg);
          background: rgba(18, 186, 177, 0.92);
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .result-preview-step-stack i:nth-child(3) {
          transform: translateX(10px) rotate(-2deg);
          background: #ffbd4f;
        }

        [data-composition-id="avatar-explainer-preview"] .seeding-focus-pulse {
          right: 104px;
          top: 596px;
          width: 340px;
          height: 340px;
          border-radius: 999px;
          animation-name: seeding-focus-pulse;
        }

        [data-composition-id="avatar-explainer-preview"] .seeding-focus-pulse i {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          border: 8px solid rgba(255, 93, 50, 0.92);
          box-shadow: 0 0 0 16px rgba(255, 93, 50, 0.16), 0 0 62px rgba(255, 93, 50, 0.48);
        }

        [data-composition-id="avatar-explainer-preview"] .seeding-focus-pulse i:nth-child(2) {
          inset: 34px;
          border-color: rgba(255, 189, 79, 0.9);
          box-shadow: 0 0 42px rgba(255, 189, 79, 0.36);
        }

        [data-composition-id="avatar-explainer-preview"] .seeding-focus-pulse i:nth-child(3) {
          inset: 84px;
          border-color: rgba(18, 186, 177, 0.82);
          box-shadow: 0 0 42px rgba(18, 186, 177, 0.32);
        }

        @keyframes result-cursor-scan {
          0%, 5% { opacity: 0; transform: translateY(30px) scale(0.96); filter: blur(10px); }
          7%, 23% { opacity: 0.92; transform: translateY(0) scale(1); filter: blur(0); }
          30%, 100% { opacity: 0; transform: translateY(-18px) scale(1.02); filter: blur(6px); }
        }

        @keyframes sensory-burst-pop {
          0%, 4% { opacity: 0; transform: scale(0.54) rotate(-12deg); filter: blur(8px); }
          7%, 18% { opacity: 0.86; transform: scale(1.08) rotate(0deg); filter: blur(0); }
          24%, 100% { opacity: 0; transform: scale(1.28) rotate(10deg); filter: blur(5px); }
        }

        @keyframes fit-check-grid-snap {
          0%, 6% { opacity: 0; clip-path: inset(0 100% 0 0 round 54px); transform: scale(0.98); }
          9%, 27% { opacity: 0.82; clip-path: inset(0 0 0 0 round 54px); transform: scale(1); }
          34%, 100% { opacity: 0; clip-path: inset(0 0 0 0 round 54px); transform: scale(1.02); }
        }

        @keyframes before-after-handle-swipe {
          0%, 7% { opacity: 0; transform: translateX(-180px); filter: blur(8px); }
          11%, 30% { opacity: 0.9; transform: translateX(0); filter: blur(0); }
          38%, 100% { opacity: 0; transform: translateX(180px); filter: blur(5px); }
        }

        @keyframes result-preview-step-pop {
          0%, 7% { opacity: 0; transform: translateX(86px) translateY(18px) scale(0.86); filter: blur(8px); }
          10%, 31% { opacity: 0.9; transform: translateX(0) translateY(0) scale(1); filter: blur(0); }
          39%, 100% { opacity: 0; transform: translateX(-24px) translateY(-12px) scale(0.96); filter: blur(4px); }
        }

        @keyframes seeding-focus-pulse {
          0%, 8% { opacity: 0; transform: scale(0.66); filter: blur(8px); }
          12%, 34% { opacity: 0.9; transform: scale(1); filter: blur(0); }
          44%, 100% { opacity: 0; transform: scale(1.2); filter: blur(6px); }
        }

        [data-composition-id="avatar-explainer-preview"] .focus-ring-no-label span,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .imported-creative-signal-panel,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-motion-chip-row,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-motion-chip,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .truth-bound-callout,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .effect-anchor,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .annotation-pin,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .floating-note,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .consumer-tags,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .hero-copy-card,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .storyboard-grid {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character {
          position: absolute;
          right: 4px;
          bottom: 82px;
          z-index: 24;
          width: 310px;
          height: auto;
          transform-origin: 64% 86%;
          filter: drop-shadow(0 24px 34px rgba(0, 0, 0, 0.32));
          opacity: 0;
          animation-duration: ${totalDuration}s;
          animation-timing-function: cubic-bezier(.2,.82,.2,1);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-enter { animation-name: guide-pose-enter; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-talk { animation-name: guide-pose-talk; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-emphasize { animation-name: guide-pose-emphasize; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-pause { animation-name: guide-pose-pause; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-close { animation-name: guide-pose-close; }

        [data-composition-id="avatar-explainer-preview"] .guide-character-performance-system .guide-character {
          animation-name: none !important;
          animation-iteration-count: 1;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-voice-pulse,
        [data-composition-id="avatar-explainer-preview"] .guide-gesture-trail,
        [data-composition-id="avatar-explainer-preview"] .guide-avatar-attention-ray {
          position: absolute;
          right: 116px;
          bottom: 176px;
          z-index: 29;
          pointer-events: none;
          opacity: 0;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-voice-pulse {
          width: 96px;
          height: 96px;
          border-radius: 999px;
          border: 3px solid rgba(255, 118, 58, 0.72);
          box-shadow: 0 0 0 18px rgba(255, 118, 58, 0.12), 0 0 28px rgba(255, 245, 218, 0.48);
          background: radial-gradient(circle, rgba(255, 255, 255, 0.78), rgba(255, 118, 58, 0.06) 62%, transparent 68%);
        }

        [data-composition-id="avatar-explainer-preview"] .guide-gesture-trail {
          width: 154px;
          height: 52px;
          border-radius: 999px;
          border-top: 4px solid rgba(255, 244, 210, 0.84);
          border-right: 4px solid rgba(255, 118, 58, 0.76);
          transform-origin: 82% 70%;
          filter: drop-shadow(0 10px 16px rgba(255, 118, 58, 0.2));
        }

        [data-composition-id="avatar-explainer-preview"] .guide-avatar-attention-ray {
          right: 154px;
          bottom: 220px;
          width: 284px;
          height: 8px;
          border-radius: 999px;
          transform-origin: 100% 50%;
          background:
            linear-gradient(90deg, rgba(255, 118, 58, 0), rgba(255, 118, 58, 0.92) 42%, rgba(255, 248, 218, 0.96));
          box-shadow: 0 0 18px rgba(255, 118, 58, 0.26);
          filter: drop-shadow(0 10px 18px rgba(255, 118, 58, 0.18));
        }

        [data-composition-id="avatar-explainer-preview"] .guide-avatar-attention-ray::before {
          content: "";
          position: absolute;
          left: -7px;
          top: 50%;
          width: 16px;
          height: 16px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: rgba(255, 248, 218, 0.94);
          box-shadow: 0 0 0 8px rgba(255, 118, 58, 0.12), 0 0 18px rgba(255, 118, 58, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .guide-attention-target-hero-product {
          width: 292px;
          background: linear-gradient(90deg, rgba(255, 118, 58, 0), rgba(255, 118, 58, 0.9) 44%, rgba(255, 248, 218, 0.98));
        }

        [data-composition-id="avatar-explainer-preview"] .guide-attention-target-macro-lens {
          width: 246px;
          background: linear-gradient(90deg, rgba(21, 143, 122, 0), rgba(21, 143, 122, 0.8) 48%, rgba(255, 248, 218, 0.96));
        }

        [data-composition-id="avatar-explainer-preview"] .guide-attention-target-proof-cutaway {
          width: 324px;
          background: linear-gradient(90deg, rgba(255, 183, 69, 0), rgba(255, 183, 69, 0.84) 46%, rgba(255, 248, 218, 0.96));
        }

        [data-composition-id="avatar-explainer-preview"] .guide-attention-target-usage-focus {
          width: 420px;
          height: 10px;
          background: linear-gradient(90deg, rgba(13, 132, 116, 0), rgba(13, 132, 116, 0.96) 38%, rgba(255, 248, 218, 0.98));
          box-shadow: 0 0 0 1px rgba(255, 248, 218, 0.48), 0 0 24px rgba(13, 132, 116, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band {
          position: absolute;
          left: 56px;
          right: 56px;
          bottom: 44px;
          z-index: 21;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          color: rgba(255, 249, 239, 0.78);
          font-size: 18px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band p {
          margin: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        ${sceneVisibilityCss}
        ${captionCss}

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene {
          animation-name: none !important;
          animation-duration: 0s !important;
          animation-iteration-count: 1 !important;
          filter: none !important;
          transform: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-media-backdrop {
          opacity: 0.32 !important;
          filter: blur(18px) brightness(1.16) saturate(1.08) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-dark-gradient {
          opacity: 0.38 !important;
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0.01), rgba(6, 9, 12, 0.14) 68%, rgba(6, 9, 12, 0.32)),
            linear-gradient(90deg, rgba(6, 9, 12, 0.12), rgba(6, 9, 12, 0.01) 58%) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-media.full-frame-material {
          z-index: 8 !important;
          opacity: 0.98 !important;
          mix-blend-mode: normal !important;
          filter: brightness(1.14) saturate(1.1) contrast(1.05) !important;
        }

        /* product-type-shot-safe-media-current-render: keep generated product frames readable in the active renderer. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .camera-push,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .parallax-drift {
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .hero-shot {
          inset: auto !important;
          left: 46px !important;
          right: auto !important;
          top: 178px !important;
          bottom: auto !important;
          width: calc(100% - 92px) !important;
          height: 1160px !important;
          padding: 0 !important;
          border: 1px solid rgba(255, 249, 239, 0.18) !important;
          border-radius: 64px !important;
          object-fit: contain !important;
          object-position: center center !important;
          background: linear-gradient(145deg, rgba(255, 249, 239, 0.16), rgba(17, 24, 29, 0.72)) !important;
          box-shadow: 0 38px 92px rgba(0, 0, 0, 0.3) !important;
          transform: none !important;
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-hook .sf-media {
          top: 190px !important;
          width: calc(100% - 92px) !important;
          height: 1180px !important;
          object-fit: contain !important;
          object-position: center !important;
          background: rgba(255, 249, 239, 0.1) !important;
          transform: translateX(-50%) scale(1) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .hero-shot.sf-media {
          inset: auto !important;
          left: 46px !important;
          right: auto !important;
          top: 178px !important;
          bottom: auto !important;
          width: calc(100% - 92px) !important;
          height: 1160px !important;
          object-fit: contain !important;
          object-position: center center !important;
          transform: none !important;
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-hook .sf-big-hook {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-hook .sf-big-hook strong {
          display: none !important;
        }

        /* product-type-shot-remove-circular-media-crop: imported macro layouts must not force round crops. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-contrast .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-macro .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-proof .sf-media {
          top: 224px !important;
          width: calc(100% - 34px) !important;
          height: 1110px !important;
          border-radius: 52px !important;
          clip-path: none !important;
          object-fit: cover !important;
          transform: translateX(-50%) scale(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-macro .sf-media {
          top: 202px !important;
          width: calc(100% - 42px) !important;
          height: 1164px !important;
          border-radius: 52px !important;
          clip-path: none !important;
          object-fit: cover !important;
          transform: translateX(-50%) scale(1.04) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack {
          left: 70px !important;
          right: auto !important;
          bottom: 408px !important;
          width: min(620px, calc(100% - 140px)) !important;
          gap: 12px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack article {
          grid-template-columns: 62px 1fr !important;
          min-height: 76px !important;
          border-radius: 26px !important;
          padding: 14px 18px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack article:nth-child(2) {
          margin-left: 42px !important;
          margin-right: 0 !important;
          transform: rotate(1.2deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack em {
          width: 52px !important;
          height: 52px !important;
          border-radius: 18px !important;
          font-size: 22px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack strong {
          max-width: 460px !important;
          overflow: visible !important;
          font-size: 34px !important;
          line-height: 1.08 !important;
          text-overflow: clip !important;
          white-space: normal !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-caption {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-daily .sf-media,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-scene-close .sf-media {
          top: 270px !important;
          width: calc(100% - 52px) !important;
          height: 1010px !important;
          object-fit: cover !important;
          transform: translateX(-50%) scale(1) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .template-directive-focus {
          z-index: 11 !important;
          opacity: 0 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-big-hook {
          left: 520px !important;
          right: 64px !important;
          top: 322px !important;
          max-width: 470px !important;
          z-index: 15 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-big-hook strong {
          max-width: 460px !important;
          overflow: hidden !important;
          color: #fff9ef !important;
          font-size: 58px !important;
          line-height: 1.08 !important;
          text-overflow: ellipsis !important;
          text-shadow: 0 12px 34px rgba(0, 0, 0, 0.52) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-big-hook span {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .product-skin-effect-layer {
          opacity: 0.06 !important;
          transform: scale(0.56) !important;
          filter: blur(0.8px) saturate(0.84) !important;
          mix-blend-mode: normal !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .skincare-ingredient-orbit {
          display: none !important;
        }

        /* product-type-shot-hide-focus-guides: final consumer videos should not show production guide overlays. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .template-directive-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .signal-focus-ring,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .signal-material-zoom,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .signal-typewriter-burst,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .semantic-effect-spotlight-wipe,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .composition-depth-panel,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .composition-variant-foreground-card,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-wipe-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .macro-orbit-ring,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-scan,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .template-layout-rail,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .material-role-chip,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .template-variant-effect-stack {
          display: none !important;
        }

        /* product-type-shot-hide-unverified-claim-cards: keep consumer video copy source-safe. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-macro-card,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .sf-proof-stack,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .subtitle-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .guide-voice-pulse,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .guide-gesture-trail {
          display: none !important;
        }

        /* product-type-shot-visible-focus-layer: consumer-facing focus cues must stay visible on bright material footage. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-material-lens {
          position: absolute !important;
          z-index: 23 !important;
          display: block !important;
          pointer-events: none !important;
          border: 4px solid rgba(255, 111, 58, 0.76) !important;
          background: linear-gradient(135deg, rgba(255, 111, 58, 0.07), rgba(255, 249, 239, 0.018)) !important;
          box-shadow:
            0 0 0 7px rgba(255, 111, 58, 0.1),
            0 16px 40px rgba(0, 0, 0, 0.2),
            inset 0 0 0 1px rgba(255, 249, 239, 0.68) !important;
          mix-blend-mode: normal;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-material-lens::before {
          content: "";
          position: absolute;
          inset: -16px;
          border: 1px dashed rgba(255, 183, 76, 0.48);
          border-radius: inherit;
          opacity: 0.8;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-callout-line {
          position: absolute !important;
          z-index: 24 !important;
          display: block !important;
          width: 176px !important;
          height: 4px !important;
          border-radius: 999px !important;
          pointer-events: none !important;
          transform-origin: left center !important;
          opacity: 0.72 !important;
          background: linear-gradient(90deg, rgba(255, 111, 58, 0.82), rgba(255, 183, 76, 0.64), rgba(255, 249, 239, 0)) !important;
          box-shadow: 0 0 22px rgba(255, 91, 42, 0.28) !important;
          mix-blend-mode: normal;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-callout-line::before {
          content: "";
          position: absolute;
          left: -9px;
          top: 50%;
          width: 18px;
          height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ff6f3a;
          box-shadow:
            0 0 0 6px rgba(255, 91, 42, 0.2),
            0 0 0 11px rgba(255, 249, 239, 0.46);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-focus-spot-label {
          position: absolute !important;
          z-index: 25 !important;
          display: block !important;
          white-space: nowrap !important;
          border-radius: 999px !important;
          padding: 9px 14px !important;
          color: #fff9ef !important;
          border: 1px solid rgba(255, 249, 239, 0.24) !important;
          background: linear-gradient(135deg, rgba(8, 12, 16, 0.72), rgba(8, 12, 16, 0.52)) !important;
          backdrop-filter: blur(10px) !important;
          font-size: 24px !important;
          font-weight: 900 !important;
          line-height: 1 !important;
          letter-spacing: -0.03em !important;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.26) !important;
          box-shadow:
            0 14px 34px rgba(0, 0, 0, 0.26),
            0 0 0 1px rgba(255, 249, 239, 0.44) !important;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-material-lens {
          left: 418px !important;
          top: 390px !important;
          width: 236px !important;
          height: 690px !important;
          border-radius: 132px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-callout-line {
          left: 626px !important;
          top: 452px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-focus-spot-label,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-focus-spot-label {
          left: 654px !important;
          top: 402px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-material-lens {
          left: 560px !important;
          top: 300px !important;
          width: 324px !important;
          height: 780px !important;
          border-radius: 56px !important;
        }

        /* product-type-shot-macro-high-contrast-lens-active-renderer: bright texture footage needs a stronger consumer-facing proof mark. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-material-lens {
          border-color: rgba(255, 88, 37, 0.98) !important;
          border-width: 7px !important;
          background:
            linear-gradient(135deg, rgba(255, 88, 37, 0.16), rgba(255, 248, 232, 0.05)) !important;
          box-shadow:
            0 0 0 12px rgba(255, 88, 37, 0.2),
            0 0 0 22px rgba(255, 248, 232, 0.18),
            0 22px 50px rgba(110, 31, 12, 0.34),
            inset 0 0 0 3px rgba(255, 255, 255, 0.94) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-callout-line {
          left: 634px !important;
          top: 1068px !important;
          height: 7px !important;
          background: linear-gradient(90deg, rgba(255, 88, 37, 1), rgba(255, 153, 54, 0.96), rgba(255, 249, 239, 0.16)) !important;
          box-shadow: 0 0 0 5px rgba(255, 249, 239, 0.28), 0 0 28px rgba(255, 88, 37, 0.5) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-focus-spot-label {
          left: 74px !important;
          top: 290px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-material-lens {
          left: 552px !important;
          top: 276px !important;
          width: 342px !important;
          height: 842px !important;
          border-radius: 58px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-callout-line {
          left: 612px !important;
          top: 1114px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-focus-spot-label,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-focus-spot-label {
          left: 72px !important;
          top: 306px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-material-lens {
          left: 388px !important;
          top: 312px !important;
          width: 462px !important;
          height: 760px !important;
          border-radius: 84px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-callout-line {
          left: 606px !important;
          top: 1068px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-focus-spot-label {
          left: 576px !important;
          top: 300px !important;
        }

        /* semantic-lens-scene-specific-active-renderer-qa-v1: make focus marks explain the material instead of repeating one orange outline. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-hero-reveal .semantic-material-lens {
          border-color: rgba(255, 183, 76, 0.46) !important;
          border-width: 4px !important;
          border-style: solid !important;
          background: radial-gradient(circle at 50% 35%, rgba(255, 244, 210, 0.16), rgba(255, 111, 58, 0.04) 62%, transparent 72%) !important;
          box-shadow:
            0 0 0 8px rgba(255, 183, 76, 0.11),
            0 30px 72px rgba(120, 58, 18, 0.18),
            inset 0 0 0 1px rgba(255, 249, 239, 0.78) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-hero-reveal .semantic-material-lens::after {
          content: "";
          position: absolute;
          inset: 12%;
          border-radius: inherit;
          background: linear-gradient(180deg, rgba(255, 249, 239, 0.2), rgba(255, 183, 76, 0));
          opacity: 0.76;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-material-lens {
          left: 614px !important;
          top: 408px !important;
          width: 292px !important;
          height: 292px !important;
          border-radius: 999px !important;
          border-color: rgba(255, 132, 61, 0.94) !important;
          border-width: 6px !important;
          border-style: solid !important;
          background: radial-gradient(circle at 50% 50%, rgba(255, 249, 239, 0.08), rgba(255, 132, 61, 0.04) 56%, rgba(255, 132, 61, 0.14) 58%, transparent 64%) !important;
          box-shadow:
            0 0 0 10px rgba(255, 132, 61, 0.16),
            0 20px 46px rgba(102, 39, 11, 0.26),
            inset 0 0 0 4px rgba(255, 255, 255, 0.9) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-material-lens::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 48%;
          height: 48%;
          border-radius: 999px;
          border: 2px solid rgba(255, 249, 239, 0.72);
          transform: translate(-50%, -50%);
          box-shadow: 0 0 28px rgba(255, 249, 239, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-material-lens {
          left: 506px !important;
          top: 326px !important;
          width: 300px !important;
          height: 620px !important;
          border-radius: 34px !important;
          border-style: dashed !important;
          border-color: rgba(18, 186, 177, 0.78) !important;
          border-width: 5px !important;
          background: linear-gradient(180deg, rgba(18, 186, 177, 0.12), rgba(255, 249, 239, 0.03)) !important;
          box-shadow:
            0 0 0 10px rgba(18, 186, 177, 0.1),
            0 20px 50px rgba(0, 82, 80, 0.22),
            inset 0 0 0 1px rgba(255, 255, 255, 0.82) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-material-lens::after {
          content: "";
          position: absolute;
          left: 7%;
          right: 7%;
          top: 52%;
          height: 4px;
          border-radius: 999px;
          background: linear-gradient(90deg, transparent, rgba(18, 186, 177, 0.96), transparent);
          box-shadow: 0 0 20px rgba(18, 186, 177, 0.5);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-material-lens {
          border-color: rgba(18, 186, 177, 0.7) !important;
          border-width: 5px !important;
          border-style: solid !important;
          border-radius: 72px 72px 132px 72px !important;
          background: linear-gradient(135deg, rgba(18, 186, 177, 0.1), rgba(255, 249, 239, 0.025)) !important;
          box-shadow:
            0 0 0 9px rgba(18, 186, 177, 0.1),
            0 24px 52px rgba(0, 72, 68, 0.22),
            inset 0 0 0 1px rgba(255, 255, 255, 0.74) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-material-lens::after {
          content: "";
          position: absolute;
          right: 18%;
          bottom: 18%;
          width: 74px;
          height: 74px;
          border-radius: 999px;
          border: 3px solid rgba(255, 249, 239, 0.72);
          background: radial-gradient(circle, rgba(18, 186, 177, 0.32), rgba(18, 186, 177, 0.02) 58%, transparent 62%);
        }

        /* semantic-callout-line-scene-specific-active-renderer-qa-v1: keep pointers local to the explained material hotspot. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-hero-reveal .semantic-callout-line {
          width: 116px !important;
          height: 3px !important;
          opacity: 0.52 !important;
          background: linear-gradient(90deg, rgba(255, 132, 61, 0.72), rgba(255, 183, 76, 0.28), transparent) !important;
          box-shadow: 0 0 16px rgba(255, 132, 61, 0.18) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-callout-line {
          left: 728px !important;
          top: 624px !important;
          width: 104px !important;
          height: 4px !important;
          opacity: 0.54 !important;
          background: linear-gradient(90deg, rgba(255, 132, 61, 0.76), rgba(255, 183, 76, 0.32), transparent) !important;
          box-shadow: 0 0 18px rgba(255, 132, 61, 0.22) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-callout-line {
          left: 632px !important;
          top: 636px !important;
          width: 128px !important;
          height: 4px !important;
          opacity: 0.48 !important;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0.82), rgba(18, 186, 177, 0.28), transparent) !important;
          box-shadow: 0 0 18px rgba(18, 186, 177, 0.24) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-callout-line {
          left: 622px !important;
          top: 1046px !important;
          width: 118px !important;
          height: 4px !important;
          opacity: 0.44 !important;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0.72), rgba(255, 183, 76, 0.24), transparent) !important;
          box-shadow: 0 0 16px rgba(18, 186, 177, 0.2) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-callout-line::before,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-callout-line::before {
          background: #12bab1 !important;
          box-shadow:
            0 0 0 5px rgba(18, 186, 177, 0.16),
            0 0 0 10px rgba(255, 249, 239, 0.36) !important;
        }

        /* semantic-focus-scan-local-active-renderer-qa-v1: scans should travel across the proof area, not across the whole video. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-focus-scan {
          position: absolute !important;
          z-index: 22 !important;
          right: auto !important;
          height: 4px !important;
          border-radius: 999px !important;
          pointer-events: none !important;
          transform-origin: center center !important;
          opacity: 0.48;
          background: linear-gradient(90deg, transparent, rgba(255, 132, 61, 0.58), rgba(255, 249, 239, 0.32), transparent) !important;
          box-shadow: 0 0 18px rgba(255, 132, 61, 0.22) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-focus-scan {
          left: 626px !important;
          top: 632px !important;
          width: 176px !important;
          background: linear-gradient(90deg, transparent, rgba(255, 132, 61, 0.62), rgba(255, 249, 239, 0.34), transparent) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-focus-scan {
          left: 512px !important;
          top: 612px !important;
          width: 260px !important;
          background: linear-gradient(90deg, transparent, rgba(18, 186, 177, 0.62), rgba(255, 249, 239, 0.26), transparent) !important;
          box-shadow: 0 0 18px rgba(18, 186, 177, 0.22) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-focus-scan {
          left: 442px !important;
          top: 824px !important;
          width: 320px !important;
          background: linear-gradient(90deg, transparent, rgba(18, 186, 177, 0.48), rgba(255, 249, 239, 0.2), transparent) !important;
          box-shadow: 0 0 14px rgba(18, 186, 177, 0.18) !important;
        }

        /* macro-scan-band-local-active-renderer-qa-v1: macro scan bands should read as a texture pass, not a full-screen rule. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .macro-scan-band {
          left: 628px !important;
          right: auto !important;
          top: 704px !important;
          width: 282px !important;
          height: 7px !important;
          border-radius: 999px !important;
          opacity: 0.38 !important;
          background: linear-gradient(90deg, transparent, rgba(255, 132, 61, 0.62), rgba(255, 249, 239, 0.3), transparent) !important;
          box-shadow: 0 0 16px rgba(255, 132, 61, 0.22) !important;
          transform: rotate(-6deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .macro-scan-band {
          left: 508px !important;
          right: auto !important;
          top: 662px !important;
          width: 312px !important;
          height: 6px !important;
          opacity: 0.34 !important;
          background: linear-gradient(90deg, transparent, rgba(18, 186, 177, 0.58), rgba(255, 249, 239, 0.22), transparent) !important;
          box-shadow: 0 0 14px rgba(18, 186, 177, 0.2) !important;
        }

        /* product-type-shot-secondary-guide-character: the material should lead, the guide should assist. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .guide-character {
          right: 8px !important;
          bottom: 78px !important;
          width: 230px !important;
          z-index: 16 !important;
          filter: drop-shadow(0 18px 28px rgba(0, 0, 0, 0.3)) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .single-focus-caption {
          bottom: 242px !important;
          left: 56px !important;
          right: 286px !important;
          max-width: none !important;
          font-size: 32px !important;
          line-height: 1.14 !important;
          background: linear-gradient(90deg, rgba(8, 12, 16, 0.92), rgba(8, 12, 16, 0.7)) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .signal-rhythm-bar {
          bottom: 132px !important;
          left: 56px !important;
          right: 286px !important;
          height: 6px !important;
          opacity: 0.42 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .subtitle-band {
          bottom: 42px !important;
          left: 64px !important;
          right: 64px !important;
          font-size: 16px !important;
        }

        /* product-type-shot-full-bleed-material-stage-v5: active renderer keeps the generated material as the video, not a card inside the video. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .hero-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .handheld-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .close-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .hero-shot.sf-media {
          inset: auto !important;
          left: 0 !important;
          right: auto !important;
          top: 0 !important;
          bottom: auto !important;
          width: 100% !important;
          height: 100% !important;
          padding: 0 !important;
          border: 0 !important;
          border-radius: 0 !important;
          clip-path: none !important;
          object-fit: contain !important;
          object-position: center center !important;
          background: transparent !important;
          box-shadow: none !important;
          filter: saturate(1.04) contrast(1.02) !important;
          transform: none !important;
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-media-backdrop {
          inset: -86px !important;
          opacity: 0.72 !important;
          filter: blur(42px) brightness(0.92) saturate(1.12) !important;
          transform: scale(1.12) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-dark-gradient {
          opacity: 0.28 !important;
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0.02), rgba(6, 9, 12, 0.04) 58%, rgba(6, 9, 12, 0.58)),
            linear-gradient(90deg, rgba(6, 9, 12, 0.2), rgba(6, 9, 12, 0.02) 58%) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .texture-shot {
          object-fit: cover !important;
          object-position: 42% 50% !important;
          transform: scale(1.08) !important;
        }

        /* product-type-shot-contrast-hero-detail-pair: contrast is a two-material shot, not another repeated texture slide. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast.product-type-shot-contrast-hero-detail-pair .texture-shot {
          opacity: 0.68 !important;
          filter: saturate(0.92) contrast(0.98) brightness(1.02) blur(0.8px) !important;
          transform: scale(1.1) !important;
        }

        /* product-type-shot-hide-split-panels-in-contrast-pair: the paired material shot replaces the old gray split panels. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast.product-type-shot-contrast-hero-detail-pair .sf-split-panel,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast.product-type-shot-contrast-hero-detail-pair .sf-wipe-line {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-contrast-hero-anchor {
          position: absolute !important;
          left: 54px !important;
          top: 142px !important;
          z-index: 18 !important;
          width: 430px !important;
          height: 1040px !important;
          object-fit: cover !important;
          object-position: center center !important;
          border-radius: 46px !important;
          border: 1px solid rgba(255, 249, 239, 0.64) !important;
          box-shadow: 0 30px 76px rgba(70, 42, 26, 0.28) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-contrast-detail-window {
          position: absolute !important;
          right: 46px !important;
          top: 258px !important;
          z-index: 19 !important;
          width: 468px !important;
          height: 760px !important;
          border-radius: 52px !important;
          border: 3px solid rgba(255, 91, 42, 0.84) !important;
          background-size: cover !important;
          background-position: 56% 48% !important;
          box-shadow:
            0 0 0 12px rgba(255, 91, 42, 0.14),
            0 34px 88px rgba(70, 42, 26, 0.32) !important;
          overflow: hidden !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-contrast-detail-window::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.48), rgba(255, 255, 255, 0));
          mix-blend-mode: screen;
          transform: translateX(-35%) skewX(-10deg);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .texture-shot {
          object-fit: cover !important;
          object-position: 56% 46% !important;
          transform: scale(1.16) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .texture-shot {
          object-fit: cover !important;
          object-position: 50% 54% !important;
          transform: scale(1.1) rotate(-0.6deg) !important;
        }

        /* product-type-shot-proof-evidence-cutaway: proof has a small visual evidence strip instead of repeating the same full texture frame. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway {
          position: absolute !important;
          right: 44px !important;
          top: 172px !important;
          z-index: 21 !important;
          display: grid !important;
          gap: 16px !important;
          width: 186px !important;
          pointer-events: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway span {
          display: block !important;
          position: relative !important;
          width: 186px !important;
          height: 226px !important;
          border-radius: 34px !important;
          border: 2px solid rgba(255, 249, 239, 0.72) !important;
          background-size: cover !important;
          background-position: center center !important;
          box-shadow: 0 18px 46px rgba(70, 42, 26, 0.24) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway span::before {
          content: "" !important;
          position: absolute !important;
          left: -76px !important;
          top: 50% !important;
          width: 74px !important;
          height: 4px !important;
          border-radius: 999px !important;
          background: linear-gradient(90deg, rgba(255, 91, 42, 0), rgba(255, 91, 42, 0.82)) !important;
          box-shadow: 0 0 18px rgba(255, 91, 42, 0.32) !important;
          transform: translateY(-50%) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway span::after {
          content: attr(data-proof-label) !important;
          position: absolute !important;
          left: 12px !important;
          top: 12px !important;
          z-index: 2 !important;
          max-width: 140px !important;
          padding: 7px 12px !important;
          border-radius: 999px !important;
          color: #ffffff !important;
          background: rgba(25, 25, 25, 0.76) !important;
          font-size: 20px !important;
          font-weight: 850 !important;
          line-height: 1 !important;
          letter-spacing: -0.04em !important;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway span:nth-child(2) {
          transform: translateX(-20px) rotate(-2deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-proof-evidence-cutaway span:nth-child(3) {
          transform: translateX(10px) rotate(2deg) !important;
        }

        /* product-type-shot-hide-random-proof-lines: the proof cutaway labels replace decorative scan lines. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof.product-type-shot-hide-random-proof-lines .proof-scan-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof.product-type-shot-hide-random-proof-lines .sketch-proof-path {
          display: none !important;
        }

        /* product-type-shot-hide-random-usage-lines: lifestyle footage keeps the focus lens and caption, not decorative proof strokes. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily.product-type-shot-hide-random-usage-lines .usage-motion-path {
          display: none !important;
        }

        /* software-dogfood-material-clarity-v1: software screenshots are the product, so keep them complete and reduce production labels. */
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-media {
          border: 1px solid rgba(18, 186, 177, 0.26) !important;
          background:
            radial-gradient(circle at 18% 12%, rgba(18, 186, 177, 0.18), rgba(18, 186, 177, 0) 36%),
            radial-gradient(circle at 82% 78%, rgba(255, 183, 76, 0.14), rgba(255, 183, 76, 0) 38%),
            linear-gradient(180deg, #071018, #0d1a22 64%, #081018) !important;
          box-shadow:
            0 34px 96px rgba(0, 0, 0, 0.36),
            inset 0 0 0 1px rgba(255, 249, 239, 0.1) !important;
          filter: contrast(1.1) saturate(1.08) brightness(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .hero-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .handheld-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .close-shot {
          object-fit: contain !important;
          object-position: center center !important;
          background:
            radial-gradient(circle at 50% 34%, rgba(255, 249, 239, 0.08), rgba(255, 249, 239, 0) 42%),
            linear-gradient(180deg, #081118, #101c25) !important;
          filter: saturate(1.08) contrast(1.12) brightness(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-media-backdrop {
          opacity: 0.3 !important;
          filter: blur(30px) brightness(0.74) saturate(1.04) !important;
          transform: scale(1.08) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-dark-gradient {
          opacity: 0.18 !important;
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0), rgba(6, 9, 12, 0.04) 62%, rgba(6, 9, 12, 0.5)),
            linear-gradient(90deg, rgba(6, 9, 12, 0.16), rgba(6, 9, 12, 0) 58%) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .template-layout-rail {
          opacity: 0 !important;
          transform: translateY(-18px) scale(0.92) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .material-role-chip {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .template-directive-focus {
          filter: opacity(0.36) !important;
          mix-blend-mode: normal !important;
          box-shadow: 0 0 32px rgba(18, 186, 177, 0.14) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-material-lens {
          border-width: 3px !important;
          border-color: rgba(18, 186, 177, 0.54) !important;
          filter: opacity(0.52) !important;
          box-shadow:
            0 0 0 8px rgba(18, 186, 177, 0.08),
            inset 0 0 0 1px rgba(255, 249, 239, 0.42) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .macro-scan-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .sketch-proof-path {
          filter: opacity(0.42) !important;
          box-shadow: 0 0 18px rgba(18, 186, 177, 0.18) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-focus-spot-label {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .handheld-shot {
          object-fit: cover !important;
          object-position: center 46% !important;
          transform: scale(1.03) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .single-focus-caption {
          bottom: 168px !important;
          left: 44px !important;
          right: 244px !important;
          max-width: none !important;
          border-radius: 30px !important;
          padding: 20px 24px !important;
          font-size: 30px !important;
          line-height: 1.1 !important;
          background: linear-gradient(90deg, rgba(8, 12, 16, 0.9), rgba(8, 12, 16, 0.58)) !important;
          box-shadow: 0 18px 44px rgba(0, 0, 0, 0.28) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .signal-rhythm-bar {
          bottom: 94px !important;
          left: 44px !important;
          right: 244px !important;
          height: 5px !important;
          opacity: 0.32 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .guide-character {
          right: -2px !important;
          bottom: 38px !important;
          width: 190px !important;
          z-index: 28 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .guide-avatar-attention-ray {
          z-index: 29 !important;
        }

        /* product-type-shot-meaningful-material-effects: active renderer only keeps effects that point to the material itself. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-effect-spotlight-wipe,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .focus-zoom-window,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-scan-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-focus-orbit,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-proof-path {
          display: block !important;
          pointer-events: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-effect-spotlight-wipe {
          position: absolute !important;
          inset: 0 !important;
          z-index: 10 !important;
          opacity: 0.24 !important;
          background:
            linear-gradient(105deg, rgba(255, 255, 255, 0) 18%, rgba(255, 255, 255, 0.54) 46%, rgba(255, 255, 255, 0) 70%) !important;
          mix-blend-mode: screen !important;
          transform: translateX(-42%) skewX(-12deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-scan-band {
          position: absolute !important;
          left: 72px !important;
          right: 72px !important;
          top: 720px !important;
          z-index: 22 !important;
          height: 12px !important;
          border-radius: 999px !important;
          opacity: 0.68 !important;
          background: linear-gradient(90deg, rgba(255, 91, 42, 0), rgba(255, 91, 42, 0.96), rgba(255, 249, 239, 0)) !important;
          box-shadow: 0 0 38px rgba(255, 91, 42, 0.46) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .proof-scan-band {
          top: 842px !important;
          transform: rotate(-4deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-focus-orbit {
          position: absolute !important;
          right: 96px !important;
          top: 438px !important;
          z-index: 22 !important;
          width: 280px !important;
          height: 280px !important;
          border: 4px solid rgba(255, 91, 42, 0.84) !important;
          border-radius: 999px !important;
          box-shadow: 0 0 0 18px rgba(255, 91, 42, 0.12), 0 24px 60px rgba(0, 0, 0, 0.24) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-proof-path {
          position: absolute !important;
          inset: 0 !important;
          z-index: 22 !important;
          opacity: 0.62 !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-proof-path .sketch-line {
          position: absolute !important;
          left: 104px !important;
          right: 176px !important;
          height: 6px !important;
          border-radius: 999px !important;
          background: rgba(255, 91, 42, 0.78) !important;
          box-shadow: 0 0 30px rgba(255, 91, 42, 0.38) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-line-a {
          top: 584px !important;
          transform: rotate(-5deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-line-b {
          top: 1030px !important;
          transform: rotate(4deg) !important;
        }

        @keyframes sf-rhythm-pulse {
          0%, 100% { transform: translateX(0) scale(1); opacity: 0.82; }
          25% { transform: translateX(-24px) scale(1.04); opacity: 1; }
          58% { transform: translateX(22px) scale(1.02); opacity: 0.74; }
        }

        @keyframes sf-camera-push {
          from { transform: translateX(-50%) scale(1) translateY(0); }
          to { transform: translateX(-50%) scale(1.045) translateY(-14px); }
        }

        @keyframes assembly-hero-focus {
          from { transform: scale(0.992); opacity: 0.56; }
          to { transform: scale(1.012); opacity: 0.9; }
        }

        @keyframes assembly-macro-focus {
          from { transform: translateX(-18px) scale(0.94); opacity: 0.5; }
          to { transform: translateX(18px) scale(1.04); opacity: 0.92; }
        }

        @keyframes assembly-usage-focus {
          from { transform: rotate(-3.4deg) translateX(-18px) scale(0.99); opacity: 0.5; }
          to { transform: rotate(1.2deg) translateX(18px) scale(1.015); opacity: 0.86; }
        }

        @keyframes directive-smash-zoom {
          from { transform: translateX(-50%) scale(0.92); opacity: 0.48; filter: blur(2px); }
          to { transform: translateX(-50%) scale(1.04); opacity: 0.88; filter: blur(0); }
        }

        @keyframes directive-split-swipe {
          from { transform: translateX(-240px) rotate(-3deg) scaleX(0.42); opacity: 0.32; }
          48% { transform: translateX(0) rotate(0deg) scaleX(1); opacity: 0.92; }
          to { transform: translateX(240px) rotate(3deg) scaleX(0.52); opacity: 0.46; }
        }

        @keyframes directive-macro-zoom {
          from { transform: scale(0.86) rotate(-8deg); opacity: 0.46; }
          to { transform: scale(1.08) rotate(4deg); opacity: 0.94; }
        }

        @keyframes directive-proof-scan {
          from { transform: translateY(-120px) scaleX(0.72); opacity: 0.28; }
          52% { transform: translateY(150px) scaleX(1); opacity: 0.92; }
          to { transform: translateY(330px) scaleX(0.82); opacity: 0.34; }
        }

        @keyframes directive-handheld-pan {
          from { transform: rotate(-4deg) translateX(-30px) translateY(10px); opacity: 0.42; }
          to { transform: rotate(1.8deg) translateX(32px) translateY(-12px); opacity: 0.86; }
        }

        @keyframes directive-save-card {
          from { transform: translateY(22px) scale(0.96); opacity: 0.42; }
          to { transform: translateY(-10px) scale(1.03); opacity: 0.84; }
        }

        @keyframes software-cursor-scan {
          from { transform: translateX(-18px) translateY(10px); opacity: 0.48; }
          to { transform: translateX(20px) translateY(-12px); opacity: 0.9; }
        }

        @keyframes skincare-orbit-float {
          from { transform: rotate(-4deg) scale(0.97); opacity: 0.44; }
          to { transform: rotate(5deg) scale(1.03); opacity: 0.86; }
        }

        @keyframes food-sensory-pop {
          from { transform: translateX(-50%) scale(0.86) rotate(-8deg); opacity: 0.38; }
          to { transform: translateX(-50%) scale(1.08) rotate(8deg); opacity: 0.9; }
        }

        @keyframes fashion-grid-snap {
          from { transform: rotate(-3deg) scale(0.98); opacity: 0.44; }
          to { transform: rotate(2deg) scale(1.02); opacity: 0.86; }
        }

        @keyframes home-split-swipe {
          from { clip-path: inset(0 42% 0 0 round 34px); opacity: 0.42; }
          to { clip-path: inset(0 0 0 18% round 34px); opacity: 0.88; }
        }

        @keyframes knowledge-step-rise {
          from { transform: translateY(26px); opacity: 0.42; }
          to { transform: translateY(-18px); opacity: 0.9; }
        }

        @keyframes generic-spotlight-breathe {
          from { transform: scale(0.94); opacity: 0.34; }
          to { transform: scale(1.04); opacity: 0.74; }
        }

        @keyframes sf-proof-scan {
          from {
            opacity: 0.55;
            transform: translateY(0) scaleX(0.72);
          }
          48% {
            opacity: 1;
            transform: translateY(268px) scaleX(1);
          }
          to {
            opacity: 0.72;
            transform: translateY(544px) scaleX(0.86);
          }
        }

        @keyframes sf-parallax-drift {
          from { transform: translateX(calc(-50% - 12px)) scale(1); }
          to { transform: translateX(calc(-50% + 12px)) scale(1.035); }
        }

        @keyframes sf-wipe-line {
          from { transform: translateX(-72px) rotate(8deg); opacity: 0.7; }
          to { transform: translateX(72px) rotate(8deg); opacity: 1; }
        }

        @keyframes macro-orbit-breathe {
          from { transform: scale(0.96) rotate(-2deg); opacity: 0.68; }
          to { transform: scale(1.025) rotate(2deg); opacity: 1; }
        }

        @keyframes cursor-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }

        @keyframes guide-pose-enter {
          0% { transform: translateX(130px) translateY(34px) rotate(7deg) scale(0.78); opacity: 0; }
          5%, 16% { transform: translateX(0) translateY(0) rotate(-2deg) scale(1.02); opacity: 1; }
          22%, 100% { transform: translateX(-22px) translateY(8px) rotate(-3deg) scale(0.96); opacity: 0; }
        }

        @keyframes guide-pose-talk {
          0%, 18% { transform: translateX(18px) translateY(8px) rotate(2deg) scale(0.96); opacity: 0; }
          24%, 45% { transform: translateX(-8px) translateY(-14px) rotate(1deg) scale(1.04); opacity: 1; }
          50%, 100% { transform: translateX(-20px) translateY(8px) rotate(-2deg) scale(0.96); opacity: 0; }
        }

        @keyframes guide-pose-emphasize {
          0%, 42% { transform: translateX(20px) translateY(10px) rotate(2deg) scale(0.96); opacity: 0; }
          48%, 65% { transform: translateX(-22px) translateY(-24px) rotate(-5deg) scale(1.1); opacity: 1; }
          72%, 100% { transform: translateX(-8px) translateY(8px) rotate(-2deg) scale(0.96); opacity: 0; }
        }

        @keyframes guide-pose-pause {
          0%, 63% { transform: translateX(18px) translateY(8px) rotate(2deg) scale(0.96); opacity: 0; }
          70%, 82% { transform: translateX(0) translateY(-8px) rotate(1deg) scale(1); opacity: 1; }
          88%, 100% { transform: translateX(-12px) translateY(6px) rotate(-2deg) scale(0.96); opacity: 0; }
        }

        @keyframes guide-pose-close {
          0%, 80% { transform: translateX(24px) translateY(8px) rotate(2deg) scale(0.96); opacity: 0; }
          87%, 97% { transform: translateX(-18px) translateY(-18px) rotate(-5deg) scale(1.08); opacity: 1; }
          100% { transform: translateX(42px) translateY(10px) rotate(5deg) scale(0.98); opacity: 0.7; }
        }
      </style>

      <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
      <script>
        window.__timelines = window.__timelines || {};
        window.__timelineMeta = window.__timelineMeta || {};
        window.__timelineMeta["avatar-explainer-preview"] = ${timelinePayload};
        window.__timelines["avatar-explainer-preview"] = ${timelinePayload};

        (() => {
          const root = document.querySelector('[data-composition-id="avatar-explainer-preview"]');

          if (!root) {
            return;
          }

          const syncPreviewScale = () => {
            const scale = Math.max(root.clientWidth / 1080, 0.1);
            root.style.setProperty("--stage-scale", String(scale));
          };

          syncPreviewScale();
          new ResizeObserver(syncPreviewScale).observe(root);

          if (!window.gsap) {
            return;
          }

          const totalDuration = ${totalDuration};
          const isRenderMode = Boolean(window.__AI_COLD_START_RENDERING);
          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
          const semanticSceneMotionPlan = window.__timelineMeta?.["avatar-explainer-preview"]?.semanticSceneMotionPlan || [];
          const semanticMotionPlan = semanticSceneMotionPlan;
          const materialFirstMotionCues = window.__timelineMeta?.["avatar-explainer-preview"]?.materialFirstMotionCues || [];
          const sceneLensMotionPlan = window.__timelineMeta?.["avatar-explainer-preview"]?.sceneLensMotionPlan || [];
          const sceneVisibilityPlan = semanticMotionPlan
            .map((step, index) => ({
              selector: step.sceneSelector || "." + step.sceneClassName,
              start: Number(step.start || 0),
              duration: Math.max(0.6, Number(step.duration || 0)),
              zIndex: 20 + index,
            }))
            .filter((step) => step.selector && Number.isFinite(step.start) && Number.isFinite(step.duration));
          const sceneCompositionVariantPlan = window.__timelineMeta?.["avatar-explainer-preview"]?.sceneCompositionVariantPlan || [];
          const compositionVariantPlan = sceneCompositionVariantPlan;
          const evidenceTemplateStructurePlan = window.__timelineMeta?.["avatar-explainer-preview"]?.evidenceTemplateStructurePlan || [];
          const guideAvatarPerformancePlan = window.__timelineMeta?.["avatar-explainer-preview"]?.guideAvatarPerformancePlan || [];
          const avatarPerformancePlan = guideAvatarPerformancePlan;
          const narrationPerformancePlan = window.__timelineMeta?.["avatar-explainer-preview"]?.narrationPerformancePlan || [];
          const voicePerformancePlan = narrationPerformancePlan;
          const applyEvidenceTemplateStructure = (scene, step) => {
            if (!scene || !step) return;
            scene.classList.add(String(step.className || "evidence-structure-fullscreen-material"));
            scene.setAttribute("data-evidence-template-structure", String(step.structureId || "fullscreen-material"));
            scene.setAttribute("data-evidence-template-beat", String(step.beat || scene.getAttribute("data-domestic-timeline-beat") || ""));
          };

          root.classList.add("material-first-motion-system");
          root.querySelectorAll(".sf-scene").forEach((scene, index) => {
            const motionStep = semanticMotionPlan[index] || {};
            const lensStep = sceneLensMotionPlan[index] || {};
            const evidenceStructureStep = evidenceTemplateStructurePlan[index] || {};
            applyEvidenceTemplateStructure(scene, evidenceStructureStep);
            scene.classList.add("full-frame-material-stage");
            if (lensStep.lensClassName) {
              scene.classList.add(lensStep.lensClassName);
            } else {
              scene.classList.add(index === 4 ? "semantic-lens-usage-handheld" : index === 3 ? "semantic-lens-proof-compare" : index === 2 ? "semantic-lens-macro-inspect" : "semantic-lens-hero-reveal");
            }
            scene.setAttribute("data-material-first-scene", motionStep.sceneId || scene.getAttribute("data-template-directive-id") || "scene-" + index);
            scene.setAttribute("data-material-first-motion-cue", materialFirstMotionCues[index] || motionStep.semanticEffect || scene.getAttribute("data-scene-rhythm-intent") || "material-focus");
            scene.setAttribute("data-scene-lens-motion", lensStep.lensMode || (index === 4 ? "usage-handheld" : index === 3 ? "proof-compare" : index === 2 ? "macro-inspect" : "hero-reveal"));

            const caption = scene.querySelector(".single-focus-caption");
            if (caption) {
              caption.classList.add("semantic-typewriter-caption");
            }

            if (!scene.querySelector(".semantic-focus-scan")) {
              const focusScan = document.createElement("span");
              focusScan.className = "semantic-focus-scan";
              focusScan.setAttribute("aria-hidden", "true");
              scene.appendChild(focusScan);
            }

            const focusLabelText = lensStep.calloutLabel || scene.getAttribute("data-edit-cue") || "看这里";
            let materialLens = scene.querySelector(".semantic-material-lens");
            if (!materialLens) {
              materialLens = document.createElement("span");
              materialLens.className = "semantic-material-lens";
              materialLens.setAttribute("aria-hidden", "true");
              scene.appendChild(materialLens);
            }
            materialLens.setAttribute("data-focus-label", focusLabelText);

            let calloutLine = scene.querySelector(".semantic-callout-line");
            if (!calloutLine) {
              calloutLine = document.createElement("span");
              calloutLine.className = "semantic-callout-line";
              calloutLine.setAttribute("aria-hidden", "true");
              scene.appendChild(calloutLine);
            }
            calloutLine.setAttribute("data-callout-label", focusLabelText);

            let focusLabel = scene.querySelector(".semantic-focus-spot-label");
            if (!focusLabel) {
              focusLabel = document.createElement("span");
              focusLabel.className = "semantic-focus-spot-label";
              focusLabel.setAttribute("aria-hidden", "true");
              scene.appendChild(focusLabel);
            }
            focusLabel.setAttribute("data-focus-label", focusLabelText);
            focusLabel.textContent = focusLabelText;
          });

          tl.set(".signal-typewriter-burst, .signal-material-zoom, .signal-focus-ring, .signal-rhythm-bar, .material-role-chip, .closing-material-stack img", { opacity: 0 }, 0);
          tl.set(".semantic-effect-spotlight-wipe", { opacity: 0 }, 0);
          tl.set(".composition-depth-panel, .composition-variant-foreground-card", { opacity: 0 }, 0);
          tl.set(".guide-character, .guide-voice-pulse, .guide-gesture-trail, .guide-avatar-attention-ray", { opacity: 0 }, 0);
          tl.set(".signal-rhythm-bar i", { scaleX: 0, transformOrigin: "left center" }, 0);
          tl.set(".sf-scene", { opacity: 0, y: 0, scale: 1, filter: "blur(0px)" }, 0);
          sceneVisibilityPlan.forEach((step, index) => {
            const sceneStart = Math.max(0, step.start);
            const sceneExitAt = Math.max(sceneStart + 0.34, sceneStart + step.duration - 0.2);

            tl.set(step.selector, { zIndex: step.zIndex, opacity: 0 }, 0);
            tl.fromTo(
              step.selector,
              { opacity: 0, y: index === 0 ? 0 : 22, scale: index === 0 ? 1 : 1.015, filter: "blur(2px)" },
              { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out" },
              sceneStart + 0.02,
            );
            tl.to(
              step.selector,
              { opacity: 0, y: -16, scale: 0.995, filter: "blur(1px)", duration: 0.18, ease: "power2.in" },
              sceneExitAt,
            );
          });
          avatarPerformancePlan.forEach((step) => {
            const poseSelector = step.poseSelector || ".guide-character-" + step.pose;
            const performanceStart = Number(step.start || 0) + 0.08;
            const performanceDuration = Math.max(0.9, Math.min(Number(step.duration || 3) - 0.2, 3.4));
            const avatarFrom = step.avatarFrom || { x: 24, y: 12, scale: 0.96, rotation: 2 };
            const avatarTo = step.avatarTo || { x: -8, y: -16, scale: 1.04, rotation: -1 };
            const pulseFrom = step.pulseFrom || { x: 12, y: 8, scale: 0.5 };
            const pulseTo = step.pulseTo || { x: -24, y: -18, scale: 1.05 };
            const trailFrom = step.trailFrom || { x: 34, y: 14, scale: 0.5, rotation: -8 };
            const trailTo = step.trailTo || { x: -44, y: -34, scale: 1, rotation: 8 };
            const attentionTarget = step.attentionTarget || "hero-product";
            const attentionClassName = step.attentionClassName || "guide-attention-target-" + attentionTarget;
            const attentionFrom = step.attentionFrom || { x: 30, y: 18, scaleX: 0.18, rotation: -18 };
            const attentionTo = step.attentionTo || { x: -188, y: -102, scaleX: 1, rotation: -12 };
            const ease = step.ease || "power2.inOut";

            tl.call(() => {
              const attentionRay = document.querySelector(".guide-avatar-attention-ray");
              if (!attentionRay) return;
              attentionRay.setAttribute("data-guide-avatar-attention-target", String(step.attentionTarget || "hero-product"));
              attentionRay.classList.remove(
                "guide-attention-target-hero-product",
                "guide-attention-target-macro-lens",
                "guide-attention-target-proof-cutaway",
                "guide-attention-target-usage-focus",
              );
              attentionRay.classList.add(String(attentionClassName));
            }, [], performanceStart + 0.02);
            tl.fromTo(poseSelector,
              {
                opacity: 0,
                x: avatarFrom.x,
                y: avatarFrom.y,
                scale: avatarFrom.scale,
                rotation: avatarFrom.rotation,
              },
              {
                opacity: 1,
                x: avatarTo.x,
                y: avatarTo.y,
                scale: avatarTo.scale,
                rotation: avatarTo.rotation,
                duration: Math.min(performanceDuration, 1.15),
                ease,
              },
              performanceStart,
            );
            tl.to(poseSelector,
              {
                opacity: 0,
                x: avatarTo.x + 18,
                y: avatarTo.y + 10,
                scale: Math.max(avatarTo.scale - 0.04, 0.96),
                rotation: avatarTo.rotation * -0.6,
                duration: 0.24,
                ease: "power2.in",
              },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.32, 0.8),
            );
            tl.fromTo(".guide-voice-pulse",
              {
                opacity: 0,
                x: pulseFrom.x,
                y: pulseFrom.y,
                scale: pulseFrom.scale,
              },
              {
                opacity: 0.72,
                x: pulseTo.x,
                y: pulseTo.y,
                scale: pulseTo.scale,
                duration: Math.min(performanceDuration, 1.05),
                ease: "sine.out",
              },
              performanceStart + 0.12,
            );
            tl.to(".guide-voice-pulse",
              { opacity: 0, scale: pulseTo.scale + 0.18, duration: 0.22, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.42, 0.8),
            );
            tl.fromTo(".guide-gesture-trail",
              {
                opacity: 0,
                x: trailFrom.x,
                y: trailFrom.y,
                scale: trailFrom.scale,
                rotation: trailFrom.rotation,
              },
              {
                opacity: step.pose === "pause" ? 0.34 : 0.74,
                x: trailTo.x,
                y: trailTo.y,
                scale: trailTo.scale,
                rotation: trailTo.rotation,
                duration: Math.min(performanceDuration, 0.88),
                ease,
              },
              performanceStart + 0.18,
            );
            tl.to(".guide-gesture-trail",
              { opacity: 0, duration: 0.2, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.48, 0.8),
            );
            tl.fromTo(".guide-avatar-attention-ray",
              {
                opacity: 0,
                x: attentionFrom.x,
                y: attentionFrom.y,
                scaleX: attentionFrom.scaleX,
                rotation: attentionFrom.rotation,
                transformOrigin: "100% 50%",
              },
              {
                opacity: step.pose === "pause" ? 0.42 : 0.72,
                x: attentionTo.x,
                y: attentionTo.y,
                scaleX: attentionTo.scaleX,
                rotation: attentionTo.rotation,
                duration: Math.min(performanceDuration, 0.74),
                ease,
              },
              performanceStart + 0.2,
            );
            tl.to(".guide-avatar-attention-ray",
              { opacity: 0, duration: 0.18, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.54, 0.8),
            );
          });
          voicePerformancePlan.forEach((step) => {
            const voiceStart = Number(step.sceneStartSeconds || 0) + 0.18;
            const pauseDuration = Math.max(0.12, Math.min(Number(step.pauseAfterMs || 180) / 1000, 0.34));
            const emphasisScale = step.pace === "fast_hook" || step.pace === "emphasis" ? 1.16 : 1.06;

            tl.to(".guide-voice-pulse", {
              opacity: 0.72,
              scale: emphasisScale + Math.abs(Number(step.pitchShift || 0)),
              duration: 0.18,
              ease: "power2.out",
            }, voiceStart);
            tl.to(".guide-voice-pulse", {
              opacity: 0.24,
              scale: 0.86,
              duration: pauseDuration,
              ease: "power2.inOut",
            }, voiceStart + Math.max(0.42, Number(step.sceneDurationSeconds || 2.4) - pauseDuration - 0.4));
          });
          compositionVariantPlan.forEach((step) => {
            const sceneSelector = step.sceneSelector || "." + step.sceneClassName;
            const variantStart = Number(step.start || 0) + 0.12;
            const variantDuration = Math.max(1.0, Math.min(Number(step.duration || 3) - 0.34, 2.8));
            const depthFrom = step.depthFrom || { x: -80, y: 120, scaleX: 0.6, scaleY: 0.6, rotation: -10 };
            const depthTo = step.depthTo || { x: 40, y: -80, scaleX: 1, scaleY: 1, rotation: 8 };
            const foregroundFrom = step.foregroundFrom || { x: 40, y: 48, scale: 0.78, rotation: -5 };
            const foregroundTo = step.foregroundTo || { x: 0, y: 0, scale: 1, rotation: 0 };
            const ease = step.ease || "power2.inOut";

            tl.fromTo(sceneSelector + " .composition-depth-panel",
              {
                opacity: 0,
                x: depthFrom.x,
                y: depthFrom.y,
                scaleX: depthFrom.scaleX,
                scaleY: depthFrom.scaleY,
                rotation: depthFrom.rotation,
              },
              {
                opacity: 0.72,
                x: depthTo.x,
                y: depthTo.y,
                scaleX: depthTo.scaleX,
                scaleY: depthTo.scaleY,
                rotation: depthTo.rotation,
                duration: variantDuration,
                ease,
              },
              variantStart,
            );
            tl.fromTo(sceneSelector + " .composition-variant-foreground-card",
              {
                opacity: 0,
                x: foregroundFrom.x,
                y: foregroundFrom.y,
                scale: foregroundFrom.scale,
                rotation: foregroundFrom.rotation,
              },
              {
                opacity: 0.66,
                x: foregroundTo.x,
                y: foregroundTo.y,
                scale: foregroundTo.scale,
                rotation: foregroundTo.rotation,
                duration: Math.min(variantDuration, 1.6),
                ease,
              },
              variantStart + 0.2,
            );
            tl.to(sceneSelector + " .composition-depth-panel, " + sceneSelector + " .composition-variant-foreground-card",
              { opacity: 0, duration: 0.24, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.38, 0.8),
            );
          });
          sceneLensMotionPlan.forEach((step) => {
            const sceneSelector = step.sceneSelector || "." + step.sceneClassName;
            const isBrightDetailScene = /sf-scene-(contrast|macro|proof)/.test(sceneSelector);
            const lensStart = Math.max(Number(step.start || 0) - 0.06, 0);
            const lensDuration = Math.max(1.28, Math.min(Number(step.duration || 3) - 0.22, 2.95));
            const lensOpacityFrom = isBrightDetailScene ? 0.72 : 0;
            const lensOpacityTo = isBrightDetailScene ? 1 : 0.94;
            const lensFrom = step.lensFrom || { x: 24, y: 24, scale: 0.82, rotation: 0 };
            const lensTo = step.lensTo || { x: -12, y: -12, scale: 1.06, rotation: 0 };
            const calloutFrom = step.calloutFrom || { x: 80, y: 10, scaleX: 0.2, rotation: -8 };
            const calloutTo = step.calloutTo || { x: 0, y: 0, scaleX: 1, rotation: -4 };
            const ease = step.ease || "power2.inOut";

            tl.fromTo(sceneSelector + " .semantic-material-lens",
              {
                opacity: lensOpacityFrom,
                x: lensFrom.x,
                y: lensFrom.y,
                scale: lensFrom.scale,
                rotation: lensFrom.rotation,
              },
              {
                opacity: lensOpacityTo,
                x: lensTo.x,
                y: lensTo.y,
                scale: lensTo.scale,
                rotation: lensTo.rotation,
                duration: lensDuration,
                ease,
              },
              lensStart,
            );
            tl.to(sceneSelector + " .semantic-material-lens",
              { opacity: 0, scale: Math.max(Number(lensTo.scale || 1) - 0.08, 0.8), duration: 0.2, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.42, 0.8),
            );
            tl.fromTo(sceneSelector + " .semantic-callout-line",
              {
                opacity: 0,
                x: calloutFrom.x,
                y: calloutFrom.y,
                scaleX: calloutFrom.scaleX,
                rotation: calloutFrom.rotation,
              },
              {
                opacity: 0.82,
                x: calloutTo.x,
                y: calloutTo.y,
                scaleX: calloutTo.scaleX,
                rotation: calloutTo.rotation,
                duration: Math.min(lensDuration, 1.15),
                ease,
              },
              lensStart + 0.02,
            );
            tl.fromTo(sceneSelector + " .semantic-focus-spot-label",
              {
                opacity: 0,
                y: 18,
                scale: 0.88,
              },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.24,
                ease: "back.out(1.4)",
              },
              lensStart + 0.04,
            );
            tl.to(sceneSelector + " .semantic-callout-line",
              { opacity: 0, duration: 0.18, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.36, 0.8),
            );
            tl.to(sceneSelector + " .semantic-focus-spot-label",
              { opacity: 0, y: -8, duration: 0.18, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.32, 0.8),
            );
          });
          semanticMotionPlan.forEach((step) => {
            const sceneSelector = step.sceneSelector || "." + step.sceneClassName;
            const isBrightDetailScene = /sf-scene-(contrast|macro|proof)/.test(sceneSelector);
            const motionStart = Number(step.start || 0) + 0.16;
            const motionDuration = Math.max(1.2, Math.min(Number(step.duration || 3) - 0.26, 3.2));
            const captionStart = motionStart + (isBrightDetailScene ? 0.04 : 0.22);
            const mediaFrom = step.mediaFrom || { x: 0, y: 12, scale: 1.04, rotation: 0 };
            const mediaTo = step.mediaTo || { x: 0, y: -12, scale: 1.14, rotation: 0 };
            const spotlightFrom = step.spotlightFrom || { x: -120, y: 80, scaleX: 0.45, scaleY: 0.75, rotation: -8 };
            const spotlightTo = step.spotlightTo || { x: 120, y: -80, scaleX: 1, scaleY: 1, rotation: 8 };
            const ease = step.ease || "power2.inOut";

            tl.fromTo(sceneSelector,
              { clipPath: "inset(0 0 0 0 round 0px)" },
              { clipPath: "inset(0 0 0 0 round 0px)", duration: 0.01, ease: "none" },
              motionStart,
            );
            tl.fromTo(sceneSelector + " .sf-media",
              { x: mediaFrom.x, y: mediaFrom.y, scale: mediaFrom.scale, rotation: mediaFrom.rotation },
              { x: mediaTo.x, y: mediaTo.y, scale: mediaTo.scale, rotation: mediaTo.rotation, duration: motionDuration, ease },
              motionStart,
            );
            tl.fromTo(sceneSelector + " .semantic-typewriter-caption",
              { opacity: 0, y: 16, clipPath: "inset(0 100% 0 0)" },
              { opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)", duration: isBrightDetailScene ? 0.22 : 0.48, ease: "power3.out" },
              captionStart,
            );
            tl.to(sceneSelector + " .semantic-typewriter-caption",
              { opacity: 0, y: -8, duration: 0.18, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.34, 0.9),
            );
            tl.fromTo(sceneSelector + " .semantic-focus-scan",
              { opacity: 0, x: -220, scaleX: 0.42 },
              { opacity: 0.82, x: 220, scaleX: 1.08, duration: Math.min(motionDuration, 1.5), ease: "power2.inOut" },
              motionStart + Math.min(0.62, motionDuration * 0.24),
            );
            tl.to(sceneSelector + " .semantic-focus-scan",
              { opacity: 0, duration: 0.2, ease: "power2.in" },
              motionStart + Math.min(motionDuration, 1.72),
            );
            tl.fromTo(sceneSelector + " .semantic-effect-spotlight-wipe",
              {
                opacity: 0,
                x: spotlightFrom.x,
                y: spotlightFrom.y,
                scaleX: spotlightFrom.scaleX,
                scaleY: spotlightFrom.scaleY,
                rotation: spotlightFrom.rotation,
              },
              {
                opacity: 0.78,
                x: spotlightTo.x,
                y: spotlightTo.y,
                scaleX: spotlightTo.scaleX,
                scaleY: spotlightTo.scaleY,
                rotation: spotlightTo.rotation,
                duration: Math.min(motionDuration, 2.4),
                ease,
              },
              motionStart + 0.18,
            );
            tl.to(sceneSelector + " .semantic-effect-spotlight-wipe",
              { opacity: 0, duration: 0.22, ease: "power2.in" },
              Number(step.start || 0) + Math.max(Number(step.duration || 3) - 0.42, 0.9),
            );
          });
          tl.fromTo(".signal-typewriter-burst",
            { opacity: 0, y: 20, clipPath: "inset(0 100% 0 0)" },
            { opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)", duration: 0.72, ease: "power3.out" },
            0.32,
          );
          tl.to(".signal-typewriter-burst", { opacity: 0, y: -12, duration: 0.26, ease: "power2.in" }, 2.45);
          tl.fromTo(".signal-material-zoom",
            { opacity: 0, scale: 0.86, rotation: -2 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.72, ease: "back.out(1.45)" },
            7.75,
          );
          tl.to(".signal-material-zoom", { opacity: 0, scale: 1.05, duration: 0.25, ease: "power2.in" }, 11.05);
          tl.fromTo(".signal-focus-ring",
            { opacity: 0, scale: 0.62, rotation: -8 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.58, ease: "power3.out" },
            8.25,
          );
          tl.to(".signal-focus-ring", { opacity: 0, scale: 1.18, duration: 0.25, ease: "power2.in" }, 11.18);
          tl.fromTo(".signal-rhythm-bar",
            { opacity: 0, y: 14 },
            { opacity: 0.72, y: 0, duration: 0.45, ease: "power3.out" },
            0.25,
          );
          tl.fromTo(".material-role-hero",
            { opacity: 0, y: 18, rotation: -12, scale: 0.82 },
            { opacity: 1, y: 0, rotation: -4, scale: 1, duration: 0.45, ease: "back.out(1.8)" },
            0.72,
          );
          tl.to(".material-role-hero", { opacity: 0, y: -8, duration: 0.2, ease: "power2.in" }, 3.05);
          tl.fromTo(".material-role-detail",
            { opacity: 0, y: 16, rotation: 8, scale: 0.84 },
            { opacity: 1, y: 0, rotation: -4, scale: 1, duration: 0.42, ease: "back.out(1.6)" },
            7.8,
          );
          tl.to(".material-role-detail", { opacity: 0, y: -8, duration: 0.2, ease: "power2.in" }, 11.15);
          tl.fromTo(".material-role-usage",
            { opacity: 0, x: 28, rotation: 9, scale: 0.84 },
            { opacity: 1, x: 0, rotation: -4, scale: 1, duration: 0.45, ease: "back.out(1.6)" },
            11.95,
          );
          tl.to(".material-role-usage", { opacity: 0, x: -12, duration: 0.2, ease: "power2.in" }, 15.28);
          tl.fromTo(".closing-material-stack img",
            { opacity: 0, x: 44, y: 18, scale: 0.78 },
            { opacity: 1, x: 0, y: 0, scale: 1, stagger: 0.12, duration: 0.5, ease: "back.out(1.7)" },
            16.2,
          );
          tl.to(".signal-rhythm-bar i", { scaleX: 1, duration: totalDuration, ease: "none" }, 0.25);

          window.__timelines["avatar-explainer-preview"] = tl;

          if (!isRenderMode) {
            tl.eventCallback("onComplete", () => tl.restart());
            tl.play(0);
          }
        })();
      </script>
    </div>
  `;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Kept as a visual reference while the default preview uses the consumer cut.
function buildAiToolDemoCompositionHtml(
  projectName: string,
  truth: DerivedProductTruth,
  video: AvatarExplainerVideo,
) {
  const heroLabel = compactVisualLabel(truth.heroBenefit, video.subtitleLines[0] ?? "清爽防晒", 10);
  const proofLabel = compactVisualLabel(truth.proofPoints[0] ?? truth.heroBenefit, "真实体验", 10);
  const audienceLabel = compactVisualLabel(truth.targetPersona, "目标用户", 8);
  const heroImageSrc = "/generated/product-material-spf-hero-ai.png";
  const textureImageSrc = "/generated/product-material-texture-detail-ai.png";
  const handheldImageSrc = "/generated/product-material-handheld-shot-ai.png";
  const aiToolDemoDuration = AI_TOOL_DEMO_SCENES.reduce(
    (duration, scene) => Math.max(duration, scene.start + scene.duration),
    0,
  );
  const totalDuration = Math.max(video.durationSeconds, aiToolDemoDuration);
  const sourceChips = compactLines(["产品图", "卖点文档", "用户反馈", "竞品线索"], 4);
  const outputChips = compactLines(["小红书图文", "抖音短视频", "对比帖", "FAQ 承接页"], 4);
  const timelinePayload = JSON.stringify({
    paused: true,
    kind: "ai-tool-demo-v1",
    scenes: AI_TOOL_DEMO_SCENES.map((scene) => ({
      id: scene.id,
      start: scene.start,
      duration: scene.duration,
      transition: scene.transition,
    })),
  });

  return `
    <div
      data-composition-id="avatar-explainer-preview"
      data-preview-style="douyin-ai-tool-demo-v1"
      data-start="0"
      data-duration="${totalDuration}"
      data-track-index="0"
      data-width="1080"
      data-height="1920"
    >
      <div class="demo-canvas">
        <div class="grid-bg"></div>
        <div class="scan-glow"></div>

        <header class="douyin-top">
          <span>抖音</span>
          <strong>AI 素材工坊实测</strong>
          <em>从资料到可发布素材</em>
        </header>

        <section class="v2-scene scene-opening" data-start="0" data-duration="5">
          <div class="scene-kicker">别再只让 AI 写一篇文案</div>
          <h1 class="big-title">产品资料进来<br />平台素材包出去</h1>
          <div class="meter-stack">
            <div class="meter meter-a"><span>资料读取</span><i></i><strong>42%</strong></div>
            <div class="meter meter-b"><span>卖点提炼</span><i></i><strong>70%</strong></div>
            <div class="meter meter-c"><span>成片生成</span><i></i><strong>95%</strong></div>
          </div>
          <p class="bottom-caption">先读懂产品，再生成小红书图文和抖音视频。</p>
        </section>

        <section class="v2-scene scene-texture-test" data-start="5" data-duration="6">
          <div class="source-window">
            <div class="window-bar"><span></span><span></span><span></span><strong>产品资料</strong></div>
            <div class="upload-drop">
              <b>已读取 4 类资料</b>
              <p>${sourceChips.map((chip) => `<span>${escapeHtml(chip)}</span>`).join("")}</p>
            </div>
            <div class="extract-list">
              <article><em>01</em><strong>${escapeHtml(heroLabel)}</strong><span>主卖点</span></article>
              <article><em>02</em><strong>${escapeHtml(proofLabel)}</strong><span>可信证明</span></article>
              <article><em>03</em><strong>${escapeHtml(audienceLabel)}</strong><span>人群场景</span></article>
            </div>
          </div>
          <div class="side-terminal">
            <span>material.read()</span>
            <span>truth.extract()</span>
            <span class="ok">platform.pack.ready</span>
          </div>
          <p class="bottom-caption">不是凭空创作，而是先把产品资料拆成可验证卖点。</p>
        </section>

        <section class="v2-scene scene-handheld-proof" data-start="11" data-duration="7">
          <div class="pack-grid">
            <article class="material-card xhs-card">
              <img src="${heroImageSrc}" alt="${escapeHtml(projectName)} 小红书封面" />
              <span>小红书图文</span>
              <strong>${escapeHtml(heroLabel)}</strong>
            </article>
            <article class="material-card douyin-card">
              <img src="${handheldImageSrc}" alt="${escapeHtml(projectName)} 抖音视频画面" />
              <span>抖音短视频</span>
              <strong>口播 + 字幕 + 分镜</strong>
            </article>
            <article class="material-card proof-card">
              <img src="${textureImageSrc}" alt="${escapeHtml(projectName)} 细节图" />
              <span>证明素材</span>
              <strong>${escapeHtml(proofLabel)}</strong>
            </article>
          </div>
          <div class="workflow-rail">
            <span class="active">资料</span>
            <i></i>
            <span class="active">产品理解</span>
            <i></i>
            <span class="active">素材包</span>
          </div>
          <p class="bottom-caption">不同平台不是换个标题，而是按平台标准生成不同素材。</p>
        </section>

        <section class="v2-scene scene-compare-proof" data-start="18" data-duration="7">
          <div class="phone-demo">
            <div class="phone-notch"></div>
            <div class="phone-video">
              <img src="${handheldImageSrc}" alt="${escapeHtml(projectName)} 视频预览" />
              <strong>抖音成片预览</strong>
              <button>▶</button>
            </div>
            <div class="caption-lines">
              <span>${escapeHtml(video.subtitleLines[0] ?? "先看产品亮点")}</span>
              <span>${escapeHtml(video.subtitleLines[1] ?? "再看使用场景")}</span>
            </div>
          </div>
          <div class="timeline-panel">
            <strong>视频时间线</strong>
            <p><span></span>钩子 0-5s</p>
            <p><span></span>资料读取 5-11s</p>
            <p><span></span>素材生成 11-25s</p>
            <p><span></span>确认分发 25-40s</p>
          </div>
          <p class="bottom-caption">画面、字幕、口播和节奏在同一个成片工程里。</p>
        </section>

        <section class="v2-scene scene-daily-routine" data-start="25" data-duration="7">
          <div class="queue-board">
            <header>
              <span>分发确认</span>
              <strong>先确认，再发布</strong>
            </header>
            <article class="queue-row ready">
              <b>小红书图文</b>
              <i></i>
              <span>可发布</span>
            </article>
            <article class="queue-row ready">
              <b>抖音短视频</b>
              <i></i>
              <span>MP4 已生成</span>
            </article>
            <article class="queue-row pending">
              <b>FAQ 承接页</b>
              <i></i>
              <span>待补充</span>
            </article>
          </div>
          <div class="action-stack">
            <span>复制图文素材</span>
            <span>下载 MP4 成片</span>
            <span>打开发布页</span>
          </div>
          <p class="bottom-caption">系统准备素材，人来做最后确认，不会偷偷自动发布。</p>
        </section>

        <section class="v2-scene scene-save-cue" data-start="32" data-duration="8">
          <div class="receipt-card">
            <span>结果回流</span>
            <h2>发布后，把数据带回来</h2>
            <div class="receipt-metrics">
              <article><strong>曝光</strong><b>12.8k</b></article>
              <article><strong>收藏</strong><b>846</b></article>
              <article><strong>评论</strong><b>126</b></article>
            </div>
            <p>下一轮素材会知道哪条卖点更有效。</p>
          </div>
          <div class="final-pack">
            ${outputChips.map((chip) => `<span>${escapeHtml(chip)}</span>`).join("")}
          </div>
          <p class="bottom-caption">这才是一条完整链路：资料、素材、分发、结果。</p>
        </section>

        <img class="guide-character guide-character-enter" src="/generated/ai-female-guide-character-pose-enter-image2-v1.png" alt="Female guide character entering" />
        <img class="guide-character guide-character-talk" src="/generated/ai-female-guide-character-pose-talk-image2-v1.png" alt="Female guide character talking" />
        <img class="guide-character guide-character-emphasize" src="/generated/ai-female-guide-character-pose-emphasize-image2-v1.png" alt="Female guide character emphasizing" />
        <img class="guide-character guide-character-pause" src="/generated/ai-female-guide-character-pose-pause-image2-v1.png" alt="Female guide character thinking" />
        <img class="guide-character guide-character-close" src="/generated/ai-female-guide-character-pose-close-image2-v1.png" alt="Female guide character closing" />
        <div class="guide-bubble bubble-1">先读资料</div>
        <div class="guide-bubble bubble-2">生成素材包</div>
        <div class="guide-bubble bubble-3">确认再分发</div>

        <footer class="subtitle-band">
          <p>产品资料不是终点，平台素材包才是可发布的成品。</p>
          <span>${totalDuration}s</span>
        </footer>

        <div class="progress-track"><span></span></div>
      </div>

      <style>
        [data-composition-id="avatar-explainer-preview"] {
          --stage-scale: 0.385;
          position: relative;
          width: 100%;
          aspect-ratio: 1080 / 1920;
          overflow: hidden;
          border-radius: 32px;
          background: #050608;
          color: #f7f4ed;
          font-family: "Noto Sans JP", "Inter", sans-serif;
          box-shadow: 0 28px 60px rgba(7, 12, 16, 0.38);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        [data-composition-id="avatar-explainer-preview"] * {
          box-sizing: border-box;
        }

        [data-composition-id="avatar-explainer-preview"] .demo-canvas {
          position: relative;
          width: 1080px;
          height: 1920px;
          overflow: hidden;
          transform: scale(var(--stage-scale));
          transform-origin: top left;
          background:
            radial-gradient(circle at 28% 18%, rgba(255, 106, 61, 0.28), rgba(255, 106, 61, 0) 32%),
            radial-gradient(circle at 88% 70%, rgba(15, 163, 177, 0.22), rgba(15, 163, 177, 0) 34%),
            #050608;
        }

        [data-composition-id="avatar-explainer-preview"] .grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.055) 1px, rgba(255,255,255,0) 1px),
            linear-gradient(90deg, rgba(255,255,255,0.055) 1px, rgba(255,255,255,0) 1px);
          background-size: 48px 48px;
          opacity: 0.78;
          animation: drift-lines ${totalDuration}s linear both;
        }

        [data-composition-id="avatar-explainer-preview"] .scan-glow {
          position: absolute;
          inset: -20% -10%;
          background:
            linear-gradient(115deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 48%, rgba(255,255,255,0) 56%);
          opacity: 0.4;
          transform: translateX(-55%) rotate(3deg);
          animation: scan-pass ${totalDuration}s ease-in-out both;
        }

        [data-composition-id="avatar-explainer-preview"] .douyin-top {
          position: absolute;
          left: 54px;
          right: 54px;
          top: 48px;
          z-index: 30;
          display: flex;
          align-items: center;
          gap: 18px;
          color: rgba(255,255,255,0.9);
          font-size: 25px;
        }

        [data-composition-id="avatar-explainer-preview"] .douyin-top span {
          display: inline-grid;
          place-items: center;
          width: 58px;
          height: 58px;
          border-radius: 16px;
          background: #fff;
          color: #050608;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .douyin-top strong {
          font-size: 32px;
          letter-spacing: 0.02em;
        }

        [data-composition-id="avatar-explainer-preview"] .douyin-top em {
          margin-left: auto;
          color: rgba(255,255,255,0.58);
          font-style: normal;
          font-size: 22px;
        }

        [data-composition-id="avatar-explainer-preview"] .v2-scene {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 150px 72px 210px;
          opacity: 0;
          transform: scale(1.02) translateY(42px);
          filter: blur(10px);
        }

        [data-composition-id="avatar-explainer-preview"] .scene-kicker {
          width: fit-content;
          border: 1px solid rgba(255, 106, 61, 0.8);
          border-radius: 999px;
          padding: 14px 22px;
          color: #ffb199;
          background: rgba(255, 106, 61, 0.13);
          font-size: 26px;
          font-weight: 800;
          animation: card-slam-in 0.8s ease-out both;
        }

        [data-composition-id="avatar-explainer-preview"] .big-title {
          margin: 42px 0 50px;
          max-width: 900px;
          font-size: 96px;
          line-height: 1.05;
          letter-spacing: -0.06em;
          color: #fff;
          text-shadow: 0 16px 40px rgba(255, 106, 61, 0.28);
          animation: title-slide 0.95s cubic-bezier(.18,.84,.22,1) 0.08s both;
        }

        [data-composition-id="avatar-explainer-preview"] .meter-stack {
          display: grid;
          gap: 24px;
          max-width: 860px;
        }

        [data-composition-id="avatar-explainer-preview"] .meter {
          display: grid;
          grid-template-columns: 170px 1fr 94px;
          align-items: center;
          gap: 22px;
          min-height: 82px;
          padding: 18px 22px;
          border-radius: 24px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.13);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.04);
          animation: card-slam-in 0.7s ease-out both;
        }

        [data-composition-id="avatar-explainer-preview"] .meter-b { animation-delay: 0.14s; }
        [data-composition-id="avatar-explainer-preview"] .meter-c { animation-delay: 0.28s; }

        [data-composition-id="avatar-explainer-preview"] .meter span,
        [data-composition-id="avatar-explainer-preview"] .meter strong {
          font-size: 28px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .meter i {
          height: 22px;
          border-radius: 999px;
          background: rgba(255,255,255,0.12);
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .meter i::after {
          content: "";
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff6a3d, #f6cb6e, #0fa3b1);
          transform-origin: left center;
          animation: meter-fill 2.2s ease-out both;
        }

        [data-composition-id="avatar-explainer-preview"] .source-window,
        [data-composition-id="avatar-explainer-preview"] .queue-board,
        [data-composition-id="avatar-explainer-preview"] .receipt-card {
          border-radius: 32px;
          background: rgba(255,255,255,0.94);
          color: #10212b;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.22);
          box-shadow: 0 28px 70px rgba(0,0,0,0.38);
          animation: screen-rise 0.9s cubic-bezier(.18,.84,.22,1) both;
        }

        [data-composition-id="avatar-explainer-preview"] .source-window {
          width: 760px;
          padding-bottom: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .window-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 64px;
          padding: 0 24px;
          background: #efe7db;
          color: #58646b;
          font-size: 20px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .window-bar span {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ff6a3d;
        }

        [data-composition-id="avatar-explainer-preview"] .window-bar span:nth-child(2) { background: #f6cb6e; }
        [data-composition-id="avatar-explainer-preview"] .window-bar span:nth-child(3) { background: #0fa3b1; }

        [data-composition-id="avatar-explainer-preview"] .upload-drop {
          margin: 26px;
          padding: 32px;
          border: 2px dashed rgba(255, 106, 61, 0.42);
          border-radius: 26px;
          background: #fff8ef;
        }

        [data-composition-id="avatar-explainer-preview"] .upload-drop b {
          display: block;
          font-size: 42px;
          margin-bottom: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .upload-drop p,
        [data-composition-id="avatar-explainer-preview"] .final-pack {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin: 0;
        }

        [data-composition-id="avatar-explainer-preview"] .upload-drop span,
        [data-composition-id="avatar-explainer-preview"] .final-pack span {
          border-radius: 999px;
          padding: 12px 18px;
          background: #10212b;
          color: #fff;
          font-size: 22px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .extract-list {
          display: grid;
          gap: 14px;
          padding: 0 26px;
        }

        [data-composition-id="avatar-explainer-preview"] .extract-list article {
          display: grid;
          grid-template-columns: 58px 1fr auto;
          align-items: center;
          gap: 18px;
          padding: 18px 22px;
          border-radius: 20px;
          background: #f5efe6;
          font-size: 24px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .extract-list em {
          color: #ff6a3d;
          font-style: normal;
        }

        [data-composition-id="avatar-explainer-preview"] .extract-list span {
          color: #667177;
          font-size: 19px;
        }

        [data-composition-id="avatar-explainer-preview"] .side-terminal {
          position: absolute;
          right: 70px;
          top: 362px;
          display: grid;
          gap: 12px;
          width: 350px;
          padding: 22px;
          border-radius: 24px;
          background: rgba(7,10,13,0.86);
          border: 1px solid rgba(255,255,255,0.16);
          color: #dffcf8;
          font-family: "IBM Plex Mono", monospace;
          font-size: 20px;
          box-shadow: 0 22px 56px rgba(0,0,0,0.4);
          animation: terminal-pop 0.8s ease-out 0.28s both;
        }

        [data-composition-id="avatar-explainer-preview"] .side-terminal .ok {
          color: #6ff0b7;
        }

        [data-composition-id="avatar-explainer-preview"] .pack-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-card {
          min-height: 430px;
          border-radius: 30px;
          overflow: hidden;
          background: #fffaf1;
          color: #10212b;
          box-shadow: 0 24px 62px rgba(0,0,0,0.34);
          animation: card-slam-in 0.75s cubic-bezier(.18,.84,.22,1) both;
        }

        [data-composition-id="avatar-explainer-preview"] .material-card:nth-child(2) { animation-delay: 0.14s; }
        [data-composition-id="avatar-explainer-preview"] .material-card:nth-child(3) { animation-delay: 0.28s; }
        [data-composition-id="avatar-explainer-preview"] .proof-card { grid-column: span 2; min-height: 310px; }

        [data-composition-id="avatar-explainer-preview"] .material-card img {
          width: 100%;
          height: 260px;
          object-fit: cover;
          display: block;
        }

        [data-composition-id="avatar-explainer-preview"] .proof-card img {
          height: 160px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-card span,
        [data-composition-id="avatar-explainer-preview"] .material-card strong {
          display: block;
          padding: 0 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-card span {
          margin-top: 22px;
          color: #ff6a3d;
          font-size: 21px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .material-card strong {
          margin-top: 12px;
          font-size: 34px;
          line-height: 1.12;
        }

        [data-composition-id="avatar-explainer-preview"] .workflow-rail {
          margin-top: 38px;
          display: grid;
          grid-template-columns: auto 1fr auto 1fr auto;
          align-items: center;
          gap: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .workflow-rail span {
          border-radius: 999px;
          padding: 16px 22px;
          background: rgba(15, 163, 177, 0.18);
          border: 1px solid rgba(15, 163, 177, 0.5);
          color: #dffcf8;
          font-size: 24px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .workflow-rail i {
          height: 4px;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff6a3d, #0fa3b1);
        }

        [data-composition-id="avatar-explainer-preview"] .phone-demo {
          position: relative;
          width: 520px;
          min-height: 1010px;
          border-radius: 56px;
          padding: 38px 28px;
          background: #11161b;
          border: 10px solid #242a30;
          box-shadow: 0 32px 90px rgba(0,0,0,0.48);
          animation: phone-in 0.95s cubic-bezier(.18,.84,.22,1) both;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-notch {
          width: 160px;
          height: 34px;
          margin: 0 auto 26px;
          border-radius: 999px;
          background: #030405;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-video {
          position: relative;
          overflow: hidden;
          height: 690px;
          border-radius: 34px;
          background: #000;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-video img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.86;
          filter: saturate(1.05);
        }

        [data-composition-id="avatar-explainer-preview"] .phone-video strong {
          position: absolute;
          left: 30px;
          top: 34px;
          max-width: 360px;
          font-size: 48px;
          line-height: 1.1;
          color: #fff;
          text-shadow: 0 10px 22px rgba(0,0,0,0.44);
        }

        [data-composition-id="avatar-explainer-preview"] .phone-video button {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 108px;
          height: 108px;
          border: 0;
          border-radius: 50%;
          background: rgba(255,255,255,0.84);
          color: #111;
          font-size: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .caption-lines {
          display: grid;
          gap: 14px;
          margin-top: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] .caption-lines span {
          padding: 14px 18px;
          border-radius: 18px;
          background: rgba(255,255,255,0.1);
          color: #fff;
          font-size: 23px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .timeline-panel {
          position: absolute;
          right: 72px;
          top: 430px;
          width: 420px;
          padding: 28px;
          border-radius: 30px;
          background: rgba(255,255,255,0.09);
          border: 1px solid rgba(255,255,255,0.17);
          box-shadow: 0 24px 72px rgba(0,0,0,0.34);
          animation: terminal-pop 0.8s ease-out 0.24s both;
        }

        [data-composition-id="avatar-explainer-preview"] .timeline-panel strong {
          display: block;
          margin-bottom: 22px;
          font-size: 32px;
        }

        [data-composition-id="avatar-explainer-preview"] .timeline-panel p {
          display: grid;
          grid-template-columns: 22px 1fr;
          gap: 14px;
          align-items: center;
          margin: 13px 0;
          color: rgba(255,255,255,0.8);
          font-size: 22px;
        }

        [data-composition-id="avatar-explainer-preview"] .timeline-panel p span {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #ff6a3d;
          box-shadow: 0 0 0 8px rgba(255,106,61,0.14);
        }

        [data-composition-id="avatar-explainer-preview"] .queue-board {
          width: 800px;
          padding: 34px;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-board header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 30px;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-board header span {
          color: #ff6a3d;
          font-size: 24px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-board header strong {
          font-size: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row {
          display: grid;
          grid-template-columns: 210px 1fr 150px;
          gap: 20px;
          align-items: center;
          margin-top: 18px;
          padding: 22px;
          border-radius: 22px;
          background: #f5efe6;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row b,
        [data-composition-id="avatar-explainer-preview"] .queue-row span {
          font-size: 24px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row i {
          height: 10px;
          border-radius: 999px;
          background: rgba(16,33,43,0.1);
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row i::after {
          content: "";
          display: block;
          width: 78%;
          height: 100%;
          border-radius: inherit;
          background: #1f8a70;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row.pending i::after {
          width: 42%;
          background: #c46a13;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row.ready span {
          color: #1f8a70;
        }

        [data-composition-id="avatar-explainer-preview"] .queue-row.pending span {
          color: #c46a13;
        }

        [data-composition-id="avatar-explainer-preview"] .action-stack {
          position: absolute;
          right: 72px;
          top: 430px;
          display: grid;
          gap: 18px;
          width: 360px;
        }

        [data-composition-id="avatar-explainer-preview"] .action-stack span {
          padding: 22px 24px;
          border-radius: 22px;
          background: linear-gradient(135deg, #ff6a3d, #f04e2d);
          color: #fff;
          font-size: 26px;
          font-weight: 900;
          box-shadow: 0 18px 45px rgba(255,106,61,0.3);
          animation: card-slam-in 0.7s ease-out both;
        }

        [data-composition-id="avatar-explainer-preview"] .action-stack span:nth-child(2) { animation-delay: 0.16s; }
        [data-composition-id="avatar-explainer-preview"] .action-stack span:nth-child(3) { animation-delay: 0.32s; }

        [data-composition-id="avatar-explainer-preview"] .receipt-card {
          width: 820px;
          padding: 44px;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-card span {
          display: inline-flex;
          border-radius: 999px;
          padding: 13px 20px;
          background: #10212b;
          color: #fff;
          font-size: 22px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-card h2 {
          margin: 28px 0;
          max-width: 660px;
          font-size: 68px;
          line-height: 1.04;
          letter-spacing: -0.05em;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-metrics {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin: 28px 0;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-metrics article {
          border-radius: 24px;
          padding: 22px;
          background: #f5efe6;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-metrics strong,
        [data-composition-id="avatar-explainer-preview"] .receipt-metrics b {
          display: block;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-metrics strong {
          color: #667177;
          font-size: 20px;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-metrics b {
          margin-top: 10px;
          color: #ff6a3d;
          font-size: 34px;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-card p {
          margin: 0;
          color: #5e6a70;
          font-size: 26px;
          font-weight: 700;
        }

        [data-composition-id="avatar-explainer-preview"] .final-pack {
          width: 760px;
          margin-top: 34px;
          animation: card-slam-in 0.8s ease-out 0.25s both;
        }

        [data-composition-id="avatar-explainer-preview"] .bottom-caption {
          position: absolute;
          left: 72px;
          right: 72px;
          bottom: 330px;
          margin: 0;
          text-align: center;
          color: rgba(255,255,255,0.88);
          font-size: 30px;
          font-weight: 800;
          text-shadow: 0 8px 24px rgba(0,0,0,0.45);
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character {
          position: absolute;
          right: 34px;
          bottom: 118px;
          z-index: 24;
          width: 288px;
          filter: drop-shadow(0 24px 34px rgba(0,0,0,0.45));
          opacity: 0;
          transform-origin: 54% 80%;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-enter { animation-name: guide-pose-enter; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-talk { animation-name: guide-pose-talk; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-emphasize { animation-name: guide-pose-emphasize; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-pause { animation-name: guide-pose-pause; }
        [data-composition-id="avatar-explainer-preview"] .guide-character-close { animation-name: guide-pose-close; }

        [data-composition-id="avatar-explainer-preview"] .guide-bubble {
          position: absolute;
          right: 240px;
          bottom: 342px;
          z-index: 25;
          min-width: 190px;
          border-radius: 28px 28px 6px 28px;
          padding: 18px 24px;
          background: rgba(255,255,255,0.94);
          color: #10212b;
          font-size: 26px;
          font-weight: 900;
          box-shadow: 0 20px 46px rgba(0,0,0,0.24);
          opacity: 0;
        }

        [data-composition-id="avatar-explainer-preview"] .bubble-1 { animation-name: guide-bubble-one; }
        [data-composition-id="avatar-explainer-preview"] .bubble-2 { animation-name: guide-bubble-two; }
        [data-composition-id="avatar-explainer-preview"] .bubble-3 { animation-name: guide-bubble-three; }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band {
          position: absolute;
          left: 52px;
          right: 52px;
          bottom: 42px;
          z-index: 28;
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 18px;
          min-height: 86px;
          padding: 18px 24px;
          border-radius: 24px;
          background: rgba(5, 7, 9, 0.72);
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(12px);
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band p {
          margin: 0;
          font-size: 26px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band span {
          color: #ffb199;
          font-size: 22px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .progress-track {
          position: absolute;
          left: 52px;
          right: 52px;
          bottom: 138px;
          z-index: 28;
          height: 8px;
          border-radius: 999px;
          background: rgba(255,255,255,0.16);
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .progress-track span {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff6a3d, #f6cb6e, #0fa3b1);
          transform-origin: left center;
          transform: scaleX(0);
        }

        @keyframes drift-lines {
          from { transform: translateX(0); }
          to { transform: translateX(-240px); }
        }

        @keyframes scan-pass {
          0% { transform: translateX(-70%) rotate(3deg); opacity: 0; }
          18% { opacity: 0.38; }
          100% { transform: translateX(82%) rotate(3deg); opacity: 0.12; }
        }

        @keyframes title-slide {
          0% { transform: translateY(58px) scale(0.94); opacity: 0; filter: blur(8px); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
        }

        @keyframes meter-fill {
          0% { transform: scaleX(0.08); }
          100% { transform: scaleX(0.95); }
        }

        @keyframes card-slam-in {
          0% { transform: translateY(70px) scale(0.92); opacity: 0; }
          72% { transform: translateY(-8px) scale(1.02); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        @keyframes screen-rise {
          0% { transform: translateY(78px) scale(0.94); opacity: 0; filter: blur(10px); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
        }

        @keyframes terminal-pop {
          0% { transform: translateX(64px) scale(0.92); opacity: 0; }
          100% { transform: translateX(0) scale(1); opacity: 1; }
        }

        @keyframes phone-in {
          0% { transform: translateX(-80px) rotate(-4deg) scale(0.94); opacity: 0; }
          100% { transform: translateX(0) rotate(-1deg) scale(1); opacity: 1; }
        }

        @keyframes guide-bubble-one {
          0%, 8% { transform: translateY(12px) scale(0.86); opacity: 0; }
          12%, 28% { transform: translateY(0) scale(1); opacity: 1; }
          33%, 100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes guide-bubble-two {
          0%, 38% { transform: translateY(12px) scale(0.86); opacity: 0; }
          43%, 62% { transform: translateY(0) scale(1); opacity: 1; }
          67%, 100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes guide-bubble-three {
          0%, 68% { transform: translateY(12px) scale(0.86); opacity: 0; }
          74%, 93% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes guide-pose-enter {
          0% { transform: translateX(130px) translateY(36px) scale(0.82); opacity: 0; }
          5%, 19% { transform: translateX(0) translateY(0) scale(1); opacity: 1; }
          24%, 100% { transform: translateX(-18px) translateY(8px) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-talk {
          0%, 18% { transform: translateX(12px) translateY(8px) scale(0.98); opacity: 0; }
          23%, 46% { transform: translateX(0) translateY(-8px) scale(1.02); opacity: 1; }
          51%, 100% { transform: translateX(-12px) translateY(4px) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-emphasize {
          0%, 44% { transform: translateX(14px) translateY(10px) scale(0.98); opacity: 0; }
          50%, 67% { transform: translateX(-6px) translateY(-14px) scale(1.05); opacity: 1; }
          73%, 100% { transform: translateX(0) translateY(6px) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-pause {
          0%, 65% { transform: translateX(16px) translateY(8px) scale(0.98); opacity: 0; }
          70%, 83% { transform: translateX(0) translateY(-4px) scale(1); opacity: 1; }
          88%, 100% { transform: translateX(-10px) translateY(4px) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-close {
          0%, 80% { transform: translateX(22px) translateY(10px) scale(0.98); opacity: 0; }
          86%, 96% { transform: translateX(-8px) translateY(-10px) scale(1.04); opacity: 1; }
          100% { transform: translateX(64px) translateY(18px) scale(0.96); opacity: 0.7; }
        }

        @keyframes progress-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      </style>

      <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
      <script>
        window.__timelines = window.__timelines || {};
        window.__timelineMeta = window.__timelineMeta || {};
        window.__timelineMeta["avatar-explainer-preview"] = ${timelinePayload};

        (() => {
          const root = document.querySelector('[data-composition-id="avatar-explainer-preview"]');

          if (!root) {
            return;
          }

          const syncPreviewScale = () => {
            const scale = Math.max(root.clientWidth / 1080, 0.1);
            root.style.setProperty("--stage-scale", String(scale));
          };

          syncPreviewScale();
          new ResizeObserver(syncPreviewScale).observe(root);

          if (!window.gsap) {
            return;
          }

          const totalDuration = ${totalDuration};
          const isRenderMode = Boolean(window.__AI_COLD_START_RENDERING);
          const sceneSpecs = ${JSON.stringify(AI_TOOL_DEMO_SCENES.map((scene) => ({
            className: scene.className,
            start: scene.start,
            duration: scene.duration,
          })))};
          const sceneChildSelectors = {
            "scene-opening": ".scene-kicker, .big-title, .meter",
            "scene-texture-test": ".source-window, .side-terminal",
            "scene-handheld-proof": ".material-card, .workflow-rail",
            "scene-compare-proof": ".phone-demo, .timeline-panel",
            "scene-daily-routine": ".queue-board, .action-stack span",
            "scene-save-cue": ".receipt-card, .final-pack",
          };
          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

          tl.set(".v2-scene", { opacity: 0, y: 42, scale: 1.02, filter: "blur(10px)" }, 0);
          tl.set(".guide-character, .guide-bubble", { opacity: 0, y: 12, scale: 0.92 }, 0);
          tl.set(".progress-track span", { scaleX: 0, transformOrigin: "left center" }, 0);

          sceneSpecs.forEach((scene, index) => {
            const sceneSelector = "." + scene.className;
            const childSelector = sceneChildSelectors[scene.className];
            const exitAt = Math.max(scene.start + scene.duration - 0.45, scene.start + 0.7);

            tl.to(
              sceneSelector,
              { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.42, ease: "power3.out" },
              scene.start,
            );

            if (childSelector) {
              tl.from(
                sceneSelector + " " + childSelector,
                {
                  opacity: 0,
                  y: 42,
                  scale: 0.96,
                  duration: 0.56,
                  stagger: 0.08,
                  ease: index % 2 === 0 ? "back.out(1.35)" : "expo.out",
                  immediateRender: false,
                },
                scene.start + 0.16,
              );
            }

            tl.to(
              sceneSelector,
              { opacity: 0, y: -24, scale: 0.985, filter: "blur(6px)", duration: 0.45, ease: "power2.in" },
              exitAt,
            );
          });

          [
            [".guide-character-enter", 0.2, 5],
            [".guide-character-talk", 5, 16],
            [".guide-character-emphasize", 16, 25],
            [".guide-character-pause", 25, 33],
            [".guide-character-close", 33, totalDuration],
          ].forEach(([selector, start, end]) => {
            tl.to(
              selector,
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.45)" },
              start,
            );
            tl.to(
              selector,
              { opacity: 0, x: -16, y: 8, scale: 0.96, duration: 0.32, ease: "power2.in" },
              Math.max(end - 0.32, start + 0.4),
            );
          });

          [
            [".bubble-1", 1.2, 6.6],
            [".bubble-2", 12.2, 19.5],
            [".bubble-3", 25.7, 33.2],
          ].forEach(([selector, start, end]) => {
            tl.to(selector, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "back.out(1.5)" }, start);
            tl.to(selector, { opacity: 0, y: -10, scale: 0.94, duration: 0.28, ease: "power2.in" }, end);
          });

          tl.to(".progress-track span", { scaleX: 1, duration: totalDuration, ease: "none" }, 0);

          window.__timelines["avatar-explainer-preview"] = tl;

          if (!isRenderMode) {
            tl.eventCallback("onComplete", () => tl.restart());
            tl.play(0);
          }
        })();
      </script>
    </div>
  `;
}

// Kept as a dormant visual reference while the runtime uses the cleaner single-focus builder.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function buildLegacyAvatarExplainerCompositionHtml(
  projectName: string,
  truth: DerivedProductTruth,
  video: AvatarExplainerVideo,
) {
  const creativeRoute = video.renderPackage.productCreativeAnalysis;
  const singleFocusCopy = buildSingleFocusCopyByProductType(creativeRoute.productType, truth, projectName);
  const heroLabel = compactVisualLabel(truth.heroBenefit, video.subtitleLines[0] ?? "真实肤感", 10);
  const proofLabel = compactVisualLabel(truth.proofPoints[0] ?? truth.heroBenefit, "看上脸肤感", 10);
  const subtitleLine = video.subtitleLines[0] ?? video.hookLine;
  const heroImageSrc = "/generated/product-material-spf-hero-ai.png";
  const textureImageSrc = "/generated/product-material-texture-detail-ai.png";
  const handheldImageSrc = "/generated/product-material-handheld-shot-ai.png";
  const shortTags = compactLines([heroLabel, proofLabel, "不闷不黏", "好推开"], 4);
  const importedSignalMotionProfile = buildImportSignalMotionProfile(truth);
  const singleFocusBurstLabel = compactVisualLabel(video.hookLine, "先看这一点", 16);
  const mixedModeDuration = MIXED_MODE_SCENES.reduce(
    (duration, scene) => Math.max(duration, scene.start + scene.duration),
    0,
  );
  const totalDuration = Math.max(video.durationSeconds, mixedModeDuration);
  const timelinePayload = JSON.stringify({
    paused: true,
    kind: "single-focus-cut-v4",
    scenes: MIXED_MODE_SCENES.map((scene) => ({
      id: scene.id,
      start: scene.start,
      duration: scene.duration,
      transition: scene.transition,
    })),
  });

  return `
    <!-- data-import-signal-motion="active" means imported creative cases are driving semantic video motion. -->
    <div
      data-composition-id="avatar-explainer-preview"
      data-preview-style="douyin-single-focus-cut-v4"
      data-template-mode="single-focus"
      data-import-signal-motion="${importedSignalMotionProfile.isActive ? "active" : "seed"}"
      data-start="0"
      data-duration="${totalDuration}"
      data-track-index="0"
      data-width="1080"
      data-height="1920"
    >
      <div class="v2-canvas visual-diversity-system semantic-effect-system product-type-shot-system single-focus-template single-focus-cleanup">
        <div class="grid-bg"></div>
        <div class="speed-lines"></div>
        <div class="scene-atmosphere atmosphere-opening"></div>
        <div class="scene-atmosphere atmosphere-texture"></div>
        <div class="scene-atmosphere atmosphere-proof"></div>
        <div class="scene-atmosphere atmosphere-compare"></div>
        <div class="scene-atmosphere atmosphere-routine"></div>
        <div class="scene-atmosphere atmosphere-save"></div>
        <div class="lens-sweep"></div>
        <div class="cut-flash"></div>
        <div class="impact-burst burst-hook"></div>
        <div class="impact-burst burst-proof"></div>
        <div class="sticker-pop sticker-hook">3 秒看懂</div>
        <div class="sticker-pop sticker-texture">清爽感</div>
        <div class="sticker-pop sticker-proof">真实使用</div>
        <div class="sticker-pop sticker-save">先收藏</div>
        <div class="signal-typewriter-burst">
          ${escapeHtml(singleFocusBurstLabel)}
          <span class="typing-cursor"></span>
        </div>
        <div class="signal-material-zoom"></div>
        <div class="signal-focus-ring focus-ring-no-label"></div>
        <div class="signal-rhythm-bar">
          <i></i>
        </div>

        <section class="v2-scene scene-opening" data-start="0" data-duration="3">
          <img class="product-shot hero-shot camera-push parallax-drift full-frame-material hero-material-stage image-safe-contain" src="${heroImageSrc}" alt="${escapeHtml(projectName)} 商品主图" />
          <div class="soft-orb orb-a"></div>
          <div class="soft-orb orb-b"></div>
          <div class="typewriter-line single-focus-caption typing-opening">${escapeHtml(singleFocusCopy.hookCaption)}<span class="typing-cursor"></span></div>
          <div class="annotation-pin pin-opening"><span>主视觉</span></div>
          <div class="material-progress progress-opening"><span></span></div>
          <div class="kinetic-ruler opening-ruler">
            <div class="ruler-track"><span></span></div>
            <i class="ruler-handle"></i>
            <b class="ruler-label ruler-label-a">20%</b>
            <b class="ruler-label ruler-label-b">70%</b>
            <b class="ruler-label ruler-label-c">95%</b>
          </div>
          <div class="truth-bound-callout problem-benefit-bridge">
            <span>先抓住</span>
            <strong>${escapeHtml(video.hookLine)}</strong>
            <i></i>
            <b>${escapeHtml(heroLabel)}</b>
          </div>
          <div class="effect-anchor anchor-opening"><span>${escapeHtml(heroLabel)}</span></div>
          <div class="hero-copy-card minimal-copy-overlay">
            <span>夏天出门前</span>
            <h1>${escapeHtml(video.hookLine)}</h1>
            <p>高倍，也要清爽</p>
          </div>
          <div class="floating-note note-a">不闷不黏</div>
          <div class="floating-note note-b">好推开</div>
        </section>

        <section class="v2-scene scene-texture-test" data-start="3" data-duration="3.5">
          <img class="texture-shot camera-push parallax-drift full-frame-material hero-material-stage image-safe-contain" src="${textureImageSrc}" alt="${escapeHtml(projectName)} 质地特写" />
          <div class="typewriter-line single-focus-caption typing-texture">把肤感放大给你看<span class="typing-cursor"></span></div>
          <div class="focus-zoom-window texture-zoom" style="background-image: url('${textureImageSrc}')"></div>
          <div class="macro-scan-band"></div>
          <div class="macro-focus-orbit"></div>
          <div class="truth-bound-callout texture-truth-callout">
            <span>扫到的重点</span>
            <strong>${escapeHtml(heroLabel)}</strong>
          </div>
          <div class="effect-anchor anchor-texture"><span>${escapeHtml(heroLabel)}</span></div>
          <div class="annotation-pin pin-texture"><span>质地</span></div>
          <div class="material-progress progress-texture"><span></span></div>
          <div class="texture-card minimal-copy-overlay">
            <span>上脸第一感</span>
            <strong>不闷不黏</strong>
            <p>${escapeHtml(heroLabel)}</p>
          </div>
          <div class="chip-grid consumer-tags">
            ${buildChipMarkup(shortTags)}
          </div>
        </section>

        <section class="v2-scene scene-handheld-proof" data-start="6.5" data-duration="3.5">
          <img class="handheld-shot camera-push parallax-drift full-frame-material hero-material-stage image-safe-contain" src="${handheldImageSrc}" alt="${escapeHtml(projectName)} 手持使用图" />
          <div class="typewriter-line single-focus-caption typing-proof">真实拿在手里的感觉<span class="typing-cursor"></span></div>
          <div class="focus-zoom-window handheld-zoom" style="background-image: url('${handheldImageSrc}')"></div>
          <div class="sketch-proof-path">
            <i class="sketch-line sketch-line-a"></i>
            <i class="sketch-line sketch-line-b"></i>
            <b class="proof-dot proof-dot-a"></b>
            <b class="proof-dot proof-dot-b"></b>
            <b class="proof-dot proof-dot-c"></b>
          </div>
          <div class="truth-bound-callout proof-anchor-callout">
            <span>可信理由</span>
            <strong>${escapeHtml(proofLabel)}</strong>
          </div>
          <div class="effect-anchor anchor-proof"><span>${escapeHtml(proofLabel)}</span></div>
          <div class="annotation-pin pin-proof"><span>使用感</span></div>
          <div class="material-progress progress-proof"><span></span></div>
          <div class="handheld-copy minimal-copy-overlay">
            <span>通勤、妆前、补涂</span>
            <strong>一天里都用得上</strong>
            <p>清爽感，才决定会不会坚持涂。</p>
          </div>
        </section>

        <section class="v2-scene scene-compare-proof" data-start="10" data-duration="3.5">
          <div class="compare-material full-frame-material hero-material-stage">
            <div class="compare-card compare-muted">
              <span>普通防晒</span>
              <strong>泛白</strong>
              <strong>闷黏</strong>
              <strong>搓泥</strong>
            </div>
            <div class="vs-stroke">VS</div>
            <div class="swipe-reveal-divider"><span></span></div>
            <div class="compare-card compare-good">
              <span>这支更想看</span>
              <strong>${escapeHtml(heroLabel)}</strong>
              <strong>${escapeHtml(proofLabel)}</strong>
              <strong>愿意补涂</strong>
            </div>
          </div>
          <div class="truth-bound-callout compare-difference-callout">
            <span>差异看这里</span>
            <strong>${escapeHtml(heroLabel)}</strong>
            <b>${escapeHtml(proofLabel)}</b>
          </div>
          <div class="effect-anchor anchor-compare"><span>${escapeHtml(heroLabel)}</span></div>
          <div class="typewriter-line single-focus-caption typing-compare">为什么它更容易被种草<span class="typing-cursor"></span></div>
          <div class="annotation-pin pin-compare"><span>对比</span></div>
          <div class="material-progress progress-compare"><span></span></div>
        </section>

        <section class="v2-scene scene-daily-routine" data-start="13.5" data-duration="4">
          <div class="phone-shell consumer-phone full-frame-material hero-material-stage">
            <div class="phone-top"></div>
            <article>
              <span>早上妆前</span>
              <strong>${escapeHtml(video.subtitleLines[2] ?? "轻薄成膜")}</strong>
              <p>不想厚重卡粉</p>
            </article>
            <article>
              <span>中午补涂</span>
              <strong>手上不黏</strong>
              <p>出门也省心</p>
            </article>
          </div>
          <div class="storyboard-grid consumer-story">
            ${buildStoryboardCards(video)}
          </div>
          <div class="flow-scroll-path">
            <span class="flow-node flow-node-a">妆前</span>
            <span class="flow-node flow-node-b">通勤</span>
            <span class="flow-node flow-node-c">补涂</span>
            <i></i>
          </div>
          <div class="truth-bound-callout scenario-step-callout">
            <span>场景跟着走</span>
            <strong>${escapeHtml(video.subtitleLines[2] ?? heroLabel)}</strong>
          </div>
          <div class="effect-anchor anchor-routine"><span>${escapeHtml(video.subtitleLines[2] ?? heroLabel)}</span></div>
          <div class="typewriter-line single-focus-caption typing-routine">一天里的使用场景<span class="typing-cursor"></span></div>
          <div class="annotation-pin pin-routine"><span>场景</span></div>
          <div class="material-progress progress-routine"><span></span></div>
        </section>

        <section class="v2-scene scene-save-cue" data-start="17.5" data-duration="4.5">
          <img class="product-shot close-shot camera-push parallax-drift full-frame-material hero-material-stage image-safe-contain" src="${heroImageSrc}" alt="${escapeHtml(projectName)} 收尾画面" />
          <div class="typewriter-line single-focus-caption typing-save">这类肤感，先收藏再说<span class="typing-cursor"></span></div>
          <div class="annotation-pin pin-save"><span>收藏点</span></div>
          <div class="material-progress progress-save"><span></span></div>
          <div class="receipt-burst">
            <span></span>
            <span></span>
            <span></span>
            <b>✓</b>
          </div>
          <div class="truth-bound-callout cta-reason-callout">
            <span>值得收藏</span>
            <strong>${escapeHtml(video.subtitleLines.at(-1) ?? heroLabel)}</strong>
          </div>
          <div class="effect-anchor anchor-save"><span>${escapeHtml(proofLabel)}</span></div>
          <div class="save-card minimal-copy-overlay">
            <span>怕闷脸的先收藏</span>
            <h2>${escapeHtml(video.hookLine)}</h2>
            <p>下次买防晒，先看肤感。</p>
          </div>
          <div class="save-actions">
            <span>${escapeHtml(heroLabel)}</span>
            <span>${escapeHtml(proofLabel)}</span>
            <span>${escapeHtml(video.subtitleLines.at(-1) ?? "先收藏")}</span>
          </div>
        </section>

        <img
          class="guide-character guide-character-enter"
          src="/generated/ai-female-guide-character-pose-enter-image2-v1.png"
          alt="Female guide character entering"
        />
        <img
          class="guide-character guide-character-talk"
          src="/generated/ai-female-guide-character-pose-talk-image2-v1.png"
          alt="Female guide character talking"
        />
        <img
          class="guide-character guide-character-emphasize"
          src="/generated/ai-female-guide-character-pose-emphasize-image2-v1.png"
          alt="Female guide character emphasizing"
        />
        <img
          class="guide-character guide-character-pause"
          src="/generated/ai-female-guide-character-pose-pause-image2-v1.png"
          alt="Female guide character thinking"
        />
        <img
          class="guide-character guide-character-close"
          src="/generated/ai-female-guide-character-pose-close-image2-v1.png"
          alt="Female guide character closing"
        />
        <div class="guide-bubble bubble-1">不闷脸</div>
        <div class="guide-bubble bubble-2">补涂也清爽</div>
        <div class="guide-bubble bubble-3">先收藏</div>

        <footer class="subtitle-band subtitle-safe-zone">
          <p>${escapeHtml(subtitleLine)}</p>
          <span>${totalDuration}s</span>
        </footer>

        <div class="progress-track"><span></span></div>
      </div>

      <style>
        [data-composition-id="avatar-explainer-preview"] {
          --stage-scale: 0.385;
          position: relative;
          width: 100%;
          aspect-ratio: 1080 / 1920;
          overflow: hidden;
          border-radius: 32px;
          background: #0a0d10;
          color: #fff9ef;
          font-family: "Microsoft YaHei UI", "HarmonyOS Sans SC", sans-serif;
          box-shadow: 0 28px 60px rgba(7, 12, 16, 0.38);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        [data-composition-id="avatar-explainer-preview"] * {
          box-sizing: border-box;
        }

        [data-composition-id="avatar-explainer-preview"] .v2-canvas {
          position: relative;
          width: 1080px;
          height: 1920px;
          overflow: hidden;
          transform: scale(var(--stage-scale));
          transform-origin: top left;
          background:
            radial-gradient(circle at 18% 16%, rgba(255, 93, 50, 0.42), rgba(255, 93, 50, 0) 30%),
            radial-gradient(circle at 92% 32%, rgba(18, 186, 177, 0.28), rgba(18, 186, 177, 0) 28%),
            #0a0d10;
        }

        [data-composition-id="avatar-explainer-preview"] .grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.08) 1px, rgba(255,255,255,0) 1px),
            linear-gradient(90deg, rgba(255,255,255,0.08) 1px, rgba(255,255,255,0) 1px);
          background-size: 40px 40px;
          opacity: 0.52;
        }

        [data-composition-id="avatar-explainer-preview"] .speed-lines {
          position: absolute;
          inset: -18%;
          z-index: 1;
          background:
            repeating-linear-gradient(
              105deg,
              rgba(255, 255, 255, 0) 0,
              rgba(255, 255, 255, 0) 54px,
              rgba(255, 255, 255, 0.16) 56px,
              rgba(255, 255, 255, 0) 62px
            );
          opacity: 0.22;
          transform: rotate(-7deg);
          animation: drift-lines ${totalDuration}s linear infinite both;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-atmosphere,
        [data-composition-id="avatar-explainer-preview"] .cut-flash,
        [data-composition-id="avatar-explainer-preview"] .lens-sweep,
        [data-composition-id="avatar-explainer-preview"] .impact-burst,
        [data-composition-id="avatar-explainer-preview"] .sticker-pop {
          position: absolute;
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-atmosphere {
          inset: -12%;
          z-index: 0;
          opacity: 0;
          filter: saturate(1.1);
          animation-duration: ${totalDuration}s;
          animation-timing-function: linear;
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-atmosphere::after {
          content: "";
          position: absolute;
          inset: 0;
          background:
            repeating-linear-gradient(
              118deg,
              rgba(255, 255, 255, 0) 0,
              rgba(255, 255, 255, 0) 86px,
              rgba(255, 255, 255, 0.12) 88px,
              rgba(255, 255, 255, 0) 96px
            );
          mix-blend-mode: screen;
          opacity: 0.34;
          animation: parallax-drift 5.2s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-opening {
          background:
            radial-gradient(circle at 32% 20%, rgba(255, 93, 50, 0.64), rgba(255, 93, 50, 0) 30%),
            conic-gradient(from 210deg at 70% 46%, rgba(255, 240, 210, 0.24), rgba(255, 93, 50, 0.08), rgba(18, 186, 177, 0.24), rgba(255, 240, 210, 0.24)),
            #11181d;
          animation-name: atmosphere-opening-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-texture {
          background:
            radial-gradient(circle at 18% 58%, rgba(255, 249, 239, 0.34), rgba(255, 249, 239, 0) 34%),
            linear-gradient(145deg, rgba(245, 214, 170, 0.42), rgba(18, 186, 177, 0.26) 48%, rgba(10, 13, 16, 0.82)),
            #10191f;
          animation-name: atmosphere-texture-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-proof {
          background:
            radial-gradient(circle at 78% 18%, rgba(18, 186, 177, 0.52), rgba(18, 186, 177, 0) 30%),
            linear-gradient(165deg, rgba(255, 93, 50, 0.2), rgba(10, 13, 16, 0.88) 58%),
            #0d1418;
          animation-name: atmosphere-proof-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-compare {
          background:
            linear-gradient(90deg, rgba(255, 249, 239, 0.2), rgba(255, 93, 50, 0.34) 48%, rgba(18, 186, 177, 0.3)),
            radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0) 28%),
            #10191f;
          animation-name: atmosphere-compare-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-routine {
          background:
            radial-gradient(circle at 20% 20%, rgba(18, 186, 177, 0.36), rgba(18, 186, 177, 0) 28%),
            radial-gradient(circle at 82% 74%, rgba(255, 93, 50, 0.38), rgba(255, 93, 50, 0) 30%),
            linear-gradient(180deg, #0d1418, #15252a);
          animation-name: atmosphere-routine-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .atmosphere-save {
          background:
            radial-gradient(circle at 40% 30%, rgba(255, 205, 120, 0.56), rgba(255, 205, 120, 0) 34%),
            radial-gradient(circle at 82% 36%, rgba(255, 93, 50, 0.54), rgba(255, 93, 50, 0) 28%),
            linear-gradient(160deg, #20120c, #10212b 70%);
          animation-name: atmosphere-save-cycle;
        }

        [data-composition-id="avatar-explainer-preview"] .cut-flash {
          inset: 0;
          z-index: 11;
          background: #fff9ef;
          opacity: 0;
          mix-blend-mode: screen;
          animation: cut-flash ${totalDuration}s steps(1, end) infinite both;
        }

        [data-composition-id="avatar-explainer-preview"] .lens-sweep {
          inset: -8% -40%;
          z-index: 8;
          background: linear-gradient(105deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0) 60%);
          opacity: 0;
          transform: translateX(-48%) rotate(2deg);
          animation: lens-sweep ${totalDuration}s cubic-bezier(.2,.72,.2,1) infinite both;
        }

        [data-composition-id="avatar-explainer-preview"] .impact-burst {
          z-index: 9;
          width: 300px;
          height: 300px;
          border-radius: 999px;
          border: 4px solid rgba(255, 249, 239, 0.78);
          box-shadow: 0 0 0 18px rgba(255, 93, 50, 0.16), 0 0 64px rgba(255, 93, 50, 0.42);
          opacity: 0;
          transform: scale(0.2);
          animation-duration: ${totalDuration}s;
          animation-timing-function: cubic-bezier(.2,.92,.2,1.08);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .burst-hook {
          right: 36px;
          top: 330px;
          animation-name: impact-burst-hook;
        }

        [data-composition-id="avatar-explainer-preview"] .burst-proof {
          left: 390px;
          top: 510px;
          animation-name: impact-burst-proof;
        }

        [data-composition-id="avatar-explainer-preview"] .sticker-pop {
          z-index: 10;
          padding: 16px 22px;
          border-radius: 999px;
          background: #fff9ef;
          color: #11181d;
          font-size: 28px;
          font-weight: 1000;
          letter-spacing: -0.02em;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.24);
          opacity: 0;
          transform: translateY(18px) rotate(-4deg) scale(0.78);
          animation-duration: ${totalDuration}s;
          animation-timing-function: cubic-bezier(.2,.92,.2,1.08);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .sticker-hook {
          right: 52px;
          top: 380px;
          background: #ff5d32;
          color: #fff9ef;
          animation-name: sticker-hook-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .sticker-texture {
          left: 66px;
          bottom: 430px;
          animation-name: sticker-texture-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .sticker-proof {
          right: 78px;
          top: 640px;
          background: #12bab1;
          color: #071014;
          animation-name: sticker-proof-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .sticker-save {
          left: 66px;
          top: 580px;
          background: #ffbd4f;
          color: #11181d;
          animation-name: sticker-save-pop;
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel,
        [data-composition-id="avatar-explainer-preview"] .signal-typewriter-burst,
        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom,
        [data-composition-id="avatar-explainer-preview"] .signal-focus-ring,
        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar {
          position: absolute;
          z-index: 16;
          pointer-events: none;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel {
          top: 82px;
          right: 44px;
          width: 460px;
          padding: 20px 22px;
          border-radius: 30px;
          background: rgba(8, 12, 16, 0.74);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 26px 58px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(16px);
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel span,
        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel strong,
        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel p {
          display: block;
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel span {
          color: #ffbd4f;
          font-size: 20px;
          font-weight: 1000;
          letter-spacing: 0.04em;
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel strong {
          margin-top: 8px;
          color: #fff9ef;
          font-size: 32px;
          line-height: 1.18;
          font-weight: 1000;
          letter-spacing: -0.04em;
        }

        [data-composition-id="avatar-explainer-preview"] .imported-creative-signal-panel p {
          margin: 10px 0 0;
          color: rgba(255, 249, 239, 0.76);
          font-size: 19px;
          line-height: 1.5;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-motion-chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-motion-chip {
          padding: 7px 10px;
          border-radius: 999px;
          background: rgba(255, 93, 50, 0.18);
          color: #fff9ef;
          font-size: 17px;
          font-weight: 900;
          border: 1px solid rgba(255, 93, 50, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-typewriter-burst {
          left: 54px;
          top: 268px;
          max-width: 560px;
          padding: 15px 20px;
          border-radius: 999px;
          background: rgba(255, 249, 239, 0.94);
          color: #11181d;
          font-size: 31px;
          font-weight: 1000;
          letter-spacing: -0.03em;
          box-shadow: 0 24px 52px rgba(0, 0, 0, 0.28);
          overflow: hidden;
          white-space: nowrap;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom {
          left: 70px;
          top: 660px;
          width: 410px;
          height: 300px;
          border-radius: 38px;
          border: 5px solid rgba(255, 249, 239, 0.86);
          box-shadow:
            0 0 0 16px rgba(255, 93, 50, 0.17),
            0 28px 66px rgba(0, 0, 0, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background:
            radial-gradient(circle at 28% 28%, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0) 26%),
            linear-gradient(135deg, rgba(255, 93, 50, 0.28), rgba(18, 186, 177, 0.2));
          mix-blend-mode: screen;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-material-zoom span,
        [data-composition-id="avatar-explainer-preview"] .signal-focus-ring span,
        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar span {
          position: absolute;
          left: 18px;
          bottom: 18px;
          padding: 9px 13px;
          border-radius: 999px;
          background: rgba(8, 12, 16, 0.78);
          color: #fff9ef;
          font-size: 19px;
          font-weight: 1000;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-focus-ring {
          right: 112px;
          top: 826px;
          width: 300px;
          height: 300px;
          border-radius: 999px;
          border: 7px solid #ff5d32;
          box-shadow:
            0 0 0 18px rgba(255, 93, 50, 0.16),
            0 0 70px rgba(255, 93, 50, 0.5),
            inset 0 0 0 2px rgba(255, 249, 239, 0.7);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar {
          left: 52px;
          right: 52px;
          bottom: 176px;
          height: 34px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.14);
        }

        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar span {
          left: 16px;
          bottom: 50%;
          transform: translateY(50%);
          z-index: 1;
          padding: 4px 10px;
          background: rgba(8, 12, 16, 0.72);
          font-size: 15px;
        }

        [data-composition-id="avatar-explainer-preview"] .signal-rhythm-bar i {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
          transform: scaleX(0);
          transform-origin: left center;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .imported-creative-signal-panel,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-motion-chip-row,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-motion-chip,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .sticker-pop,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .guide-bubble,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .annotation-pin,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .truth-bound-callout,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .effect-anchor,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .material-progress,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .floating-note,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .consumer-tags,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .hero-copy-card,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .texture-card,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .handheld-copy,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .storyboard-grid,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .kinetic-ruler,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .macro-scan-band,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .macro-focus-orbit,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .sketch-proof-path,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .save-actions,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .summary-actions,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-material-zoom span,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-focus-ring span,
        [data-composition-id="avatar-explainer-preview"] .single-focus-cleanup .signal-rhythm-bar span {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .grid-bg {
          opacity: 0.14;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .speed-lines {
          opacity: 0.1;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .hero-shot,
        [data-composition-id="avatar-explainer-preview"] .single-focus-template .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .single-focus-template .handheld-shot {
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          border: 0 !important;
          border-radius: 0 !important;
          padding: 0 !important;
          object-fit: cover !important;
          background: #0a0d10 !important;
          box-shadow: none !important;
          filter: saturate(1.06) contrast(1.02);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .hero-shot {
          inset: auto !important;
          left: 46px !important;
          right: auto !important;
          top: 178px !important;
          bottom: auto !important;
          width: calc(100% - 92px) !important;
          height: 1160px !important;
          padding: 0 !important;
          border: 1px solid rgba(255, 249, 239, 0.18) !important;
          border-radius: 64px !important;
          object-fit: contain !important;
          object-position: center center !important;
          background: linear-gradient(145deg, rgba(255, 249, 239, 0.16), rgba(17, 24, 29, 0.72)) !important;
          box-shadow: 0 38px 92px rgba(0, 0, 0, 0.3) !important;
          transform: none !important;
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .camera-push,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system .parallax-drift {
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .compare-material,
        [data-composition-id="avatar-explainer-preview"] .single-focus-template .consumer-phone,
        [data-composition-id="avatar-explainer-preview"] .single-focus-template .save-card {
          left: 0 !important;
          right: 0 !important;
          top: 0 !important;
          bottom: 0 !important;
          width: 100% !important;
          height: 100% !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-caption {
          left: 56px;
          right: 56px;
          top: auto;
          bottom: 214px;
          width: auto;
          max-width: none;
          padding: 20px 24px;
          border-radius: 26px;
          background: rgba(8, 12, 16, 0.78);
          color: #fff9ef;
          font-size: 36px;
          line-height: 1.18;
          white-space: normal;
          box-shadow: 0 22px 52px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(14px);
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .signal-typewriter-burst {
          left: 56px;
          right: 56px;
          top: auto;
          bottom: 336px;
          max-width: none;
          width: auto;
          border-radius: 26px;
          white-space: normal;
          font-size: 34px;
          background: rgba(255, 249, 239, 0.9);
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .signal-material-zoom {
          left: 42px;
          right: 42px;
          top: 240px;
          width: auto;
          height: 760px;
          border-radius: 42px;
          border-color: rgba(255, 249, 239, 0.72);
          box-shadow: 0 0 0 1px rgba(255, 93, 50, 0.3), 0 30px 70px rgba(0, 0, 0, 0.3);
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .focus-ring-no-label {
          right: 132px;
          top: 620px;
          width: 260px;
          height: 260px;
          border-width: 8px;
          border-color: rgba(255, 93, 50, 0.92);
          box-shadow: 0 0 0 14px rgba(255, 93, 50, 0.12), 0 0 56px rgba(255, 93, 50, 0.44);
        }

        [data-composition-id="avatar-explainer-preview"] .single-focus-template .signal-rhythm-bar {
          left: 56px;
          right: 240px;
          bottom: 150px;
          height: 8px;
          opacity: 0.72;
          border: 0;
        }

        [data-composition-id="avatar-explainer-preview"] .v2-scene {
          position: absolute;
          inset: 0;
          padding: 58px 46px 150px;
          opacity: 0;
          transform: scale(1.04);
          animation-duration: ${totalDuration}s;
          animation-timing-function: linear;
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .typewriter-line {
          position: absolute;
          left: 58px;
          right: 58px;
          top: 78px;
          z-index: 11;
          display: inline-flex;
          align-items: center;
          width: fit-content;
          max-width: calc(100% - 116px);
          overflow: hidden;
          white-space: nowrap;
          color: #fff9ef;
          font-size: 42px;
          font-weight: 1000;
          letter-spacing: -0.04em;
          line-height: 1.08;
          text-shadow: 0 8px 28px rgba(0, 0, 0, 0.58);
          opacity: 0;
          clip-path: inset(0 100% 0 0);
          animation-duration: ${totalDuration}s;
          animation-timing-function: steps(18, end);
          animation-fill-mode: both;
          animation-iteration-count: infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .typing-opening { animation-name: typewriter-opening; }
        [data-composition-id="avatar-explainer-preview"] .typing-texture { animation-name: typewriter-texture; }
        [data-composition-id="avatar-explainer-preview"] .typing-proof { animation-name: typewriter-proof; }
        [data-composition-id="avatar-explainer-preview"] .typing-compare { animation-name: typewriter-compare; }
        [data-composition-id="avatar-explainer-preview"] .typing-routine { animation-name: typewriter-routine; }
        [data-composition-id="avatar-explainer-preview"] .typing-save { animation-name: typewriter-save; }

        [data-composition-id="avatar-explainer-preview"] .typing-cursor {
          display: inline-block;
          width: 4px;
          height: 1.05em;
          margin-left: 10px;
          border-radius: 999px;
          background: #ffbd4f;
          box-shadow: 0 0 22px rgba(255, 189, 79, 0.78);
          animation: cursor-blink 0.68s steps(1, end) infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .material-progress {
          position: absolute;
          left: 86px;
          right: 340px;
          bottom: 188px;
          z-index: 11;
          height: 8px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.2);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .material-progress span {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
          transform-origin: left center;
          animation: material-progress-pulse 2.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .focus-zoom-window {
          position: absolute;
          right: 58px;
          bottom: 360px;
          z-index: 10;
          width: 270px;
          height: 198px;
          border: 4px solid rgba(255, 249, 239, 0.92);
          border-radius: 28px;
          background-position: 50% 52%;
          background-size: 210%;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.34), inset 0 0 0 1px rgba(255, 255, 255, 0.28);
          animation: focus-zoom-pop 2.6s cubic-bezier(.2, .92, .2, 1.08) infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .handheld-zoom {
          right: 70px;
          bottom: 420px;
          background-position: 60% 38%;
        }

        [data-composition-id="avatar-explainer-preview"] .annotation-pin {
          position: absolute;
          z-index: 12;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #11181d;
          font-size: 19px;
          font-weight: 1000;
          opacity: 0.96;
        }

        [data-composition-id="avatar-explainer-preview"] .annotation-pin::before {
          content: "";
          width: 18px;
          height: 18px;
          border-radius: 999px;
          background: #ff5d32;
          box-shadow: 0 0 0 10px rgba(255, 93, 50, 0.2), 0 0 30px rgba(255, 93, 50, 0.52);
          animation: pin-pulse 1.1s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .annotation-pin span {
          border-radius: 999px;
          padding: 10px 14px;
          background: rgba(255, 249, 239, 0.94);
          box-shadow: 0 16px 34px rgba(0, 0, 0, 0.24);
        }

        [data-composition-id="avatar-explainer-preview"] .pin-opening { right: 116px; top: 328px; }
        [data-composition-id="avatar-explainer-preview"] .pin-texture { left: 120px; top: 390px; }
        [data-composition-id="avatar-explainer-preview"] .pin-proof { left: 132px; top: 470px; }
        [data-composition-id="avatar-explainer-preview"] .pin-compare { left: 465px; top: 440px; }
        [data-composition-id="avatar-explainer-preview"] .pin-routine { right: 150px; top: 420px; }
        [data-composition-id="avatar-explainer-preview"] .pin-save { left: 104px; top: 468px; }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout {
          position: absolute;
          z-index: 13;
          max-width: 386px;
          padding: 15px 18px 17px;
          border-radius: 24px;
          color: #11181d;
          background:
            linear-gradient(135deg, rgba(255, 249, 239, 0.97), rgba(255, 249, 239, 0.88)),
            radial-gradient(circle at 8% 10%, rgba(255, 93, 50, 0.18), rgba(255, 93, 50, 0));
          border: 2px solid rgba(255, 93, 50, 0.28);
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(255, 255, 255, 0.36) inset;
          transform-origin: left center;
          animation: truth-callout-in 1.2s cubic-bezier(.18,.84,.22,1) both, truth-callout-breathe 2.4s ease-in-out 1.2s infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout::after {
          content: "";
          position: absolute;
          width: 92px;
          height: 3px;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff5d32, rgba(255, 189, 79, 0));
          box-shadow: 0 0 22px rgba(255, 93, 50, 0.44);
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout span {
          display: inline-flex;
          width: fit-content;
          margin-bottom: 7px;
          border-radius: 999px;
          padding: 6px 10px;
          background: rgba(255, 93, 50, 0.12);
          color: #ff5d32;
          font-size: 18px;
          line-height: 1;
          font-weight: 1000;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout strong,
        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout b {
          display: block;
          color: #11181d;
          font-size: 27px;
          line-height: 1.14;
          font-weight: 1000;
          letter-spacing: -0.03em;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout b {
          margin-top: 4px;
          color: #0e8c82;
          font-size: 23px;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout i {
          display: block;
          width: 100%;
          height: 4px;
          margin: 9px 0 8px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(17, 24, 29, 0.1);
        }

        [data-composition-id="avatar-explainer-preview"] .truth-bound-callout i::after {
          content: "";
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff5d32, #ffbd4f, #12bab1);
          transform-origin: left center;
          animation: semantic-bridge-line 1.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .effect-anchor {
          position: absolute;
          z-index: 11;
          width: 86px;
          height: 86px;
          border-radius: 999px;
          border: 4px solid rgba(255, 249, 239, 0.92);
          background: rgba(255, 93, 50, 0.12);
          box-shadow: 0 0 0 12px rgba(255, 93, 50, 0.18), 0 0 52px rgba(255, 93, 50, 0.48);
          animation: effect-anchor-pulse 1.05s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .effect-anchor::before,
        [data-composition-id="avatar-explainer-preview"] .effect-anchor::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 118px;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 249, 239, 0.92);
          transform: translate(-50%, -50%);
        }

        [data-composition-id="avatar-explainer-preview"] .effect-anchor::after {
          width: 4px;
          height: 118px;
        }

        [data-composition-id="avatar-explainer-preview"] .effect-anchor span {
          position: absolute;
          left: 50%;
          top: 94px;
          max-width: 238px;
          min-width: 132px;
          transform: translateX(-50%);
          border-radius: 999px;
          padding: 9px 13px;
          color: #11181d;
          background: rgba(255, 249, 239, 0.95);
          box-shadow: 0 14px 30px rgba(0, 0, 0, 0.22);
          font-size: 19px;
          line-height: 1.12;
          font-weight: 1000;
          text-align: center;
        }

        [data-composition-id="avatar-explainer-preview"] .problem-benefit-bridge { left: 80px; bottom: 572px; }
        [data-composition-id="avatar-explainer-preview"] .problem-benefit-bridge::after { right: -74px; bottom: 28px; transform: rotate(-8deg); }
        [data-composition-id="avatar-explainer-preview"] .texture-truth-callout { left: 86px; bottom: 526px; }
        [data-composition-id="avatar-explainer-preview"] .texture-truth-callout::after { right: -78px; top: 42px; transform: rotate(-18deg); }
        [data-composition-id="avatar-explainer-preview"] .proof-anchor-callout { right: 82px; top: 690px; }
        [data-composition-id="avatar-explainer-preview"] .proof-anchor-callout::after { left: -80px; top: 40px; transform: rotate(180deg); }
        [data-composition-id="avatar-explainer-preview"] .compare-difference-callout { left: 342px; bottom: 344px; }
        [data-composition-id="avatar-explainer-preview"] .compare-difference-callout::after { right: -82px; top: 50px; transform: rotate(-9deg); }
        [data-composition-id="avatar-explainer-preview"] .scenario-step-callout { left: 90px; bottom: 360px; }
        [data-composition-id="avatar-explainer-preview"] .scenario-step-callout::after { right: -76px; top: 46px; transform: rotate(-16deg); }
        [data-composition-id="avatar-explainer-preview"] .cta-reason-callout { right: 84px; top: 622px; }
        [data-composition-id="avatar-explainer-preview"] .cta-reason-callout::after { left: -76px; top: 46px; transform: rotate(180deg); }

        [data-composition-id="avatar-explainer-preview"] .anchor-opening { right: 236px; top: 438px; }
        [data-composition-id="avatar-explainer-preview"] .anchor-texture { right: 188px; top: 392px; }
        [data-composition-id="avatar-explainer-preview"] .anchor-proof { left: 532px; top: 420px; }
        [data-composition-id="avatar-explainer-preview"] .anchor-compare { left: 510px; top: 472px; }
        [data-composition-id="avatar-explainer-preview"] .anchor-routine { right: 178px; top: 738px; }
        [data-composition-id="avatar-explainer-preview"] .anchor-save { right: 214px; top: 378px; }

        [data-composition-id="avatar-explainer-preview"] .kinetic-ruler {
          position: absolute;
          left: 88px;
          right: 88px;
          bottom: 430px;
          z-index: 10;
          height: 120px;
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .ruler-track {
          position: absolute;
          left: 0;
          right: 0;
          top: 44px;
          height: 44px;
          overflow: hidden;
          border-radius: 999px;
          border: 3px solid rgba(255, 249, 239, 0.72);
          background:
            repeating-linear-gradient(90deg, rgba(255,255,255,0.9) 0 2px, rgba(255,255,255,0) 2px 28px),
            rgba(17, 24, 29, 0.58);
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.34);
        }

        [data-composition-id="avatar-explainer-preview"] .ruler-track span {
          display: block;
          width: 100%;
          height: 100%;
          transform-origin: left center;
          background: linear-gradient(90deg, rgba(255, 93, 50, 0.38), #ff5d32);
          animation: ruler-fill 2.6s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .ruler-handle {
          position: absolute;
          left: 12%;
          top: 30px;
          width: 36px;
          height: 72px;
          border-radius: 999px;
          border: 4px solid #fff9ef;
          background: rgba(255, 93, 50, 0.86);
          box-shadow: 0 0 36px rgba(255, 93, 50, 0.58);
          animation: ruler-handle-move 2.6s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .ruler-label {
          position: absolute;
          top: 0;
          font-size: 28px;
          line-height: 1;
          text-shadow: 0 8px 22px rgba(0, 0, 0, 0.5);
        }

        [data-composition-id="avatar-explainer-preview"] .ruler-label-a { left: 12%; }
        [data-composition-id="avatar-explainer-preview"] .ruler-label-b { left: 52%; }
        [data-composition-id="avatar-explainer-preview"] .ruler-label-c { right: 0; color: #ffbd4f; }

        [data-composition-id="avatar-explainer-preview"] .macro-scan-band {
          position: absolute;
          left: 90px;
          right: 90px;
          top: 240px;
          z-index: 9;
          height: 18px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), rgba(18, 186, 177, 0.96), rgba(255, 255, 255, 0));
          box-shadow: 0 0 48px rgba(18, 186, 177, 0.72);
          animation: macro-scan-pass 2.2s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .macro-focus-orbit {
          position: absolute;
          right: 130px;
          top: 360px;
          z-index: 9;
          width: 280px;
          height: 280px;
          border-radius: 999px;
          border: 3px dashed rgba(255, 249, 239, 0.86);
          box-shadow: inset 0 0 48px rgba(255, 255, 255, 0.16), 0 20px 52px rgba(0, 0, 0, 0.28);
          animation: macro-orbit 3s linear infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .sketch-proof-path {
          position: absolute;
          inset: 0;
          z-index: 9;
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .sketch-line {
          position: absolute;
          height: 5px;
          border-radius: 999px;
          background: #ffbd4f;
          box-shadow: 0 0 28px rgba(255, 189, 79, 0.5);
          transform-origin: left center;
          animation: sketch-line-draw 1.8s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .sketch-line-a {
          left: 152px;
          top: 424px;
          width: 410px;
          transform: rotate(-10deg);
        }

        [data-composition-id="avatar-explainer-preview"] .sketch-line-b {
          left: 418px;
          top: 688px;
          width: 330px;
          transform: rotate(12deg);
          animation-delay: 0.22s;
        }

        [data-composition-id="avatar-explainer-preview"] .proof-dot {
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 999px;
          background: #ff5d32;
          box-shadow: 0 0 0 12px rgba(255, 93, 50, 0.22), 0 0 34px rgba(255, 93, 50, 0.48);
          animation: proof-dot-pulse 1s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .proof-dot-a { left: 146px; top: 412px; }
        [data-composition-id="avatar-explainer-preview"] .proof-dot-b { left: 550px; top: 346px; animation-delay: 0.16s; }
        [data-composition-id="avatar-explainer-preview"] .proof-dot-c { left: 730px; top: 760px; animation-delay: 0.32s; }

        [data-composition-id="avatar-explainer-preview"] .swipe-reveal-divider {
          position: absolute;
          left: 50%;
          top: 40px;
          bottom: 40px;
          z-index: 9;
          width: 6px;
          border-radius: 999px;
          background: rgba(255, 249, 239, 0.92);
          box-shadow: 0 0 38px rgba(255, 255, 255, 0.56);
          animation: swipe-divider 2.7s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .swipe-reveal-divider span {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 58px;
          height: 58px;
          border-radius: 999px;
          background: #ff5d32;
          transform: translate(-50%, -50%);
          box-shadow: 0 18px 36px rgba(255, 93, 50, 0.42);
        }

        [data-composition-id="avatar-explainer-preview"] .flow-scroll-path {
          position: absolute;
          right: 116px;
          top: 690px;
          z-index: 9;
          width: 210px;
          height: 450px;
        }

        [data-composition-id="avatar-explainer-preview"] .flow-scroll-path i {
          position: absolute;
          left: 50%;
          top: 24px;
          bottom: 24px;
          width: 5px;
          border-radius: 999px;
          background: linear-gradient(180deg, #12bab1, #ffbd4f, #ff5d32);
          transform: translateX(-50%);
          animation: flow-line-glow 2.5s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .flow-node {
          position: absolute;
          left: 50%;
          z-index: 1;
          display: grid;
          place-items: center;
          width: 58px;
          height: 58px;
          border-radius: 18px;
          background: rgba(255, 249, 239, 0.94);
          color: #11181d;
          font-size: 26px;
          font-weight: 1000;
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.24);
          animation: flow-node-step 2.4s ease-in-out infinite;
        }

        [data-composition-id="avatar-explainer-preview"] .flow-node-a { top: 20px; transform: translateX(-50%); }
        [data-composition-id="avatar-explainer-preview"] .flow-node-b { top: 190px; transform: translateX(-50%); animation-delay: 0.28s; }
        [data-composition-id="avatar-explainer-preview"] .flow-node-c { top: 360px; transform: translateX(-50%); animation-delay: 0.56s; }

        [data-composition-id="avatar-explainer-preview"] .receipt-burst {
          position: absolute;
          right: 128px;
          top: 370px;
          z-index: 10;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          animation: receipt-burst-pop 2.2s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-burst span {
          position: absolute;
          width: 18px;
          height: 70px;
          border-radius: 999px;
          background: #ffbd4f;
          transform-origin: 50% 130px;
          box-shadow: 0 0 30px rgba(255, 189, 79, 0.52);
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-burst span:nth-child(1) { left: 120px; top: 10px; transform: rotate(-38deg); }
        [data-composition-id="avatar-explainer-preview"] .receipt-burst span:nth-child(2) { left: 120px; top: 10px; transform: rotate(0deg); }
        [data-composition-id="avatar-explainer-preview"] .receipt-burst span:nth-child(3) { left: 120px; top: 10px; transform: rotate(38deg); }

        [data-composition-id="avatar-explainer-preview"] .receipt-burst b {
          position: absolute;
          left: 50%;
          top: 50%;
          display: grid;
          place-items: center;
          width: 96px;
          height: 96px;
          border-radius: 32px;
          background: #12bab1;
          color: #071014;
          font-size: 54px;
          transform: translate(-50%, -50%) rotate(-8deg);
          box-shadow: 0 22px 44px rgba(18, 186, 177, 0.34);
        }

        ${buildSceneVisibilityCss(totalDuration)}
        ${buildTypewriterCueCss(totalDuration)}

        [data-composition-id="avatar-explainer-preview"] .creator-frame,
        [data-composition-id="avatar-explainer-preview"] .scan-panel,
        [data-composition-id="avatar-explainer-preview"] .compiler-console,
        [data-composition-id="avatar-explainer-preview"] .phone-shell,
        [data-composition-id="avatar-explainer-preview"] .receipt-card {
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 250, 241, 0.94);
          color: #11181d;
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.26);
        }

        [data-composition-id="avatar-explainer-preview"] .creator-frame {
          position: relative;
          margin-top: 78px;
          min-height: 600px;
          border-radius: 34px;
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .browser-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 26px;
          border-bottom: 1px solid rgba(17, 24, 29, 0.1);
          background: #fff7eb;
        }

        [data-composition-id="avatar-explainer-preview"] .browser-bar span {
          width: 14px;
          height: 14px;
          border-radius: 999px;
          background: #ff5d32;
        }

        [data-composition-id="avatar-explainer-preview"] .browser-bar span:nth-child(2) {
          background: #ffbd4f;
        }

        [data-composition-id="avatar-explainer-preview"] .browser-bar span:nth-child(3) {
          background: #12bab1;
        }

        [data-composition-id="avatar-explainer-preview"] .browser-bar strong {
          margin-left: 12px;
          font-size: 22px;
        }

        [data-composition-id="avatar-explainer-preview"] .source-stack {
          display: grid;
          gap: 22px;
          padding: 36px;
        }

        [data-composition-id="avatar-explainer-preview"] .source-stack article,
        [data-composition-id="avatar-explainer-preview"] .gallery-card,
        [data-composition-id="avatar-explainer-preview"] .story-card,
        [data-composition-id="avatar-explainer-preview"] .phone-shell article {
          border: 1px solid rgba(17, 24, 29, 0.1);
          border-radius: 24px;
          background: #ffffff;
          padding: 24px;
        }

        [data-composition-id="avatar-explainer-preview"] small,
        [data-composition-id="avatar-explainer-preview"] span {
          font-size: 20px;
        }

        [data-composition-id="avatar-explainer-preview"] .source-stack small,
        [data-composition-id="avatar-explainer-preview"] .gallery-label,
        [data-composition-id="avatar-explainer-preview"] .story-card span,
        [data-composition-id="avatar-explainer-preview"] .phone-shell span,
        [data-composition-id="avatar-explainer-preview"] .receipt-card span,
        [data-composition-id="avatar-explainer-preview"] .scan-panel p {
          color: #ff5d32;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] strong {
          display: block;
          font-size: 38px;
          line-height: 1.16;
        }

        [data-composition-id="avatar-explainer-preview"] p {
          margin: 0;
          font-size: 25px;
          line-height: 1.46;
        }

        [data-composition-id="avatar-explainer-preview"] h1,
        [data-composition-id="avatar-explainer-preview"] h2 {
          margin: 0;
          font-weight: 900;
          line-height: 1.05;
        }

        [data-composition-id="avatar-explainer-preview"] h1 {
          position: absolute;
          left: 64px;
          right: 64px;
          bottom: 292px;
          font-size: 76px;
          text-shadow: 0 6px 22px rgba(0, 0, 0, 0.36);
        }

        [data-composition-id="avatar-explainer-preview"] .scene-caption {
          position: absolute;
          left: 64px;
          right: 320px;
          bottom: 232px;
          color: rgba(255, 249, 239, 0.82);
        }

        [data-composition-id="avatar-explainer-preview"] .cursor-proof {
          position: absolute;
          right: 44px;
          bottom: 44px;
          padding: 18px 28px;
          border-radius: 999px;
          background: #ff5d32;
          color: #fff9ef;
          font-size: 28px;
          font-weight: 900;
          box-shadow: 0 18px 36px rgba(255, 93, 50, 0.34);
          animation: cursor-pop 1.4s ease both 0.4s;
        }

        [data-composition-id="avatar-explainer-preview"] .scan-panel {
          position: relative;
          margin-top: 84px;
          padding: 42px;
          border-radius: 34px;
          min-height: 680px;
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .scan-line {
          position: absolute;
          left: 0;
          right: 0;
          top: 20%;
          height: 8px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), #12bab1, rgba(18, 186, 177, 0));
          box-shadow: 0 0 32px rgba(18, 186, 177, 0.8);
          animation: scan-pass 4.5s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .scan-panel h2 {
          max-width: 780px;
          margin-top: 20px;
          font-size: 70px;
        }

        [data-composition-id="avatar-explainer-preview"] .chip-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-top: 38px;
        }

        [data-composition-id="avatar-explainer-preview"] .chip-grid span,
        [data-composition-id="avatar-explainer-preview"] .summary-actions span {
          min-height: 68px;
          border-radius: 18px;
          background: #10191f;
          color: #fff9ef;
          display: flex;
          align-items: center;
          padding: 14px 18px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-side {
          position: absolute;
          right: 70px;
          bottom: 260px;
          display: grid;
          gap: 16px;
        }

        [data-composition-id="avatar-explainer-preview"] .truth-side span {
          min-width: 142px;
          border-radius: 999px;
          background: rgba(18, 186, 177, 0.92);
          padding: 14px 20px;
          text-align: center;
          font-weight: 900;
          color: #071014;
        }

        [data-composition-id="avatar-explainer-preview"] .compiler-console {
          margin-top: 180px;
          border-radius: 30px;
          padding: 42px;
          background: #10191f;
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .compiler-console span {
          color: #12bab1;
          font-family: "Cascadia Code", "Consolas", monospace;
        }

        [data-composition-id="avatar-explainer-preview"] .compiler-console strong {
          margin-top: 24px;
          padding: 22px 26px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.1);
        }

        [data-composition-id="avatar-explainer-preview"] .compiler-console p {
          margin-top: 30px;
          color: rgba(255, 249, 239, 0.74);
        }

        [data-composition-id="avatar-explainer-preview"] .pipeline {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .pipeline span {
          padding: 16px 22px;
          border-radius: 999px;
          background: #ff5d32;
          color: #fff9ef;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .pipeline i {
          width: 68px;
          height: 4px;
          background: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-gallery header,
        [data-composition-id="avatar-explainer-preview"] .scene-storyboard header {
          margin-top: 80px;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-gallery header span,
        [data-composition-id="avatar-explainer-preview"] .scene-storyboard header span {
          color: #12bab1;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-gallery header strong,
        [data-composition-id="avatar-explainer-preview"] .scene-storyboard header strong {
          margin-top: 12px;
          font-size: 66px;
        }

        [data-composition-id="avatar-explainer-preview"] .gallery-strip {
          display: flex;
          gap: 18px;
          width: max-content;
          margin-top: 34px;
          animation: strip-scroll 6s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .strip-b {
          margin-left: -170px;
          animation-delay: 0.3s;
        }

        [data-composition-id="avatar-explainer-preview"] .gallery-card {
          width: 280px;
          min-height: 320px;
          background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.86), rgba(255, 245, 231, 0.96)),
            radial-gradient(circle at top right, rgba(18, 186, 177, 0.28), rgba(18, 186, 177, 0));
        }

        [data-composition-id="avatar-explainer-preview"] .gallery-card strong {
          margin-top: 28px;
          color: #11181d;
          font-size: 32px;
        }

        [data-composition-id="avatar-explainer-preview"] .gallery-card small,
        [data-composition-id="avatar-explainer-preview"] .story-card small {
          display: block;
          margin-top: 20px;
          color: rgba(17, 24, 29, 0.56);
          font-size: 19px;
          line-height: 1.4;
        }

        [data-composition-id="avatar-explainer-preview"] .storyboard-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
          margin-top: 38px;
          padding-right: 180px;
        }

        [data-composition-id="avatar-explainer-preview"] .story-card {
          min-height: 220px;
          background: #fff8ed;
        }

        [data-composition-id="avatar-explainer-preview"] .story-card strong {
          margin-top: 16px;
          color: #11181d;
          font-size: 28px;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-shell {
          position: absolute;
          left: 80px;
          top: 130px;
          width: 430px;
          min-height: 780px;
          padding: 64px 28px 28px;
          border-radius: 58px;
          background: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-top {
          position: absolute;
          top: 20px;
          left: 50%;
          width: 150px;
          height: 22px;
          border-radius: 999px;
          background: #10191f;
          transform: translateX(-50%);
        }

        [data-composition-id="avatar-explainer-preview"] .phone-shell article + article {
          margin-top: 18px;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-shell strong {
          margin-top: 12px;
          color: #11181d;
          font-size: 34px;
        }

        [data-composition-id="avatar-explainer-preview"] .phone-shell p,
        [data-composition-id="avatar-explainer-preview"] .receipt-card p {
          margin-top: 14px;
          color: rgba(17, 24, 29, 0.62);
          font-size: 22px;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-card {
          position: absolute;
          right: 70px;
          top: 330px;
          width: 420px;
          border-radius: 30px;
          padding: 34px;
        }

        [data-composition-id="avatar-explainer-preview"] .receipt-card strong {
          margin-top: 12px;
          color: #11181d;
          font-size: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-summary {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding-bottom: 240px;
        }

        [data-composition-id="avatar-explainer-preview"] .summary-mark {
          width: 132px;
          height: 132px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 36px;
          background: linear-gradient(135deg, #ff5d32, #12bab1);
          font-size: 54px;
          font-weight: 900;
          box-shadow: 0 26px 48px rgba(0, 0, 0, 0.32);
        }

        [data-composition-id="avatar-explainer-preview"] .scene-summary h2 {
          margin-top: 34px;
          max-width: 820px;
          font-size: 86px;
        }

        [data-composition-id="avatar-explainer-preview"] .scene-summary p {
          margin-top: 24px;
          max-width: 650px;
          color: rgba(255, 249, 239, 0.82);
          font-size: 30px;
        }

        [data-composition-id="avatar-explainer-preview"] .summary-actions {
          display: flex;
          gap: 16px;
          margin-top: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .summary-actions span {
          background: #fff9ef;
          color: #11181d;
          min-height: 58px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-shot,
        [data-composition-id="avatar-explainer-preview"] .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .handheld-shot {
          position: absolute;
          object-fit: cover;
          box-shadow: 0 38px 90px rgba(0, 0, 0, 0.38);
        }

        [data-composition-id="avatar-explainer-preview"] .full-frame-material,
        [data-composition-id="avatar-explainer-preview"] .hero-material-stage {
          z-index: 3;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 44px 110px rgba(0, 0, 0, 0.42);
        }

        [data-composition-id="avatar-explainer-preview"] .image-safe-contain {
          object-fit: contain;
          background:
            radial-gradient(circle at 50% 42%, rgba(255, 249, 239, 0.16), rgba(255, 249, 239, 0) 44%),
            linear-gradient(145deg, rgba(255, 249, 239, 0.1), rgba(17, 24, 29, 0.86));
          padding: 26px;
        }

        [data-composition-id="avatar-explainer-preview"] .camera-push,
        [data-composition-id="avatar-explainer-preview"] .parallax-drift {
          will-change: transform, opacity, filter;
          transform-origin: 50% 52%;
          backface-visibility: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-shot {
          top: 150px;
          left: 54px;
          width: 972px;
          height: 1130px;
          border-radius: 52px;
          transform: rotate(-0.8deg);
          animation: hero-shot-float 3s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .close-shot {
          right: 54px;
          top: 150px;
          bottom: auto;
          width: 972px;
          height: 1130px;
          border-radius: 58px;
          opacity: 0.92;
          transform: rotate(3deg);
          filter: saturate(1.06) contrast(1.02);
        }

        [data-composition-id="avatar-explainer-preview"] .soft-orb {
          position: absolute;
          border-radius: 999px;
          filter: blur(3px);
        }

        [data-composition-id="avatar-explainer-preview"] .orb-a {
          right: 78px;
          top: 110px;
          width: 160px;
          height: 160px;
          background: rgba(255, 93, 50, 0.52);
          animation: orb-pulse 2.4s ease-in-out infinite alternate;
        }

        [data-composition-id="avatar-explainer-preview"] .orb-b {
          left: 46px;
          bottom: 310px;
          width: 110px;
          height: 110px;
          background: rgba(18, 186, 177, 0.44);
          animation: orb-pulse 2.1s ease-in-out infinite alternate-reverse;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-copy-card,
        [data-composition-id="avatar-explainer-preview"] .texture-card,
        [data-composition-id="avatar-explainer-preview"] .handheld-copy,
        [data-composition-id="avatar-explainer-preview"] .save-card {
          position: absolute;
          z-index: 9;
          border: 1px solid rgba(255, 255, 255, 0.22);
          background: rgba(10, 13, 16, 0.82);
          color: #fff9ef;
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(18px);
        }

        [data-composition-id="avatar-explainer-preview"] .minimal-copy-overlay {
          display: grid;
          gap: 6px;
          max-width: 560px;
          min-height: auto;
          overflow: hidden;
        }

        [data-composition-id="avatar-explainer-preview"] .minimal-copy-overlay span {
          font-size: 20px;
        }

        [data-composition-id="avatar-explainer-preview"] .minimal-copy-overlay p {
          display: none;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-copy-card {
          left: 58px;
          right: auto;
          bottom: 272px;
          padding: 18px 22px;
          border-radius: 22px;
          background: linear-gradient(180deg, rgba(9, 12, 15, 0.5), rgba(9, 12, 15, 0.9));
          animation: card-slam-in 0.72s cubic-bezier(.2, .92, .2, 1.08) both 0.12s;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-copy-card span,
        [data-composition-id="avatar-explainer-preview"] .texture-card span,
        [data-composition-id="avatar-explainer-preview"] .handheld-copy span,
        [data-composition-id="avatar-explainer-preview"] .save-card span {
          color: #12bab1;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-copy-card h1,
        [data-composition-id="avatar-explainer-preview"] .save-card h2 {
          position: static;
          margin-top: 4px;
          max-width: 520px;
          font-size: 42px;
          line-height: 1.08;
          text-shadow: none;
        }

        [data-composition-id="avatar-explainer-preview"] .hero-copy-card p,
        [data-composition-id="avatar-explainer-preview"] .save-card p {
          margin-top: 18px;
          color: rgba(255, 249, 239, 0.78);
          font-size: 30px;
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .floating-note {
          position: absolute;
          z-index: 8;
          padding: 18px 28px;
          border-radius: 999px;
          background: #fff9ef;
          color: #11181d;
          font-size: 30px;
          font-weight: 900;
          box-shadow: 0 22px 46px rgba(0, 0, 0, 0.24);
          animation: note-pop 1.2s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .note-a {
          right: 56px;
          top: 420px;
        }

        [data-composition-id="avatar-explainer-preview"] .note-b {
          left: 72px;
          top: 112px;
          animation-delay: 0.32s;
        }

        [data-composition-id="avatar-explainer-preview"] .texture-shot {
          left: 54px;
          top: 150px;
          width: 972px;
          height: 1130px;
          border-radius: 56px;
          animation: texture-kenburns 3.5s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .texture-card {
          left: 58px;
          right: auto;
          top: auto;
          bottom: 272px;
          width: 480px;
          padding: 18px 22px;
          border-radius: 22px;
          background: rgba(10, 13, 16, 0.72);
        }

        [data-composition-id="avatar-explainer-preview"] .texture-card strong {
          margin-top: 4px;
          font-size: 36px;
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .texture-card p {
          margin-top: 18px;
          color: rgba(255, 249, 239, 0.76);
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-tags {
          position: absolute;
          left: 58px;
          right: 390px;
          bottom: 438px;
          z-index: 8;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-tags span {
          background: rgba(255, 249, 239, 0.92);
          color: #11181d;
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.18);
        }

        [data-composition-id="avatar-explainer-preview"] .handheld-shot {
          inset: 150px 54px auto;
          width: calc(100% - 108px);
          height: 1130px;
          border-radius: 58px;
          animation: handheld-pan-in 3.5s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .handheld-copy {
          left: 58px;
          right: auto;
          bottom: 272px;
          width: 560px;
          padding: 18px 22px;
          border-radius: 22px;
          background: rgba(10, 13, 16, 0.72);
        }

        [data-composition-id="avatar-explainer-preview"] .handheld-copy strong {
          margin-top: 4px;
          max-width: 680px;
          font-size: 36px;
          color: #fff9ef;
        }

        [data-composition-id="avatar-explainer-preview"] .handheld-copy p {
          margin-top: 18px;
          color: rgba(255, 249, 239, 0.78);
          font-weight: 800;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-material {
          position: absolute;
          left: 40px;
          right: 40px;
          top: 142px;
          height: 1190px;
          overflow: hidden;
          border-radius: 58px;
          background:
            linear-gradient(90deg, rgba(255, 249, 239, 0.94) 0 49%, rgba(255, 93, 50, 0.18) 49% 51%, rgba(18, 186, 177, 0.9) 51% 100%),
            #fff9ef;
          animation: compare-stage-slide 3.5s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-card {
          position: absolute;
          top: 120px;
          width: 390px;
          min-height: 790px;
          padding: 34px;
          border-radius: 36px;
          border: 1px solid rgba(17, 24, 29, 0.12);
          box-shadow: 0 26px 68px rgba(0, 0, 0, 0.24);
          animation: compare-card-pop 0.86s cubic-bezier(.2, .92, .2, 1.08) both;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-muted {
          left: 46px;
          background: rgba(255, 249, 239, 0.9);
          color: #11181d;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-good {
          right: 46px;
          background: linear-gradient(160deg, #12bab1, #fff9ef 62%);
          color: #11181d;
          animation-delay: 0.16s;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-card span {
          color: #ff5d32;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .compare-card strong {
          margin-top: 28px;
          padding: 18px 20px;
          border-radius: 22px;
          background: rgba(17, 24, 29, 0.08);
          font-size: 42px;
        }

        [data-composition-id="avatar-explainer-preview"] .vs-stroke {
          position: absolute;
          left: 50%;
          top: 500px;
          z-index: 8;
          color: #ff5d32;
          font-size: 108px;
          font-weight: 1000;
          text-shadow: 0 18px 32px rgba(0, 0, 0, 0.28);
          transform: translate(-50%, -50%) rotate(-12deg);
          animation: vs-scratch 0.9s ease both 0.28s;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-phone {
          left: 82px;
          top: 132px;
          width: 620px;
          min-height: 1100px;
          border-radius: 74px;
          transform: rotate(-1.6deg);
          animation: phone-scroll-stage 4s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-story {
          position: absolute;
          right: 74px;
          top: 330px;
          width: 290px;
          grid-template-columns: 1fr;
          padding-right: 0;
          z-index: 8;
          opacity: 0.86;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-story .story-card {
          min-height: 96px;
          padding: 14px 16px;
          background: rgba(255, 249, 239, 0.82);
          backdrop-filter: blur(16px);
          animation: note-pop 0.8s ease both;
        }

        [data-composition-id="avatar-explainer-preview"] .consumer-story .story-card strong {
          font-size: 21px;
          line-height: 1.18;
        }

        [data-composition-id="avatar-explainer-preview"] .save-card {
          left: 58px;
          right: auto;
          top: auto;
          bottom: 272px;
          width: 560px;
          padding: 18px 22px;
          border-radius: 22px;
          background: rgba(10, 13, 16, 0.74);
        }

        [data-composition-id="avatar-explainer-preview"] .save-actions {
          position: absolute;
          left: 56px;
          right: 390px;
          bottom: 438px;
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
        }

        [data-composition-id="avatar-explainer-preview"] .save-actions span {
          border-radius: 999px;
          background: #fff9ef;
          color: #11181d;
          padding: 16px 20px;
          font-weight: 900;
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.2);
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character {
          position: absolute;
          right: -22px;
          bottom: 82px;
          z-index: 12;
          width: 292px;
          opacity: 0;
          filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.38));
          transform-origin: 62% 92%;
          animation-duration: ${totalDuration}s;
          animation-timing-function: ease;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-enter {
          animation-name: guide-pose-enter;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-talk {
          animation-name: guide-pose-talk;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-emphasize {
          animation-name: guide-pose-emphasize;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-pause {
          animation-name: guide-pose-pause;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-character-close {
          animation-name: guide-pose-close;
        }

        [data-composition-id="avatar-explainer-preview"] .guide-bubble {
          position: absolute;
          right: 206px;
          bottom: 356px;
          z-index: 13;
          max-width: 220px;
          padding: 13px 18px;
          border-radius: 24px 24px 6px 24px;
          background: rgba(255, 249, 239, 0.96);
          color: #11181d;
          font-size: 21px;
          font-weight: 900;
          box-shadow: 0 20px 46px rgba(0, 0, 0, 0.28);
          opacity: 0;
          transform-origin: right bottom;
          animation-duration: ${totalDuration}s;
          animation-timing-function: ease;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
        }

        [data-composition-id="avatar-explainer-preview"] .bubble-1 {
          animation-name: guide-bubble-one;
        }

        [data-composition-id="avatar-explainer-preview"] .bubble-2 {
          bottom: 386px;
          animation-name: guide-bubble-two;
        }

        [data-composition-id="avatar-explainer-preview"] .bubble-3 {
          bottom: 372px;
          animation-name: guide-bubble-three;
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band {
          position: absolute;
          left: 42px;
          right: 42px;
          bottom: 28px;
          z-index: 14;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          min-height: 78px;
          padding: 16px 20px;
          border-radius: 22px;
          background: rgba(8, 12, 16, 0.92);
          color: #fff9ef;
          box-shadow: 0 22px 42px rgba(0, 0, 0, 0.28);
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band p {
          max-width: 650px;
          font-size: 22px;
          font-weight: 900;
        }

        [data-composition-id="avatar-explainer-preview"] .subtitle-band span {
          color: #12bab1;
          font-weight: 900;
          font-variant-numeric: tabular-nums;
        }

        [data-composition-id="avatar-explainer-preview"] .progress-track {
          position: absolute;
          left: 36px;
          right: 36px;
          bottom: 144px;
          z-index: 14;
          height: 8px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
        }

        [data-composition-id="avatar-explainer-preview"] .progress-track span {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff5d32, #12bab1);
          transform-origin: left center;
          animation: progress-fill ${totalDuration}s linear infinite both;
        }

        /* product-type-shot-current-render-composition-lock: the active renderer must keep material images primary. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .v2-scene {
          padding: 34px 28px 104px !important;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .full-frame-material-stage {
          overflow: hidden !important;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-typewriter-caption {
          transform-origin: left center !important;
          will-change: clip-path, opacity, transform !important;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-focus-scan {
          position: absolute;
          left: 64px;
          right: 64px;
          top: 342px;
          height: 4px;
          z-index: 14;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(255, 249, 239, 0), rgba(255, 249, 239, 0.82), rgba(18, 186, 177, 0));
          box-shadow: 0 0 36px rgba(255, 249, 239, 0.52), 0 0 72px rgba(18, 186, 177, 0.22);
          pointer-events: none;
          opacity: 0;
          mix-blend-mode: screen;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .sf-scene-macro .semantic-focus-scan,
        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .sf-scene-proof .semantic-focus-scan {
          top: 548px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .sf-scene-daily .semantic-focus-scan {
          top: 690px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-material-lens {
          position: absolute;
          z-index: 23;
          pointer-events: none;
          opacity: 0;
          border: 5px solid rgba(255, 91, 42, 0.92);
          box-shadow:
            0 0 0 10px rgba(255, 91, 42, 0.16),
            0 18px 44px rgba(0, 0, 0, 0.28),
            inset 0 0 0 2px rgba(255, 249, 239, 0.84);
          background:
            linear-gradient(135deg, rgba(255, 91, 42, 0.08), rgba(255, 249, 239, 0.02));
          mix-blend-mode: normal;
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-material-lens::before {
          content: "";
          position: absolute;
          inset: -16px;
          border: 2px dashed rgba(255, 183, 76, 0.72);
          border-radius: inherit;
          opacity: 0.8;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-callout-line {
          position: absolute;
          z-index: 24;
          width: 236px;
          height: 5px;
          border-radius: 999px;
          opacity: 0;
          pointer-events: none;
          transform-origin: left center;
          background: linear-gradient(90deg, rgba(255, 91, 42, 0.98), rgba(255, 183, 76, 0.92), rgba(255, 249, 239, 0));
          box-shadow: 0 0 30px rgba(255, 91, 42, 0.4);
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-callout-line::before {
          content: "";
          position: absolute;
          left: -9px;
          top: 50%;
          width: 18px;
          height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ff5b2a;
          box-shadow:
            0 0 0 6px rgba(255, 91, 42, 0.2),
            0 0 0 11px rgba(255, 249, 239, 0.46);
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-callout-line::after {
          content: "";
          display: none;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-focus-spot-label {
          position: absolute;
          z-index: 25;
          opacity: 0;
          white-space: nowrap;
          border-radius: 999px;
          padding: 12px 18px;
          color: #fff9ef;
          background:
            linear-gradient(135deg, rgba(255, 91, 42, 0.96), rgba(255, 123, 58, 0.9));
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.26);
          box-shadow:
            0 14px 34px rgba(255, 91, 42, 0.32),
            0 0 0 1px rgba(255, 249, 239, 0.44);
          will-change: transform, opacity;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-hero-reveal .semantic-material-lens {
          left: 418px;
          top: 390px;
          width: 236px;
          height: 690px;
          border-radius: 132px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-hero-reveal .semantic-callout-line {
          left: 626px;
          top: 452px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-hero-reveal .semantic-focus-spot-label {
          left: 654px;
          top: 402px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-macro-inspect .semantic-material-lens {
          left: 560px;
          top: 300px;
          width: 324px;
          height: 780px;
          border-radius: 56px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-macro-inspect .semantic-callout-line {
          left: 634px;
          top: 1068px;
          transform-origin: left center;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-macro-inspect .semantic-focus-spot-label {
          left: 74px;
          top: 290px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-proof-compare .semantic-material-lens {
          left: 552px;
          top: 276px;
          width: 342px;
          height: 842px;
          border-radius: 58px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-proof-compare .semantic-callout-line {
          left: 612px;
          top: 1114px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-proof-compare .semantic-focus-spot-label {
          left: 72px;
          top: 306px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-usage-handheld .semantic-material-lens {
          left: 388px;
          top: 312px;
          width: 462px;
          height: 760px;
          border-radius: 84px;
          transform: rotate(-5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-usage-handheld .semantic-callout-line {
          left: 606px;
          top: 1068px;
        }

        [data-composition-id="avatar-explainer-preview"] .material-first-motion-system.single-focus-template .semantic-lens-usage-handheld .semantic-focus-spot-label {
          left: 576px;
          top: 300px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-material-lens {
          mix-blend-mode: normal;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-callout-line {
          mix-blend-mode: normal;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-material-lens {
          left: 418px;
          top: 390px;
          width: 236px;
          height: 690px;
          border-radius: 132px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-callout-line {
          left: 626px;
          top: 452px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-hook .semantic-focus-spot-label,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .semantic-focus-spot-label {
          left: 654px;
          top: 402px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-material-lens {
          left: 560px;
          top: 300px;
          width: 324px;
          height: 780px;
          border-radius: 56px;
        }

        /* product-type-shot-macro-high-contrast-lens: bright texture footage needs a stronger consumer-facing proof mark. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-material-lens {
          border-color: rgba(255, 88, 37, 0.98) !important;
          border-width: 7px !important;
          background:
            linear-gradient(135deg, rgba(255, 88, 37, 0.16), rgba(255, 248, 232, 0.05)) !important;
          box-shadow:
            0 0 0 12px rgba(255, 88, 37, 0.2),
            0 0 0 22px rgba(255, 248, 232, 0.18),
            0 22px 50px rgba(110, 31, 12, 0.34),
            inset 0 0 0 3px rgba(255, 255, 255, 0.94) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-callout-line {
          left: 634px;
          top: 1068px;
          height: 7px !important;
          background: linear-gradient(90deg, rgba(255, 88, 37, 1), rgba(255, 153, 54, 0.96), rgba(255, 249, 239, 0.16)) !important;
          box-shadow: 0 0 0 5px rgba(255, 249, 239, 0.28), 0 0 28px rgba(255, 88, 37, 0.5) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .semantic-focus-spot-label {
          left: 74px;
          top: 290px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-material-lens,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-material-lens {
          left: 552px;
          top: 276px;
          width: 342px;
          height: 842px;
          border-radius: 58px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-callout-line {
          left: 612px;
          top: 1114px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .semantic-focus-spot-label,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .semantic-focus-spot-label {
          left: 72px;
          top: 306px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-material-lens {
          left: 388px;
          top: 312px;
          width: 462px;
          height: 760px;
          border-radius: 84px;
          transform: rotate(-5deg);
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-callout-line {
          left: 606px;
          top: 1068px;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-daily .semantic-focus-spot-label {
          left: 576px;
          top: 300px;
        }

        /* semantic-lens-scene-specific-qa-v1: keep focus marks meaningful instead of repeating one orange outline. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-hero-reveal .semantic-material-lens {
          border-color: rgba(255, 183, 76, 0.48) !important;
          border-width: 4px !important;
          background:
            radial-gradient(circle at 50% 18%, rgba(255, 249, 239, 0.2), rgba(255, 249, 239, 0) 58%) !important;
          box-shadow:
            0 0 0 10px rgba(255, 249, 239, 0.16),
            0 18px 46px rgba(255, 183, 76, 0.18),
            inset 0 0 0 2px rgba(255, 249, 239, 0.56) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-hero-reveal .semantic-material-lens::after {
          content: "";
          position: absolute;
          inset: -34px;
          border-radius: inherit;
          background: radial-gradient(circle at 52% 18%, rgba(255, 249, 239, 0.34), rgba(255, 249, 239, 0) 62%);
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-material-lens {
          left: 614px !important;
          top: 408px !important;
          width: 292px !important;
          height: 292px !important;
          border-radius: 999px;
          border-color: rgba(255, 132, 61, 0.94) !important;
          border-width: 6px !important;
          background:
            radial-gradient(circle at 50% 50%, rgba(255, 249, 239, 0.06), rgba(255, 132, 61, 0.08)) !important;
          box-shadow:
            0 0 0 18px rgba(255, 132, 61, 0.14),
            0 20px 52px rgba(112, 42, 14, 0.28),
            inset 0 0 0 3px rgba(255, 249, 239, 0.9) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-macro-inspect .semantic-material-lens::after {
          content: "";
          position: absolute;
          inset: 18px;
          border-radius: 999px;
          border: 2px solid rgba(255, 249, 239, 0.72);
          background: radial-gradient(circle at 48% 44%, rgba(255, 249, 239, 0.22), rgba(255, 249, 239, 0) 56%);
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-material-lens {
          left: 506px !important;
          top: 326px !important;
          width: 300px !important;
          height: 620px !important;
          border-radius: 34px !important;
          border-style: dashed;
          border-color: rgba(18, 186, 177, 0.78) !important;
          border-width: 5px !important;
          background:
            linear-gradient(180deg, rgba(18, 186, 177, 0.12), rgba(255, 249, 239, 0.02)) !important;
          box-shadow:
            0 0 0 10px rgba(18, 186, 177, 0.1),
            0 20px 48px rgba(16, 92, 91, 0.24),
            inset 0 0 0 2px rgba(255, 249, 239, 0.66) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-proof-compare .semantic-material-lens::after {
          content: "";
          position: absolute;
          left: -18px;
          right: -18px;
          top: 44%;
          height: 5px;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(18, 186, 177, 0), rgba(18, 186, 177, 0.82), rgba(255, 249, 239, 0));
          box-shadow: 0 0 24px rgba(18, 186, 177, 0.42);
          pointer-events: none;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-material-lens {
          border-color: rgba(18, 186, 177, 0.7) !important;
          border-width: 5px !important;
          border-radius: 72px 72px 132px 72px !important;
          background:
            linear-gradient(145deg, rgba(18, 186, 177, 0.1), rgba(255, 249, 239, 0.03)) !important;
          box-shadow:
            0 0 0 12px rgba(18, 186, 177, 0.1),
            0 20px 52px rgba(16, 92, 91, 0.22),
            inset 0 0 0 2px rgba(255, 249, 239, 0.62) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-lens-usage-handheld .semantic-material-lens::after {
          content: "";
          position: absolute;
          right: -18px;
          bottom: 54px;
          width: 94px;
          height: 94px;
          border-radius: 999px;
          border: 3px solid rgba(255, 249, 239, 0.72);
          background: radial-gradient(circle, rgba(18, 186, 177, 0.2), rgba(18, 186, 177, 0));
          pointer-events: none;
        }

        /* product-type-shot-full-bleed-material-stage-v5: keep the generated material as the main video, not a card inside the video. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .hero-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .handheld-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .close-shot {
          inset: auto !important;
          left: 0 !important;
          right: auto !important;
          top: 0 !important;
          width: 100% !important;
          height: 1512px !important;
          padding: 0 !important;
          border: 0 !important;
          border-radius: 0 0 42px 42px !important;
          clip-path: none !important;
          object-fit: cover !important;
          object-position: center 42% !important;
          background: #fff9ef !important;
          box-shadow: 0 26px 74px rgba(0, 0, 0, 0.34) !important;
          filter: saturate(1.04) contrast(1.02) !important;
          transform: none !important;
          animation: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .hero-shot {
          object-fit: cover !important;
          background:
            radial-gradient(circle at 52% 38%, rgba(255, 249, 239, 0.22), rgba(255, 249, 239, 0) 48%),
            linear-gradient(145deg, rgba(255, 249, 239, 0.18), rgba(17, 24, 29, 0.42)) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-contrast .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-macro .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-proof .texture-shot {
          height: 1468px !important;
          object-position: center 50% !important;
          filter: saturate(1.08) contrast(1.04) brightness(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .handheld-shot {
          top: 0 !important;
          height: 1438px !important;
          object-position: center 44% !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sf-scene-close .close-shot {
          height: 1512px !important;
          object-position: center 44% !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .signal-typewriter-burst,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .signal-material-zoom,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .signal-focus-ring,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .truth-bound-callout,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .effect-anchor,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .annotation-pin,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .minimal-copy-overlay,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .consumer-tags,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .soft-orb,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .floating-note,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .guide-bubble {
          display: none !important;
        }

        /* product-type-shot-meaningful-material-effects: show only effects that point to the material itself. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-effect-spotlight-wipe,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .focus-zoom-window,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-scan-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-focus-orbit,
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-proof-path {
          display: block !important;
          pointer-events: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .semantic-effect-spotlight-wipe {
          position: absolute !important;
          inset: 0 !important;
          z-index: 10 !important;
          opacity: 0.28 !important;
          background:
            linear-gradient(105deg, rgba(255, 255, 255, 0) 18%, rgba(255, 255, 255, 0.58) 46%, rgba(255, 255, 255, 0) 70%) !important;
          mix-blend-mode: screen !important;
          transform: translateX(-42%) skewX(-12deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-scan-band {
          left: 78px !important;
          right: 78px !important;
          top: 710px !important;
          z-index: 22 !important;
          height: 14px !important;
          opacity: 0.74 !important;
          background: linear-gradient(90deg, rgba(255, 91, 42, 0), rgba(255, 91, 42, 0.98), rgba(255, 249, 239, 0)) !important;
          box-shadow: 0 0 44px rgba(255, 91, 42, 0.5) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .proof-scan-band {
          top: 832px !important;
          transform: rotate(-4deg) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .macro-focus-orbit {
          right: 104px !important;
          top: 442px !important;
          z-index: 22 !important;
          width: 320px !important;
          height: 320px !important;
          border-color: rgba(255, 249, 239, 0.88) !important;
          box-shadow: inset 0 0 58px rgba(255, 255, 255, 0.16), 0 22px 54px rgba(0, 0, 0, 0.2) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .sketch-proof-path {
          z-index: 22 !important;
          opacity: 0.72 !important;
        }

        /* product-type-shot-readable-caption-band: keep short-video captions readable over bright generated product footage. */
        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .single-focus-caption {
          left: 48px !important;
          right: auto !important;
          bottom: 118px !important;
          width: auto !important;
          max-width: 720px !important;
          padding: 14px 18px !important;
          border-radius: 18px !important;
          background: linear-gradient(90deg, rgba(8, 12, 16, 0.92), rgba(8, 12, 16, 0.72)) !important;
          font-size: 30px !important;
          line-height: 1.12 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          color: #fffaf2 !important;
          text-shadow: 0 8px 22px rgba(0, 0, 0, 0.62) !important;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.28) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .evidence-structure-save-export .single-focus-caption {
          right: 264px !important;
          bottom: 246px !important;
          max-width: none !important;
          white-space: normal !important;
          overflow: visible !important;
          text-overflow: clip !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .guide-character {
          right: 8px !important;
          bottom: 68px !important;
          width: 190px !important;
          z-index: 16 !important;
          filter: drop-shadow(0 18px 28px rgba(0, 0, 0, 0.34)) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .subtitle-band {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-shot-system.single-focus-template .progress-track {
          left: 48px !important;
          right: 238px !important;
          bottom: 64px !important;
          height: 6px !important;
          opacity: 0.52 !important;
          background: rgba(255, 255, 255, 0.14) !important;
        }

        /* software-dogfood-material-clarity-v1: software screenshots are the product, so keep them complete and reduce production labels. */
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-media {
          border: 1px solid rgba(18, 186, 177, 0.26) !important;
          background:
            radial-gradient(circle at 18% 12%, rgba(18, 186, 177, 0.18), rgba(18, 186, 177, 0) 36%),
            radial-gradient(circle at 82% 78%, rgba(255, 183, 76, 0.14), rgba(255, 183, 76, 0) 38%),
            linear-gradient(180deg, #071018, #0d1a22 64%, #081018) !important;
          box-shadow:
            0 34px 96px rgba(0, 0, 0, 0.36),
            inset 0 0 0 1px rgba(255, 249, 239, 0.1) !important;
          filter: contrast(1.1) saturate(1.08) brightness(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .hero-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .texture-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .handheld-shot,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .close-shot {
          object-fit: contain !important;
          object-position: center center !important;
          background:
            radial-gradient(circle at 50% 34%, rgba(255, 249, 239, 0.08), rgba(255, 249, 239, 0) 42%),
            linear-gradient(180deg, #081118, #101c25) !important;
          filter: saturate(1.08) contrast(1.12) brightness(1.02) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-media-backdrop {
          opacity: 0.3 !important;
          filter: blur(30px) brightness(0.74) saturate(1.04) !important;
          transform: scale(1.08) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-material-clarity .sf-dark-gradient {
          opacity: 0.18 !important;
          background:
            linear-gradient(180deg, rgba(6, 9, 12, 0), rgba(6, 9, 12, 0.04) 62%, rgba(6, 9, 12, 0.5)),
            linear-gradient(90deg, rgba(6, 9, 12, 0.16), rgba(6, 9, 12, 0) 58%) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .template-layout-rail {
          opacity: 0 !important;
          transform: translateY(-18px) scale(0.92) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .material-role-chip {
          display: none !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .scene-assembly-focus,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .template-directive-focus {
          filter: opacity(0.36) !important;
          mix-blend-mode: normal !important;
          box-shadow: 0 0 32px rgba(18, 186, 177, 0.14) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-material-lens {
          border-width: 3px !important;
          border-color: rgba(18, 186, 177, 0.54) !important;
          filter: opacity(0.52) !important;
          box-shadow:
            0 0 0 8px rgba(18, 186, 177, 0.08),
            inset 0 0 0 1px rgba(255, 249, 239, 0.42) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-callout-line,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .macro-scan-band,
        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .sketch-proof-path {
          filter: opacity(0.42) !important;
          box-shadow: 0 0 18px rgba(18, 186, 177, 0.18) !important;
        }

        [data-composition-id="avatar-explainer-preview"] .product-type-skin-software_tool.software-overlay-reduction .semantic-focus-spot-label {
          display: none !important;
        }

        @keyframes drift-lines {
          from { transform: translateX(0) rotate(-7deg); }
          to { transform: translateX(-220px) rotate(-7deg); }
        }

        @keyframes parallax-drift {
          from { transform: translate3d(-24px, 18px, 0) rotate(-1deg) scale(1.02); }
          to { transform: translate3d(26px, -18px, 0) rotate(1.2deg) scale(1.07); }
        }

        @keyframes cursor-blink {
          0%, 48% { opacity: 1; }
          49%, 100% { opacity: 0; }
        }

        @keyframes material-progress-pulse {
          0% { transform: scaleX(0.18); filter: saturate(1); }
          54% { transform: scaleX(0.76); filter: saturate(1.16); }
          100% { transform: scaleX(0.96); filter: saturate(1.08); }
        }

        @keyframes focus-zoom-pop {
          0% { transform: translateY(24px) scale(0.88) rotate(-2deg); opacity: 0.72; background-size: 220%; }
          42% { transform: translateY(0) scale(1.02) rotate(1deg); opacity: 1; background-size: 185%; }
          100% { transform: translateY(-12px) scale(0.98) rotate(-1deg); opacity: 0.94; background-size: 205%; }
        }

        @keyframes pin-pulse {
          from { transform: scale(0.9); opacity: 0.78; }
          to { transform: scale(1.18); opacity: 1; }
        }

        @keyframes truth-callout-in {
          0% { transform: translateY(26px) scale(0.9); opacity: 0; filter: blur(8px); }
          62% { transform: translateY(-4px) scale(1.02); opacity: 1; filter: blur(0); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
        }

        @keyframes truth-callout-breathe {
          from { box-shadow: 0 22px 50px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(255, 255, 255, 0.28) inset; }
          to { box-shadow: 0 28px 62px rgba(0, 0, 0, 0.28), 0 0 0 2px rgba(255, 93, 50, 0.18) inset; }
        }

        @keyframes semantic-bridge-line {
          from { transform: scaleX(0.12); opacity: 0.72; }
          to { transform: scaleX(1); opacity: 1; }
        }

        @keyframes effect-anchor-pulse {
          from { transform: scale(0.92); opacity: 0.76; }
          to { transform: scale(1.08); opacity: 1; }
        }

        @keyframes ruler-fill {
          from { transform: scaleX(0.18); }
          to { transform: scaleX(0.95); }
        }

        @keyframes ruler-handle-move {
          from { left: 12%; transform: scale(0.96); }
          to { left: 92%; transform: scale(1.06); }
        }

        @keyframes macro-scan-pass {
          from { transform: translateY(0) scaleX(0.9); opacity: 0.5; }
          to { transform: translateY(620px) scaleX(1.06); opacity: 1; }
        }

        @keyframes macro-orbit {
          from { transform: rotate(0deg) scale(0.96); }
          to { transform: rotate(360deg) scale(1.04); }
        }

        @keyframes sketch-line-draw {
          from { clip-path: inset(0 100% 0 0); opacity: 0.4; }
          to { clip-path: inset(0 0 0 0); opacity: 1; }
        }

        @keyframes proof-dot-pulse {
          from { transform: scale(0.8); opacity: 0.68; }
          to { transform: scale(1.18); opacity: 1; }
        }

        @keyframes swipe-divider {
          from { left: 40%; }
          to { left: 60%; }
        }

        @keyframes flow-line-glow {
          from { filter: brightness(0.8); opacity: 0.58; }
          to { filter: brightness(1.25); opacity: 1; }
        }

        @keyframes flow-node-step {
          0%, 100% { filter: brightness(0.9); }
          46% { filter: brightness(1.18); }
          52% { transform: translateX(-50%) scale(1.12); }
        }

        @keyframes receipt-burst-pop {
          from { transform: scale(0.82) rotate(-8deg); opacity: 0.62; }
          to { transform: scale(1.08) rotate(6deg); opacity: 1; }
        }

        @keyframes compare-stage-slide {
          0% { transform: translateX(78px) scale(1.04); opacity: 0; filter: blur(8px); }
          20% { opacity: 1; filter: blur(0); }
          100% { transform: translateX(0) scale(1); opacity: 1; filter: blur(0); }
        }

        @keyframes phone-scroll-stage {
          0% { transform: translateY(84px) rotate(-3deg) scale(0.94); opacity: 0; filter: blur(8px); }
          20% { opacity: 1; filter: blur(0); }
          62% { transform: translateY(-18px) rotate(-1.4deg) scale(1.01); opacity: 1; filter: blur(0); }
          100% { transform: translateY(-54px) rotate(-0.8deg) scale(1.02); opacity: 1; filter: blur(0); }
        }

        @keyframes atmosphere-opening-cycle {
          0%, 13.2% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          15.8%, 100% { opacity: 0; transform: translate3d(-28px, -18px, 0) scale(1.05); }
        }

        @keyframes atmosphere-texture-cycle {
          0%, 12.6% { opacity: 0; transform: translate3d(32px, 18px, 0) scale(1.04); }
          15.2%, 28.8% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          31.4%, 100% { opacity: 0; transform: translate3d(-22px, 26px, 0) scale(1.05); }
        }

        @keyframes atmosphere-proof-cycle {
          0%, 28.2% { opacity: 0; transform: translate3d(-28px, 22px, 0) scale(1.05); }
          30.6%, 44.2% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          47%, 100% { opacity: 0; transform: translate3d(28px, -16px, 0) scale(1.06); }
        }

        @keyframes atmosphere-compare-cycle {
          0%, 43.8% { opacity: 0; transform: translate3d(0, 24px, 0) scale(1.08); }
          46.2%, 59.8% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          63%, 100% { opacity: 0; transform: translate3d(0, -24px, 0) scale(1.04); }
        }

        @keyframes atmosphere-routine-cycle {
          0%, 59.4% { opacity: 0; transform: translate3d(-26px, 0, 0) scale(1.05); }
          62.2%, 78% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          81%, 100% { opacity: 0; transform: translate3d(26px, -18px, 0) scale(1.05); }
        }

        @keyframes atmosphere-save-cycle {
          0%, 77.6% { opacity: 0; transform: translate3d(18px, 26px, 0) scale(1.08); }
          81%, 100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }

        @keyframes cut-flash {
          0%, 13.1%, 15.1%, 29.1%, 31.1%, 44.9%, 46.9%, 60.9%, 62.9%, 78.7%, 80.7%, 100% { opacity: 0; }
          13.6%, 29.6%, 45.4%, 61.4%, 79.2% { opacity: 0.82; }
          14.4%, 30.4%, 46.2%, 62.2%, 80% { opacity: 0.12; }
        }

        @keyframes lens-sweep {
          0%, 6%, 21%, 38%, 55%, 72%, 88%, 100% { opacity: 0; transform: translateX(-52%) rotate(2deg); }
          9%, 24%, 41%, 58%, 75%, 91% { opacity: 0.42; transform: translateX(62%) rotate(2deg); }
        }

        @keyframes impact-burst-hook {
          0%, 4% { opacity: 0; transform: scale(0.2); }
          7% { opacity: 0.92; transform: scale(1.18); }
          10%, 100% { opacity: 0; transform: scale(1.7); }
        }

        @keyframes impact-burst-proof {
          0%, 43.8% { opacity: 0; transform: scale(0.2); }
          46.3% { opacity: 0.9; transform: scale(1.1); }
          49%, 100% { opacity: 0; transform: scale(1.65); }
        }

        @keyframes sticker-hook-pop {
          0%, 3.4% { opacity: 0; transform: translateY(18px) rotate(-4deg) scale(0.78); }
          6.4%, 11.8% { opacity: 1; transform: translateY(0) rotate(-8deg) scale(1); }
          14%, 100% { opacity: 0; transform: translateY(-16px) rotate(-3deg) scale(0.94); }
        }

        @keyframes sticker-texture-pop {
          0%, 17% { opacity: 0; transform: translateY(18px) rotate(5deg) scale(0.78); }
          20%, 27% { opacity: 1; transform: translateY(0) rotate(4deg) scale(1); }
          30%, 100% { opacity: 0; transform: translateY(-16px) rotate(2deg) scale(0.94); }
        }

        @keyframes sticker-proof-pop {
          0%, 34% { opacity: 0; transform: translateY(18px) rotate(-5deg) scale(0.78); }
          37%, 43% { opacity: 1; transform: translateY(0) rotate(-6deg) scale(1); }
          47%, 100% { opacity: 0; transform: translateY(-16px) rotate(-2deg) scale(0.94); }
        }

        @keyframes sticker-save-pop {
          0%, 82% { opacity: 0; transform: translateY(18px) rotate(5deg) scale(0.78); }
          86%, 96% { opacity: 1; transform: translateY(0) rotate(3deg) scale(1); }
          100% { opacity: 0.74; transform: translateY(-6px) rotate(2deg) scale(0.98); }
        }

        @keyframes hero-shot-float {
          0% { transform: rotate(-2deg) scale(1.04) translateY(34px); opacity: 0; filter: blur(8px) saturate(1.15); }
          18% { opacity: 1; filter: blur(0) saturate(1.08); }
          62% { transform: rotate(-1deg) scale(1.015) translateY(4px); opacity: 1; }
          100% { transform: rotate(-0.4deg) scale(1) translateY(-8px); opacity: 1; filter: blur(0) saturate(1.04); }
        }

        @keyframes orb-pulse {
          from { transform: scale(0.9); opacity: 0.56; }
          to { transform: scale(1.16); opacity: 0.86; }
        }

        @keyframes card-slam-in {
          0% { transform: translateY(70px) scale(0.92); opacity: 0; }
          72% { transform: translateY(-8px) scale(1.02); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        @keyframes note-pop {
          0% { transform: translateY(24px) scale(0.86); opacity: 0; }
          70% { transform: translateY(-5px) scale(1.05); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        @keyframes texture-kenburns {
          0% { transform: scale(1.045) translateX(-20px) rotate(-1deg); opacity: 0; filter: blur(7px) saturate(1.12); }
          18% { opacity: 1; filter: blur(0); }
          58% { transform: scale(1.018) translateX(6px) rotate(0.4deg); opacity: 1; filter: blur(0) saturate(1.06); }
          100% { transform: scale(1.006) translateX(14px) rotate(0.2deg); opacity: 1; filter: blur(0) saturate(1.04); }
        }

        @keyframes handheld-pan-in {
          0% { transform: scale(1.045) translateX(34px) rotate(1.2deg); opacity: 0; filter: blur(8px) saturate(1.14); }
          20% { opacity: 1; filter: blur(0); }
          56% { transform: scale(1.018) translateX(-8px) rotate(-0.6deg); opacity: 1; filter: blur(0) saturate(1.06); }
          100% { transform: scale(1.006) translateX(-16px) rotate(-0.8deg); opacity: 1; filter: blur(0) saturate(1.02); }
        }

        @keyframes compare-card-pop {
          0% { transform: translateY(70px) rotate(-3deg) scale(0.9); opacity: 0; }
          78% { transform: translateY(-8px) rotate(1deg) scale(1.03); opacity: 1; }
          100% { transform: translateY(0) rotate(0) scale(1); opacity: 1; }
        }

        @keyframes vs-scratch {
          0% { transform: translate(-50%, -50%) rotate(-20deg) scale(0.5); opacity: 0; }
          64% { transform: translate(-50%, -50%) rotate(-10deg) scale(1.12); opacity: 1; }
          100% { transform: translate(-50%, -50%) rotate(-12deg) scale(1); opacity: 1; }
        }

        @keyframes guide-bubble-one {
          0%, 8% { transform: translateY(12px) scale(0.86); opacity: 0; }
          12%, 24% { transform: translateY(0) scale(1); opacity: 1; }
          29%, 100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes guide-bubble-two {
          0%, 38% { transform: translateY(12px) scale(0.86); opacity: 0; }
          43%, 58% { transform: translateY(0) scale(1); opacity: 1; }
          63%, 100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes guide-bubble-three {
          0%, 74% { transform: translateY(12px) scale(0.86); opacity: 0; }
          80%, 94% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-8px) scale(0.96); opacity: 0; }
        }

        @keyframes cursor-pop {
          0% { transform: scale(0.84) translateY(22px); opacity: 0; }
          70% { transform: scale(1.06) translateY(0); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }

        @keyframes scan-pass {
          0% { transform: translateY(0); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translateY(460px); opacity: 0.3; }
        }

        @keyframes strip-scroll {
          0% { transform: translateX(160px) scale(0.96); opacity: 0; }
          18% { opacity: 1; }
          100% { transform: translateX(-140px) scale(1); opacity: 1; }
        }

        @keyframes guide-pose-enter {
          0% { transform: translateX(150px) translateY(44px) rotate(8deg) scale(0.78); opacity: 0; }
          5% { transform: translateX(-8px) translateY(-10px) rotate(-4deg) scale(1.04); opacity: 1; }
          12%, 17% { transform: translateX(0) translateY(0) rotate(0deg) scale(1); opacity: 1; }
          22%, 100% { transform: translateX(-22px) translateY(10px) rotate(-3deg) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-talk {
          0%, 16% { transform: translateX(12px) translateY(8px) rotate(2deg) scale(0.98); opacity: 0; }
          21% { transform: translateX(0) translateY(-10px) rotate(-2deg) scale(1.03); opacity: 1; }
          28% { transform: translateX(-8px) translateY(-18px) rotate(1.6deg) scale(1.04); opacity: 1; }
          36%, 43% { transform: translateX(0) translateY(-8px) rotate(-1deg) scale(1.02); opacity: 1; }
          48%, 100% { transform: translateX(-12px) translateY(4px) rotate(-3deg) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-emphasize {
          0%, 42% { transform: translateX(14px) translateY(10px) rotate(2deg) scale(0.98); opacity: 0; }
          48% { transform: translateX(-18px) translateY(-24px) rotate(-5deg) scale(1.09); opacity: 1; }
          55%, 66% { transform: translateX(-6px) translateY(-14px) rotate(1.5deg) scale(1.05); opacity: 1; }
          72%, 100% { transform: translateX(0) translateY(6px) rotate(-2deg) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-pause {
          0%, 65% { transform: translateX(16px) translateY(8px) rotate(2deg) scale(0.98); opacity: 0; }
          70% { transform: translateX(0) translateY(-8px) rotate(-1deg) scale(1.02); opacity: 1; }
          76%, 82% { transform: translateX(4px) translateY(-2px) rotate(1.4deg) scale(1); opacity: 1; }
          88%, 100% { transform: translateX(-10px) translateY(4px) rotate(-2deg) scale(0.98); opacity: 0; }
        }

        @keyframes guide-pose-close {
          0%, 81% { transform: translateX(22px) translateY(10px) rotate(2deg) scale(0.98); opacity: 0; }
          87% { transform: translateX(-18px) translateY(-18px) rotate(-5deg) scale(1.07); opacity: 1; }
          94%, 96% { transform: translateX(-8px) translateY(-10px) rotate(1deg) scale(1.04); opacity: 1; }
          100% { transform: translateX(64px) translateY(18px) rotate(6deg) scale(0.96); opacity: 0.7; }
        }

        @keyframes progress-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      </style>

      <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
      <script>
        window.__timelines = window.__timelines || {};
        window.__timelineMeta = window.__timelineMeta || {};
        window.__timelineMeta["avatar-explainer-preview"] = ${timelinePayload};
        window.__timelines["avatar-explainer-preview"] = ${timelinePayload};

        (() => {
          const root = document.querySelector('[data-composition-id="avatar-explainer-preview"]');

          if (!root) {
            return;
          }

          const syncPreviewScale = () => {
            const scale = Math.max(root.clientWidth / 1080, 0.1);
            root.style.setProperty("--stage-scale", String(scale));
          };

          syncPreviewScale();
          new ResizeObserver(syncPreviewScale).observe(root);

          if (!window.gsap) {
            return;
          }

          const totalDuration = ${totalDuration};
          const isRenderMode = Boolean(window.__AI_COLD_START_RENDERING);
          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

          tl.set(
            ".imported-creative-signal-panel, .signal-typewriter-burst, .signal-material-zoom, .signal-focus-ring, .signal-rhythm-bar",
            { opacity: 0 },
            0,
          );
          tl.set(".signal-rhythm-bar i", { scaleX: 0, transformOrigin: "left center" }, 0);

          tl.fromTo(
            ".imported-creative-signal-panel",
            { opacity: 0, y: 18, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.35)" },
            0.2,
          );
          tl.fromTo(".signal-typewriter-burst",
            { opacity: 0, y: 18, clipPath: "inset(0 100% 0 0)" },
            { opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)", duration: 0.72, ease: "power3.out" },
            0.35,
          );
          tl.to(".signal-typewriter-burst", { opacity: 0, y: -10, duration: 0.25, ease: "power2.in" }, 2.5);
          tl.fromTo(".signal-material-zoom",
            { opacity: 0, scale: 0.88, rotation: -3 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.75, ease: "back.out(1.5)" },
            3.2,
          );
          tl.to(".signal-material-zoom", { opacity: 0, scale: 1.05, duration: 0.25, ease: "power2.in" }, 6.1);
          tl.fromTo(".signal-focus-ring",
            { opacity: 0, scale: 0.65, rotation: -8 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: "power3.out" },
            6.85,
          );
          tl.to(".signal-focus-ring", { opacity: 0, scale: 1.18, duration: 0.25, ease: "power2.in" }, 9.6);
          tl.fromTo(
            ".signal-rhythm-bar",
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
            0.25,
          );
          tl.to(".signal-rhythm-bar i", { scaleX: 1, duration: totalDuration, ease: "none" }, 0.25);

          window.__timelines["avatar-explainer-preview"] = tl;

          if (!isRenderMode) {
            tl.eventCallback("onComplete", () => tl.restart());
            tl.play(0);
          }
        })();
      </script>
    </div>
  `;
}
