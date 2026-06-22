import Link from "next/link";

import type { LaunchDistributionCompilationPlan } from "@/lib/launch-distribution-compilation-plan";

interface LaunchCompilationStatusRailActionTargets {
  productTypeHref: string;
  materialHref: string;
  videoHref: string;
  distributionHref: string;
}

interface LaunchCompilationStatusRailProps {
  plan: LaunchDistributionCompilationPlan;
  compact?: boolean;
  actionTargets?: LaunchCompilationStatusRailActionTargets;
}

function formatDecisionSource(source: LaunchDistributionCompilationPlan["productTypeDecision"]["source"]) {
  if (source === "ai_confirmed") {
    return "AI 已确认";
  }

  if (source === "manual_override") {
    return "人工已确认";
  }

  return "规则先判断";
}

function formatMaterialStatus(plan: LaunchDistributionCompilationPlan) {
  const { generatedCount, requestedCount, readyToGenerateCount, needsSourceImageCount } = plan.materialPipeline;

  if (needsSourceImageCount > 0) {
    return `还缺 ${needsSourceImageCount} 张可用产品图`;
  }

  if (readyToGenerateCount > 0) {
    return `${readyToGenerateCount} 张素材待生成`;
  }

  return `${generatedCount}/${requestedCount} 张素材已就绪`;
}

function getDistributionStatus(plan: LaunchDistributionCompilationPlan) {
  if (!plan.distributionPipeline.submittedFirstRunbook) {
    return "分发流程待校验";
  }

  return `${plan.distributionPipeline.taskCount} 个平台任务已准备`;
}

export function LaunchCompilationStatusRail({ plan, compact = false, actionTargets }: LaunchCompilationStatusRailProps) {
  const blueprint = plan.productionBlueprint;
  const cells = [
    {
      actionKey: "product-type",
      eyebrow: "AI 类型",
      title: plan.productTypeDecision.label,
      detail: `${formatDecisionSource(plan.productTypeDecision.source)} · ${plan.productTypeDecision.confidence}`,
      tone: "from-[#fff4ec] to-[#fffaf4] text-[var(--accent)]",
      href: actionTargets?.productTypeHref,
    },
    {
      actionKey: "material",
      eyebrow: "素材图片",
      title: formatMaterialStatus(plan),
      detail: plan.materialPipeline.nextAction,
      tone: "from-[#f3fbf6] to-[#fffaf4] text-[#1b7b62]",
      href: actionTargets?.materialHref,
    },
    {
      actionKey: "video",
      eyebrow: "短视频",
      title: plan.videoPipeline.label,
      detail: `${plan.videoPipeline.templateFamily} · ${plan.videoPipeline.templateFamilyEffect}`,
      tone: "from-[#11181d] to-[#243238] text-[#ffbd4f]",
      href: actionTargets?.videoHref,
    },
    {
      actionKey: "distribution",
      eyebrow: "分发执行",
      title: getDistributionStatus(plan),
      detail: plan.distributionPipeline.submittedFirstRunbook
        ? "先记录已提交，再写回平台回执"
        : "需要先补齐提交回写顺序",
      tone: "from-[#fff8e9] to-[#fffdf8] text-[#946b16]",
      href: actionTargets?.distributionHref,
    },
  ];

  return (
    <section
      data-launch-compilation-status="rail"
      data-product-type={plan.productTypeDecision.productType}
      data-video-template-family={plan.videoPipeline.templateFamily}
      data-template-family-effect={plan.videoPipeline.templateFamilyEffect}
      data-material-generated-count={plan.materialPipeline.generatedCount}
      data-material-needs-source-count={plan.materialPipeline.needsSourceImageCount}
      data-distribution-submitted-first={String(plan.distributionPipeline.submittedFirstRunbook)}
      data-production-blueprint={blueprint.blueprintKind}
      data-production-blueprint-readiness={blueprint.readinessLevel}
      className={`relative overflow-hidden rounded-[28px] border border-[#ffd8c6] bg-white/82 p-4 shadow-[0_18px_45px_rgba(255,103,47,0.08)] ${
        compact ? "" : "mt-3"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-[#ff6b34]/14 blur-2xl"
      />
      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Launch Plan</p>
          <h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-[var(--ink)]">
            从产品类型到分发动作，已连成一条素材包链路
          </h2>
          <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
            系统会先判断产品属于哪类，再生成对应素材图，套入匹配的视频模板，最后进入平台分发任务。
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-[#11181d] px-4 py-2 text-xs font-semibold text-[#ffbd4f]">
          {plan.productName}
        </span>
      </div>

      <div className="relative mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {cells.map((cell, index) => {
          const cardClassName = `group block min-h-[132px] rounded-[22px] bg-gradient-to-br ${cell.tone} p-4 transition-transform ${
            cell.href ? "hover:-translate-y-1" : ""
          } ${cell.eyebrow === "短视频" ? "shadow-[0_20px_45px_rgba(17,24,29,0.16)]" : "ring-1 ring-[#f3dcc9]"}`;
          const cardContent = (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-80">{cell.eyebrow}</p>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/72 text-xs font-bold text-[var(--ink)]">
                  {index + 1}
                </span>
              </div>
              <h3 className={`mt-3 text-base font-semibold leading-6 ${cell.eyebrow === "短视频" ? "text-white" : "text-[var(--ink)]"}`}>
                {cell.title}
              </h3>
              <p className={`mt-2 line-clamp-2 text-xs leading-5 ${cell.eyebrow === "短视频" ? "text-white/68" : "text-[var(--ink-soft)]"}`}>
                {cell.detail}
              </p>
              {cell.href ? (
                <span className={`mt-3 inline-flex text-xs font-semibold ${cell.eyebrow === "短视频" ? "text-white/82" : "text-[var(--accent)]"}`}>
                  去查看 →
                </span>
              ) : null}
            </>
          );

          if (cell.href) {
            return (
              <Link
                key={cell.eyebrow}
                href={cell.href}
                data-launch-status-action={cell.actionKey}
                className={cardClassName}
                aria-label={`查看${cell.eyebrow}`}
              >
                {cardContent}
              </Link>
            );
          }

          return (
            <article key={cell.eyebrow} data-launch-status-action={cell.actionKey} className={cardClassName}>
              {cardContent}
            </article>
          );
        })}
      </div>
      <div
        data-blueprint-creative-strategy={blueprint.productAnalysis.creativeStrategy.strategyId}
        className="relative mt-4 rounded-[22px] border border-[#f3dcc9] bg-gradient-to-br from-white via-[#fffaf4] to-[#f3fbf6] p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Production Blueprint
            </p>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">
              {blueprint.productAnalysis.productTypeLabel} · {blueprint.readinessLevel}
            </h3>
            <p className="mt-2 max-w-3xl text-xs leading-6 text-[var(--ink-soft)]">
              {blueprint.userNextStep}
            </p>
          </div>
          <span className="inline-flex w-fit rounded-full bg-[#11181d] px-3 py-1 text-xs font-semibold text-[#ffbd4f]">
            {blueprint.distributionExecution.nextAction}
          </span>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <div className="rounded-[14px] bg-white/78 px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
            <span className="font-semibold text-[var(--ink)]">素材任务：</span>
            {blueprint.materialImageJobs.length} 张图 ·{" "}
            {blueprint.materialImageJobs.filter((job) => job.status !== "generated").length} 待处理
          </div>
          <div className="rounded-[14px] bg-white/78 px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
            <span className="font-semibold text-[var(--ink)]">视频模板：</span>
            {blueprint.videoAssembly.templateFamily} · {blueprint.videoAssembly.materialSlotCount} 个素材位
          </div>
          <div className="rounded-[14px] bg-white/78 px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
            <span className="font-semibold text-[var(--ink)]">执行边界：</span>
            willClickExternalSubmit={String(blueprint.distributionExecution.willClickExternalSubmit)}
            <br />
            <span className="font-semibold text-[var(--ink)]">Strategy: </span>
            {blueprint.productAnalysis.creativeStrategy.visualHookPattern} 路{" "}
            {blueprint.videoAssembly.videoRhythmPattern}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {blueprint.materialImageJobs.slice(0, 3).map((job) => (
            <span
              key={job.recipeId}
              className="inline-flex max-w-full rounded-full bg-[#fff4ec] px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]"
              title={job.videoSlotUse.motionUse}
            >
              {job.label} · {job.videoSlotUse.templateSlotLabel ?? job.outputObject}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
