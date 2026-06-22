"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type ImportTarget = "website" | "readme" | "comparison";

interface HomeIngestPanelProps {
  projectId: string;
  pendingDraftCount: number;
}

const targetLabels: Record<ImportTarget, string> = {
  website: "商品详情页",
  readme: "产品介绍",
  comparison: "竞品资料",
};

const supportedFormats = [
  { label: "商品图", hint: "JPG/PNG" },
  { label: "文档", hint: "PDF/DOC" },
  { label: "链接", hint: "网页/商品页" },
  { label: "录屏", hint: "MP4/MOV" },
];

const supportedPlatforms = ["小红书", "抖音", "视频号", "更多平台敬请期待"];

function inferFileTarget(fileName: string, fallbackTarget: ImportTarget): ImportTarget {
  const normalizedName = fileName.toLowerCase();

  if (normalizedName.includes("readme") || normalizedName.endsWith(".md")) {
    return "readme";
  }

  if (normalizedName.includes("compare") || normalizedName.includes("competitor") || normalizedName.includes("对比")) {
    return "comparison";
  }

  return fallbackTarget;
}

export function HomeIngestPanel({ projectId, pendingDraftCount }: HomeIngestPanelProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [target, setTarget] = useState<ImportTarget>("website");
  const [isImporting, setIsImporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function importUrl() {
    const url = sourceUrl.trim();

    if (!url) {
      setErrorMessage("请先粘贴商品详情页、品牌官网或竞品资料链接。");
      setMessage(null);
      return;
    }

    setIsImporting(true);
    setErrorMessage(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/sources/import`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target,
          url,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "读取链接失败。");
      }

      setSourceUrl("");
      setMessage(`已读取${targetLabels[target]}。确认资料后，素材包会用这些信息重新生成。`);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "读取链接失败。");
    } finally {
      setIsImporting(false);
    }
  }

  async function importFile(file: File | null) {
    if (!file) {
      return;
    }

    const inferredTarget = inferFileTarget(file.name, target);
    const formData = new FormData();
    formData.set("target", inferredTarget);
    formData.set("file", file);

    setIsImporting(true);
    setErrorMessage(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/sources/import`, {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "导入文件失败。");
      }

      setMessage(`已从 ${file.name} 读取${targetLabels[inferredTarget]}。下一步请确认资料，更新产品分析。`);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "导入文件失败。");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div data-home-ingest-panel="source-import" className="mt-2">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          importFile(event.dataTransfer.files[0] ?? null);
        }}
        disabled={isImporting}
        className={`w-full rounded-[22px] border border-dashed px-5 py-4 text-center transition-colors sm:px-6 ${
          isDragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]/55"
            : "border-[color:rgba(255,143,94,0.42)] bg-[var(--paper-soft)]"
        } disabled:cursor-not-allowed disabled:opacity-70`}
      >
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--accent-soft)] text-3xl font-light text-[var(--accent)]">
          ↑
        </span>
        <span className="mt-2 block text-lg font-semibold">
          {isImporting ? "正在读取资料..." : "上传产品资料或粘贴链接"}
        </span>
        <span className="mt-1 block text-sm text-[var(--ink-soft)]">
          支持图片、文档、链接、录屏等多种格式
        </span>
        <span className="mt-2 flex flex-wrap justify-center gap-2">
          {supportedFormats.map((format) => (
            <span
              key={format.label}
              className="inline-flex items-center gap-1 rounded-[10px] border border-[#ebd8c5] bg-white/86 px-3 py-1.5 text-xs font-semibold text-[var(--ink-soft)]"
            >
              <span className="font-bold text-[var(--ink)]">{format.label}</span>
              <span>{format.hint}</span>
            </span>
          ))}
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,.txt,.html,.htm,.json,text/*,application/json"
        className="sr-only"
        disabled={isImporting}
        onChange={(event) => {
          importFile(event.target.files?.[0] ?? null);
          event.currentTarget.value = "";
        }}
      />

      <div className="surface-card mt-3 rounded-[16px] px-4 py-2.5">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(targetLabels) as ImportTarget[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTarget(item)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                target === item
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--paper-strong)] text-[var(--ink-soft)]"
              }`}
            >
              {targetLabels[item]}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <span className="text-lg text-[var(--ink-soft)]">#</span>
          <input
            value={sourceUrl}
            onChange={(event) => setSourceUrl(event.target.value)}
            placeholder={`粘贴${targetLabels[target]}链接`}
            className="min-w-0 flex-1 rounded-[12px] border border-[var(--border)] bg-white/82 px-3 py-1.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
          />
          <button
            type="button"
            onClick={importUrl}
            disabled={isImporting}
            className="btn-secondary rounded-[12px] px-3 py-1.5 text-center text-xs font-semibold text-[var(--ink-soft)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isImporting ? "读取中" : "获取内容"}
          </button>
        </div>
      </div>

      <div className="mt-2.5">
        <p className="text-sm font-semibold text-[var(--ink-soft)]">支持的平台素材生成</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {supportedPlatforms.map((platform) => (
            <span
              key={platform}
              className="inline-flex items-center rounded-full border border-[#ebd8c5] bg-white/76 px-4 py-1.5 text-xs font-semibold text-[var(--ink)]"
            >
              {platform}
            </span>
          ))}
        </div>
      </div>

      {message ? (
        <div className="mt-3 rounded-[14px] border border-[var(--success)]/20 bg-[var(--success)]/8 px-4 py-3 text-sm leading-6 text-[var(--success)]">
          {message}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="mt-3 rounded-[14px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm leading-6 text-[var(--danger)]">
          {errorMessage}
        </div>
      ) : null}

      <div className="mt-3">
        <Link
          href={`/projects/${projectId}/assets`}
          className="btn-primary home-primary-cta inline-flex min-h-[52px] w-full items-center justify-center rounded-[18px] px-6 py-3.5 text-lg font-semibold tracking-[-0.03em] text-white shadow-[0_22px_40px_rgba(255,96,46,0.28)]"
        >
          ✦ 生成我的平台素材包 →
        </Link>
        {pendingDraftCount > 0 ? (
          <Link
            href={`/projects/${projectId}/sources`}
            className="mt-2 block text-center text-xs font-semibold text-[var(--accent-strong)]"
          >
            已有 {pendingDraftCount} 条新资料待确认，去来源页复核
          </Link>
        ) : (
          <p className="mt-2 text-center text-xs text-[var(--ink-soft)]">
            无需信用卡，免费试用，确认后再生成平台素材包
          </p>
        )}
      </div>
    </div>
  );
}
