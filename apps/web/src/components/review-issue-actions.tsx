"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ReviewIssue } from "@/lib/first-slice-project";

interface ReviewIssueAssetCheckSummary {
  impactedAssetCount: number;
  currentReceiptCount: number;
  staleReceiptCount: number;
  pendingCurrentStateCount: number;
}

interface ReviewIssueAssetActionTarget {
  label: string;
  href: string;
  hint: string;
  suggestedStatusLabel: string;
  ctaLabel: string;
}

interface ReviewIssueActionsProps {
  projectId: string;
  issue: ReviewIssue;
  assetCheckSummary?: ReviewIssueAssetCheckSummary;
  assetActionTargets?: ReviewIssueAssetActionTarget[];
}

export function ReviewIssueActions({ projectId, issue, assetCheckSummary, assetActionTargets = [] }: ReviewIssueActionsProps) {
  const router = useRouter();
  const [note, setNote] = useState(issue.resolutionNote ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasAssetCheckSummary = (assetCheckSummary?.impactedAssetCount ?? 0) > 0;
  const hasOutstandingCurrentStateChecks =
    hasAssetCheckSummary &&
    ((assetCheckSummary?.staleReceiptCount ?? 0) > 0 || (assetCheckSummary?.pendingCurrentStateCount ?? 0) > 0);
  const currentStateChecksReady = hasAssetCheckSummary && !hasOutstandingCurrentStateChecks;

  function renderAssetActionTargets(title: string) {
    if (assetActionTargets.length === 0) {
      return null;
    }

    return (
      <div className="mt-3 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--danger)]">{title}</p>
        <div className="space-y-2">
          {assetActionTargets.map((target) => (
            <div
              key={target.href}
              className="rounded-[12px] border border-[var(--danger)]/20 bg-white/85 px-3 py-3 text-xs leading-6 text-[var(--ink-soft)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-[var(--ink)]">{target.label}</p>
                <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 font-semibold text-[var(--danger)]">
                  建议处置：{target.suggestedStatusLabel}
                </span>
              </div>
              <p className="mt-2">{target.hint}</p>
              <Link
                href={target.href}
                className="mt-2 inline-flex rounded-[10px] border border-[var(--danger)]/20 bg-white px-3 py-1.5 font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--paper)]"
              >
                {target.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  async function submit(action: "resolve" | "reopen") {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/review`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          issueId: issue.id,
          action,
          note,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "更新审核问题失败。");
      }

      if (action === "resolve") {
        setNote("");
      }

      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "更新审核问题失败。");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (issue.resolutionStatus === "resolved") {
    return (
      <div className="mt-4 space-y-3">
        <div className="rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 p-4 text-sm leading-7 text-[var(--success)]">
          <p className="font-semibold">已处理</p>
          <p className="mt-2">{issue.resolutionNote || "这条问题已在审核页标记为已处理。"}</p>
          {issue.resolvedAt ? <p className="mt-2 text-xs text-[var(--ink-soft)]">处理时间：{issue.resolvedAt.slice(0, 16).replace("T", " ")}</p> : null}
        </div>

        {hasAssetCheckSummary ? (
          <div
            className={`rounded-[16px] border p-4 text-sm leading-7 ${
              hasOutstandingCurrentStateChecks
                ? "border-[var(--danger)]/20 bg-[var(--danger)]/8 text-[var(--ink-soft)]"
                : "border-[var(--success)]/20 bg-[var(--success)]/8 text-[var(--ink-soft)]"
            }`}
          >
            <p className={`font-semibold ${hasOutstandingCurrentStateChecks ? "text-[var(--danger)]" : "text-[var(--success)]"}`}>
              {hasOutstandingCurrentStateChecks ? "资产确认还有尾项" : "资产确认已齐"}
            </p>
            <p className="mt-2">
              {hasOutstandingCurrentStateChecks
                ? `这条已处理问题关联 ${assetCheckSummary?.impactedAssetCount} 张资产，其中 ${assetCheckSummary?.staleReceiptCount} 张还是旧状态回执，${assetCheckSummary?.pendingCurrentStateCount} 张还没在当前已处理状态下确认。建议继续走上方确认放行链接补齐。`
                : `这条已处理问题关联的 ${assetCheckSummary?.impactedAssetCount} 张资产都已经在当前已处理状态下确认完毕。`}
            </p>
            {renderAssetActionTargets("优先补这些资产确认")}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
            {errorMessage}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => submit("reopen")}
          disabled={isSubmitting}
          className="inline-flex rounded-[12px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "正在重新打开..." : "重新打开问题"}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {hasAssetCheckSummary ? (
        <div
          className={`rounded-[16px] border p-4 text-sm leading-7 ${
            hasOutstandingCurrentStateChecks
              ? "border-[var(--danger)]/20 bg-[var(--danger)]/8 text-[var(--ink-soft)]"
              : "border-[var(--success)]/20 bg-[var(--success)]/8 text-[var(--ink-soft)]"
          }`}
        >
          <p className={`font-semibold ${hasOutstandingCurrentStateChecks ? "text-[var(--danger)]" : "text-[var(--success)]"}`}>
            {hasOutstandingCurrentStateChecks ? "放行前建议先补资产回看" : "资产回看已就绪"}
          </p>
          <p className="mt-2">
            {hasOutstandingCurrentStateChecks
              ? `这条待处理问题关联 ${assetCheckSummary?.impactedAssetCount} 张资产，目前有 ${assetCheckSummary?.staleReceiptCount} 张旧状态回执、${assetCheckSummary?.pendingCurrentStateCount} 张未完成当前状态回看。建议先补完回看，再决定是否标记为已处理。`
              : `这条待处理问题关联的 ${assetCheckSummary?.impactedAssetCount} 张资产都已经按当前状态回看，可以结合处理备注记录本次放行。`}
          </p>
          {renderAssetActionTargets("优先去这些资产回看")}
        </div>
      ) : null}

      <textarea
        rows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder={
          hasAssetCheckSummary
            ? hasOutstandingCurrentStateChecks
              ? "写下为什么这条问题可以在仍有资产未完成当前状态回看的情况下先放行，或记录你准备如何补齐回看。"
              : "写下这条问题为什么可以放行，以及相关资产已经如何同步。"
            : "写下这条问题为什么可以放行，或者你已经怎么处理了它。"
        }
        className="w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
      />

      {errorMessage ? (
        <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
          {errorMessage}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => submit("resolve")}
        disabled={isSubmitting}
        className="inline-flex rounded-[12px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting
          ? "正在标记..."
          : currentStateChecksReady
            ? "记录处理并放行"
            : hasOutstandingCurrentStateChecks
              ? "仍标记为已处理"
              : "标记为已处理"}
      </button>
    </div>
  );
}