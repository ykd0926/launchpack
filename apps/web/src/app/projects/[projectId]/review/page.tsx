import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectFrame } from "@/components/project-frame";
import { ReviewIssueActions } from "@/components/review-issue-actions";
import {
  formatAssetType,
  formatReviewIssueType,
  formatReviewIssueResolutionStatus,
  formatReviewStatus,
  formatReviewSeverity,
  getBlockingIssues,
  getProject,
} from "@/lib/first-slice-project";
import type { ReviewIssue } from "@/lib/first-slice-project";
import { assetReviewStatusLabels, getReviewIssueGuidance } from "@/lib/review-issue-guidance";

const reviewRules = [
  "missing_evidence",
  "missing_field",
  "claim_conflict",
  "weak_cta",
  "screenshot_gap",
  "unsupported_comparison",
] as const;

const adjustmentRecommendationBlockPattern = /【审核建议处置(?:\|issue=([^】]+))?】([\s\S]*?)【\/审核建议处置】/;
const adjustmentRecommendationBlockStripPattern = /【审核建议处置(?:\|issue=[^】]+)?】[\s\S]*?【\/审核建议处置】\s*/g;

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const currentProject = project;
  const adjustmentMap = new Map(
    currentProject.assetAdjustments.map((adjustment) => [adjustment.assetId, adjustment]),
  );

  const blockingIssues = getBlockingIssues(currentProject);
  const openIssues = currentProject.reviewIssues.filter((issue) => issue.resolutionStatus !== "resolved");
  const mediumIssues = openIssues.filter((issue) => issue.severity === "medium");
  const resolvedIssues = currentProject.reviewIssues.filter((issue) => issue.resolutionStatus === "resolved");

  function getRelatedClaimStatement(issue: ReviewIssue) {
    if (!issue.relatedClaimId) {
      return null;
    }

    return currentProject.claims.find((claim) => claim.id === issue.relatedClaimId)?.statement ?? null;
  }

  function getImpactedAssets(issue: ReviewIssue) {
    return currentProject.assetOutputs.filter(
      (asset) =>
        issue.relatedAssetType === asset.assetType ||
        (issue.relatedClaimId ? asset.sourceClaimIds.includes(issue.relatedClaimId) : false),
    );
  }

  function getIssueReceiptProgress(issue: ReviewIssue) {
    const impactedAssets = getImpactedAssets(issue);
    const adjustedImpactedAssets = impactedAssets.flatMap((asset) => {
      const adjustment = adjustmentMap.get(asset.id);

      if (!adjustment) {
        return [];
      }

      const issueReceipt = adjustment.issueReviewReceipts.find((receipt) => receipt.issueId === issue.id) ?? null;
      const noteSummary = getAdjustmentNoteSummary(adjustment.note, issue.id);

      return [
        {
          asset,
          adjustment,
          issueReceipt,
          isCurrentReceipt: issueReceipt?.resolutionStatus === issue.resolutionStatus,
          noteSummary,
        },
      ];
    });

    const currentReceiptAssets = adjustedImpactedAssets.flatMap((entry) =>
      entry.issueReceipt && entry.isCurrentReceipt ? [{ ...entry, issueReceipt: entry.issueReceipt }] : [],
    );
    const staleReceiptAssets = adjustedImpactedAssets.flatMap((entry) =>
      entry.issueReceipt && !entry.isCurrentReceipt ? [{ ...entry, issueReceipt: entry.issueReceipt }] : [],
    );
    const receiptAdjustedAssets = [...currentReceiptAssets, ...staleReceiptAssets];
    const pendingCurrentStateCount = Math.max(
      impactedAssets.length - currentReceiptAssets.length - staleReceiptAssets.length,
      0,
    );

    return {
      impactedAssets,
      adjustedImpactedAssets,
      receiptAdjustedAssets,
      currentReceiptAssets,
      staleReceiptAssets,
      pendingCurrentStateCount,
    };
  }

  function getAdjustmentNoteSummary(note: string, issueId?: string) {
    const match = note.match(adjustmentRecommendationBlockPattern);
    const manualNote = note.replace(adjustmentRecommendationBlockStripPattern, "").trim();

    if (!match) {
      return {
        recommendationLines: [] as string[],
        manualNote,
        recommendationStatusLabel: null as string | null,
      };
    }

    const blockIssueId = match[1] ?? null;

    if (blockIssueId && issueId && blockIssueId !== issueId) {
      return {
        recommendationLines: [] as string[],
        manualNote,
        recommendationStatusLabel: null as string | null,
      };
    }

    const recommendationLines = match[2]
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .filter(
        (line) => !line.startsWith("关联审核问题：") && !line.startsWith("关联已处理审核问题："),
      );
    const recommendationStatusLabel =
      recommendationLines.find((line) => line.startsWith("审核建议："))?.match(/“([^”]+)”/)?.[1] ?? null;

    return {
      recommendationLines,
      manualNote,
      recommendationStatusLabel,
    };
  }

  function summarizeRecommendationEntries(
    entries: Array<{
      noteSummary: ReturnType<typeof getAdjustmentNoteSummary>;
      issueReceipt: { resolutionStatus: ReviewIssue["resolutionStatus"] } | null;
      isCurrentReceipt: boolean | undefined;
    }>,
  ) {
    return entries.reduce(
      (summary, entry) => {
        if (entry.noteSummary.recommendationLines.length === 0) {
          return summary;
        }

        summary.total += 1;

        if (!entry.issueReceipt) {
          summary.missing += 1;
          return summary;
        }

        if (entry.isCurrentReceipt) {
          summary.current += 1;
          return summary;
        }

        summary.stale += 1;
        return summary;
      },
      { total: 0, current: 0, stale: 0, missing: 0 },
    );
  }

  const openIssueProgress = openIssues.map((issue) => ({
    issue,
    ...getIssueReceiptProgress(issue),
  }));
  const resolvedIssueProgress = resolvedIssues.map((issue) => ({
    issue,
    ...getIssueReceiptProgress(issue),
  }));
  const openIssuesWithImpactedAssets = openIssueProgress.filter(({ impactedAssets }) => impactedAssets.length > 0);
  const resolvedIssuesWithImpactedAssets = resolvedIssueProgress.filter(({ impactedAssets }) => impactedAssets.length > 0);
  const openIssuesReadyForJudgment = openIssuesWithImpactedAssets.filter(
    ({ staleReceiptAssets, pendingCurrentStateCount }) =>
      staleReceiptAssets.length === 0 && pendingCurrentStateCount === 0,
  ).length;
  const openIssuesNeedingRecheck = openIssuesWithImpactedAssets.filter(
    ({ staleReceiptAssets }) => staleReceiptAssets.length > 0,
  ).length;
  const openIssuesMissingCurrentCheck = openIssuesWithImpactedAssets.filter(
    ({ pendingCurrentStateCount }) => pendingCurrentStateCount > 0,
  ).length;
  const resolvedIssuesFullyConfirmed = resolvedIssuesWithImpactedAssets.filter(
    ({ staleReceiptAssets, pendingCurrentStateCount }) =>
      staleReceiptAssets.length === 0 && pendingCurrentStateCount === 0,
  ).length;
  const resolvedIssuesWaitingConfirmation = resolvedIssuesWithImpactedAssets.filter(
    ({ staleReceiptAssets, pendingCurrentStateCount }) =>
      staleReceiptAssets.length > 0 || pendingCurrentStateCount > 0,
  ).length;
  const openRecommendationSummary = summarizeRecommendationEntries(
    openIssueProgress.flatMap(({ adjustedImpactedAssets }) => adjustedImpactedAssets),
  );
  const resolvedRecommendationSummary = summarizeRecommendationEntries(
    resolvedIssueProgress.flatMap(({ adjustedImpactedAssets }) => adjustedImpactedAssets),
  );

  return (
    <ProjectFrame
      projectId={currentProject.id}
      activeStep="review"
      title="审核"
      description="审核不是锦上添花，而是最终导出的闸门。这里要明确指出 claim 缺证据、比较超边界、截图支持不足等问题。"
    >
      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">闸门状态</p>
            <h2 className="mt-2 text-2xl font-semibold">{blockingIssues.length > 0 ? "最终导出仍然被拦截" : "最终导出已放行"}</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <article className="rounded-[18px] border border-[var(--border)] bg-white/75 p-4">
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">高 / 阻断</p>
              <p className="mt-2 text-3xl font-semibold">{blockingIssues.length}</p>
            </article>
            <article className="rounded-[18px] border border-[var(--border)] bg-white/75 p-4">
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">中</p>
              <p className="mt-2 text-3xl font-semibold">{mediumIssues.length}</p>
            </article>
            <article className="rounded-[18px] border border-[var(--border)] bg-white/75 p-4">
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">已处理</p>
              <p className="mt-2 text-3xl font-semibold">{resolvedIssues.length}</p>
            </article>
          </div>

          <div className="mt-5 rounded-[18px] border border-[var(--border)] bg-[var(--paper)] p-4">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">为何被拦截</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              {blockingIssues.length > 0
                ? blockingIssues[0]?.message
                : "当前高严重度问题已经清空，最终导出可以继续。"}
            </p>
          </div>
        </article>

        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">审核规则</p>
            <h2 className="mt-2 text-2xl font-semibold">本切片固定的 6 类问题</h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {reviewRules.map((rule) => (
              <div
                key={rule}
                className="rounded-[16px] border border-[var(--border)] bg-white/75 px-4 py-3 text-sm text-[var(--ink-soft)]"
              >
                {formatReviewIssueType(rule)}
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">问题队列</p>
            <h2 className="mt-2 text-2xl font-semibold">当前待处理问题</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
            每条问题都必须明确严重度、指向对象和修复建议，才能真正服务下一轮真相模型修正与导出闸门。
          </p>
        </div>

        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          <article className="rounded-[20px] border border-[var(--danger)]/15 bg-[var(--danger)]/6 p-5 text-sm leading-7 text-[var(--ink-soft)]">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--danger)]">待处理问题推进概览</p>
            <p className="mt-2 text-base font-semibold text-[var(--ink)]">
              {openIssuesWithImpactedAssets.length > 0
                ? `${openIssuesReadyForJudgment}/${openIssuesWithImpactedAssets.length} 条待处理问题的受影响资产已全部按当前状态回看`
                : "当前待处理问题还没有关联到需要资产回看的对象"}
            </p>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
              {openIssuesWithImpactedAssets.length > 0
                ? openIssuesNeedingRecheck > 0 || openIssuesMissingCurrentCheck > 0
                  ? `仍有 ${openIssuesNeedingRecheck} 条问题存在旧状态回执，${openIssuesMissingCurrentCheck} 条问题还缺当前状态回看。`
                  : "当前所有待处理问题的受影响资产都已经在当前状态下回看。"
                : "如果后续问题开始影响资产卡，这里会集中显示哪些问题已经完成当前状态复核。"}
            </p>
            {openRecommendationSummary.total > 0 ? (
              <>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-[999px] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--danger)]">
                    已按建议回看 {openRecommendationSummary.current}
                  </span>
                  <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                    建议说明已过期 {openRecommendationSummary.stale}
                  </span>
                  <span className="rounded-[999px] bg-[var(--danger)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--danger)]">
                    待补当前回看 {openRecommendationSummary.missing}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                  这些计数只统计 issue 绑定正确的审核建议回传，不会把没有建议块的普通人工覆写混进来。
                </p>
              </>
            ) : (
              <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">当前还没有带审核建议回传的待处理资产项。</p>
            )}
          </article>

          <article className="rounded-[20px] border border-[var(--success)]/20 bg-[var(--success)]/8 p-5 text-sm leading-7 text-[var(--ink-soft)]">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--success)]">已处理问题确认概览</p>
            <p className="mt-2 text-base font-semibold text-[var(--ink)]">
              {resolvedIssuesWithImpactedAssets.length > 0
                ? `${resolvedIssuesFullyConfirmed}/${resolvedIssuesWithImpactedAssets.length} 条已处理问题的受影响资产已全部按当前状态确认`
                : "当前没有等待资产确认的已处理问题"}
            </p>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
              {resolvedIssuesWithImpactedAssets.length > 0
                ? resolvedIssuesWaitingConfirmation > 0
                  ? `还有 ${resolvedIssuesWaitingConfirmation} 条已处理问题仍缺当前状态确认或包含旧状态回执。`
                  : "当前所有已处理问题的受影响资产都已经在当前状态下确认完毕。"
                : "后续一旦有 issue 进入已处理状态，这里会直接告诉你还有没有资产确认尾项。"}
            </p>
            {resolvedRecommendationSummary.total > 0 ? (
              <>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-[999px] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--success)]">
                    已按建议确认 {resolvedRecommendationSummary.current}
                  </span>
                  <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                    建议说明已过期 {resolvedRecommendationSummary.stale}
                  </span>
                  <span className="rounded-[999px] bg-[var(--success)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--success)]">
                    待补当前确认 {resolvedRecommendationSummary.missing}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                  这些计数只统计 issue 绑定正确的审核建议回传，便于快速判断哪些确认说明仍停留在旧状态。
                </p>
              </>
            ) : (
              <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">当前还没有带审核建议回传的已处理资产项。</p>
            )}
          </article>
        </div>

        <div className="mt-5 grid gap-4">
          {openIssues.length === 0 ? (
            <div className="rounded-[20px] border border-[var(--border)] bg-white/85 p-5 text-sm leading-7 text-[var(--ink-soft)]">
              当前没有待处理的问题，导出闸门已经具备放行条件。
            </div>
          ) : (
            openIssueProgress.map(({
              issue,
              impactedAssets,
              adjustedImpactedAssets,
              currentReceiptAssets: currentConfirmedAdjustedAssets,
              staleReceiptAssets: staleAdjustedAssets,
              pendingCurrentStateCount: pendingAdjustedAssetsCount,
            }) => {
              const relatedClaimStatement = getRelatedClaimStatement(issue);
              const issueGuidance = getReviewIssueGuidance(issue.issueType);
              const assetCheckSummary = impactedAssets.length > 0
                ? {
                    impactedAssetCount: impactedAssets.length,
                    currentReceiptCount: currentConfirmedAdjustedAssets.length,
                    staleReceiptCount: staleAdjustedAssets.length,
                    pendingCurrentStateCount: pendingAdjustedAssetsCount,
                  }
                : undefined;
              const currentReceiptAssetIds = new Set(currentConfirmedAdjustedAssets.map(({ asset }) => asset.id));
              const staleReceiptAssetIds = new Set(staleAdjustedAssets.map(({ asset }) => asset.id));
              const adjustedAssetIds = new Set(adjustedImpactedAssets.map(({ asset }) => asset.id));
              const assetActionTargets = impactedAssets.flatMap((asset) => {
                if (currentReceiptAssetIds.has(asset.id)) {
                  return [];
                }

                const suggestedStatusLabel = assetReviewStatusLabels[issueGuidance.suggestedStatus];
                const hint = staleReceiptAssetIds.has(asset.id)
                  ? "旧状态回执，需要重新确认当前状态。"
                  : adjustedAssetIds.has(asset.id)
                    ? "已有人工覆写，但还没有当前状态回看。"
                    : "还没有当前状态回看。";

                return [
                  {
                    label: formatAssetType(asset.assetType),
                    href: `/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`,
                    hint,
                    suggestedStatusLabel,
                    ctaLabel: `去${formatAssetType(asset.assetType)}补回看并考虑“${suggestedStatusLabel}”`,
                  },
                ];
              });
              return (
                <article
                  key={issue.id}
                  id={`issue-${issue.id}`}
                  className={`rounded-[20px] border border-[var(--border)] bg-white/85 p-5 ${
                    issue.severity === "high" || issue.severity === "blocker"
                      ? "issue-high"
                      : issue.severity === "medium"
                        ? "issue-medium"
                        : "issue-low"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                        {formatReviewIssueType(issue.issueType)}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">
                        {issue.relatedAssetType ? `${formatAssetType(issue.relatedAssetType)}问题` : "真相模型问题"}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-[10px] bg-[var(--paper-strong)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                        {formatReviewSeverity(issue.severity)}
                      </span>
                      <span className="rounded-[10px] bg-[var(--danger)]/8 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--danger)]">
                        {formatReviewIssueResolutionStatus(issue.resolutionStatus)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{issue.message}</p>
                  <div className="mt-4 rounded-[16px] bg-[var(--paper)] p-4 text-sm leading-7 text-[var(--ink-soft)]">
                    修复建议：{issue.fixSuggestion}
                  </div>
                  <div className="mt-4 rounded-[16px] border border-[var(--accent)]/12 bg-[var(--accent)]/5 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                    <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">推荐下一步</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[14px] border border-[var(--accent)]/15 bg-white/80 px-4 py-3">
                        <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">推荐先处理</p>
                        <p className="mt-2 text-sm font-semibold text-[var(--ink)]">{issueGuidance.nextStepLabel}</p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{issueGuidance.fieldHint}</p>
                      </div>
                      <div className="rounded-[14px] border border-[var(--accent)]/15 bg-white/80 px-4 py-3">
                        <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">推荐处置</p>
                        <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                          先保持“{assetReviewStatusLabels[issueGuidance.suggestedStatus]}”
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{issueGuidance.noteLead}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={issueGuidance.nextStepHref(currentProject.id)}
                        className="inline-flex rounded-[12px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--paper)]"
                      >
                        先去{issueGuidance.nextStepLabel}
                      </Link>
                    </div>
                  </div>
                  {relatedClaimStatement ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">关联 claim</p>
                      <p className="mt-2">{relatedClaimStatement}</p>
                    </div>
                  ) : null}
                  {impactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--danger)]/15 bg-[var(--danger)]/6 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--danger)]">当前状态回看进度</p>
                      <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                        {currentConfirmedAdjustedAssets.length}/{impactedAssets.length} 张受影响资产已按当前状态回看
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {staleAdjustedAssets.length > 0 && pendingAdjustedAssetsCount > 0
                          ? `其中 ${staleAdjustedAssets.length} 张回执停留在旧状态，另有 ${pendingAdjustedAssetsCount} 张还没有当前状态回看。`
                          : staleAdjustedAssets.length > 0
                            ? `其中 ${staleAdjustedAssets.length} 张回执停留在旧状态，需要重新确认。`
                            : pendingAdjustedAssetsCount > 0
                              ? `还有 ${pendingAdjustedAssetsCount} 张受影响资产没有当前状态回看。`
                              : "所有受影响资产都已经在当前状态下回看过，可以继续判断是否仍需保持人工处置。"}
                      </p>
                    </div>
                  ) : null}
                  {adjustedImpactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--danger)]">需要回看人工覆写</p>
                      <p className="mt-2">
                        {staleAdjustedAssets.length > 0
                          ? `这条问题当前仍未关闭。受影响资产里有 ${staleAdjustedAssets.length} 张上次回看发生在旧状态里，当前回执已经过期；请优先重新确认。`
                          : currentConfirmedAdjustedAssets.length > 0
                            ? `这条问题当前仍未关闭。受影响资产里已有 ${currentConfirmedAdjustedAssets.length} 张在当前状态下回看过，但仍需判断是否继续保持人工处置。`
                          : "这条问题当前仍未关闭，但下面这些受影响资产已经存在人工覆写。请重新确认这些放行或人工改写是否仍然成立，必要时回到资产卡降级为“需修正”或“待处理”。"}
                      </p>
                      <div className="mt-3 space-y-3">
                        {adjustedImpactedAssets.map(({ asset, issueReceipt, isCurrentReceipt, noteSummary }) => {
                          return (
                            <div
                              key={asset.id}
                              className="rounded-[14px] border border-[var(--danger)]/15 bg-white/80 px-4 py-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-[var(--ink)]">{formatAssetType(asset.assetType)}</p>
                                <div className="flex flex-wrap gap-2">
                                  <span className="rounded-[10px] bg-[var(--danger)]/8 px-3 py-1.5 text-xs font-semibold text-[var(--danger)]">
                                    当前处置：{formatReviewStatus(asset.reviewStatus)}
                                  </span>
                                  {issueReceipt ? (
                                    <span
                                      className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold ${
                                        isCurrentReceipt
                                          ? "bg-[var(--success)]/10 text-[var(--success)]"
                                          : "bg-[var(--paper-strong)] text-[var(--ink-soft)]"
                                      }`}
                                    >
                                      {isCurrentReceipt ? "当前状态已回看" : "回执已过期"}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                                最近备注：{noteSummary.manualNote || (noteSummary.recommendationLines.length > 0 ? "已回传审核建议说明。" : "已存在人工覆写。")}
                              </p>
                              {noteSummary.recommendationLines.length > 0 ? (
                                <div className="mt-2 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] px-3 py-3 text-xs leading-6 text-[var(--ink-soft)]">
                                  <p className="font-mono-ledger uppercase tracking-[0.14em] text-[var(--accent)]">审核建议回传</p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {noteSummary.recommendationStatusLabel ? (
                                      <span className="rounded-[999px] bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                                        建议处置：{noteSummary.recommendationStatusLabel}
                                      </span>
                                    ) : null}
                                    <span
                                      className={`rounded-[999px] px-2.5 py-1 text-[11px] font-semibold ${
                                        issueReceipt
                                          ? isCurrentReceipt
                                            ? "bg-[var(--success)]/10 text-[var(--success)]"
                                            : "bg-[var(--paper-strong)] text-[var(--ink-soft)]"
                                          : "bg-[var(--danger)]/8 text-[var(--danger)]"
                                      }`}
                                    >
                                      {issueReceipt
                                        ? isCurrentReceipt
                                          ? "已按建议回看"
                                          : "建议说明已过期"
                                        : "待补当前回看"}
                                    </span>
                                  </div>
                                  <div className="mt-2 space-y-1.5">
                                    {noteSummary.recommendationLines.map((line) => (
                                      <p key={`${asset.id}-${line}`}>{line}</p>
                                    ))}
                                  </div>
                                </div>
                              ) : null}
                              {issueReceipt ? (
                                <p className={`mt-2 text-xs leading-6 ${isCurrentReceipt ? "text-[var(--success)]" : "text-[var(--ink-soft)]"}`}>
                                  {isCurrentReceipt
                                    ? `已在资产卡回看：${issueReceipt.confirmedAt.slice(0, 16).replace("T", " ")}`
                                    : `上次回看：${issueReceipt.confirmedAt.slice(0, 16).replace("T", " ")}（当时问题状态为${formatReviewIssueResolutionStatus(issueReceipt.resolutionStatus)}）`}
                                </p>
                              ) : null}
                              <Link
                                href={`/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`}
                                className="mt-3 inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--paper)]"
                              >
                                {issueReceipt
                                  ? `再次确认${formatAssetType(asset.assetType)}`
                                  : `去${formatAssetType(asset.assetType)}重新确认`}
                              </Link>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                  {impactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">受影响资产</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {impactedAssets.map((asset) => (
                          <Link
                            key={asset.id}
                            href={`/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`}
                            className="inline-flex rounded-[12px] border border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-white"
                          >
                            前往{formatAssetType(asset.assetType)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <ReviewIssueActions
                    projectId={currentProject.id}
                    issue={issue}
                    assetCheckSummary={assetCheckSummary}
                    assetActionTargets={assetActionTargets}
                  />
                </article>
              );
            })
          )}
        </div>
      </section>

      {resolvedIssues.length > 0 ? (
        <section className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">已处理记录</p>
              <h2 className="mt-2 text-2xl font-semibold">已经放行或处理的问题</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
              这些问题仍保留在审核轨迹里，但当前不会继续阻断导出。你可以随时重新打开它们。
            </p>
          </div>

          <div className="mt-5 grid gap-4">
            {resolvedIssueProgress.map(({
              issue,
              impactedAssets,
              receiptAdjustedAssets: confirmedImpactedAssets,
              currentReceiptAssets: currentConfirmedImpactedAssets,
              staleReceiptAssets: staleConfirmedImpactedAssets,
              pendingCurrentStateCount: pendingConfirmedAssetsCount,
            }) => {
              const relatedClaimStatement = getRelatedClaimStatement(issue);
              const issueGuidance = getReviewIssueGuidance(issue.issueType);
              const assetCheckSummary = impactedAssets.length > 0
                ? {
                    impactedAssetCount: impactedAssets.length,
                    currentReceiptCount: currentConfirmedImpactedAssets.length,
                    staleReceiptCount: staleConfirmedImpactedAssets.length,
                    pendingCurrentStateCount: pendingConfirmedAssetsCount,
                  }
                : undefined;
              const currentReceiptAssetIds = new Set(currentConfirmedImpactedAssets.map(({ asset }) => asset.id));
              const staleReceiptAssetIds = new Set(staleConfirmedImpactedAssets.map(({ asset }) => asset.id));
              const assetActionTargets = impactedAssets.flatMap((asset) => {
                if (currentReceiptAssetIds.has(asset.id)) {
                  return [];
                }

                const suggestedStatusLabel = assetReviewStatusLabels.approved;
                const hint = staleReceiptAssetIds.has(asset.id)
                  ? "还是旧状态回执，需要补一次当前已处理状态确认。"
                  : "还没在当前已处理状态下确认。";

                return [
                  {
                    label: formatAssetType(asset.assetType),
                    href: `/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`,
                    hint,
                    suggestedStatusLabel,
                    ctaLabel: `去${formatAssetType(asset.assetType)}补确认并考虑“${suggestedStatusLabel}”`,
                  },
                ];
              });
              return (
                <article
                  key={issue.id}
                  id={`issue-${issue.id}`}
                  className="rounded-[20px] border border-[var(--success)]/20 bg-[var(--success)]/5 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                        {formatReviewIssueType(issue.issueType)}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">
                        {issue.relatedAssetType ? `${formatAssetType(issue.relatedAssetType)}问题` : "真相模型问题"}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-[10px] bg-[var(--paper-strong)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                        {formatReviewSeverity(issue.severity)}
                      </span>
                      <span className="rounded-[10px] bg-[var(--success)]/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--success)]">
                        {formatReviewIssueResolutionStatus(issue.resolutionStatus)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{issue.message}</p>
                  <div className="mt-4 rounded-[16px] bg-[var(--paper)] p-4 text-sm leading-7 text-[var(--ink-soft)]">
                    处理备注：{issue.resolutionNote || "已在审核页标记为已处理。"}
                  </div>
                  <div className="mt-4 rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                    <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--success)]">下一步确认放行</p>
                    <p className="mt-2">
                      这条问题已经在审核页处理完成。下一步去受影响资产卡确认文案是否已经跟上这次修复；如果已经同步，可以考虑把资产处置改为“已通过”。
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {impactedAssets.map((asset) => (
                        <Link
                          key={asset.id}
                          href={`/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`}
                          className="inline-flex rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[var(--success)] transition-colors hover:bg-[var(--paper)]"
                        >
                          去{formatAssetType(asset.assetType)}确认放行
                        </Link>
                      ))}
                      <Link
                        href={issueGuidance.nextStepHref(currentProject.id)}
                        className="inline-flex rounded-[12px] border border-[var(--border)] bg-[var(--paper)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-white"
                      >
                        回看{issueGuidance.nextStepLabel}
                      </Link>
                    </div>
                  </div>
                  {impactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/8 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--success)]">当前状态确认进度</p>
                      <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                        {currentConfirmedImpactedAssets.length}/{impactedAssets.length} 张受影响资产已按当前已处理状态确认
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {staleConfirmedImpactedAssets.length > 0 && pendingConfirmedAssetsCount > 0
                          ? `其中 ${staleConfirmedImpactedAssets.length} 张还是旧状态回执，另有 ${pendingConfirmedAssetsCount} 张尚未在当前已处理状态下确认。`
                          : staleConfirmedImpactedAssets.length > 0
                            ? `其中 ${staleConfirmedImpactedAssets.length} 张还是旧状态回执，需要重新确认。`
                            : pendingConfirmedAssetsCount > 0
                              ? `还有 ${pendingConfirmedAssetsCount} 张受影响资产尚未在当前已处理状态下确认。`
                              : "所有受影响资产都已经在当前已处理状态下确认完毕。"}
                      </p>
                    </div>
                  ) : null}
                  {confirmedImpactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--success)]/20 bg-white/90 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--success)]">已回传资产确认</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {staleConfirmedImpactedAssets.length > 0
                          ? `已有 ${currentConfirmedImpactedAssets.length} 张资产在当前已处理状态下回传确认，另有 ${staleConfirmedImpactedAssets.length} 张资产的回执还停留在旧状态。`
                          : `已有 ${currentConfirmedImpactedAssets.length} 张资产在当前已处理状态下回传确认。`}
                      </p>
                      <div className="mt-3 space-y-3">
                        {confirmedImpactedAssets.map(({ asset, issueReceipt, isCurrentReceipt, noteSummary }) => {
                          return (
                            <div
                              key={asset.id}
                              className="rounded-[14px] border border-[var(--success)]/15 bg-[var(--success)]/5 px-4 py-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-[var(--ink)]">{formatAssetType(asset.assetType)}</p>
                                <div className="flex flex-wrap gap-2">
                                  <span className="rounded-[10px] bg-[var(--success)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--success)]">
                                    当前处置：{formatReviewStatus(asset.reviewStatus)}
                                  </span>
                                  <span
                                    className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold ${
                                      isCurrentReceipt
                                        ? "bg-[var(--success)]/10 text-[var(--success)]"
                                        : "bg-[var(--paper-strong)] text-[var(--ink-soft)]"
                                    }`}
                                  >
                                    {isCurrentReceipt ? "当前状态已确认" : "旧状态回执"}
                                  </span>
                                </div>
                              </div>
                              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                                最近备注：{noteSummary.manualNote || (noteSummary.recommendationLines.length > 0 ? "已回传审核建议说明。" : "已记录当前确认。")}
                              </p>
                              {noteSummary.recommendationLines.length > 0 ? (
                                <div className="mt-2 rounded-[12px] border border-[var(--success)]/15 bg-white/85 px-3 py-3 text-xs leading-6 text-[var(--ink-soft)]">
                                  <p className="font-mono-ledger uppercase tracking-[0.14em] text-[var(--success)]">审核建议回传</p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {noteSummary.recommendationStatusLabel ? (
                                      <span className="rounded-[999px] bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--success)]">
                                        建议处置：{noteSummary.recommendationStatusLabel}
                                      </span>
                                    ) : null}
                                    <span
                                      className={`rounded-[999px] px-2.5 py-1 text-[11px] font-semibold ${
                                        isCurrentReceipt
                                          ? "bg-[var(--success)]/10 text-[var(--success)]"
                                          : "bg-[var(--paper-strong)] text-[var(--ink-soft)]"
                                      }`}
                                    >
                                      {isCurrentReceipt ? "已按建议确认" : "建议说明已过期"}
                                    </span>
                                  </div>
                                  <div className="mt-2 space-y-1.5">
                                    {noteSummary.recommendationLines.map((line) => (
                                      <p key={`${asset.id}-${line}`}>{line}</p>
                                    ))}
                                  </div>
                                </div>
                              ) : null}
                              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                                {isCurrentReceipt
                                  ? `最近确认：${issueReceipt.confirmedAt.slice(0, 16).replace("T", " ")}`
                                  : `上次回看：${issueReceipt.confirmedAt.slice(0, 16).replace("T", " ")}（当时问题状态为${formatReviewIssueResolutionStatus(issueReceipt.resolutionStatus)}）`}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                  {relatedClaimStatement ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">关联 claim</p>
                      <p className="mt-2">{relatedClaimStatement}</p>
                    </div>
                  ) : null}
                  {impactedAssets.length > 0 ? (
                    <div className="mt-4 rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">受影响资产</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {impactedAssets.map((asset) => (
                          <Link
                            key={asset.id}
                            href={`/projects/${currentProject.id}/assets?focusAsset=${asset.id}&focusIssue=${issue.id}#${asset.id}`}
                            className="inline-flex rounded-[12px] border border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-white"
                          >
                            查看{formatAssetType(asset.assetType)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <ReviewIssueActions
                    projectId={currentProject.id}
                    issue={issue}
                    assetCheckSummary={assetCheckSummary}
                    assetActionTargets={assetActionTargets}
                  />
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/projects/${currentProject.id}/export`}
          className="inline-flex rounded-[14px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-white"
        >
          查看导出闸门
        </Link>
        <Link
          href={`/projects/${currentProject.id}/truth-model`}
          className="inline-flex rounded-[14px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
        >
          回到真相模型修正
        </Link>
      </section>
    </ProjectFrame>
  );
}
