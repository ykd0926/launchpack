"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

import type { AssetAdjustment, AssetOutput, ReviewIssue } from "@/lib/first-slice-project";
import { assetReviewStatusLabels, getReviewIssueGuidance } from "@/lib/review-issue-guidance";

const reviewIssueResolutionStatusLabels: Record<ReviewIssue["resolutionStatus"], string> = {
  open: "待处理",
  resolved: "已处理",
};

const focusedIssueRecommendationBlockPattern = /【审核建议处置(?:\|issue=[^】]+)?】[\s\S]*?【\/审核建议处置】\s*/g;

interface AssetAdjustmentFormProps {
  projectId: string;
  asset: AssetOutput;
  adjustment?: AssetAdjustment;
  relatedIssues: Array<ReviewIssue & { claimStatement?: string }>;
  relatedOpenIssues: Array<ReviewIssue & { claimStatement?: string }>;
}

export function AssetAdjustmentForm({
  projectId,
  asset,
  adjustment,
  relatedIssues,
  relatedOpenIssues,
}: AssetAdjustmentFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ctaInputRef = useRef<HTMLInputElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [reviewStatus, setReviewStatus] = useState<AssetOutput["reviewStatus"]>(
    adjustment?.reviewStatus ?? asset.reviewStatus,
  );
  const [title, setTitle] = useState(asset.title);
  const [bodyText, setBodyText] = useState(asset.body.join("\n"));
  const [cta, setCta] = useState(asset.cta);
  const [note, setNote] = useState(adjustment?.note ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const focusedIssueId = searchParams.get("focusIssue");
  const returnToParam = searchParams.get("returnTo");
  const returnToHref = returnToParam?.startsWith(`/projects/${projectId}/export`) ? returnToParam : null;
  const focusedIssue = relatedIssues.find((issue) => issue.id === focusedIssueId);
  const focusedIssueGuide = focusedIssue ? getReviewIssueGuidance(focusedIssue.issueType) : null;
  const focusedIssueReceipt = focusedIssue
    ? adjustment?.issueReviewReceipts.find((receipt) => receipt.issueId === focusedIssue.id) ?? null
    : null;
  const focusedIssueRecommendedStatus = focusedIssue
    ? focusedIssue.resolutionStatus === "resolved"
      ? "approved"
      : focusedIssueGuide?.suggestedStatus ?? null
    : null;
  const focusedIssueRecommendedStatusLabel = focusedIssueRecommendedStatus
    ? assetReviewStatusLabels[focusedIssueRecommendedStatus]
    : null;
  const isFocusedIssueStatusAligned = focusedIssueRecommendedStatus
    ? reviewStatus === focusedIssueRecommendedStatus
    : false;
  const isFocusedIssueReceiptCurrent = focusedIssue && focusedIssueReceipt
    ? focusedIssueReceipt.resolutionStatus === focusedIssue.resolutionStatus
    : false;
  const focusedIssueNextFieldLabel = focusedIssue
    ? focusedIssue.resolutionStatus === "resolved"
      ? "调整备注"
      : focusedIssueGuide?.preferredField === "cta"
        ? "CTA"
        : focusedIssueGuide?.preferredField === "body"
          ? "正文"
          : "调整备注"
    : null;

  function buildFocusedIssueRecommendationNoteBlock() {
    if (!focusedIssue || !focusedIssueRecommendedStatusLabel) {
      return null;
    }

    const receiptSummary = focusedIssueReceipt
      ? isFocusedIssueReceiptCurrent
        ? "当前回看状态：这张资产已经在当前问题状态下回看，可继续补充最终说明。"
        : `当前回看状态：上次回看停留在“${reviewIssueResolutionStatusLabels[focusedIssueReceipt.resolutionStatus]}”，需要补一次当前状态回看。`
      : "当前回看状态：这张资产还没有针对这条问题的当前状态回看记录。";
    const dispositionSummary = focusedIssue.resolutionStatus === "resolved"
      ? `审核建议：当前可以考虑“${focusedIssueRecommendedStatusLabel}”，完成最终确认后再决定是否放行。`
      : `审核建议：先保持“${focusedIssueRecommendedStatusLabel}”，避免在问题未关闭时误放行。`;
    const nextStepSummary = focusedIssue.resolutionStatus === "resolved"
      ? "下一步：补一条调整备注，说明这张资产为何已经具备放行条件。"
      : `下一步：优先检查${focusedIssueNextFieldLabel}，确认是否还需要继续改写。`;

    return [
      `【审核建议处置|issue=${focusedIssue.id}】`,
      focusedIssue.resolutionStatus === "resolved"
        ? `关联已处理审核问题：${focusedIssue.message}`
        : `关联审核问题：${focusedIssue.message}`,
      dispositionSummary,
      receiptSummary,
      nextStepSummary,
      "【/审核建议处置】",
    ].join("\n");
  }

  function mergeFocusedIssueRecommendationNote(current: string) {
    const recommendationBlock = buildFocusedIssueRecommendationNoteBlock();

    if (!recommendationBlock) {
      return current;
    }

    const withoutPreviousBlock = current
      .replace(focusedIssueRecommendationBlockPattern, "")
      .trim();

    return withoutPreviousBlock.length > 0
      ? `${recommendationBlock}\n\n${withoutPreviousBlock}`
      : recommendationBlock;
  }

  function focusFocusedIssueFollowUpField() {
    if (!focusedIssue) {
      return;
    }

    if (focusedIssue.resolutionStatus === "resolved") {
      noteTextareaRef.current?.focus();
      return;
    }

    if (focusedIssueGuide?.preferredField === "cta") {
      ctaInputRef.current?.focus();
      return;
    }

    if (focusedIssueGuide?.preferredField === "body") {
      bodyTextareaRef.current?.focus();
      return;
    }

    noteTextareaRef.current?.focus();
  }

  function applyFocusedIssueRecommendedStatus() {
    if (!focusedIssue || !focusedIssueRecommendedStatus || !focusedIssueRecommendedStatusLabel) {
      return;
    }

    setReviewStatus(focusedIssueRecommendedStatus);
    setNote((current) => mergeFocusedIssueRecommendationNote(current));
    setSuccessMessage(
      focusedIssue.resolutionStatus === "resolved"
        ? `已采用审核建议处置“${focusedIssueRecommendedStatusLabel}”，并补入一段确认备注。接下来可以继续确认文案是否具备放行条件。`
        : `已采用审核建议处置“${focusedIssueRecommendedStatusLabel}”，并补入一段当前状态备注。接下来可以继续检查${focusedIssueNextFieldLabel}。`,
    );
    setErrorMessage(null);
    focusFocusedIssueFollowUpField();
  }

  function applyFocusedIssueTemplate() {
    if (!focusedIssue || !focusedIssueGuide || !focusedIssueRecommendedStatus) {
      return;
    }

    const suggestedNote = [
      focusedIssue.resolutionStatus === "resolved"
        ? `来自已处理审核问题：${focusedIssue.message}`
        : `来自审核问题：${focusedIssue.message}`,
      focusedIssue.claimStatement ? `关联 claim：${focusedIssue.claimStatement}` : null,
      focusedIssue.resolutionStatus === "resolved"
        ? `审核处理：${focusedIssue.resolutionNote || "已在审核页标记为已处理。"}`
        : `建议动作：${focusedIssue.fixSuggestion}`,
      `推荐处置：${assetReviewStatusLabels[focusedIssueRecommendedStatus]}`,
      focusedIssue.resolutionStatus === "resolved"
        ? "当前建议重新确认这张资产是否已经具备放行条件。"
        : focusedIssueGuide.noteLead,
    ]
      .filter(Boolean)
      .join("\n");

    setReviewStatus(focusedIssueRecommendedStatus);
    setNote((current) => (current.trim().length > 0 ? `${suggestedNote}\n\n${current.trim()}` : suggestedNote));
    setSuccessMessage(
      focusedIssue.resolutionStatus === "resolved"
        ? `已把已处理问题摘要填入调整备注，并将处置状态调整为“${assetReviewStatusLabels[focusedIssueRecommendedStatus]}”。`
        : `已把当前审核问题摘要填入调整备注，并将处置状态调整为“${assetReviewStatusLabels[focusedIssueRecommendedStatus]}”。`,
    );
    setErrorMessage(null);
    focusFocusedIssueFollowUpField();
  }

  async function submit(reset: boolean) {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/assets`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assetId: asset.id,
          reviewStatus,
          title,
          body: bodyText
            .split(/\r?\n/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean),
          cta,
          note,
          reset,
          focusedIssueId: focusedIssueId ?? undefined,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "保存资产调整失败。");
      }

      setSuccessMessage(reset ? "已恢复为编译稿。" : "资产调整已保存。");
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "保存资产调整失败。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-5 rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-5">
      <div className="border-b border-[var(--border)] pb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">人工处置</p>
        <h4 className="mt-2 text-lg font-semibold">接受、驳回或覆写这张资产卡</h4>
      </div>

      {focusedIssue ? (
        <div
          className={`mt-4 rounded-[16px] px-4 py-4 text-sm leading-7 text-[var(--ink-soft)] ${
            focusedIssue.resolutionStatus === "resolved"
              ? "border border-[var(--success)]/20 bg-[var(--success)]/10"
              : "border border-[var(--accent)]/20 bg-[var(--accent)]/8"
          }`}
        >
          <p
            className={`font-semibold ${
              focusedIssue.resolutionStatus === "resolved" ? "text-[var(--success)]" : "text-[var(--accent)]"
            }`}
          >
            {focusedIssue.resolutionStatus === "resolved"
              ? "当前从一条已处理的审核问题跳转过来"
              : "当前从这条审核问题跳转过来"}
          </p>
          <p className="mt-2 text-[var(--ink)]">{focusedIssue.message}</p>
          {focusedIssue.claimStatement ? (
            <p className="mt-2 text-xs text-[var(--ink-soft)]">关联 claim：{focusedIssue.claimStatement}</p>
          ) : null}
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            {focusedIssue.resolutionStatus === "resolved"
              ? `处理备注：${focusedIssue.resolutionNote || "已在审核页标记为已处理。"}`
              : `建议动作：${focusedIssue.fixSuggestion}`}
          </p>
          {focusedIssue.resolvedAt ? (
            <p className="mt-1 text-xs text-[var(--ink-soft)]">
              处理时间：{focusedIssue.resolvedAt.slice(0, 16).replace("T", " ")}
            </p>
          ) : null}

          {focusedIssueGuide && focusedIssueRecommendedStatus ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[14px] border border-[var(--accent)]/15 bg-white/80 px-4 py-3">
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                  {focusedIssue.resolutionStatus === "resolved" ? "已回看上游处理" : "推荐先处理"}
                </p>
                <p className="mt-2 text-sm font-semibold text-[var(--ink)]">{focusedIssueGuide.nextStepLabel}</p>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{focusedIssueGuide.fieldHint}</p>
              </div>
              <div className="rounded-[14px] border border-[var(--accent)]/15 bg-white/80 px-4 py-3">
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">推荐处置</p>
                <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                  {focusedIssue.resolutionStatus === "resolved"
                    ? `现在可以考虑“${assetReviewStatusLabels[focusedIssueRecommendedStatus]}”`
                    : `先保持“${assetReviewStatusLabels[focusedIssueRecommendedStatus]}”`}
                </p>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                  {focusedIssue.resolutionStatus === "resolved"
                    ? "这条问题已经在审核页标记为已处理。回到资产卡后，可以重新确认是否具备放行条件。"
                    : focusedIssueGuide.noteLead}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            {focusedIssueGuide ? (
              <Link
                href={focusedIssueGuide.nextStepHref(projectId)}
                className="inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--paper)]"
              >
                {focusedIssue.resolutionStatus === "resolved"
                  ? `回看${focusedIssueGuide.nextStepLabel}`
                  : `前往${focusedIssueGuide.nextStepLabel}`}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={applyFocusedIssueTemplate}
              className="inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--paper)]"
            >
              {focusedIssue.resolutionStatus === "resolved" ? "把已处理摘要填入调整备注" : "把问题摘要填入调整备注"}
            </button>
          </div>
        </div>
      ) : null}

      {relatedOpenIssues.length > 0 ? (
        <div className="mt-4 rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
          <p className="font-semibold text-[var(--danger)]">这张资产仍关联 {relatedOpenIssues.length} 条未处理审核问题</p>
          <p className="mt-2">
            即使这里手动改成“已通过”，导出闸门也不会自动放行。先去审核页关闭对应问题，再回到资产页做人工覆写会更清晰。
          </p>

          <div className="mt-3 space-y-3">
            {relatedOpenIssues.map((issue) => (
              <div
                key={issue.id}
                className="rounded-[14px] border border-[var(--danger)]/15 bg-white/80 px-4 py-3"
              >
                <p className="font-semibold text-[var(--ink)]">{issue.message}</p>
                {issue.claimStatement ? (
                  <p className="mt-1 text-xs text-[var(--ink-soft)]">关联 claim：{issue.claimStatement}</p>
                ) : null}
                <p className="mt-2 text-xs text-[var(--ink-soft)]">建议动作：{issue.fixSuggestion}</p>
              </div>
            ))}
          </div>

          <Link
            href={`/projects/${projectId}/review`}
            className="mt-4 inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--paper)]"
          >
            去审核页处理这些问题
          </Link>
        </div>
      ) : null}

      {focusedIssue && focusedIssueRecommendedStatus && focusedIssueRecommendedStatusLabel ? (
        <div
          className={`mt-4 rounded-[16px] border px-4 py-4 text-sm leading-7 text-[var(--ink-soft)] ${
            isFocusedIssueStatusAligned
              ? focusedIssue.resolutionStatus === "resolved"
                ? "border-[var(--success)]/20 bg-[var(--success)]/8"
                : "border-[var(--accent)]/20 bg-[var(--accent)]/8"
              : "border-[var(--danger)]/20 bg-[var(--danger)]/8"
          }`}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <p
                className={`font-semibold ${
                  isFocusedIssueStatusAligned
                    ? focusedIssue.resolutionStatus === "resolved"
                      ? "text-[var(--success)]"
                      : "text-[var(--accent)]"
                    : "text-[var(--danger)]"
                }`}
              >
                {isFocusedIssueStatusAligned ? "当前处置已对齐审核建议" : "当前处置还没对齐审核建议"}
              </p>
              <p className="mt-2">
                {focusedIssue.resolutionStatus === "resolved"
                  ? `这条问题已经在审核页标记为已处理。当前建议把这张资产切到“${focusedIssueRecommendedStatusLabel}”，再做最后确认。`
                  : `这条问题还未处理完成。当前建议先把这张资产保持在“${focusedIssueRecommendedStatusLabel}”，避免误放行。`}
              </p>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                当前处置：{assetReviewStatusLabels[reviewStatus]}；审核建议：{focusedIssueRecommendedStatusLabel}
              </p>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                {focusedIssue.resolutionStatus === "resolved"
                  ? "下一步建议：确认这张资产是否已经具备放行条件，并补一条调整备注。"
                  : `下一步建议：优先检查${focusedIssueNextFieldLabel}，再决定是否需要继续改写。`}
              </p>
            </div>

            {isFocusedIssueStatusAligned ? (
              <span className="inline-flex rounded-[999px] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]">
                已对齐
              </span>
            ) : (
              <button
                type="button"
                onClick={applyFocusedIssueRecommendedStatus}
                className="inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--paper)]"
              >
                {focusedIssue.resolutionStatus === "resolved"
                  ? "采用建议处置并补备注"
                  : `采用建议处置并查看${focusedIssueNextFieldLabel}`}
              </button>
            )}
          </div>
        </div>
      ) : null}

      {returnToHref ? (
        <div className="mt-4 rounded-[16px] border border-[var(--accent)]/15 bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">导出回程</p>
          <p className="mt-2">
            这张资产是从导出页的尾项卡跳转过来的。处理完后，可以直接回到原来的导出位置继续核对是否已经收敛。
          </p>
          <Link
            href={returnToHref}
            className="mt-3 inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--paper)]"
          >
            返回导出继续核对
          </Link>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            处置状态
          </label>
          <select
            value={reviewStatus}
            onChange={(event) => setReviewStatus(event.target.value as AssetOutput["reviewStatus"])}
            className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
          >
            {Object.entries(assetReviewStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            CTA
          </label>
          <input
            ref={ctaInputRef}
            value={cta}
            onChange={(event) => setCta(event.target.value)}
            className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
          标题覆写
        </label>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      <div className="mt-4">
        <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
          正文覆写
        </label>
        <textarea
          ref={bodyTextareaRef}
          rows={6}
          value={bodyText}
          onChange={(event) => setBodyText(event.target.value)}
          placeholder="每行一段。留空行会被自动忽略。"
          className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      <div className="mt-4">
        <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
          调整备注
        </label>
        <textarea
          ref={noteTextareaRef}
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="写下这次为什么放行、为什么驳回，或为什么需要人工改写。"
          className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="mt-4 rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
          <p>{successMessage}</p>
          {returnToHref ? (
            <Link
              href={returnToHref}
              className="mt-3 inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--success)] transition-colors hover:bg-[var(--paper)]"
            >
              返回导出继续核对
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={() => submit(false)}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "正在保存..." : "保存资产调整"}
        </button>
        <button
          type="button"
          onClick={() => submit(true)}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-[14px] border border-[var(--border)] bg-white/80 px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          恢复编译稿
        </button>
      </div>
    </div>
  );
}