"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import type { ClaimStatus, FirstSliceProject, TruthModelStatus } from "@/lib/first-slice-project";

interface TruthModelEditorProps {
  project: FirstSliceProject;
}

interface ClaimDraft {
  id: string;
  statement: string;
  claimStatus: ClaimStatus;
  confidenceScore: string;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
      {children}
    </label>
  );
}

function buildClaimDrafts(project: FirstSliceProject): ClaimDraft[] {
  return project.claims.map((claim) => ({
    id: claim.id,
    statement: claim.statement,
    claimStatus: claim.claimStatus,
    confidenceScore: claim.confidenceScore.toFixed(2),
  }));
}

export function TruthModelEditor({ project }: TruthModelEditorProps) {
  const router = useRouter();
  const audience = project.audienceProfiles[0];
  const comparisonAnchor = project.competitorAnchors[0];

  const [primaryCta, setPrimaryCta] = useState(project.primaryCta);
  const [truthModelStatus, setTruthModelStatus] = useState<TruthModelStatus>(project.truthModelStatus);
  const [audienceName, setAudienceName] = useState(audience?.name ?? "");
  const [jobToBeDone, setJobToBeDone] = useState(audience?.jobToBeDone ?? "");
  const [painPoints, setPainPoints] = useState((audience?.painPoints ?? []).join("\n"));
  const [objections, setObjections] = useState((audience?.objections ?? []).join("\n"));
  const [screenshotCandidates, setScreenshotCandidates] = useState(
    project.screenshotCandidates.join("\n"),
  );
  const [comparisonName, setComparisonName] = useState(comparisonAnchor?.name ?? "");
  const [comparisonNote, setComparisonNote] = useState(comparisonAnchor?.note ?? "");
  const [claims, setClaims] = useState<ClaimDraft[]>(() => buildClaimDrafts(project));
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const blockingIssueCount = useMemo(
    () => project.reviewIssues.filter((issue) => issue.severity === "high" || issue.severity === "blocker").length,
    [project.reviewIssues],
  );

  function updateClaim(index: number, nextClaim: Partial<ClaimDraft>) {
    setClaims((currentClaims) =>
      currentClaims.map((claim, claimIndex) =>
        claimIndex === index
          ? {
              ...claim,
              ...nextClaim,
            }
          : claim,
      ),
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setSaveMessage(null);

    try {
      const response = await fetch(`/api/projects/${project.id}/truth-model`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          primaryCta,
          truthModelStatus,
          audienceName,
          jobToBeDone,
          painPoints,
          objections,
          screenshotCandidates,
          comparisonName,
          comparisonNote,
          claims: claims.map((claim) => ({
            id: claim.id,
            statement: claim.statement,
            claimStatus: claim.claimStatus,
            confidenceScore: Number(claim.confidenceScore),
          })),
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "保存真相模型失败。");
      }

      setSaveMessage("真相模型已保存，资产输出、审核和导出都已经切到最新状态。");
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "保存真相模型失败。");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]" onSubmit={handleSubmit}>
      <article className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="border-b border-[var(--border)] pb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">受众与闸门</p>
          <h2 className="mt-2 text-2xl font-semibold">编辑核心真相模型字段</h2>
        </div>

        <div className="mt-5 grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>主 CTA</FieldLabel>
              <input
                value={primaryCta}
                onChange={(event) => setPrimaryCta(event.target.value)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <FieldLabel>真相模型状态</FieldLabel>
              <select
                value={truthModelStatus}
                onChange={(event) => setTruthModelStatus(event.target.value as TruthModelStatus)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              >
                <option value="draft">草稿</option>
                <option value="reviewed">已复核</option>
                <option value="approved">已批准</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>目标受众</FieldLabel>
              <input
                value={audienceName}
                onChange={(event) => setAudienceName(event.target.value)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <FieldLabel>要完成的任务</FieldLabel>
              <input
                value={jobToBeDone}
                onChange={(event) => setJobToBeDone(event.target.value)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <FieldLabel>痛点</FieldLabel>
            <textarea
              rows={4}
              value={painPoints}
              onChange={(event) => setPainPoints(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <FieldLabel>异议</FieldLabel>
            <textarea
              rows={4}
              value={objections}
              onChange={(event) => setObjections(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>对比锚点</FieldLabel>
              <input
                value={comparisonName}
                onChange={(event) => setComparisonName(event.target.value)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <FieldLabel>截图候选</FieldLabel>
              <textarea
                rows={3}
                value={screenshotCandidates}
                onChange={(event) => setScreenshotCandidates(event.target.value)}
                className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <FieldLabel>对比备注</FieldLabel>
            <textarea
              rows={3}
              value={comparisonNote}
              onChange={(event) => setComparisonNote(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div className="rounded-[18px] border border-[var(--border)] bg-[var(--paper)] p-4">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">当前导出闸门</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              当前有 {blockingIssueCount} 个高/阻断级问题。只要它们还在，导出就会继续停在草稿闸门。
            </p>
          </div>
        </div>
      </article>

      <article className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="border-b border-[var(--border)] pb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">claim 台账</p>
          <h2 className="mt-2 text-2xl font-semibold">保存后会重编译输出对象与审核问题</h2>
        </div>

        <div className="mt-5 space-y-4">
          {claims.map((claim, index) => (
            <article
              key={claim.id}
              className="rounded-[20px] border border-[var(--border)] bg-white/80 p-4"
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_180px_160px]">
                <div>
                  <FieldLabel>Claim 文案</FieldLabel>
                  <textarea
                    rows={3}
                    value={claim.statement}
                    onChange={(event) => updateClaim(index, { statement: event.target.value })}
                    className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <FieldLabel>状态</FieldLabel>
                  <select
                    value={claim.claimStatus}
                    onChange={(event) =>
                      updateClaim(index, { claimStatus: event.target.value as ClaimStatus })
                    }
                    className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  >
                    <option value="draft">草稿</option>
                    <option value="weak">较弱</option>
                    <option value="reviewed">已复核</option>
                    <option value="approved">已批准</option>
                  </select>
                </div>
                <div>
                  <FieldLabel>置信度</FieldLabel>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={claim.confidenceScore}
                    onChange={(event) =>
                      updateClaim(index, { confidenceScore: event.target.value })
                    }
                    className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {saveError ? (
            <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
              {saveError}
            </div>
          ) : null}

          {saveMessage ? (
            <div className="rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
              {saveMessage}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
              保存后当前页面会刷新，资产输出、审核和导出都会从新的真相模型状态重新读取。
            </p>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "正在保存真相模型..." : "保存真相模型"}
            </button>
          </div>
        </div>
      </article>
    </form>
  );
}