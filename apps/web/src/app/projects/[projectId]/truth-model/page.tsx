import { notFound } from "next/navigation";

import { ProjectFrame } from "@/components/project-frame";
import { TruthModelEditor } from "@/components/truth-model-editor";
import { formatTruthModelStatus, getProject } from "@/lib/first-slice-project";

const evidenceTypeLabels = {
  feature: "功能证据",
  metric: "指标证据",
  testimonial: "证言证据",
  screenshot: "截图证据",
  comparison: "对比证据",
} as const;

const evidenceStrengthLabels = {
  low: "低",
  medium: "中",
  high: "高",
} as const;

export default async function TruthModelPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  return (
    <ProjectFrame
      projectId={project.id}
      activeStep="truth-model"
      title="真相模型"
      description="这一页现在已经是可编辑入口：claim 必须回指证据，弱 claim 会继续被降级，而保存后的真相模型会直接影响平台素材包、审核和分发执行。"
    >
      <TruthModelEditor project={project} />

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">证据登记</p>
            <h2 className="mt-2 text-2xl font-semibold">从来源材料回引到可审计证据</h2>
          </div>

          <div className="mt-5 space-y-3">
            {project.evidences.map((evidence) => {
              const source = project.sources.find((item) => item.id === evidence.sourceItemId);

              return (
                <article
                  key={evidence.id}
                  className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                      {evidenceTypeLabels[evidence.evidenceType]}
                    </span>
                    <span className="rounded-[10px] bg-[var(--paper-strong)] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                      {evidenceStrengthLabels[evidence.strength]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink)]">{evidence.quoteText}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                    来源：{source?.title ?? "未知来源"}
                  </p>
                </article>
              );
            })}
          </div>
        </article>

        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">锚点与闸门</p>
            <h2 className="mt-2 text-2xl font-semibold">比较边界与导出前置条件</h2>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">对比锚点</p>
              {project.competitorAnchors.map((anchor) => (
                <article
                  key={anchor.id}
                  className="mt-3 rounded-[18px] border border-[var(--border)] bg-white/75 p-4"
                >
                  <h3 className="text-base font-semibold">{anchor.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{anchor.note}</p>
                </article>
              ))}
            </div>

            <div>
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">截图候选</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.screenshotCandidates.map((candidate) => (
                  <span
                    key={candidate}
                    className="rounded-[12px] bg-[var(--signal)]/12 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--signal)]"
                  >
                    {candidate}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--paper)] p-4">
              <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">真相模型闸门</p>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                当前真相模型状态是 {formatTruthModelStatus(project.truthModelStatus)}。只有已复核或已批准状态才能进入最终导出；否则只能导出草稿包。
              </p>
            </div>
          </div>
        </article>
      </section>
    </ProjectFrame>
  );
}
