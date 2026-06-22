import Link from "next/link";

interface VideoPublishReadinessIssue {
  severity: "warning" | "blocker";
  message: string;
}

interface VideoPublishReadinessSummaryProps {
  durationSeconds: number;
  exportHref: string;
  hookLine: string;
  issues: VideoPublishReadinessIssue[];
  sceneCount: number;
}

export function VideoPublishReadinessSummary({
  durationSeconds,
  exportHref,
  hookLine,
  issues,
  sceneCount,
}: VideoPublishReadinessSummaryProps) {
  const blockerCount = issues.filter((issue) => issue.severity === "blocker").length;
  const warningCount = issues.filter((issue) => issue.severity === "warning").length;
  const readinessScore = Math.max(62, 96 - blockerCount * 28 - warningCount * 6);
  const readinessLabel =
    blockerCount > 0 ? "还差关键信息" : warningCount > 0 ? "建议再看一遍" : "可以确认分发";
  const readinessTone =
    blockerCount > 0
      ? "border-[#f1ad9b] bg-[#fff2ee] text-[#b7462f]"
      : warningCount > 0
        ? "border-[#f0c56a] bg-[#fff8e9] text-[#946b16]"
        : "border-[#9ddfc8] bg-[#effbf6] text-[#188f75]";
  const readinessItems = [
    {
      label: "成片规格",
      value: `9:16 / ${durationSeconds}s`,
    },
    {
      label: "口播字幕",
      value: `${sceneCount} 段已拆好`,
    },
    {
      label: "成片状态",
      value: blockerCount > 0 ? `${blockerCount} 项需处理` : warningCount > 0 ? `${warningCount} 项建议复核` : "关键项已通过",
    },
  ];

  return (
    <section
      data-video-publish-readiness="summary"
      className="surface-card overflow-hidden rounded-[24px] border border-[#ffd7c2] bg-[linear-gradient(135deg,#fff8ef_0%,#fffdf8_48%,#f4fbf8_100%)] p-5"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">成片完成度</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-4xl font-semibold tracking-[-0.05em] text-[var(--ink)]">{readinessScore}%</span>
            <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${readinessTone}`}>
              {readinessLabel}
            </span>
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
            先看这条视频像不像用户会停留的内容：开头够不够快、字幕够不够短、画面够不够像真实种草。
          </p>
        </div>

        <Link
          href={exportHref}
          className="btn-primary inline-flex min-h-12 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold"
        >
          去确认分发
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {readinessItems.map((item) => (
          <div key={item.label} className="rounded-[18px] border border-white/70 bg-white/72 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-soft)]">{item.label}</p>
            <p className="mt-2 text-base font-semibold text-[var(--ink)]">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[18px] bg-white/60 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">开头钩子</p>
        <p className="mt-2 text-sm font-semibold leading-7 text-[var(--ink)]">{hookLine}</p>
      </div>
    </section>
  );
}
