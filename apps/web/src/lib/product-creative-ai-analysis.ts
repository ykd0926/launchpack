import type { DerivedProductTruth } from "./derived-product-truth";
import type { FirstSliceProject } from "./first-slice-project";
import {
  buildConfirmedProductCreativeRoute,
  buildProductCreativeRouteForType,
  type ProductCreativeRoute,
  type ProductCreativeType,
} from "./product-creative-router";

export interface ProductCreativeAiAnalysis {
  projectId: string;
  productName: string;
  analysisMode: "ai_provider" | "rule_fallback";
  status: "ready";
  providerLabel: string;
  model: string;
  sourceDigest: {
    sourceCount: number;
    imageReferenceCount: number;
    productCategory: string;
    heroBenefit: string;
    truthSignals: string[];
  };
  productTypeRecommendation: {
    productType: ProductCreativeType;
    label: string;
    confidence: ProductCreativeRoute["confidence"];
    reasoning: string[];
  };
  materialImageStrategy: {
    summary: string;
    firstRecipes: string[];
    referenceImageUse: string;
  };
  creativeStrategy: ProductCreativeRoute["creativeStrategy"];
  videoTemplateRecommendation: {
    templateId: string;
    label: string;
    templateFamily: string;
    evidenceProfile: ProductCreativeRoute["douyinVideoTemplate"]["evidenceProfile"];
    firstThreeSeconds: string;
    materialSlotSummary: string[];
    whyItFits: string;
  };
  route: ProductCreativeRoute;
  prompt: string;
}

export interface ProductCreativeAnalysisTrace {
  analysisKind: "product_creative_analysis_trace";
  analysisMode: ProductCreativeAiAnalysis["analysisMode"];
  providerLabel: string;
  model: string;
  productType: ProductCreativeType;
  productTypeLabel: string;
  confidence: ProductCreativeRoute["confidence"];
  reasoning: string[];
  materialStrategySummary: string;
  creativeStrategy: ProductCreativeRoute["creativeStrategy"];
  videoTemplateId: string;
  videoTemplateLabel: string;
  videoTemplateFamily: string;
  templateEvidenceProfile: ProductCreativeRoute["douyinVideoTemplate"]["evidenceProfile"];
  firstThreeSeconds: string;
  selectedBy: string;
  sourceDigest: ProductCreativeAiAnalysis["sourceDigest"];
}

interface AiProviderAnalysisPayload {
  productType?: unknown;
  confidence?: unknown;
  reasoning?: unknown;
}

const productCreativeTypes: ProductCreativeType[] = [
  "skincare_beauty",
  "software_tool",
  "food_beverage",
  "fashion_lifestyle",
  "home_lifestyle",
  "knowledge_service",
  "generic_product",
];

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function isProductCreativeType(value: unknown): value is ProductCreativeType {
  return typeof value === "string" && productCreativeTypes.includes(value as ProductCreativeType);
}

function normalizeConfidence(value: unknown, fallback: ProductCreativeRoute["confidence"]) {
  return value === "high" || value === "medium" || value === "low" ? value : fallback;
}

function normalizeReasoning(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) {
    return uniqueLines(value.filter((item): item is string => typeof item === "string"), 4);
  }

  if (typeof value === "string") {
    return uniqueLines(value.split(/\r?\n|；|;|。/), 4);
  }

  return fallback;
}

function countImageReferences(project: FirstSliceProject) {
  return project.sources.filter(
    (source) =>
      source.sourceType === "image" ||
      /\.(png|jpe?g|webp)$/i.test(`${source.filePath ?? ""} ${source.sourceUrl ?? ""}`) ||
      source.title.includes("图") ||
      source.title.includes("截图"),
  ).length;
}

function buildSourceDigest(project: FirstSliceProject, truth: DerivedProductTruth) {
  return {
    sourceCount: project.sources.length,
    imageReferenceCount: countImageReferences(project),
    productCategory: truth.productCategory,
    heroBenefit: truth.heroBenefit,
    truthSignals: uniqueLines(
      [
        truth.productCategory,
        truth.heroBenefit,
        truth.targetPersona,
        ...truth.supportingBenefits,
        ...truth.usageMoments,
        ...truth.proofPoints,
        ...truth.visualAnchors,
      ],
      8,
    ),
  };
}

export function buildProductCreativeAiPrompt(project: FirstSliceProject, truth: DerivedProductTruth) {
  const sourceLines = project.sources
    .slice(0, 8)
    .map((source) => `- ${source.title}: ${source.summary}`)
    .join("\n");

  return [
    "你是一个产品冷启动素材包编译器里的产品类型分析器。",
    "请只判断产品更适合以下类型之一：skincare_beauty, software_tool, food_beverage, fashion_lifestyle, home_lifestyle, knowledge_service, generic_product。",
    "你的输出必须是 JSON：productType, confidence, reasoning。",
    "判断依据只能来自用户产品资料和 truth model，不要生成文案，不要编造平台数据。",
    "",
    `产品名：${project.name}`,
    `定位：${project.tagline}`,
    `目标用户：${truth.targetPersona}`,
    `主卖点：${truth.heroBenefit}`,
    `支撑点：${truth.supportingBenefits.join(" / ")}`,
    `使用场景：${truth.usageMoments.join(" / ")}`,
    `证据点：${truth.proofPoints.join(" / ")}`,
    `视觉素材：${truth.visualAnchors.join(" / ")}`,
    "",
    "来源摘要：",
    sourceLines,
  ].join("\n");
}

function buildMaterialImageStrategy(route: ProductCreativeRoute) {
  const firstRecipes = route.materialRecipes.slice(0, 3).map((recipe) => `${recipe.label}（${recipe.targetAspectRatio}）`);

  return {
    summary: route.imageOptimizationStrategy,
    firstRecipes,
    referenceImageUse:
      route.materialRecipes.find((recipe) => recipe.sourceImageUse.trim())?.sourceImageUse ??
      "优先复用用户已有商品图或截图，再补竖屏构图和场景。",
  };
}

function buildVideoTemplateRecommendation(route: ProductCreativeRoute) {
  return {
    templateId: route.douyinVideoTemplate.id,
    label: route.douyinVideoTemplate.label,
    templateFamily: route.douyinVideoTemplate.templateFamily,
    evidenceProfile: route.douyinVideoTemplate.evidenceProfile,
    firstThreeSeconds: route.douyinVideoTemplate.firstThreeSeconds,
    materialSlotSummary: route.douyinVideoTemplate.materialSlots.map(
      (slot) => `${slot.label}: ${slot.scenePurpose} ${slot.motionUse}`,
    ),
    whyItFits: route.douyinVideoTemplate.whyItFits,
  };
}

export function buildProductCreativeAiAnalysis(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  options?: {
    analysisMode?: ProductCreativeAiAnalysis["analysisMode"];
    model?: string;
    route?: ProductCreativeRoute;
    reasoning?: string[];
  },
): ProductCreativeAiAnalysis {
  const route = options?.route ?? buildConfirmedProductCreativeRoute(project, truth);
  const reasoning =
    options?.reasoning && options.reasoning.length > 0 ? options.reasoning : route.diagnosisSignals;

  return {
    projectId: project.id,
    productName: project.name,
    analysisMode: options?.analysisMode ?? "rule_fallback",
    status: "ready",
    providerLabel: options?.analysisMode === "ai_provider" ? "OpenAI 产品类型分析" : "规则 fallback 分析",
    model: options?.model ?? "rule-fallback",
    sourceDigest: buildSourceDigest(project, truth),
    productTypeRecommendation: {
      productType: route.productType,
      label: route.productTypeLabel,
      confidence: route.confidence,
      reasoning,
    },
    materialImageStrategy: buildMaterialImageStrategy(route),
    creativeStrategy: route.creativeStrategy,
    videoTemplateRecommendation: buildVideoTemplateRecommendation(route),
    route,
    prompt: buildProductCreativeAiPrompt(project, truth),
  };
}

export function buildProductCreativeAnalysisTrace(
  analysis: ProductCreativeAiAnalysis,
): ProductCreativeAnalysisTrace {
  return {
    analysisKind: "product_creative_analysis_trace",
    analysisMode: analysis.analysisMode,
    providerLabel: analysis.providerLabel,
    model: analysis.model,
    productType: analysis.productTypeRecommendation.productType,
    productTypeLabel: analysis.productTypeRecommendation.label,
    confidence: analysis.productTypeRecommendation.confidence,
    reasoning: analysis.productTypeRecommendation.reasoning,
    materialStrategySummary: analysis.materialImageStrategy.summary,
    creativeStrategy: analysis.route.creativeStrategy,
    videoTemplateId: analysis.videoTemplateRecommendation.templateId,
    videoTemplateLabel: analysis.videoTemplateRecommendation.label,
    videoTemplateFamily: analysis.videoTemplateRecommendation.templateFamily,
    templateEvidenceProfile: analysis.videoTemplateRecommendation.evidenceProfile,
    firstThreeSeconds: analysis.videoTemplateRecommendation.firstThreeSeconds,
    selectedBy:
      analysis.analysisMode === "ai_provider"
        ? "AI provider normalized into fixed ProductCreativeRoute"
        : "Rule fallback built from truth model and confirmed route override",
    sourceDigest: analysis.sourceDigest,
  };
}

export function normalizeAiProductCreativeAnalysis(
  raw: AiProviderAnalysisPayload,
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  fallbackAnalysis: ProductCreativeAiAnalysis,
  model: string,
): ProductCreativeAiAnalysis {
  const productType = isProductCreativeType(raw.productType)
    ? raw.productType
    : fallbackAnalysis.productTypeRecommendation.productType;
  const confidence = normalizeConfidence(raw.confidence, fallbackAnalysis.productTypeRecommendation.confidence);
  const reasoning = normalizeReasoning(raw.reasoning, fallbackAnalysis.productTypeRecommendation.reasoning);
  const route = {
    ...buildProductCreativeRouteForType(truth, productType, reasoning),
    confidence,
  };

  return buildProductCreativeAiAnalysis(project, truth, {
    analysisMode: "ai_provider",
    model,
    route,
    reasoning,
  });
}
