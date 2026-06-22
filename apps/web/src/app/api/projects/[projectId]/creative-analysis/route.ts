import { randomUUID } from "node:crypto";
import { fetch as undiciFetch, ProxyAgent } from "undici";

import {
  getExportBundle,
  getProject,
  updateProjectCreativeRouteOverride,
} from "@/lib/first-slice-project";
import {
  buildProductCreativeAiAnalysis,
  buildProductCreativeAiPrompt,
  normalizeAiProductCreativeAnalysis,
} from "@/lib/product-creative-ai-analysis";
import {
  buildConfirmedProductCreativeRoute,
  type ProductCreativeType,
} from "@/lib/product-creative-router";

export const runtime = "nodejs";

const OPENAI_RESPONSES_ENDPOINT = "https://api.openai.com/v1/responses";
const LOCAL_DEV_HTTP_PROXY = "http://127.0.0.1:21882";
const productCreativeTypes: ProductCreativeType[] = [
  "skincare_beauty",
  "software_tool",
  "food_beverage",
  "fashion_lifestyle",
  "home_lifestyle",
  "knowledge_service",
  "generic_product",
];

function getRequiredEnv(key: string) {
  return process.env[key]?.trim() ?? "";
}

function getAnalysisModel() {
  return getRequiredEnv("OPENAI_CREATIVE_ANALYSIS_MODEL") || "gpt-4.1-mini";
}

function getOpenAiProxyDispatcher() {
  const proxyUrl =
    getRequiredEnv("OPENAI_PROXY_URL") ||
    getRequiredEnv("HTTPS_PROXY") ||
    getRequiredEnv("HTTP_PROXY") ||
    (process.env.NODE_ENV === "development" ? LOCAL_DEV_HTTP_PROXY : "");

  return proxyUrl ? new ProxyAgent(proxyUrl) : undefined;
}

async function readPayload(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeProductType(value: unknown): ProductCreativeType | null {
  return typeof value === "string" && productCreativeTypes.includes(value as ProductCreativeType)
    ? (value as ProductCreativeType)
    : null;
}

function buildAnalysisContext(projectId: string) {
  const project = getProject(projectId);
  const bundle = getExportBundle(projectId);

  if (!project || !bundle) {
    return null;
  }

  const truth = bundle.compiledObjects.derivedTruth;
  const fallbackAnalysis = buildProductCreativeAiAnalysis(project, truth, {
    model: getAnalysisModel(),
    analysisMode: "rule_fallback",
  });

  return {
    project,
    truth,
    fallbackAnalysis,
  };
}

function extractOpenAiText(result: unknown) {
  if (typeof result !== "object" || result === null) {
    return "";
  }

  const outputText = "output_text" in result ? (result as { output_text?: unknown }).output_text : null;

  if (typeof outputText === "string") {
    return outputText;
  }

  const output = "output" in result ? (result as { output?: unknown }).output : null;

  if (!Array.isArray(output)) {
    return "";
  }

  return output
    .flatMap((item) =>
      typeof item === "object" && item !== null && "content" in item && Array.isArray(item.content)
        ? item.content
        : [],
    )
    .map((content) =>
      typeof content === "object" && content !== null && "text" in content && typeof content.text === "string"
        ? content.text
        : "",
    )
    .join("");
}

async function runOpenAiCreativeAnalysis(apiKey: string, prompt: string) {
  const dispatcher = getOpenAiProxyDispatcher();
  const model = getAnalysisModel();
  const response = await undiciFetch(OPENAI_RESPONSES_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Client-Request-Id": `creative-analysis-${randomUUID()}`,
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "system",
          content:
            "你只做产品类型分析，把用户产品归入固定类型，并返回严格 JSON。不要写终端发布文案，不要编造事实。",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "product_creative_analysis",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              productType: {
                type: "string",
                enum: [
                  "skincare_beauty",
                  "software_tool",
                  "food_beverage",
                  "fashion_lifestyle",
                  "home_lifestyle",
                  "knowledge_service",
                  "generic_product",
                ],
              },
              confidence: {
                type: "string",
                enum: ["high", "medium", "low"],
              },
              reasoning: {
                type: "array",
                minItems: 1,
                maxItems: 4,
                items: {
                  type: "string",
                },
              },
            },
            required: ["productType", "confidence", "reasoning"],
          },
        },
      },
    }),
    ...(dispatcher ? { dispatcher } : {}),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const result = await response.json();
  const text = extractOpenAiText(result);

  if (!text) {
    throw new Error("AI 产品类型分析没有返回可解析内容。");
  }

  return JSON.parse(text) as Record<string, unknown>;
}

export async function GET(_request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const context = buildAnalysisContext(projectId);

  if (!context) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({
    status: "rule_fallback",
    analysis: context.fallbackAnalysis,
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const payload = await readPayload(request);
  const context = buildAnalysisContext(projectId);

  if (!context) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  if (payload.confirmCost !== true) {
    return Response.json(
      {
        error: "AI 产品类型分析会调用外部模型，请确认后再继续。",
        status: "needs_cost_confirmation",
        analysis: context.fallbackAnalysis,
      },
      { status: 400 },
    );
  }

  const apiKey = getRequiredEnv("OPENAI_API_KEY");

  if (!apiKey) {
    return Response.json(
      {
        error: "本机还没有 OPENAI_API_KEY，暂时使用规则 fallback 分析。",
        status: "needs_provider_config",
        missingEnvKeys: ["OPENAI_API_KEY"],
        analysis: context.fallbackAnalysis,
      },
      { status: 428 },
    );
  }

  try {
    const prompt = buildProductCreativeAiPrompt(context.project, context.truth);
    const providerJson = await runOpenAiCreativeAnalysis(apiKey, prompt);
    const analysis = normalizeAiProductCreativeAnalysis(
      providerJson,
      context.project,
      context.truth,
      context.fallbackAnalysis,
      getAnalysisModel(),
    );

    return Response.json({
      status: "ai_provider",
      analysis,
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "AI 产品类型分析失败。",
        status: "analysis_failed",
        analysis: context.fallbackAnalysis,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const payload = await readPayload(request);

  if (payload.reset === true) {
    const project = updateProjectCreativeRouteOverride(projectId, { reset: true });

    if (!project) {
      return Response.json({ error: "项目不存在。" }, { status: 404 });
    }

    const bundle = getExportBundle(projectId);
    const confirmedRoute = bundle
      ? buildConfirmedProductCreativeRoute(project, bundle.compiledObjects.derivedTruth)
      : null;

    return Response.json({
      status: "reset",
      project,
      confirmedRoute,
    });
  }

  const productType = normalizeProductType(payload.productType);

  if (!productType) {
    return Response.json({ error: "产品类型不合法。", status: "invalid_product_type" }, { status: 400 });
  }

  const project = updateProjectCreativeRouteOverride(projectId, {
    productType,
    source: payload.source === "manual_override" ? "manual_override" : "ai_confirmed",
    reason: normalizeString(payload.reason) || "已确认 AI 产品类型分析。",
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const bundle = getExportBundle(projectId);
  const confirmedRoute = bundle
    ? buildConfirmedProductCreativeRoute(project, bundle.compiledObjects.derivedTruth)
    : null;

  return Response.json({
    status: "confirmed",
    project,
    confirmedRoute,
  });
}
