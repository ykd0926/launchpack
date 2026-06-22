import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectFrame } from "@/components/project-frame";
import { buildFirstCustomerSalesPack } from "@/lib/first-customer-sales-pack";
import { getProject } from "@/lib/first-slice-project";

function BoundaryBadge({ value }: { value: string }) {
  const label = value === "evidence" ? "公开证据" : value === "sample" ? "样例" : "销售推断";

  return (
    <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
      {label}
    </span>
  );
}

export default async function SalesPackPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const pack = buildFirstCustomerSalesPack(project);
  const firstFive = pack.targetCustomerList.slice(0, 5);
  const dataSourceStatus = pack.review.dataSourceStatus;
  const isEvidenceReady = dataSourceStatus === "public_research";
  const sampleFallback = pack.sampleFallback;

  return (
    <ProjectFrame
      projectId={project.id}
      activeStep="sales-pack"
      title="First Customer Sales Pack"
      description="把产品材料、公开网页需求信号和候选客户推断编译成一份可手动外发的第一客户销售包。"
    >
      <div className="grid gap-6">
        <section className="panel rounded-[28px] border p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
                Fixed object
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
                First Customer Sales Pack
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
                只使用公开网页证据，不接 CRM、不读私域、不自动私信。输出用于创始人今天手动找第一批客户。
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`/api/projects/${project.id}/sales-pack?format=markdown`}
                className="btn-primary inline-flex rounded-[14px] px-4 py-3 text-sm font-semibold"
              >
                导出 Markdown
              </a>
              <a
                href={`/api/projects/${project.id}/sales-pack?format=json`}
                className="btn-secondary inline-flex rounded-[14px] px-4 py-3 text-sm font-semibold"
              >
                导出 JSON
              </a>
            </div>
          </div>
          <div
            data-sales-pack-source-status={dataSourceStatus}
            className={`mt-5 rounded-[18px] border p-4 ${
              isEvidenceReady
                ? "border-[var(--success)]/25 bg-[var(--success)]/8"
                : "border-[var(--signal)]/25 bg-[var(--signal)]/8"
            }`}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--signal)]">
                  Data source status
                </p>
                <h3 className="mt-1 text-lg font-semibold text-[var(--ink)]">
                  {isEvidenceReady ? "来自公开研究结果" : "证据不足，需要先运行公开信号研究"}
                </h3>
                <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{pack.dataSourceSummary}</p>
              </div>
              <Link
                href={`/projects/${project.id}/signals`}
                className="btn-secondary inline-flex w-fit rounded-[14px] px-4 py-3 text-sm font-semibold"
              >
                {isEvidenceReady ? "继续补公开证据" : "去运行公开信号研究"}
              </Link>
            </div>
            <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
              下一步：{pack.nextRequiredAction}
            </p>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <div className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
              <p className="text-xs text-[var(--ink-soft)]">需求信号</p>
              <p className="mt-2 text-3xl font-semibold">{pack.publicDemandSignalScan.length}</p>
            </div>
            <div className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
              <p className="text-xs text-[var(--ink-soft)]">候选客户</p>
              <p className="mt-2 text-3xl font-semibold">{pack.targetCustomerList.length}</p>
            </div>
            <div className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
              <p className="text-xs text-[var(--ink-soft)]">可发开场白</p>
              <p className="mt-2 text-3xl font-semibold">{pack.personalizedFirstLines.length}</p>
            </div>
            <div className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
              <p className="text-xs text-[var(--ink-soft)]">销售冲刺</p>
              <p className="mt-2 text-3xl font-semibold">{pack.nextSevenDaySalesSprint.length} 天</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 text-xs leading-6 text-[var(--ink-soft)] md:grid-cols-3">
            <p>公开证据覆盖：{pack.review.sourceCoverage.summary}</p>
            <p>客户证据覆盖：{pack.review.prospectEvidenceCoverage.summary}</p>
            <p>开场白模板风险：{pack.review.firstLineTemplateRisk}</p>
          </div>
        </section>

        <section className="panel rounded-[24px] border p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Product Sales Thesis
          </p>
          <h2 className="mt-2 text-2xl font-semibold">一句话销售定位</h2>
          <div className="mt-4 grid gap-4 text-sm leading-7 text-[var(--ink)]">
            <p>{pack.productSalesThesis.oneLiner}</p>
            <p>
              <strong>目标客户：</strong>
              {pack.productSalesThesis.targetCustomer}
            </p>
            <p>
              <strong>痛点：</strong>
              {pack.productSalesThesis.buyerPain}
            </p>
            <p>
              <strong>付费结果：</strong>
              {pack.productSalesThesis.paidOutcome}
            </p>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Public Demand Signal Scan
            </p>
            <h2 className="mt-2 text-2xl font-semibold">公开需求信号</h2>
            <div className="mt-5 grid gap-3">
              {pack.publicDemandSignalScan.length > 0 ? (
                pack.publicDemandSignalScan.slice(0, 6).map((signal) => (
                  <article key={signal.id} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <BoundaryBadge value={signal.evidenceType} />
                      <a href={signal.sourceUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[var(--accent)]">
                        {signal.source}
                      </a>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink)]">{signal.publicEvidence}</p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{signal.whyItMatters}</p>
                  </article>
                ))
              ) : (
                <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-white/70 p-5 text-sm leading-7 text-[var(--ink-soft)]">
                  还没有项目级公开需求信号。请先在“个人线索”页导入公开 URL 或运行公开信号研究，再回来生成真实 Public Demand Signal Scan。
                </div>
              )}
            </div>
          </div>

          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              ICP And Buying Trigger
            </p>
            <h2 className="mt-2 text-2xl font-semibold">优先客户与购买触发</h2>
            <div className="mt-5 grid gap-3">
              {pack.icpAndBuyingTrigger.tiers.map((tier) => (
                <article key={tier.tier} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <h3 className="text-sm font-semibold">{tier.tier}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{tier.description}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{tier.whyNow}</p>
                </article>
              ))}
            </div>
            <ul className="mt-5 grid gap-2 text-sm leading-7 text-[var(--ink-soft)]">
              {pack.icpAndBuyingTrigger.buyingTriggers.slice(0, 5).map((trigger) => (
                <li key={trigger}>购买触发：{trigger}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="panel rounded-[24px] border p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
                Target Customer List
              </p>
              <h2 className="mt-2 text-2xl font-semibold">先联系这 5 个</h2>
            </div>
            <p className="text-sm text-[var(--ink-soft)]">
              完整 {pack.targetCustomerList.length} 个候选客户在 Markdown/JSON 导出中。
            </p>
          </div>
          <div className="mt-5 grid gap-3">
            {firstFive.length > 0 ? (
              firstFive.map((prospect) => (
                <article key={prospect.id} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold">{prospect.name}</h3>
                    <BoundaryBadge value={prospect.evidenceBoundary} />
                    <a href={prospect.publicLink} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[var(--accent)]">
                      公开链接
                    </a>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{prospect.publicTrigger}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{prospect.suggestedOffer}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    证据 ID：{prospect.sourceEvidenceIds.join(" / ") || "待补"}
                  </p>
                </article>
              ))
            ) : (
              <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-white/70 p-5 text-sm leading-7 text-[var(--ink-soft)]">
                当前没有真实发现的候选客户。系统不会把静态样例当成真实客户；请先补公开产品页、GitHub、Product Hunt 或社区链接。
              </div>
            )}
          </div>
        </section>

        <section className="panel rounded-[24px] border p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Personalized First Lines
          </p>
          <h2 className="mt-2 text-2xl font-semibold">可直接手动发送的第一句话</h2>
          <div className="mt-5 grid gap-3">
            {pack.personalizedFirstLines.length > 0 ? (
              pack.personalizedFirstLines.slice(0, 5).map((line) => (
                <article key={line.prospectName} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <p className="text-xs font-semibold text-[var(--accent)]">{line.prospectName}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{line.message}</p>
                </article>
              ))
            ) : (
              <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-white/70 p-5 text-sm leading-7 text-[var(--ink-soft)]">
                没有真实候选客户时不会生成个性化第一句话。先补公开证据后，这里会输出短句，而不是长 pitch 模板。
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              External Offer Page
            </p>
            <h2 className="mt-2 text-2xl font-semibold">{pack.externalOfferPage.title}</h2>
            <pre className="mt-5 max-h-[420px] whitespace-pre-wrap rounded-[18px] border border-[var(--border)] bg-white/80 p-4 text-xs leading-6 text-[var(--ink-soft)]">
              {pack.externalOfferPage.markdown}
            </pre>
          </div>

          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Package And Pricing Ladder
            </p>
            <h2 className="mt-2 text-2xl font-semibold">三档可测试套餐</h2>
            <div className="mt-5 grid gap-3">
              {pack.packageAndPricingLadder.map((tier) => (
                <article key={tier.name} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <h3 className="text-base font-semibold">{tier.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--accent)]">{tier.priceHypothesis}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{tier.bestFor}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Objection Replies
            </p>
            <h2 className="mt-2 text-2xl font-semibold">异议回复</h2>
            <div className="mt-5 grid gap-3">
              {pack.objectionReplies.slice(0, 4).map((reply) => (
                <article key={reply.objection} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <h3 className="text-sm font-semibold">{reply.objection}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{reply.reply}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="panel rounded-[24px] border p-6">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Next 7-Day Sales Sprint
            </p>
            <h2 className="mt-2 text-2xl font-semibold">7 天手动销售冲刺</h2>
            <div className="mt-5 grid gap-3">
              {pack.nextSevenDaySalesSprint.map((step) => (
                <article key={step.day} className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
                  <h3 className="text-sm font-semibold">Day {step.day}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{step.action}</p>
                  <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
                    发送 {step.sendCount} 条；记录：{step.record}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[20px] border border-[var(--accent)]/20 bg-[var(--accent)]/8 p-5 text-sm leading-7 text-[var(--ink-soft)]">
          <strong className="text-[var(--ink)]">Review：</strong>
          公开证据信号 {pack.review.evidenceSignalCount} 条，候选客户 {pack.review.prospectCount} 个，可发开场白{" "}
          {pack.review.firstLineCount} 条。{firstFive.length > 0 ? `下一步建议先联系 ${firstFive.map((prospect) => prospect.name).join(" / ")}。` : "下一步先补公开研究结果，不要使用样例客户外发。"}
          <Link href={`/projects/${project.id}/export`} className="ml-2 font-semibold text-[var(--accent)]">
            回到分发确认 →
          </Link>
        </section>

        <section className="panel rounded-[24px] border p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Sample fallback
          </p>
          <h2 className="mt-2 text-2xl font-semibold">样例只用于演示，不算真实发现</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{sampleFallback.note}</p>
          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            {sampleFallback.prospects.map((prospect) => (
              <article key={prospect.id} className="rounded-[18px] border border-dashed border-[var(--border)] bg-white/70 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{prospect.name}</h3>
                  <BoundaryBadge value={prospect.evidenceBoundary} />
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{prospect.publicTrigger}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </ProjectFrame>
  );
}
