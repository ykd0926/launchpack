"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { AssetType } from "@/lib/first-slice-project";

interface ExportVideoHandoffActionsProps {
  projectId: string;
  assetType: AssetType;
  targetChannel: string;
  copyText: string;
  previewHref: string;
  publishUrl: string;
  latestSubmittedWritebackHref: string | null;
  latestSubmittedAcknowledgementHref: string | null;
}

export function ExportVideoHandoffActions({
  projectId,
  assetType,
  targetChannel,
  copyText,
  previewHref,
  publishUrl,
  latestSubmittedWritebackHref,
  latestSubmittedAcknowledgementHref,
}: ExportVideoHandoffActionsProps) {
  const router = useRouter();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "submitted" | "failed">("idle");
  const [message, setMessage] = useState("");

  async function copyVideoScript() {
    try {
      await writeClientClipboardText(copyText);
      setCopyState("copied");
      setMessage("视频脚本已复制，可以交给剪辑或带入抖音发布准备。");
    } catch {
      setCopyState("failed");
      setMessage("自动复制失败，请先打开视频预览页手动复制脚本。");
    }
  }

  async function openVideoPublishPage() {
    setSubmitState("submitting");
    setMessage("");

    const note = `已将抖音视频素材提交到 ${targetChannel} 发布页，等待平台审核或发布结果。`;

    try {
      const response = await fetch(`/api/projects/${projectId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assetType,
          eventType: "submitted",
          note,
          publishReceipt: {
            channel: targetChannel,
            externalUrl: publishUrl,
            outcomeSummary: note,
            scheduledAt: "",
            submissionReferenceId: "",
            externalAcknowledgement: null,
            channelOutcome: {
              status: "pending_review",
              rejectionReason: "",
            },
            executionChecklist: {
              materialChecked: true,
              linkChecked: true,
              formatChecked: true,
              scheduleChecked: false,
            },
          },
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "记录视频提交状态失败。");
      }

      setSubmitState("submitted");
      setMessage("已记录抖音视频已提交渠道，现在可以去平台完成发布。");
      window.open(publishUrl, "_blank", "noopener,noreferrer");
      router.refresh();
    } catch (error) {
      setSubmitState("failed");
      setMessage(error instanceof Error ? error.message : "记录视频提交状态失败。");
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-3">
        <Link
          href={previewHref}
          className="btn-secondary inline-flex min-h-[76px] items-center justify-center gap-3 rounded-[18px] px-5 py-4 text-base font-semibold"
        >
          <span className="text-2xl">▶</span>
          <span className="flex flex-col items-start text-left">
            <span>查看视频成片</span>
            <span className="mt-1 text-xs font-medium text-[var(--ink-soft)]">确认画面、讲解和节奏</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={copyVideoScript}
          className="btn-secondary inline-flex min-h-[76px] items-center justify-center gap-3 rounded-[18px] px-5 py-4 text-base font-semibold"
        >
          <span className="text-2xl">□</span>
          <span className="flex flex-col items-start text-left">
            <span>
              {copyState === "copied" ? "已复制视频脚本" : copyState === "failed" ? "复制失败" : "复制视频脚本"}
            </span>
            <span className="mt-1 text-xs font-medium text-[var(--ink-soft)]">口播、分镜、字幕一并带走</span>
          </span>
        </button>

        <button
          type="button"
          onClick={openVideoPublishPage}
          disabled={submitState === "submitting"}
          className="btn-primary inline-flex min-h-[76px] items-center justify-center gap-3 rounded-[18px] px-5 py-4 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span className="text-2xl">↗</span>
          <span className="flex flex-col items-start text-left">
            <span>
              {submitState === "submitting"
                ? "正在记录提交..."
                : submitState === "submitted"
                  ? "已打开抖音发布页"
                  : "打开抖音发布页并记录提交"}
            </span>
            <span className="mt-1 text-xs font-medium text-white/85">先写入状态，再去平台发布</span>
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className={message ? "text-sm text-[var(--ink-soft)]" : "text-sm text-transparent"}>{message || "操作状态"}</p>
        {latestSubmittedWritebackHref ? (
          <div className="flex flex-wrap gap-2">
            {latestSubmittedAcknowledgementHref ? (
              <Link
                href={latestSubmittedAcknowledgementHref}
                className="btn-secondary inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-[var(--ink-soft)]"
              >
                补充提交确认
              </Link>
            ) : null}
            <Link
              href={latestSubmittedWritebackHref}
              className="btn-secondary inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-[var(--ink-soft)]"
            >
              同步渠道回执
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
