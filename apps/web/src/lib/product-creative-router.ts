import type { DerivedProductTruth } from "./derived-product-truth";
import type { FirstSliceProject } from "./first-slice-project";
import {
  buildChinaCreativeTemplatePlaybook,
  type ChinaCreativeTemplatePlaybook,
} from "./china-creative-collector";
import { selectChinaCreativePattern, type ChinaCreativePlatform } from "./china-creative-intelligence";

export type ProductCreativeType =
  | "skincare_beauty"
  | "software_tool"
  | "food_beverage"
  | "fashion_lifestyle"
  | "home_lifestyle"
  | "knowledge_service"
  | "generic_product";

export interface ProductMaterialRecipe {
  id: string;
  label: string;
  targetPlatform: "douyin" | "xiaohongshu" | "shared";
  outputObject: "hero_image" | "macro_detail" | "usage_scene" | "comparison_card" | "proof_card";
  targetAspectRatio: "9:16" | "3:4" | "1:1";
  sourceImageUse: string;
  promptFrame: string;
  visualRole: string;
  requiredInputs: string[];
}

export function normalizeSoftwareCustomerMaterialText(value: string, fallback: string) {
  const normalized = value.trim().replace(/\s+/g, " ");

  if (!normalized) {
    return fallback;
  }

  return normalized
    .replace(
      /\bproduct materials\s*(?:->|to)\s*truth model\s*(?:->|to)\s*launch distribution pack\b/giu,
      "产品资料整理成平台素材包，再生成可发布图文、短视频和发布清单",
    )
    .replace(/\bproduct materials\s*(?:->|to)\s*truth model\b/giu, "产品资料变成平台素材包")
    .replace(/\blaunch distribution pack\b/giu, "可发布平台素材包")
    .replace(/\blaunch pack\b/giu, "可发布素材包")
    .replace(/\btruth model\b/giu, "产品亮点和可信依据")
    .replace(/\bproduct materials\b/giu, "产品资料")
    .replace(/\bpublishReceipt\b/giu, "发布结果回执")
    .replace(/\bsubmitted\b/giu, "发布提交记录")
    .replace(
      /是一款\s*产品资料整理成平台素材包，再生成可发布图文、短视频和发布清单\s*工具/gu,
      "可以把产品资料整理成平台素材包，并生成可发布图文、短视频和发布清单",
    )
    .replace(/构建\s+产品亮点和可信依据/gu, "提炼产品亮点和可信依据");
}

export interface ProductVideoTemplateMaterialSlot {
  id: string;
  label: string;
  materialRole: "hero" | "detail" | "usage";
  recipeOutputObject: ProductMaterialRecipe["outputObject"];
  scenePurpose: string;
  motionUse: string;
}

export interface ProductVideoTemplateEvidenceProfile {
  profileKind: "product_video_template_evidence_profile";
  platform: ChinaCreativePlatform;
  selectedPatternCaseId: string;
  rankingMode: "seed_baseline" | "public_metadata_ranked" | "authorized_export_ranked";
  templateScore: number;
  strongestEvidenceLevel: "seed" | "public-metadata" | "authorized-export";
  evidenceCaseCount: number;
  analysisObservationCount: number;
  sourceIds: string[];
  rankingSignals: string[];
  creativeTemplatePlaybook: ChinaCreativeTemplatePlaybook;
  selectionReason: string;
}

export interface ProductVideoTemplateRankingAdaptation {
  adaptationKind: "product_video_template_ranking_adaptation";
  rankingMode: ProductVideoTemplateEvidenceProfile["rankingMode"];
  confidence: "seed_reference" | "ranked_reference";
  openingRewrite: string;
  rhythmRewrite: string;
  motionDirectives: string[];
  materialFocus: string;
  reason: string;
}

export interface ProductVideoTemplateVariantSceneRule {
  sceneIndex: number;
  sceneRole: string;
  semanticEffect: string;
  materialFraming: string;
}

export interface ProductVideoTemplateVariantProfile {
  profileKind: "product_video_template_variant_profile";
  productType: ProductCreativeType;
  productTypeLabel: string;
  variantId: string;
  variantLabel: string;
  openingFrame: string;
  visualNarrative: string;
  primaryFocus: string;
  semanticEffectStack: string[];
  sceneVariantRules: ProductVideoTemplateVariantSceneRule[];
}

export interface ProductVideoTemplate {
  id: string;
  label: string;
  templateFamily: string;
  firstThreeSeconds: string;
  sceneOrder: string[];
  motionGrammar: string[];
  materialSlots: ProductVideoTemplateMaterialSlot[];
  evidenceProfile: ProductVideoTemplateEvidenceProfile;
  rankingAdaptation: ProductVideoTemplateRankingAdaptation;
  variantProfile: ProductVideoTemplateVariantProfile;
  whyItFits: string;
}

export interface ProductCreativeTypeStrategy {
  strategyId: string;
  productType: ProductCreativeType;
  productTypeLabel: string;
  visualHookPattern: string;
  materialPriority: string[];
  videoRhythmPattern: string;
  templateSelectionReason: string;
  sourceAssetPolicy: string;
  generationFocus: string[];
}

export interface ProductCreativeRoute {
  productType: ProductCreativeType;
  productTypeLabel: string;
  confidence: "high" | "medium" | "low";
  diagnosisSignals: string[];
  imageOptimizationStrategy: string;
  creativeStrategy: ProductCreativeTypeStrategy;
  materialRecipes: ProductMaterialRecipe[];
  douyinVideoTemplate: ProductVideoTemplate;
  xiaohongshuTemplate: {
    id: string;
    label: string;
    coverLogic: string;
    noteStructure: string[];
  };
  complianceGuards: string[];
  generationNextStep: string;
}

const productTypeLabels: Record<ProductCreativeType, string> = {
  skincare_beauty: "护肤美妆",
  software_tool: "软件工具",
  food_beverage: "食品饮料",
  fashion_lifestyle: "服饰生活方式",
  home_lifestyle: "家居生活",
  knowledge_service: "知识服务",
  generic_product: "通用产品",
};

export function buildProductCreativeTypeStrategy(
  productType: ProductCreativeType,
  videoTemplate: ProductVideoTemplate,
  materialRecipes: ProductMaterialRecipe[],
): ProductCreativeTypeStrategy {
  const base = {
    strategyId: `${productType}:${videoTemplate.templateFamily}`,
    productType,
    productTypeLabel: productTypeLabels[productType],
    materialPriority: materialRecipes.map((recipe) => recipe.id),
    templateSelectionReason: videoTemplate.whyItFits,
  };

  if (productType === "software_tool") {
    return {
      ...base,
      visualHookPattern: "result-screen-first",
      videoRhythmPattern: "show-result -> reveal-mess -> one-click-transform -> proof-card",
      sourceAssetPolicy: "Prefer real screenshots and product UI captures; generated UI must be clearly illustrative.",
      generationFocus: ["real interface", "before-after contrast", "cursor path", "structured result proof"],
    };
  }

  if (productType === "skincare_beauty") {
    return {
      ...base,
      visualHookPattern: "skin-feel-product-first",
      videoRhythmPattern: "full-product -> pain contrast -> macro texture -> usage moment -> save reason",
      sourceAssetPolicy: "Preserve the real bottle or product pack; AI may extend light, background, texture, and scene only.",
      generationFocus: ["large product subject", "texture proof", "clean natural light", "low text density"],
    };
  }

  if (productType === "food_beverage") {
    return {
      ...base,
      visualHookPattern: "sensory-first-closeup",
      videoRhythmPattern: "sensory hit -> ingredient proof -> eating scene -> substitution reason",
      sourceAssetPolicy: "Preserve packaging and real food shape; avoid fake nutrition or medical claims.",
      generationFocus: ["appetite closeup", "package fidelity", "texture motion", "daily eating context"],
    };
  }

  if (productType === "fashion_lifestyle") {
    return {
      ...base,
      visualHookPattern: "fit-check-first",
      videoRhythmPattern: "fit result -> detail texture -> styling contrast -> save outfit",
      sourceAssetPolicy: "Preserve silhouette, color, fabric, and SKU details; avoid changing the actual item.",
      generationFocus: ["try-on result", "fabric detail", "styling comparison", "clean street-life framing"],
    };
  }

  if (productType === "home_lifestyle") {
    return {
      ...base,
      visualHookPattern: "before-after-contrast",
      videoRhythmPattern: "before-after -> action detail -> space scene -> save reason",
      sourceAssetPolicy: "Preserve real room structure and product scale; avoid impossible storage or cleaning results.",
      generationFocus: ["visible contrast", "use action", "space scale", "warm real-life context"],
    };
  }

  if (productType === "knowledge_service") {
    return {
      ...base,
      visualHookPattern: "result-preview-first",
      videoRhythmPattern: "final output -> who it helps -> three steps -> proof -> claim CTA",
      sourceAssetPolicy: "Prefer real course, template, or output screenshots; avoid fake testimonials or income claims.",
      generationFocus: ["visible deliverable", "step cards", "low-density captions", "saveable structure"],
    };
  }

  return {
    ...base,
    visualHookPattern: "single-product-spotlight",
    videoRhythmPattern: "what it is -> why it matters -> proof detail -> usage context",
    sourceAssetPolicy: "Preserve the real product subject; use generated material only as a clearly low-risk illustration.",
    generationFocus: ["clear product identity", "one concrete use case", "proof detail", "platform-safe framing"],
  };
}

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function buildVariantSceneRules(rules: Array<[string, string, string]>): ProductVideoTemplateVariantSceneRule[] {
  return rules.map(([sceneRole, semanticEffect, materialFraming], sceneIndex) => ({
    sceneIndex,
    sceneRole,
    semanticEffect,
    materialFraming,
  }));
}

function buildProductVideoTemplateVariantProfile(productType: ProductCreativeType): ProductVideoTemplateVariantProfile {
  if (productType === "software_tool") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "software_result_walkthrough",
      variantLabel: "结果界面演示型",
      openingFrame: "整理后的结果界面铺满首屏，原始混乱输入只作为第二镜头反差。",
      visualNarrative: "结果先行、路径高亮、前后对比，像真实工作流演示而不是产品介绍 PPT。",
      primaryFocus: "真实界面结果和操作路径",
      semanticEffectStack: ["cursor_path_trace", "before_after_slider", "field_zoom_ring", "result_typewriter"],
      sceneVariantRules: buildVariantSceneRules([
        ["结果先行", "cursor_path_trace", "界面/结果截图占画面 78% 以上"],
        ["混乱输入反差", "before_after_slider", "左右分屏展示处理前后"],
        ["关键字段证明", "field_zoom_ring", "局部放大到字段或结构化结果"],
        ["流程可信", "proof_scan", "扫描式扫过关键输出"],
        ["适合人群", "workflow_pan", "工作流卡片从左向右推进"],
        ["轻 CTA", "result_typewriter", "只打一行试用理由"],
      ]),
    };
  }

  if (productType === "food_beverage") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "food_sensory_pop",
      variantLabel: "感官瞬间型",
      openingFrame: "开封、倒出、入口或质地变化先出现，参数和配料放到第二拍以后。",
      visualNarrative: "先让人想尝，再用配料和场景证明，节奏跟随声音点和近景动作。",
      primaryFocus: "口感近景和真实食用动作",
      semanticEffectStack: ["sensory_pop_cut", "texture_macro_sweep", "ingredient_pin", "handheld_scene_pan"],
      sceneVariantRules: buildVariantSceneRules([
        ["感官开场", "sensory_pop_cut", "食品/饮品近景占 80% 以上"],
        ["口味理由", "texture_macro_sweep", "质地或拉丝区域放大"],
        ["配料证明", "ingredient_pin", "配料标签只圈一到两处"],
        ["替代理由", "comparison_bite", "用一张轻对比卡解释选择"],
        ["日常场景", "handheld_scene_pan", "早餐/办公室/运动后场景跟拍"],
        ["收藏收尾", "save_taste_card", "保留一个下次想吃的场景理由"],
      ]),
    };
  }

  if (productType === "fashion_lifestyle") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "fashion_fit_switch",
      variantLabel: "上身切换型",
      openingFrame: "先给上身或搭配结果，商品参数和材质证明后置。",
      visualNarrative: "用穿搭切换和材质局部证明风格，不用大段说明。",
      primaryFocus: "上身效果、版型和材质",
      semanticEffectStack: ["fit_snap_cut", "outfit_switch", "fabric_macro_glint", "style_compare_sticker"],
      sceneVariantRules: buildVariantSceneRules([
        ["上身结果", "fit_snap_cut", "人物/单品结果占画面主体"],
        ["版型反差", "outfit_switch", "左右或前后两套搭配切换"],
        ["材质证明", "fabric_macro_glint", "面料/五金局部扫光"],
        ["适合人群", "style_compare_sticker", "只保留一组适合/不适合标签"],
        ["场景搭配", "street_scene_pan", "通勤/周末场景跟拍"],
        ["收藏搭配", "save_outfit_card", "收成可保存搭配建议"],
      ]),
    };
  }

  if (productType === "home_lifestyle") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "home_before_after_transform",
      variantLabel: "前后变化型",
      openingFrame: "先定格使用前后反差或空间变化，再解释产品动作。",
      visualNarrative: "用变化证明价值，动作和结构细节服务理解，不堆标签。",
      primaryFocus: "前后反差、使用动作和空间尺度",
      semanticEffectStack: ["split_handle_compare", "action_follow_line", "space_scale_grid", "before_after_progress"],
      sceneVariantRules: buildVariantSceneRules([
        ["反差开场", "split_handle_compare", "前后变化左右分屏"],
        ["使用动作", "action_follow_line", "动作路径用线条跟随"],
        ["结构细节", "detail_zoom_pin", "结构/容量/材质局部放大"],
        ["结果证明", "before_after_progress", "变化过程用进度线串起"],
        ["空间场景", "space_scale_grid", "保留真实空间比例"],
        ["收藏理由", "save_home_card", "收成整理/采购前对照理由"],
      ]),
    };
  }

  if (productType === "knowledge_service") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "knowledge_result_ladder",
      variantLabel: "成果阶梯型",
      openingFrame: "先展示最后能拿到的成果或资料包，再讲谁适合和三步怎么用。",
      visualNarrative: "成果截图、步骤卡、适合人群卡依次递进，让用户先看到交付物。",
      primaryFocus: "可见成果和少步骤理解",
      semanticEffectStack: ["result_preview_zoom", "step_ladder_pop", "underline_keypoint", "audience_tag_float"],
      sceneVariantRules: buildVariantSceneRules([
        ["成果预览", "result_preview_zoom", "成果页或模板占画面主体"],
        ["问题反差", "problem_to_result_wipe", "问题和成果用擦除转场连接"],
        ["三步拆解", "step_ladder_pop", "步骤卡最多三条"],
        ["可信证明", "underline_keypoint", "只划线一个证明点"],
        ["适合人群", "audience_tag_float", "人群标签轻量出现"],
        ["领取/咨询", "save_result_card", "收成可领取/可收藏的交付物"],
      ]),
    };
  }

  if (productType === "generic_product") {
    return {
      profileKind: "product_video_template_variant_profile",
      productType,
      productTypeLabel: productTypeLabels[productType],
      variantId: "generic_product_spotlight",
      variantLabel: "单品聚焦型",
      openingFrame: "产品主体先完整出现，再给一个具体使用理由。",
      visualNarrative: "用一个产品、一个场景、一个证明点讲清楚，不做泛泛品牌片。",
      primaryFocus: "产品主体和一个明确使用场景",
      semanticEffectStack: ["product_spotlight_push", "single_proof_pin", "usage_scene_pan", "save_reason_card"],
      sceneVariantRules: buildVariantSceneRules([
        ["产品出现", "product_spotlight_push", "产品主体完整占主画面"],
        ["问题反差", "single_problem_wipe", "只展示一个具体困扰"],
        ["细节证明", "single_proof_pin", "一个证明点局部放大"],
        ["使用理由", "usage_scene_pan", "真实场景铺满"],
        ["可信补充", "proof_hold", "证明卡短暂停留"],
        ["轻 CTA", "save_reason_card", "收成一句收藏理由"],
      ]),
    };
  }

  return {
    profileKind: "product_video_template_variant_profile",
    productType,
    productTypeLabel: productTypeLabels[productType],
    variantId: "skincare_texture_proof",
    variantLabel: "肤感质地证明型",
    openingFrame: "产品和质地先占大画面，痛点只用一句话带出。",
    visualNarrative: "用质地、肤感、补涂场景证明适合谁，避免堆功效词。",
    primaryFocus: "产品完整露出和质地证明",
    semanticEffectStack: ["texture_ring_zoom", "skinfeel_soft_wipe", "ingredient_orbit", "scenario_light_pan"],
    sceneVariantRules: buildVariantSceneRules([
      ["质地开场", "texture_ring_zoom", "产品/质地占画面 82%"],
      ["肤感反差", "skinfeel_soft_wipe", "痛点和使用后感受用柔和擦除连接"],
      ["成分/质地证明", "ingredient_orbit", "质地或成分区域被轻圈选"],
      ["适合场景", "scenario_light_pan", "通勤/妆前/补涂场景自然光铺满"],
      ["证明停留", "proof_soft_scan", "证明点轻扫不堆长字"],
      ["收藏理由", "save_skinfeel_card", "收成适合肤感和场景的收藏理由"],
    ]),
  };
}

function getTemplateRankingMode(
  strongestEvidenceLevel: ProductVideoTemplateEvidenceProfile["strongestEvidenceLevel"],
): ProductVideoTemplateEvidenceProfile["rankingMode"] {
  if (strongestEvidenceLevel === "authorized-export") return "authorized_export_ranked";
  if (strongestEvidenceLevel === "public-metadata") return "public_metadata_ranked";
  return "seed_baseline";
}

function buildProductVideoTemplateEvidenceProfile(truth: DerivedProductTruth): ProductVideoTemplateEvidenceProfile {
  const selectedPattern = selectChinaCreativePattern(truth, "douyin");
  const creativeTemplatePlaybook = buildChinaCreativeTemplatePlaybook(truth, "douyin");
  const { evidenceSummary } = selectedPattern;
  const rankingMode = getTemplateRankingMode(evidenceSummary.strongestEvidenceLevel);
  const evidenceBonus =
    evidenceSummary.strongestEvidenceLevel === "authorized-export"
      ? 28
      : evidenceSummary.strongestEvidenceLevel === "public-metadata"
        ? 16
        : 0;
  const templateScore = Math.min(
    100,
    52 + evidenceBonus + evidenceSummary.candidateCount * 8 + evidenceSummary.analysisCount * 10,
  );

  return {
    profileKind: "product_video_template_evidence_profile",
    platform: "douyin",
    selectedPatternCaseId: selectedPattern.caseId,
    rankingMode,
    templateScore,
    strongestEvidenceLevel: evidenceSummary.strongestEvidenceLevel,
    evidenceCaseCount: evidenceSummary.candidateCount,
    analysisObservationCount: evidenceSummary.analysisCount,
    sourceIds: evidenceSummary.sourceIds,
    creativeTemplatePlaybook: creativeTemplatePlaybook,
    rankingSignals: uniqueLines(
      [
        selectedPattern.videoTimelinePattern.firstThreeSeconds,
        selectedPattern.visualPattern.motionCue,
        creativeTemplatePlaybook.structureSequence.join(" -> "),
        ...creativeTemplatePlaybook.dominantSignals,
        ...selectedPattern.performanceSignals,
        ...truth.creativeImportSignals,
      ],
      8,
    ),
    selectionReason:
      rankingMode === "seed_baseline"
        ? "当前按国内种子模式和产品类型选择模板；导入更多公开/授权案例后会提升排序依据。"
        : `当前模板排序已参考 ${evidenceSummary.strongestEvidenceLevel} 级国内案例证据。`,
  };
}

function buildProductVideoTemplateRankingAdaptation(
  profile: ProductVideoTemplateEvidenceProfile,
): ProductVideoTemplateRankingAdaptation {
  const creativeTemplatePlaybook = profile.creativeTemplatePlaybook;
  const structureSequenceDirective = `china-playbook-structure:${creativeTemplatePlaybook.structureSequence.join(" -> ")}`;
  const primarySignal = profile.rankingSignals[0] ?? "开场先给可见结果，减少解释性铺垫";
  const motionSignal = profile.rankingSignals[1] ?? "素材大图铺满，动效只服务理解";

  if (profile.rankingMode !== "seed_baseline") {
    return {
      adaptationKind: "product_video_template_ranking_adaptation",
      rankingMode: profile.rankingMode,
      confidence: "ranked_reference",
      openingRewrite: `${primarySignal}，首屏铺满核心素材，只保留一个口语化钩子。`,
      rhythmRewrite: "证据优先节奏：大素材开场 -> 关键变化显影 -> 反应/证明 -> 轻 CTA",
      motionDirectives: uniqueLines(
        [
          structureSequenceDirective,
          ...creativeTemplatePlaybook.motionDirectives.slice(0, 2),
          `证据节奏重排：${motionSignal}`,
          "主素材占据 80% 以上画面，字幕压到一句以内",
          "关键变化用局部放大、圈选或滑动对比解释，不叠无关标签",
          "按公开视频/授权样本的前三秒信号压缩开场信息量",
        ],
        4,
      ),
      materialFocus: "优先使用能直接证明结果的 hero/detail 素材，而不是说明性卡片。",
      reason: `模板已按 ${profile.rankingMode} 调整开场和动效。`,
    };
  }

  return {
    adaptationKind: "product_video_template_ranking_adaptation",
    rankingMode: profile.rankingMode,
    confidence: "seed_reference",
    openingRewrite: primarySignal,
    rhythmRewrite: "种子节奏：先看产品/结果 -> 再看痛点 -> 最后给使用理由",
    motionDirectives: uniqueLines(
      [
        structureSequenceDirective,
        ...creativeTemplatePlaybook.motionDirectives.slice(0, 2),
        "保留种子模板节奏，等待公开/授权爆款样本提升排序",
        motionSignal,
        "避免堆叠标签，用素材本身承载主要信息",
      ],
      4,
    ),
    materialFocus: "先用当前产品资料生成可验证素材，再等待更多案例证据重排模板。",
    reason: "当前仍是种子基线，模板只做低风险动效约束。",
  };
}

function applyEvidenceDrivenTemplateRanking(
  base: Omit<ProductVideoTemplate, "rankingAdaptation">,
  rankingAdaptation: ProductVideoTemplateRankingAdaptation,
): ProductVideoTemplate {
  const shouldRewriteOpening = rankingAdaptation.rankingMode !== "seed_baseline";

  return {
    ...base,
    firstThreeSeconds: shouldRewriteOpening ? rankingAdaptation.openingRewrite : base.firstThreeSeconds,
    sceneOrder: uniqueLines([rankingAdaptation.rhythmRewrite, ...base.sceneOrder], 6),
    motionGrammar: uniqueLines([...base.motionGrammar, ...rankingAdaptation.motionDirectives], 8),
    rankingAdaptation,
    whyItFits: `${base.whyItFits} ${rankingAdaptation.reason}`,
  };
}

function buildCorpus(truth: DerivedProductTruth) {
  return [
    truth.productCategory,
    truth.heroBenefit,
    truth.targetPersona,
    ...truth.supportingBenefits,
    ...truth.usageMoments,
    ...truth.ingredientAnchors,
    ...truth.proofPoints,
    ...truth.visualAnchors,
    ...truth.creativeImportSignals,
    ...truth.creativeImportCaseTitles,
  ]
    .join(" ")
    .toLowerCase();
}

function matchProductType(truth: DerivedProductTruth): {
  productType: ProductCreativeType;
  productTypeLabel: string;
  diagnosisSignals: string[];
} {
  const corpus = buildCorpus(truth);
  const signals: string[] = [];

  if (/防晒|spf|护肤|乳液|精华|面霜|洁面|面膜|玻尿酸|烟酰胺|肤感/.test(corpus)) {
    signals.push("护肤/美妆关键词", "成分或肤感卖点");
    return { productType: "skincare_beauty", productTypeLabel: productTypeLabels.skincare_beauty, diagnosisSignals: signals };
  }

  if (/saas|软件|工具|bug|工程|开发|自动化|工作台|dashboard|api|插件|浏览器/.test(corpus)) {
    signals.push("软件工具关键词", "界面/流程类素材");
    return { productType: "software_tool", productTypeLabel: productTypeLabels.software_tool, diagnosisSignals: signals };
  }

  if (/咖啡|饮料|零食|食品|茶|奶|低脂|蛋白|烘焙|口味|配料/.test(corpus)) {
    signals.push("食品饮料关键词", "口味/配料/场景卖点");
    return { productType: "food_beverage", productTypeLabel: productTypeLabels.food_beverage, diagnosisSignals: signals };
  }

  if (/穿搭|服饰|鞋|包|首饰|香氛|家居服|面料|尺码|版型/.test(corpus)) {
    signals.push("服饰生活方式关键词", "上身/搭配/质感素材");
    return { productType: "fashion_lifestyle", productTypeLabel: productTypeLabels.fashion_lifestyle, diagnosisSignals: signals };
  }

  if (/家居|收纳|清洁|厨房|卧室|客厅|通勤好物|生活好物|小家电/.test(corpus)) {
    signals.push("家居生活关键词", "前后对比/使用场景素材");
    return { productType: "home_lifestyle", productTypeLabel: productTypeLabels.home_lifestyle, diagnosisSignals: signals };
  }

  if (/课程|训练营|咨询|知识|学习|模板|资料包|方法论|教程/.test(corpus)) {
    signals.push("知识服务关键词", "结果展示/步骤拆解素材");
    return { productType: "knowledge_service", productTypeLabel: productTypeLabels.knowledge_service, diagnosisSignals: signals };
  }

  signals.push(truth.productCategory || "通用产品", truth.heroBenefit ? "已有主卖点" : "卖点待补充");
  return { productType: "generic_product", productTypeLabel: productTypeLabels.generic_product, diagnosisSignals: signals };
}

function recipe(
  id: string,
  label: string,
  targetPlatform: ProductMaterialRecipe["targetPlatform"],
  outputObject: ProductMaterialRecipe["outputObject"],
  targetAspectRatio: ProductMaterialRecipe["targetAspectRatio"],
  sourceImageUse: string,
  promptFrame: string,
  visualRole: string,
  requiredInputs: string[],
): ProductMaterialRecipe {
  return {
    id,
    label,
    targetPlatform,
    outputObject,
    targetAspectRatio,
    sourceImageUse,
    promptFrame,
    visualRole,
    requiredInputs,
  };
}

function buildMaterialRecipes(productType: ProductCreativeType, truth: DerivedProductTruth) {
  const heroBenefit = truth.heroBenefit || "主卖点";
  const proof = truth.proofPoints[0] || truth.supportingBenefits[0] || "真实使用细节";

  if (productType === "skincare_beauty") {
    return [
      recipe(
        "skincare-9x16-hero",
        "竖版商品主视觉",
        "douyin",
        "hero_image",
        "9:16",
        "保留用户已有商品图，补自然光、肤感背景和竖屏安全留白",
        `围绕${heroBenefit}生成竖版商品图，产品完整可见，背景清爽，适合短视频开场`,
        "前 3 秒让用户先看到产品和肤感结果",
        ["商品图", "主卖点", "适合人群"],
      ),
      recipe(
        "skincare-macro-detail",
        "质地/成分特写",
        "shared",
        "macro_detail",
        "3:4",
        "从商品图延展出膏体、瓶身、成分或水润质感细节",
        `突出${proof}，用近景表现质地和可信细节`,
        "中段证明卖点，不靠长文字解释",
        ["成分或证明点", "产品近景"],
      ),
      recipe(
        "skincare-usage-scene",
        "通勤使用场景",
        "xiaohongshu",
        "usage_scene",
        "3:4",
        "把已有商品图放进妆前、通勤、补涂等生活场景",
        `生成${truth.targetPersona}会共鸣的真实使用场景，口语化种草`,
        "让小红书图文像真实体验而不是广告海报",
        ["使用场景", "人群"],
      ),
    ];
  }

  if (productType === "software_tool") {
    const softwareHeroBenefit = normalizeSoftwareCustomerMaterialText(heroBenefit, "产品资料变成平台素材包");
    const softwareProof = normalizeSoftwareCustomerMaterialText(proof, "可发布图文、短视频和发布清单");

    return [
      recipe(
        "software-result-screen",
        "结果界面主视觉",
        "douyin",
        "hero_image",
        "9:16",
        "优先使用用户上传截图，补浏览器壳、局部放大和结果高亮",
        `把${softwareHeroBenefit}做成可见结果截图，弱化流程说明`,
        "前 3 秒直接展示产品解决后的结果",
        ["产品截图", "结果前后对比", "关键功能"],
      ),
      recipe(
        "software-before-after",
        "前后对比卡",
        "shared",
        "comparison_card",
        "3:4",
        "用用户已有截图做 before/after，不生成虚假界面",
        `对比使用前的混乱和使用后的${softwareProof}`,
        "让用户一眼看懂软件价值",
        ["原始问题", "产品输出截图"],
      ),
      recipe(
        "software-proof-card",
        "可信结果卡",
        "xiaohongshu",
        "proof_card",
        "3:4",
        "把真实功能、限制和适合人群整理成清单卡",
        "用清单展示适合谁、不适合谁、能产出什么",
        "承接小红书收藏型图文",
        ["功能说明", "适用人群", "限制说明"],
      ),
    ];
  }

  if (productType === "food_beverage") {
    return [
      recipe("food-hero", "食欲主视觉", "douyin", "hero_image", "9:16", "保留包装，强化开封/倒出/入口瞬间", `突出${heroBenefit}的食欲画面`, "前 3 秒先制造想尝的理由", ["包装图", "口味", "食用场景"]),
      recipe("food-ingredient", "配料特写", "shared", "macro_detail", "3:4", "从包装图延展出配料、质地、口味线索", `展示${proof}`, "中段证明口味或成分", ["配料", "证明点"]),
      recipe("food-scene", "真实食用场景", "xiaohongshu", "usage_scene", "3:4", "放进早餐、办公室、健身后等场景", "生成真实生活场景图", "适合小红书收藏/清单", ["场景", "人群"]),
    ];
  }

  if (productType === "fashion_lifestyle") {
    return [
      recipe("fashion-fit", "上身/搭配主图", "douyin", "hero_image", "9:16", "保留单品特征，补上身比例和搭配场景", `突出${heroBenefit}`, "先看穿上后的效果", ["商品图", "风格", "人群"]),
      recipe("fashion-detail", "材质细节", "shared", "macro_detail", "3:4", "补面料、五金、纹理特写", `展示${proof}`, "证明质感", ["材质", "细节"]),
      recipe("fashion-compare", "搭配对比卡", "xiaohongshu", "comparison_card", "3:4", "同一单品给出两种搭配差异", "让用户收藏搭配方法", "适合图文种草", ["搭配场景", "尺码/版型"],
      ),
    ];
  }

  if (productType === "home_lifestyle") {
    return [
      recipe("home-before-after", "使用前后对比", "douyin", "comparison_card", "9:16", "基于用户图做空间前后对比，不伪造夸张结果", `展示${heroBenefit}`, "用反差让用户停留", ["原始场景", "使用后场景"]),
      recipe("home-detail", "功能细节图", "shared", "macro_detail", "3:4", "展示结构、材质、容量或动作细节", `证明${proof}`, "解释为什么好用", ["结构细节", "证明点"]),
      recipe("home-scene", "生活场景图", "xiaohongshu", "usage_scene", "3:4", "放入厨房、客厅、卧室等真实场景", "生成收藏型生活好物图", "适合小红书清单", ["使用空间", "人群"]),
    ];
  }

  if (productType === "knowledge_service") {
    return [
      recipe("knowledge-result", "成果预览图", "douyin", "hero_image", "9:16", "把课程/资料包结果做成可见页面或清单", `展示${heroBenefit}`, "前 3 秒先展示学完能得到什么", ["成果截图", "学习目标"]),
      recipe("knowledge-steps", "步骤拆解卡", "shared", "proof_card", "3:4", "把方法拆成 3-4 个步骤卡", `证明${proof}`, "降低理解成本", ["步骤", "证明点"]),
      recipe("knowledge-fit", "适合人群卡", "xiaohongshu", "proof_card", "3:4", "明确适合谁和不适合谁", "避免泛泛卖课", "适合收藏对照", ["人群", "限制"],
      ),
    ];
  }

  return [
    recipe("generic-hero", "产品主视觉", "douyin", "hero_image", "9:16", "保留用户已有产品图，补竖屏背景和安全留白", `突出${heroBenefit}`, "让用户第一眼看懂是什么", ["产品图", "主卖点"]),
    recipe("generic-proof", "证明细节图", "shared", "proof_card", "3:4", "把证明点做成短卡片", `展示${proof}`, "中段解释为什么可信", ["证明点"]),
    recipe("generic-scene", "使用场景图", "xiaohongshu", "usage_scene", "3:4", "放进目标人群真实使用场景", "生成收藏型图文素材", "适合小红书", ["场景", "人群"]),
  ];
}

function buildVideoTemplate(
  productType: ProductCreativeType,
  templateEvidenceProfile: ProductVideoTemplateEvidenceProfile,
): ProductVideoTemplate {
  const rankingAdaptation = buildProductVideoTemplateRankingAdaptation(templateEvidenceProfile);

  if (productType === "software_tool") {
    return applyEvidenceDrivenTemplateRanking({
      id: "software-result-first-demo",
      label: "结果先行的软件演示短视频",
      templateFamily: "result-first-demo",
      firstThreeSeconds: "直接展示整理后的结果界面，再切回原始混乱输入",
      sceneOrder: ["结果界面", "原始痛点", "一键处理动作", "前后对比", "适合人群/CTA"],
      motionGrammar: ["界面局部放大", "鼠标路径高亮", "前后滑动对比", "打字机只标关键结果"],
      materialSlots: [
        {
          id: "software-result-screen-slot",
          label: "结果界面大图",
          materialRole: "hero",
          recipeOutputObject: "hero_image",
          scenePurpose: "开场先让用户看到整理后的可用结果。",
          motionUse: "界面推近 + 关键字段高亮，避免先讲流程。",
        },
        {
          id: "software-before-after-slot",
          label: "前后对比截图",
          materialRole: "detail",
          recipeOutputObject: "comparison_card",
          scenePurpose: "解释原始材料混乱和产品输出之间的差别。",
          motionUse: "滑动对比 + 鼠标路径圈选，让变化可见。",
        },
        {
          id: "software-proof-slot",
          label: "可信结果卡",
          materialRole: "usage",
          recipeOutputObject: "proof_card",
          scenePurpose: "收束适合人群、输出范围和真实限制。",
          motionUse: "短句打字机只打关键结果，不堆长字幕。",
        },
      ],
      evidenceProfile: templateEvidenceProfile,
      variantProfile: buildProductVideoTemplateVariantProfile(productType),
      whyItFits: "软件工具要先证明结果，而不是先解释流程。",
    }, rankingAdaptation);
  }

  if (productType === "food_beverage") {
    return applyEvidenceDrivenTemplateRanking({
      id: "food-sensory-first",
      label: "感官开场食品短视频",
      templateFamily: "sensory-first",
      firstThreeSeconds: "开封、倒出、入口或拉丝等感官瞬间先出现",
      sceneOrder: ["食欲瞬间", "口味/配料", "食用场景", "对比替代品", "轻 CTA"],
      motionGrammar: ["快切近景", "声音点节奏", "配料圈选", "场景手持跟拍"],
      materialSlots: [
        {
          id: "food-hero-slot",
          label: "食欲主视觉",
          materialRole: "hero",
          recipeOutputObject: "hero_image",
          scenePurpose: "前 3 秒先制造想尝一口的理由。",
          motionUse: "快切推近 + 声音点卡节奏。",
        },
        {
          id: "food-ingredient-slot",
          label: "口味/配料特写",
          materialRole: "detail",
          recipeOutputObject: "macro_detail",
          scenePurpose: "用配料、质地或口味细节证明卖点。",
          motionUse: "局部圈选 + 颗粒/液体方向动效。",
        },
        {
          id: "food-scene-slot",
          label: "真实食用场景",
          materialRole: "usage",
          recipeOutputObject: "usage_scene",
          scenePurpose: "把产品放进早餐、办公室或健身后场景。",
          motionUse: "手持跟拍 + 场景切换，让使用理由更具体。",
        },
      ],
      evidenceProfile: templateEvidenceProfile,
      variantProfile: buildProductVideoTemplateVariantProfile(productType),
      whyItFits: "食品饮料先让人想尝，再补配料和场景。",
    }, rankingAdaptation);
  }

  if (productType === "fashion_lifestyle") {
    return applyEvidenceDrivenTemplateRanking({
      id: "fashion-fit-check",
      label: "上身效果先行短视频",
      templateFamily: "fit-check",
      firstThreeSeconds: "先给上身或搭配结果，再解释版型/材质",
      sceneOrder: ["上身效果", "细节质感", "两种搭配", "适合/避雷", "收藏搭配"],
      motionGrammar: ["镜头推拉", "穿搭切换", "材质特写", "对比贴纸"],
      materialSlots: [
        {
          id: "fashion-fit-slot",
          label: "上身/搭配主图",
          materialRole: "hero",
          recipeOutputObject: "hero_image",
          scenePurpose: "先让用户看到穿上后的整体效果。",
          motionUse: "镜头推拉 + 人物/单品同屏定格。",
        },
        {
          id: "fashion-detail-slot",
          label: "材质细节",
          materialRole: "detail",
          recipeOutputObject: "macro_detail",
          scenePurpose: "用面料、五金或纹理补质感证明。",
          motionUse: "材质局部放大 + 光泽扫过。",
        },
        {
          id: "fashion-compare-slot",
          label: "搭配对比",
          materialRole: "usage",
          recipeOutputObject: "comparison_card",
          scenePurpose: "给用户一个可收藏的搭配选择。",
          motionUse: "左右换装切换 + 贴纸对比。",
        },
      ],
      evidenceProfile: templateEvidenceProfile,
      variantProfile: buildProductVideoTemplateVariantProfile(productType),
      whyItFits: "服饰生活方式类用户先看效果和搭配，再看参数。",
    }, rankingAdaptation);
  }

  if (productType === "home_lifestyle") {
    return applyEvidenceDrivenTemplateRanking({
      id: "home-before-after",
      label: "前后反差生活好物短视频",
      templateFamily: "before-after",
      firstThreeSeconds: "先给使用前后的强反差画面",
      sceneOrder: ["前后反差", "使用动作", "功能细节", "真实场景", "收藏理由"],
      motionGrammar: ["滑动对比", "动作跟随", "局部圈选", "节奏进度条"],
      materialSlots: [
        {
          id: "home-before-after-slot",
          label: "使用前后对比",
          materialRole: "hero",
          recipeOutputObject: "comparison_card",
          scenePurpose: "第一眼用反差说明为什么需要它。",
          motionUse: "滑动对比 + 反差定格。",
        },
        {
          id: "home-detail-slot",
          label: "功能细节",
          materialRole: "detail",
          recipeOutputObject: "macro_detail",
          scenePurpose: "解释结构、容量、材质或动作为什么好用。",
          motionUse: "局部圈选 + 动作跟随线。",
        },
        {
          id: "home-scene-slot",
          label: "生活场景",
          materialRole: "usage",
          recipeOutputObject: "usage_scene",
          scenePurpose: "让用户想象放进自己家里的状态。",
          motionUse: "空间推入 + 节奏进度条。",
        },
      ],
      evidenceProfile: templateEvidenceProfile,
      variantProfile: buildProductVideoTemplateVariantProfile(productType),
      whyItFits: "家居生活类靠场景反差和使用动作降低理解成本。",
    }, rankingAdaptation);
  }

  if (productType === "knowledge_service") {
    return applyEvidenceDrivenTemplateRanking({
      id: "knowledge-result-first",
      label: "成果预览知识服务短视频",
      templateFamily: "result-preview",
      firstThreeSeconds: "先展示最终成果或资料包，不先讲方法论",
      sceneOrder: ["最终成果", "谁适合", "三步方法", "可信证明", "领取/咨询"],
      motionGrammar: ["成果页推近", "步骤卡弹出", "重点划线", "低密字幕"],
      materialSlots: [
        {
          id: "knowledge-result-slot",
          label: "成果预览图",
          materialRole: "hero",
          recipeOutputObject: "hero_image",
          scenePurpose: "先展示用户最终能拿到什么。",
          motionUse: "成果页推近 + 关键区域扫光。",
        },
        {
          id: "knowledge-steps-slot",
          label: "步骤拆解卡",
          materialRole: "detail",
          recipeOutputObject: "proof_card",
          scenePurpose: "把方法压成少量可理解步骤。",
          motionUse: "步骤卡弹出 + 手绘重点划线。",
        },
        {
          id: "knowledge-fit-slot",
          label: "适合人群卡",
          materialRole: "usage",
          recipeOutputObject: "proof_card",
          scenePurpose: "降低不确定性，说明适合谁和不适合谁。",
          motionUse: "人群标签轻弹 + 低密字幕。",
        },
      ],
      evidenceProfile: templateEvidenceProfile,
      variantProfile: buildProductVideoTemplateVariantProfile(productType),
      whyItFits: "知识服务要先降低不确定性，让用户看到学完/拿到什么。",
    }, rankingAdaptation);
  }

  return applyEvidenceDrivenTemplateRanking({
    id: "skincare-single-focus",
    label: "肤感结果先行种草短视频",
    templateFamily: "single-focus-seeding",
    firstThreeSeconds: "先给产品完整画面和肤感痛点，不堆参数",
    sceneOrder: ["产品主视觉", "痛点反差", "质地证明", "使用场景", "收藏理由"],
    motionGrammar: ["竖屏安全画框", "质地圈选", "短字幕打字机", "右下角讲解员"],
    materialSlots: [
      {
        id: "skincare-hero-slot",
        label: "竖版商品主视觉",
        materialRole: "hero",
        recipeOutputObject: "hero_image",
        scenePurpose: "开场让用户先看见产品和使用感结果。",
        motionUse: "竖屏安全画框 + 轻推近，保证商品完整可见。",
      },
      {
        id: "skincare-detail-slot",
        label: "质地/成分特写",
        materialRole: "detail",
        recipeOutputObject: "macro_detail",
        scenePurpose: "用质地、成分或肤感细节支撑卖点。",
        motionUse: "质地圈选 + 微距放大，减少长文字解释。",
      },
      {
        id: "skincare-usage-slot",
        label: "真实使用场景",
        materialRole: "usage",
        recipeOutputObject: "usage_scene",
        scenePurpose: "把商品放进妆前、通勤或补涂场景。",
        motionUse: "手持场景切入 + 短字幕打字机。",
      },
    ],
    evidenceProfile: templateEvidenceProfile,
    variantProfile: buildProductVideoTemplateVariantProfile(productType),
    whyItFits: "护肤美妆类要先让用户相信使用感，再补成分和证明。",
  }, rankingAdaptation);
}

function buildProductCreativeRouteFromMatched(
  truth: DerivedProductTruth,
  matched: {
    productType: ProductCreativeType;
    productTypeLabel: string;
    diagnosisSignals: string[];
  },
): ProductCreativeRoute {
  const materialRecipes = buildMaterialRecipes(matched.productType, truth);
  const templateEvidenceProfile = buildProductVideoTemplateEvidenceProfile(truth);
  const douyinVideoTemplate = buildVideoTemplate(matched.productType, templateEvidenceProfile);
  const confidence =
    matched.diagnosisSignals.length >= 2 && truth.heroBenefit ? "high" : truth.heroBenefit ? "medium" : "low";

  return {
    ...matched,
    confidence,
    diagnosisSignals: uniqueLines(matched.diagnosisSignals, 4),
    imageOptimizationStrategy:
      "优先复用用户已有商品图或截图，保持主体真实可识别；AI 只补竖屏构图、背景、场景和细节，不伪造无法证明的功效或界面。",
    creativeStrategy: buildProductCreativeTypeStrategy(matched.productType, douyinVideoTemplate, materialRecipes),
    materialRecipes,
    douyinVideoTemplate,
    xiaohongshuTemplate: {
      id: `${matched.productType}-xhs-note`,
      label: `${matched.productTypeLabel}小红书图文种草`,
      coverLogic: "一张主图 + 一个口语化结果句 + 一个真实提醒，避免把内部结构标签露给终端用户。",
      noteStructure: ["真实使用场景", "为什么会在意", "产品细节/证明", "适合谁", "收藏或评论引导"],
    },
    complianceGuards: uniqueLines(
      [
        "不使用绝对化功效承诺",
        "不伪造真实用户反馈或平台数据",
        "不复用第三方原视频、原图、音乐、人声或完整文案",
        matched.productType === "software_tool" ? "软件界面必须来自真实截图或明确标注为示意" : "",
        matched.productType === "skincare_beauty" ? "护肤功效必须保留证据边界，避免医疗化表达" : "",
      ],
      5,
    ),
    generationNextStep:
      "如果已有商品图，先做主体保真优化和竖屏延展；如果没有商品图，先生成低风险示意素材，再提醒用户补真实产品图。",
  };
}

export function buildProductCreativeRouteForType(
  truth: DerivedProductTruth,
  productType: ProductCreativeType,
  diagnosisSignals: string[],
): ProductCreativeRoute {
  return buildProductCreativeRouteFromMatched(truth, {
    productType,
    productTypeLabel: productTypeLabels[productType],
    diagnosisSignals,
  });
}

export function buildProductCreativeRoute(truth: DerivedProductTruth): ProductCreativeRoute {
  return buildProductCreativeRouteFromMatched(truth, matchProductType(truth));
}

export function buildConfirmedProductCreativeRoute(
  project: Pick<FirstSliceProject, "creativeRouteOverride">,
  truth: DerivedProductTruth,
): ProductCreativeRoute {
  if (project.creativeRouteOverride) {
    return buildProductCreativeRouteForType(truth, project.creativeRouteOverride.productType, [
      project.creativeRouteOverride.reason,
      `已确认类型：${project.creativeRouteOverride.productType}`,
    ]);
  }

  return buildProductCreativeRoute(truth);
}
