import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fetch as undiciFetch, FormData, ProxyAgent } from "undici";

import { getExportBundle, getProject } from "@/lib/first-slice-project";
import {
  buildProductMaterialGenerationPlan,
  isGeneratedAssetManifestCompatible,
  normalizeOpenAiImageModel,
  type ProductMaterialGeneratedAssetManifest,
  type ProductMaterialGenerationPlan,
} from "@/lib/product-material-generation-plan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OPENAI_IMAGE_ENDPOINT = "https://api.openai.com/v1/images/generations";
const OPENAI_IMAGE_EDIT_ENDPOINT = "https://api.openai.com/v1/images/edits";
const LOCAL_DEV_HTTP_PROXY = "http://127.0.0.1:21882";

function getRequiredEnv(key: string) {
  return process.env[key]?.trim() ?? "";
}

function getOpenAiProxyDispatcher() {
  const proxyUrl =
    getRequiredEnv("OPENAI_PROXY_URL") ||
    getRequiredEnv("HTTPS_PROXY") ||
    getRequiredEnv("HTTP_PROXY") ||
    (process.env.NODE_ENV === "development" ? LOCAL_DEV_HTTP_PROXY : "");

  return proxyUrl ? new ProxyAgent(proxyUrl) : undefined;
}

function toSafeAssetName(value: string) {
  return value
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96);
}

function getImageModel() {
  return normalizeOpenAiImageModel(getRequiredEnv("OPENAI_IMAGE_MODEL"));
}

function getGeneratedPathsByRecipeId(
  projectId: string,
  plan: ProductMaterialGenerationPlan,
  generatedAssetManifestsByRecipeId: Record<string, ProductMaterialGeneratedAssetManifest | null>,
) {
  const safeProjectId = toSafeAssetName(projectId);

  return Object.fromEntries(
    plan.candidates.map((candidate) => {
      const publicPath = `/generated/material-images/${safeProjectId}/${toSafeAssetName(candidate.recipeId)}.png`;
      const filePath = path.join(process.cwd(), "public", publicPath);
      const manifest = generatedAssetManifestsByRecipeId[candidate.recipeId] ?? null;
      const hasCompatibleManifest = isGeneratedAssetManifestCompatible(manifest, {
        projectId,
        recipeId: candidate.recipeId,
        requestedSize: candidate.requestedSize,
        targetAspectRatio: candidate.targetAspectRatio,
        generationMode: candidate.generationMode,
        materialVisualSystem: candidate.materialVisualSystem,
        creativeStrategy: candidate.creativeStrategy,
        routingGuidance: candidate.routingGuidance,
        videoShotSpec: candidate.videoShotSpec,
        productCreativeAnalysis: candidate.productCreativeAnalysis,
        referenceImages: candidate.referenceImages,
      });

      return [candidate.recipeId, existsSync(filePath) && hasCompatibleManifest ? publicPath : null];
    }),
  );
}

function getManifestPublicPath(projectId: string, recipeId: string) {
  const safeProjectId = toSafeAssetName(projectId);
  const safeRecipeId = toSafeAssetName(recipeId);

  return `/generated/material-images/${safeProjectId}/${safeRecipeId}.manifest.json`;
}

function getGeneratedAssetManifestsByRecipeId(projectId: string, plan: ProductMaterialGenerationPlan) {
  return Object.fromEntries(
    plan.candidates.map((candidate) => {
      const publicPath = getManifestPublicPath(projectId, candidate.recipeId);
      const filePath = path.join(process.cwd(), "public", publicPath);

      if (!existsSync(filePath)) {
        return [candidate.recipeId, null];
      }

      try {
        const manifest = JSON.parse(readFileSync(filePath, "utf8")) as ProductMaterialGeneratedAssetManifest;

        if (
          manifest.manifestKind !== "product_material_image_generation_manifest" ||
          manifest.projectId !== projectId ||
          manifest.recipeId !== candidate.recipeId
        ) {
          return [candidate.recipeId, null];
        }

        return [candidate.recipeId, manifest];
      } catch {
        return [candidate.recipeId, null];
      }
    }),
  );
}

function buildPlan(projectId: string) {
  const project = getProject(projectId);
  const bundle = getExportBundle(projectId);

  if (!project || !bundle) {
    return null;
  }

  const initialPlan = buildProductMaterialGenerationPlan(project, bundle.compiledObjects.derivedTruth, {
    fallbackModel: getImageModel(),
  });
  const generatedAssetManifestsByRecipeId = getGeneratedAssetManifestsByRecipeId(projectId, initialPlan);
  const generatedPathsByRecipeId = getGeneratedPathsByRecipeId(projectId, initialPlan, generatedAssetManifestsByRecipeId);

  return buildProductMaterialGenerationPlan(project, bundle.compiledObjects.derivedTruth, {
    fallbackModel: getImageModel(),
    generatedPathsByRecipeId,
    generatedAssetManifestsByRecipeId,
  });
}

function buildMaterialImagesPayload(projectId: string) {
  const plan = buildPlan(projectId);
  const bundle = getExportBundle(projectId);

  if (!plan || !bundle) {
    return null;
  }

  const productionBlueprint = bundle.compiledObjects.launchCompilationPlan.productionBlueprint;

  return {
    plan,
    productionBlueprint: bundle.compiledObjects.launchCompilationPlan.productionBlueprint,
    materialProductionQueue: productionBlueprint.materialProductionQueue,
  };
}

async function readPayload(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function normalizeRecipeId(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeRecipeIds(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(value.map((item) => normalizeRecipeId(item)).filter(Boolean)),
  );
}

function selectBatchCandidates(plan: ProductMaterialGenerationPlan, recipeIds: string[]) {
  if (recipeIds.length === 0) {
    return plan.candidates;
  }

  const requestedRecipeIdSet = new Set(recipeIds);

  return plan.candidates.filter((candidate) => requestedRecipeIdSet.has(candidate.recipeId));
}

interface OpenAiImageResponseLike {
  ok: boolean;
  headers: {
    get(name: string): string | null;
  };
  text(): Promise<string>;
  json(): Promise<unknown>;
}

type MaterialImageCandidate = ProductMaterialGenerationPlan["candidates"][number];

async function parseOpenAiImageResponse(response: OpenAiImageResponseLike) {
  const requestId = response.headers.get("x-request-id");

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(JSON.stringify({ errorText, requestId }));
  }

  const result = (await response.json()) as {
    data?: Array<{
      b64_json?: string;
      url?: string;
    }>;
  };
  const firstImage = result.data?.[0];

  if (firstImage?.b64_json) {
    return {
      buffer: Buffer.from(firstImage.b64_json, "base64"),
      requestId,
    };
  }

  if (firstImage?.url) {
    const dispatcher = getOpenAiProxyDispatcher();
    const imageResponse = await undiciFetch(firstImage.url, {
      ...(dispatcher ? { dispatcher } : {}),
    });

    if (!imageResponse.ok) {
      throw new Error(JSON.stringify({ errorText: await imageResponse.text(), requestId }));
    }

    return {
      buffer: Buffer.from(await imageResponse.arrayBuffer()),
      requestId,
    };
  }

  throw new Error(JSON.stringify({ errorText: "OpenAI image response did not include image bytes.", requestId }));
}

async function generateOpenAiImage({
  apiKey,
  prompt,
  size,
}: {
  apiKey: string;
  prompt: string;
  size: string;
}) {
  const dispatcher = getOpenAiProxyDispatcher();
  const response = await undiciFetch(OPENAI_IMAGE_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Client-Request-Id": `material-image-${randomUUID()}`,
    },
    body: JSON.stringify({
      model: getImageModel(),
      prompt,
      size,
      n: 1,
      quality: getRequiredEnv("OPENAI_IMAGE_QUALITY") || "high",
      output_format: "png",
    }),
    ...(dispatcher ? { dispatcher } : {}),
  });

  return parseOpenAiImageResponse(response);
}

async function generateOpenAiImageEdit({
  apiKey,
  candidate,
}: {
  apiKey: string;
  candidate: MaterialImageCandidate;
}) {
  const dispatcher = getOpenAiProxyDispatcher();
  const form = new FormData();
  const referenceImages = candidate.referenceImages
    .filter((reference) => reference.usableForImageEdit && existsSync(reference.localPath))
    .slice(0, 3);

  if (referenceImages.length === 0) {
    return generateOpenAiImage({
      apiKey,
      prompt: candidate.prompt,
      size: candidate.requestedSize,
    });
  }

  form.append("model", getImageModel());
  form.append("prompt", candidate.prompt);
  form.append("size", candidate.requestedSize);
  form.append("n", "1");
  form.append("quality", getRequiredEnv("OPENAI_IMAGE_QUALITY") || "high");
  form.append("output_format", "png");

  for (const reference of referenceImages) {
    const imageBuffer = await readFile(reference.localPath);
    const blob = new Blob([imageBuffer], { type: reference.mimeType });

    form.append("image", blob, path.basename(reference.localPath));
  }

  const response = await undiciFetch(OPENAI_IMAGE_EDIT_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "X-Client-Request-Id": `material-image-edit-${randomUUID()}`,
    },
    body: form,
    ...(dispatcher ? { dispatcher } : {}),
  });

  return parseOpenAiImageResponse(response);
}

async function generateMaterialImageCandidate({
  apiKey,
  projectId,
  candidate,
}: {
  apiKey: string;
  projectId: string;
  candidate: MaterialImageCandidate;
}) {
  const generated =
    candidate.referenceImages.some((reference) => reference.usableForImageEdit && existsSync(reference.localPath))
      ? await generateOpenAiImageEdit({
          apiKey,
          candidate,
        })
      : await generateOpenAiImage({
          apiKey,
          prompt: candidate.prompt,
          size: candidate.requestedSize,
        });
  const safeProjectId = toSafeAssetName(projectId);
  const safeRecipeId = toSafeAssetName(candidate.recipeId);
  const outputDir = path.join(process.cwd(), "public", "generated", "material-images", safeProjectId);
  const fileName = `${safeRecipeId}.png`;
  const publicPath = `/generated/material-images/${safeProjectId}/${fileName}`;
  const manifestPublicPath = getManifestPublicPath(projectId, candidate.recipeId);
  const manifestPath = path.join(outputDir, `${safeRecipeId}.manifest.json`);

  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, fileName), generated.buffer);

  const generatedAssetManifest: ProductMaterialGeneratedAssetManifest = {
    manifestKind: "product_material_image_generation_manifest",
    manifestVersion: 1,
    projectId,
    recipeId: candidate.recipeId,
    label: candidate.label,
    publicPath,
    manifestPublicPath,
    model: getImageModel(),
    requestedSize: candidate.requestedSize,
    targetAspectRatio: candidate.targetAspectRatio,
    generationMode: candidate.generationMode,
    generatedAt: new Date().toISOString(),
    requestId: generated.requestId,
    materialVisualSystem: candidate.materialVisualSystem,
    creativeStrategy: candidate.creativeStrategy,
    routingGuidance: candidate.routingGuidance,
    videoShotSpec: candidate.videoShotSpec,
    productCreativeAnalysis: candidate.productCreativeAnalysis,
    referenceImages: candidate.referenceImages,
    sourceImageUse: candidate.sourceImageUse,
    visualRole: candidate.visualRole,
  };

  await writeFile(manifestPath, `${JSON.stringify(generatedAssetManifest, null, 2)}\n`, "utf8");

  return {
    recipeId: candidate.recipeId,
    label: candidate.label,
    publicPath,
    targetAspectRatio: candidate.targetAspectRatio,
    requestedSize: candidate.requestedSize,
    materialVisualSystem: candidate.materialVisualSystem,
    creativeStrategy: candidate.creativeStrategy,
    routingGuidance: candidate.routingGuidance,
    videoShotSpec: candidate.videoShotSpec,
    productCreativeAnalysis: candidate.productCreativeAnalysis,
    generatedAssetManifest,
    requestId: generated.requestId,
  };
}

async function generateMaterialImageBatch({
  apiKey,
  candidates,
  projectId,
  plan,
}: {
  apiKey: string;
  candidates?: MaterialImageCandidate[];
  projectId: string;
  plan: ProductMaterialGenerationPlan;
}) {
  const pendingCandidates = (candidates ?? plan.candidates).filter((candidate) => candidate.status !== "generated");
  const generatedAssets = [];

  for (const candidate of pendingCandidates) {
    generatedAssets.push(
      await generateMaterialImageCandidate({
        apiKey,
        projectId,
        candidate,
      }),
    );
  }

  return {
    generatedAssets,
    pendingCandidates,
  };
}

export async function GET(_request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const materialImagesPayload = buildMaterialImagesPayload(projectId);

  if (!materialImagesPayload) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json(materialImagesPayload);
}

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const payload = await readPayload(request);
  const materialImagesPayload = buildMaterialImagesPayload(projectId);

  if (!materialImagesPayload) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const { materialProductionQueue, plan, productionBlueprint } = materialImagesPayload;

  if (payload.batch === true) {
    const selectedRecipeIds = normalizeRecipeIds(payload.recipeIds);
    const selectedCandidates = selectBatchCandidates(plan, selectedRecipeIds);
    const pendingCandidates = selectedCandidates.filter((candidate) => candidate.status !== "generated");
    const batchSummary = {
      requested: selectedCandidates.length,
      pending: pendingCandidates.length,
      skipped: selectedCandidates.length - pendingCandidates.length,
      recipeIds: selectedRecipeIds,
    };

    if (pendingCandidates.length === 0) {
      return Response.json({
        status: "already_generated",
        model: getImageModel(),
        assets: [],
        batchSummary: {
          ...batchSummary,
          generated: 0,
        },
        plan,
        productionBlueprint,
        materialProductionQueue,
      });
    }

    if (payload.confirmCost !== true) {
      return Response.json(
        {
          error: "生成整套素材图会调用外部生图 API，请确认后再继续。",
          status: "needs_cost_confirmation",
          candidates: pendingCandidates,
          batchSummary,
          plan,
          productionBlueprint,
          materialProductionQueue,
        },
        { status: 400 },
      );
    }

    const apiKey = getRequiredEnv("OPENAI_API_KEY");

    if (!apiKey) {
      return Response.json(
        {
          error: "本机还没有可用于兜底生图的 OPENAI_API_KEY。可以先复制提示词使用内置生图，或配置后再点生成。",
          status: "needs_provider_config",
          missingEnvKeys: ["OPENAI_API_KEY"],
          candidates: pendingCandidates,
          batchSummary,
          plan,
          productionBlueprint,
          materialProductionQueue,
        },
        { status: 400 },
      );
    }

    try {
      const { generatedAssets } = await generateMaterialImageBatch({
        apiKey,
        candidates: pendingCandidates,
        projectId,
        plan,
      });
      const refreshedPayload = buildMaterialImagesPayload(projectId);

      return Response.json({
        status: "batch_generated",
        model: getImageModel(),
        assets: generatedAssets,
        batchSummary: {
          ...batchSummary,
          generated: generatedAssets.length,
        },
        plan: refreshedPayload?.plan ?? buildPlan(projectId),
        productionBlueprint: refreshedPayload?.productionBlueprint ?? productionBlueprint,
        materialProductionQueue: refreshedPayload?.materialProductionQueue ?? materialProductionQueue,
      });
    } catch (error) {
      return Response.json(
        {
          error: error instanceof Error ? error.message : "整套素材图生成失败。",
          status: "batch_generation_failed",
          model: getImageModel(),
          batchSummary,
          plan,
          productionBlueprint,
          materialProductionQueue,
        },
        { status: 500 },
      );
    }
  }

  const recipeId = normalizeRecipeId(payload.recipeId);
  const candidate = plan.candidates.find((item) => item.recipeId === recipeId) ?? plan.candidates[0];

  if (!candidate) {
    return Response.json({ error: "当前项目没有可生成的素材图配方。" }, { status: 400 });
  }

  if (payload.confirmCost !== true) {
    return Response.json(
      {
        error: "生成高质量素材图会调用外部生图 API，请确认后再继续。",
        status: "needs_cost_confirmation",
        candidate,
        plan,
        productionBlueprint,
        materialProductionQueue,
      },
      { status: 400 },
    );
  }

  const apiKey = getRequiredEnv("OPENAI_API_KEY");

  if (!apiKey) {
    return Response.json(
      {
        error: "本机还没有可用于兜底生图的 OPENAI_API_KEY。可以先复制提示词使用内置生图，或配置后再点生成。",
        status: "needs_provider_config",
        missingEnvKeys: ["OPENAI_API_KEY"],
        candidate,
        plan,
        productionBlueprint,
        materialProductionQueue,
      },
      { status: 400 },
    );
  }

  try {
    const asset = await generateMaterialImageCandidate({
      apiKey,
      projectId,
      candidate,
    });
    const refreshedPayload = buildMaterialImagesPayload(projectId);

    return Response.json({
      status: "generated",
      model: getImageModel(),
      requestId: asset.requestId,
      asset,
      plan: refreshedPayload?.plan ?? buildPlan(projectId),
      productionBlueprint: refreshedPayload?.productionBlueprint ?? productionBlueprint,
      materialProductionQueue: refreshedPayload?.materialProductionQueue ?? materialProductionQueue,
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "素材图生成失败。",
        status: "generation_failed",
        model: getImageModel(),
        candidate,
        plan,
        productionBlueprint,
        materialProductionQueue,
      },
      { status: 500 },
    );
  }
}
