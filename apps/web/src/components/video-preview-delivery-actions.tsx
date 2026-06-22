"use client";

import Link from "next/link";
import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { AvatarExplainerProductionAudio } from "@/lib/avatar-explainer-video";

interface VideoPreviewDeliveryActionsProps {
  copyText: string;
  exportHref: string;
  projectId: string;
  productionAudio: AvatarExplainerProductionAudio;
}

interface VideoPackagePayload {
  fileName: string;
  mimeType: string;
  content: string;
  error?: string;
}

function downloadTextFile({ fileName, mimeType, content }: VideoPackagePayload) {
  const blob = new Blob([content], { type: `${mimeType}; charset=utf-8` });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function VideoPreviewDeliveryActions({
  copyText,
  exportHref,
  projectId,
  productionAudio,
}: VideoPreviewDeliveryActionsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [audioState, setAudioState] = useState<
    "idle" | "generating" | "generated" | "needs-config" | "failed"
  >("idle");
  const [audioMessage, setAudioMessage] = useState("");
  const [generatedAudioPath, setGeneratedAudioPath] = useState(productionAudio.assetPath);
  const [generatedProvider, setGeneratedProvider] = useState<string | null>(null);
  const [packageState, setPackageState] = useState<"idle" | "downloading" | "ready" | "failed">("idle");
  const [packageMessage, setPackageMessage] = useState("");
  const [renderState, setRenderState] = useState<"idle" | "rendering" | "rendered" | "needs-renderer" | "failed">(
    "idle",
  );
  const [renderMessage, setRenderMessage] = useState("");
  const [renderedVideoPath, setRenderedVideoPath] = useState<string | null>(null);
  const requiredEnvCount = productionAudio.envKeys.length;
  const productionAudioStatus =
    audioState === "generated" || generatedAudioPath
      ? "正式口播音频已生成"
      : productionAudio.status === "generated"
        ? "正式口播音频已生成"
        : "正式口播音频待生成";
  const previewFallbackLabel =
    productionAudio.previewFallback === "browser-speech-synthesis"
      ? "当前试听为浏览器机械临时试听"
      : "当前试听为临时预览音";

  const providerLabel =
    generatedProvider ??
    (productionAudio.status === "generated" ? productionAudio.providerLabel : "豆包优先 / OpenAI 备用");

  async function copyVideoScript() {
    try {
      await writeClientClipboardText(copyText);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  async function generateProductionAudio() {
    setAudioState("generating");
    setAudioMessage("正在生成高质量口播音频...");

    try {
      const response = await fetch(`/api/projects/${projectId}/video-narration`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ confirmCost: true }),
      });
      const result = (await response.json()) as {
        error?: string;
        assetPath?: string;
        providerUsed?: "volcengine-doubao" | "openai-tts";
        missingEnvKeys?: string[];
        status?: string;
      };

      if (response.status === 428) {
        setAudioState("needs-config");
        setAudioMessage(`需要先配置：${(result.missingEnvKeys ?? productionAudio.envKeys).join(" / ")}`);
        return;
      }

      if (!response.ok || !result.assetPath) {
        setAudioState("failed");
        setAudioMessage(result.error ?? "口播音频生成失败，请稍后再试。");
        return;
      }

      setGeneratedAudioPath(result.assetPath);
      setGeneratedProvider(
        result.providerUsed === "openai-tts"
          ? "OpenAI 情绪口播（备用）"
          : result.providerUsed === "volcengine-doubao"
            ? "豆包拟人口播"
            : null,
      );
      setAudioState("generated");
      setAudioMessage("拟人 MP3 口播已生成，可以用于最终成片。");
    } catch {
      setAudioState("failed");
      setAudioMessage("口播音频生成失败，请检查网络或服务配置。");
    }
  }

  async function downloadVideoPackage() {
    setPackageState("downloading");
    setPackageMessage("正在准备成片制作包...");

    try {
      const response = await fetch(`/api/projects/${projectId}/video-package`);
      const result = (await response.json()) as VideoPackagePayload;

      if (!response.ok || !result.content) {
        setPackageState("failed");
        setPackageMessage(result.error ?? "成片制作包准备失败，请稍后再试。");
        return;
      }

      downloadTextFile(result);
      setPackageState("ready");
      setPackageMessage("成片制作包已下载，里面包含画面、字幕、口播和时间线。");
    } catch {
      setPackageState("failed");
      setPackageMessage("成片制作包下载失败，请检查浏览器下载权限。");
    }
  }

  async function renderMp4Video() {
    setRenderState("rendering");
    setRenderMessage("正在启动本地渲染器生成 MP4...");

    try {
      const response = await fetch(`/api/projects/${projectId}/video-render`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ confirmRender: true }),
      });
      const result = (await response.json()) as {
        assetPath?: string;
        error?: string;
        renderCommand?: string;
        status?: string;
      };

      if (response.status === 428 || result.status === "needs_renderer") {
        setRenderState("needs-renderer");
        setRenderMessage(result.error ?? "本地渲染器暂时不可用，请先确认浏览器和转码工具。");
        return;
      }

      if (!response.ok || !result.assetPath) {
        setRenderState("failed");
        setRenderMessage(result.error ?? "MP4 成片生成失败，请稍后再试。");
        return;
      }

      setRenderedVideoPath(result.assetPath);
      setRenderState("rendered");
      setRenderMessage("MP4 成片已生成，可以下载或继续分发确认。");
    } catch {
      setRenderState("failed");
      setRenderMessage("MP4 成片生成失败，请检查本地渲染器或开发服务。");
    }
  }

  return (
    <section
      data-video-delivery-actions="douyin-avatar-explainer"
      className="surface-card rounded-[24px] border border-[var(--accent)]/20 bg-[#fffaf4] p-5 shadow-[0_20px_44px_rgba(255,105,48,0.12)]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">成片已准备</p>
          <h2 className="mt-2 text-2xl font-semibold">先看成片，再确认分发</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
            画面、字幕和口播都已合成到预览里；确认节奏顺眼后，就可以带着素材去分发。
          </p>
        </div>
        <span className="inline-flex w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--signal)]">
          9:16 成片预览
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={copyVideoScript}
          className="btn-secondary inline-flex min-h-[82px] items-center justify-center gap-3 rounded-[18px] px-5 py-4 text-base font-semibold"
        >
          <span className="text-2xl">□</span>
          <span className="flex flex-col items-start text-left">
            <span>
              {copyState === "copied" ? "已复制口播文案" : copyState === "failed" ? "复制失败" : "复制口播文案"}
            </span>
            <span className="mt-1 text-xs font-medium text-[var(--ink-soft)]">口播、字幕、画面顺序</span>
          </span>
        </button>

        <Link
          href={exportHref}
          className="btn-primary inline-flex min-h-[82px] items-center justify-center gap-3 rounded-[18px] px-5 py-4 text-base font-semibold"
        >
          <span className="text-2xl">↗</span>
          <span className="flex flex-col items-start text-left">
            <span>进入分发确认</span>
            <span className="mt-1 text-xs font-medium text-white/85">复制素材或打开发布页</span>
          </span>
        </Link>
      </div>

      <div
        data-video-package-card="html-deliverable"
        className="mt-4 rounded-[20px] border border-[#ffd0b8] bg-white/72 p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              成片制作包
            </p>
            <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">画面、字幕、口播和时间线一并带走</h3>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              下载后可以离线预览，也可以交给剪辑或渲染工具继续生成 MP4；这一步不会自动发布，也不会调用外部服务。
            </p>
          </div>
          <button
            data-video-package-download="html"
            type="button"
            onClick={downloadVideoPackage}
            disabled={packageState === "downloading"}
            className="inline-flex min-h-10 w-fit items-center justify-center rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
          >
            {packageState === "downloading" ? "准备中..." : "下载成片制作包"}
          </button>
        </div>

        <p
          className={`mt-3 rounded-[14px] px-3 py-2 text-xs font-semibold ${
            packageState === "failed" ? "bg-[#fff1ef] text-[#b7462f]" : "bg-[#fff8ed] text-[var(--ink-soft)]"
          }`}
        >
          {packageMessage || "成片包会包含当前预览画面、字幕、口播文案和分镜时间线。"}
        </p>
      </div>

      <div
        data-video-render-card="mp4"
        className="mt-4 rounded-[20px] border border-[#ffd0b8] bg-white/72 p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              MP4 成片
            </p>
            <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">把当前预览渲染成可上传视频</h3>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              会在本地视频渲染器里生成草稿 MP4；如果缺少浏览器、转码工具或渲染环境，会明确提示需要补齐。
            </p>
          </div>
          <button
            type="button"
            onClick={renderMp4Video}
            disabled={renderState === "rendering"}
            className="inline-flex min-h-10 w-fit items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
          >
            {renderState === "rendering" ? "渲染中..." : renderedVideoPath ? "重新生成 MP4" : "生成 MP4 成片"}
          </button>
        </div>

        {renderedVideoPath ? (
          <div className="mt-3 rounded-[16px] border border-[#d9eee6] bg-[#f4fbf8] p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-[var(--signal)]">MP4 成片下载</p>
              <a
                href={renderedVideoPath}
                download
                className="inline-flex w-fit rounded-full bg-[var(--signal)] px-3 py-1 text-xs font-semibold text-white"
              >
                下载 MP4
              </a>
            </div>
            <video className="mt-3 aspect-[9/16] max-h-[420px] w-full rounded-[14px] bg-black" controls src={renderedVideoPath}>
              <track kind="captions" />
            </video>
          </div>
        ) : null}

        <p
          className={`mt-3 rounded-[14px] px-3 py-2 text-xs font-semibold ${
            renderState === "failed" || renderState === "needs-renderer"
              ? "bg-[#fff1ef] text-[#b7462f]"
              : "bg-[#fff8ed] text-[var(--ink-soft)]"
          }`}
        >
          {renderMessage || "渲染前会先检查当前成片工程；这一步只生成本地视频文件，不会自动发布。"}
        </p>
      </div>

      <div
        data-video-production-audio="volcengine-doubao"
        data-production-audio-asset-card="final-narration"
        className="mt-4 rounded-[20px] border border-[#ffd0b8] bg-white/72 p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              正式口播资产
            </p>
            <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">{productionAudioStatus}</h3>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              {previewFallbackLabel}，声音会偏机械，临时试听不作为最终成片音频；正式成片会豆包优先，未配置豆包时用 OpenAI 备用生成情绪版 MP3，让语气更接近真人短视频种草内容。
            </p>
          </div>
          <button
            type="button"
            onClick={generateProductionAudio}
            disabled={audioState === "generating"}
            className="inline-flex min-h-10 w-fit items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
          >
            {audioState === "generating" ? "生成中..." : generatedAudioPath ? "重新生成口播" : "生成高质量口播"}
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <span className="rounded-full bg-[#fff3ec] px-3 py-2 text-xs font-semibold text-[var(--ink-soft)]">
            {providerLabel}
          </span>
          <span className="rounded-full bg-[#fff3ec] px-3 py-2 text-xs font-semibold text-[var(--ink-soft)]">
            {productionAudio.voiceLabel} / {productionAudio.emotion}
          </span>
          <span className="rounded-full bg-[#fff3ec] px-3 py-2 text-xs font-semibold text-[var(--ink-soft)]">
            {productionAudio.encoding.toUpperCase()} / {productionAudio.sampleRateHz / 1000}kHz
          </span>
        </div>

        <div data-production-audio-checklist="ready" className="mt-4 grid gap-2 sm:grid-cols-2">
          <p className="rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)]">
            生成前检查：{productionAudio.humanizedTtsScript.length} 段真人口播已锁定，脚本上限{" "}
            {productionAudio.textByteLimit} bytes
          </p>
          <p className="rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)]">
            服务配置：需要 {requiredEnvCount} 个 TTS 环境变量；未配置时只提示，不会扣费
          </p>
          <p className="rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)]">
            声音参数：语速 {productionAudio.speedRatio} / 音高 {productionAudio.pitchRatio} / 情绪{" "}
            {productionAudio.emotion}
          </p>
          <p className="rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)]">
            交付目标：生成后保存为 MP3，可直接放进最终短视频
          </p>
          <p className="rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)] sm:col-span-2">
            表演方向：{productionAudio.voiceActingDirection}
          </p>
        </div>

        {audioMessage ? (
          <p
            className={`mt-3 rounded-[14px] px-3 py-2 text-xs font-semibold ${
              audioState === "failed" || audioState === "needs-config"
                ? "bg-[#fff1ef] text-[#b7462f]"
                : "bg-[#effbf6] text-[var(--signal)]"
            }`}
          >
            {audioMessage}
          </p>
        ) : null}

        {generatedAudioPath ? (
          <div className="mt-3 rounded-[16px] border border-[#d9eee6] bg-[#f4fbf8] p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-[var(--signal)]">MP3 成品下载</p>
              <a
                data-production-audio-download="mp3"
                href={generatedAudioPath}
                download
                className="inline-flex w-fit rounded-full bg-[var(--signal)] px-3 py-1 text-xs font-semibold text-white"
              >
                下载正式口播
              </a>
            </div>
            <audio className="mt-3 w-full" controls src={generatedAudioPath}>
              <track kind="captions" />
            </audio>
          </div>
        ) : (
          <p
            data-production-audio-download="mp3"
            className="mt-3 rounded-[14px] bg-[#fff8ed] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink-soft)]"
          >
            MP3 成品下载会在正式口播生成后出现；当前可以先复制口播文案或进入分发确认。
          </p>
        )}
      </div>
    </section>
  );
}
