"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { AssetType } from "@/lib/first-slice-project";

type AcknowledgementWritebackResponse = {
  error?: string;
  acknowledgement?: {
    platformLabel: string;
    sourceKind: string;
    confidence: number;
  };
};

interface ExportPublishActionsProps {
  projectId: string;
  assetType: AssetType;
  targetChannel: string;
  draftText: string;
  publishUrl: string;
  latestSubmittedEventId: string | null;
  latestSubmittedWritebackHref: string | null;
  latestSubmittedAcknowledgementHref: string | null;
}

export function ExportPublishActions({
  projectId,
  assetType,
  targetChannel,
  draftText,
  publishUrl,
  latestSubmittedEventId,
  latestSubmittedWritebackHref,
  latestSubmittedAcknowledgementHref,
}: ExportPublishActionsProps) {
  const router = useRouter();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [publishState, setPublishState] = useState<"idle" | "submitting" | "submitted" | "failed">("idle");
  const [acknowledgementText, setAcknowledgementText] = useState("");
  const [acknowledgementState, setAcknowledgementState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [acknowledgementPlatformLabel, setAcknowledgementPlatformLabel] = useState("");
  const [message, setMessage] = useState("");

  async function copyMaterial() {
    try {
      await writeClientClipboardText(draftText);
      setCopyState("copied");
      setMessage("图文素材已复制，可以直接粘贴到平台发布页。");
    } catch {
      setCopyState("failed");
      setMessage("自动复制失败，请手动复制页面里的图文素材。");
    }
  }

  async function openPublishPage() {
    setPublishState("submitting");
    setMessage("");

    const note = `已将图文素材提交到 ${targetChannel} 发布页，等待平台审核或发布结果。`;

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
        throw new Error(payload.error || "记录提交状态失败。");
      }

      setPublishState("submitted");
      setMessage("已先记录“已提交渠道”，现在可以去平台完成发布。");
      window.open(publishUrl, "_blank", "noopener,noreferrer");
      router.refresh();
    } catch (error) {
      setPublishState("failed");
      setMessage(error instanceof Error ? error.message : "记录提交状态失败。");
    }
  }

  async function submitAcknowledgement() {
    const receiptText = acknowledgementText.trim();

    if (!receiptText) {
      setAcknowledgementState("failed");
      setMessage("请先粘贴平台返回的提交确认或审核编号。");
      return;
    }

    if (!latestSubmittedEventId) {
      setAcknowledgementState("failed");
      setMessage("需要先保存发布记录，再写回平台回执。");
      return;
    }

    setAcknowledgementState("saving");
    setMessage("");

    try {
      const response = await fetch(`/api/projects/${projectId}/feedback/acknowledgement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assetType,
          channel: targetChannel,
          receiptText: acknowledgementText,
          submissionReferenceId: latestSubmittedEventId,
        }),
      });
      const payload = (await response.json()) as AcknowledgementWritebackResponse;

      if (!response.ok) {
        throw new Error(payload.error || "保存平台提交确认失败。");
      }

      const platformLabel = payload.acknowledgement?.platformLabel || targetChannel;
      setAcknowledgementPlatformLabel(platformLabel);
      setAcknowledgementState("saved");
      setMessage(`识别平台：${platformLabel}，提交确认已保存。`);
      router.refresh();
    } catch (error) {
      setAcknowledgementState("failed");
      setMessage(error instanceof Error ? error.message : "保存平台提交确认失败。");
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={copyMaterial}
          className="btn-secondary inline-flex min-h-[104px] items-center justify-center gap-4 rounded-[18px] px-6 py-5 text-xl font-semibold"
        >
          <span className="text-3xl">□</span>
          <span className="flex flex-col items-start text-left">
            <span>
              {copyState === "copied" ? "已复制图文素材" : copyState === "failed" ? "复制失败" : "复制图文素材"}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={openPublishPage}
          disabled={publishState === "submitting"}
          className="btn-primary inline-flex min-h-[104px] items-center justify-center gap-4 rounded-[18px] px-6 py-5 text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span className="text-3xl">↗</span>
          <span className="flex flex-col items-start text-left">
            <span>
              {publishState === "submitting"
                ? "正在记录提交..."
                : publishState === "submitted"
                  ? "已打开小红书发布页"
                  : "打开小红书发布页"}
            </span>
            <span className="mt-1 text-sm font-medium text-white/85">将内容带入发布页，支持编辑</span>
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

      <div className="rounded-[24px] border border-[var(--line)] bg-white/70 p-4 shadow-[0_16px_40px_rgba(80,48,20,0.06)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-base font-semibold text-[var(--ink)]">粘贴平台提交确认</p>
            <p className="mt-1 text-sm leading-6 text-[var(--ink-soft)]">
              发布页出现提交成功、审核编号或草稿确认后，复制到这里，系统会自动识别平台并保存到本次分发记录。
            </p>
          </div>
          {acknowledgementPlatformLabel ? (
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              识别平台：{acknowledgementPlatformLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_auto]">
          <textarea
            value={acknowledgementText}
            onChange={(event) => setAcknowledgementText(event.target.value)}
            rows={3}
            placeholder="例如：抖音提交成功，审核编号 DY-20260609-1024，当前审核中。"
            className="min-h-[92px] w-full resize-none rounded-[18px] border border-[var(--line)] bg-white px-4 py-3 text-sm leading-6 text-[var(--ink)] outline-none transition focus:border-[var(--orange)] focus:ring-4 focus:ring-orange-100"
          />
          <button
            type="button"
            onClick={submitAcknowledgement}
            disabled={acknowledgementState === "saving"}
            className="btn-primary inline-flex min-h-[52px] items-center justify-center rounded-[18px] px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70 lg:self-end"
          >
            {acknowledgementState === "saving"
              ? "保存中..."
              : acknowledgementState === "saved"
                ? "已保存确认"
                : "保存提交确认"}
          </button>
        </div>
      </div>
    </div>
  );
}
