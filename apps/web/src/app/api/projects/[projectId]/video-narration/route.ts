import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fetch as undiciFetch, ProxyAgent } from "undici";

import { getExportBundle } from "@/lib/first-slice-project";
import type { AvatarExplainerProductionAudio } from "@/lib/avatar-explainer-video";

export const runtime = "nodejs";

const VOLCENGINE_TTS_ENDPOINT =
  process.env.VOLCENGINE_TTS_ENDPOINT ?? "https://openspeech.bytedance.com/api/v1/tts";
const OPENAI_TTS_ENDPOINT = "https://api.openai.com/v1/audio/speech";
const OPENAI_TTS_MODEL = process.env.OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts";
const OPENAI_TTS_VOICE = process.env.OPENAI_TTS_VOICE ?? "marin";
const LOCAL_DEV_HTTP_PROXY = "http://127.0.0.1:21882";

type ProviderUsed = "volcengine-doubao" | "openai-tts";

interface GeneratedNarrationAudio {
  audioBuffer: Buffer;
  durationMs: string | null;
  providerLabel: string;
  providerUsed: ProviderUsed;
  voiceLabel: string;
  voiceType: string;
}

function getRequiredEnv(key: string) {
  return process.env[key]?.trim() ?? "";
}

function toSafeAssetName(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function getVolcengineMissingEnvKeys(appid: string, token: string, cluster: string) {
  return [
    ["VOLCENGINE_TTS_APP_ID", appid],
    ["VOLCENGINE_TTS_ACCESS_TOKEN", token],
    ["VOLCENGINE_TTS_CLUSTER", cluster],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);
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

function buildNarrationPerformancePrompt(
  narrationPerformancePlan: AvatarExplainerProductionAudio["narrationPerformancePlan"],
) {
  return narrationPerformancePlan
    .map(
      (step) =>
        `${step.sceneIndex + 1}. ${step.emotionCue}/${step.pace}: ${step.voiceDirection} Pause ${step.pauseAfterMs}ms; pitch ${step.pitchShift >= 0 ? "+" : ""}${step.pitchShift}; avatar ${step.avatarGesture}.`,
    )
    .join("\n");
}

function getPlannedSilenceDurationMs(productionAudio: AvatarExplainerProductionAudio) {
  if (productionAudio.narrationPerformancePlan.length === 0) {
    return productionAudio.silenceDurationMs;
  }

  const averagePauseMs =
    productionAudio.narrationPerformancePlan.reduce((total, step) => total + step.pauseAfterMs, 0) /
    productionAudio.narrationPerformancePlan.length;

  return Math.max(productionAudio.silenceDurationMs, Math.round(Math.min(320, averagePauseMs)));
}

async function buildVolcengineDoubaoAudio({
  appid,
  cluster,
  productionAudio,
  projectId,
  text,
  token,
}: {
  appid: string;
  cluster: string;
  productionAudio: AvatarExplainerProductionAudio;
  projectId: string;
  text: string;
  token: string;
}): Promise<GeneratedNarrationAudio> {
  const reqid = randomUUID();
  const voiceType = getRequiredEnv("VOLCENGINE_TTS_VOICE_TYPE") || productionAudio.voiceType;
  const plannedSilenceDurationMs = getPlannedSilenceDurationMs(productionAudio);
  const response = await fetch(VOLCENGINE_TTS_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer;${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      app: {
        appid,
        token,
        cluster,
      },
      user: {
        uid: projectId,
      },
      audio: {
        voice_type: voiceType,
        encoding: productionAudio.encoding,
        rate: productionAudio.sampleRateHz,
        speed_ratio: productionAudio.speedRatio,
        volume_ratio: productionAudio.volumeRatio,
        pitch_ratio: productionAudio.pitchRatio,
        emotion: productionAudio.emotion,
        language: productionAudio.language,
      },
      request: {
        reqid,
        text,
        text_type: "plain",
        operation: "query",
        silence_duration: plannedSilenceDurationMs,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const result = (await response.json()) as {
    addition?: {
      duration?: string;
    };
    code?: number;
    data?: string;
    message?: string;
  };

  if (result.code !== 3000 || !result.data) {
    throw new Error(result.message || "正式口播生成失败，服务没有返回音频。");
  }

  return {
    audioBuffer: Buffer.from(result.data, "base64"),
    durationMs: result.addition?.duration ?? null,
    providerLabel: productionAudio.providerLabel,
    providerUsed: "volcengine-doubao",
    voiceLabel: productionAudio.voiceLabel,
    voiceType,
  };
}

async function buildOpenAiTtsAudio({
  apiKey,
  productionAudio,
  text,
}: {
  apiKey: string;
  productionAudio: AvatarExplainerProductionAudio;
  text: string;
}): Promise<GeneratedNarrationAudio> {
  const dispatcher = getOpenAiProxyDispatcher();
  const narrationPerformancePrompt = buildNarrationPerformancePrompt(productionAudio.narrationPerformancePlan);
  const response = await undiciFetch(OPENAI_TTS_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OPENAI_TTS_MODEL,
      voice: OPENAI_TTS_VOICE,
      input: text,
      instructions: `${productionAudio.voiceActingDirection}\n${productionAudio.voicePerformancePrompt}\n${narrationPerformancePrompt}\n请使用自然中文短视频口播语气，像真实博主轻快分享，不要播音腔。按每幕的 emotion/pace/pause 表演，但不要把标签读出来。`,
      response_format: "mp3",
      speed: productionAudio.speedRatio,
    }),
    ...(dispatcher ? { dispatcher } : {}),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return {
    audioBuffer: Buffer.from(await response.arrayBuffer()),
    durationMs: null,
    providerLabel: "OpenAI 情绪口播（备用）",
    providerUsed: "openai-tts",
    voiceLabel: OPENAI_TTS_VOICE,
    voiceType: productionAudio.voiceType,
  };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = await readPayload(request);

  if (payload.confirmCost !== true) {
    return Response.json(
      {
        error: "生成正式口播会调用外部 TTS 服务，请确认后再继续。",
        status: "needs_cost_confirmation",
      },
      { status: 400 },
    );
  }

  const bundle = getExportBundle(projectId);

  if (!bundle) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const video = bundle.compiledObjects.avatarExplainerVideo;
  const productionAudio = video.renderPackage.productionAudio;
  const text = productionAudio.humanizedTtsScript.join("\n");
  const textBytes = Buffer.byteLength(text, "utf8");

  if (textBytes > productionAudio.textByteLimit) {
    return Response.json(
      {
        error: "当前口播脚本文本过长，需要先按分镜分段生成。",
        status: "script_too_long",
        textBytes,
        textByteLimit: productionAudio.textByteLimit,
      },
      { status: 400 },
    );
  }

  const appid = getRequiredEnv("VOLCENGINE_TTS_APP_ID");
  const token = getRequiredEnv("VOLCENGINE_TTS_ACCESS_TOKEN");
  const cluster = getRequiredEnv("VOLCENGINE_TTS_CLUSTER");
  const openAiApiKey = getRequiredEnv("OPENAI_API_KEY");
  const missingVolcengineEnvKeys = getVolcengineMissingEnvKeys(appid, token, cluster);
  const hasVolcengineConfig = missingVolcengineEnvKeys.length === 0;
  const hasOpenAiFallback = Boolean(openAiApiKey);

  if (!hasVolcengineConfig && !hasOpenAiFallback) {
    return Response.json(
      {
        error:
          "还没有配置正式口播服务。请配置火山引擎 TTS，或配置 OPENAI_API_KEY 作为 OpenAI 备用拟人口播。",
        status: "needs_provider_config",
        missingEnvKeys: [...missingVolcengineEnvKeys, "OPENAI_API_KEY"],
        productionAudio,
        providerOptions: ["VOLCENGINE_TTS_*", "OPENAI_API_KEY"],
      },
      { status: 428 },
    );
  }

  let generatedAudio: GeneratedNarrationAudio | null = null;
  let fallbackReason: string | null = null;

  if (hasVolcengineConfig) {
    try {
      generatedAudio = await buildVolcengineDoubaoAudio({
        appid,
        cluster,
        productionAudio,
        projectId,
        text,
        token,
      });
    } catch (error) {
      fallbackReason = error instanceof Error ? error.message : "Volcengine TTS failed.";

      if (!hasOpenAiFallback) {
        return Response.json(
          {
            detail: fallbackReason,
            error: "正式口播生成失败，请稍后重试。",
            status: "provider_error",
          },
          { status: 502 },
        );
      }
    }
  }

  if (!generatedAudio && hasOpenAiFallback) {
    try {
      generatedAudio = await buildOpenAiTtsAudio({
        apiKey: openAiApiKey,
        productionAudio,
        text,
      });
    } catch (error) {
      return Response.json(
        {
          detail: error instanceof Error ? error.message : "OpenAI TTS failed.",
          error: "OpenAI 备用拟人口播生成失败，请检查 API Key 或稍后重试。",
          fallbackReason,
          status: "provider_error",
        },
        { status: 502 },
      );
    }
  }

  if (!generatedAudio) {
    return Response.json(
      {
        error: "没有可用的正式口播服务。",
        status: "needs_provider_config",
        missingEnvKeys: [...missingVolcengineEnvKeys, "OPENAI_API_KEY"],
        productionAudio,
      },
      { status: 428 },
    );
  }

  const reqid = randomUUID();
  const assetName = `${toSafeAssetName(productionAudio.scriptId)}-${generatedAudio.providerUsed}-${toSafeAssetName(generatedAudio.voiceLabel)}.mp3`;
  const publicAudioPath = `/generated/audio/${assetName}`;
  const audioFilePath = path.join(process.cwd(), "public", "generated", "audio", assetName);

  await mkdir(path.dirname(audioFilePath), { recursive: true });
  await writeFile(audioFilePath, generatedAudio.audioBuffer);

  return Response.json({
    assetPath: publicAudioPath,
    durationMs: generatedAudio.durationMs,
    fallbackReason,
    productionAudio: {
      ...productionAudio,
      assetPath: publicAudioPath,
      provider: generatedAudio.providerUsed,
      providerLabel: generatedAudio.providerLabel,
      status: "generated",
      voiceLabel: generatedAudio.voiceLabel,
      voiceType: generatedAudio.voiceType,
    },
    providerUsed: generatedAudio.providerUsed,
    reqid,
    status: "generated",
  });
}
