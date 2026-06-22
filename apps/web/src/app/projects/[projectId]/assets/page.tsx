import Link from "next/link";
import { notFound } from "next/navigation";

import { AnimatedAssetsStudio } from "@/components/animated-assets-studio";
import { ConfirmCreativeRouteButton } from "@/components/confirm-creative-route-button";
import { CreativeExportImportPanel } from "@/components/creative-export-import-panel";
import { LaunchCompilationStatusRail } from "@/components/launch-compilation-status-rail";
import { MaterialImageGenerationPanel } from "@/components/material-image-generation-panel";
import { getChannelDraftAction } from "@/lib/channel-draft-action";
import { buildChinaCreativeCollectorSummary } from "@/lib/china-creative-collector";
import { selectChinaCreativePattern } from "@/lib/china-creative-intelligence";
import {
  formatReviewStatus,
  getExportBundle,
  getProject,
  type AssetOutput,
} from "@/lib/first-slice-project";
import { buildPlatformMaterialPreview } from "@/lib/platform-material-preview";
import { getPlatformMaterialStandards } from "@/lib/platform-material-standard";
import { buildProductCreativeAiAnalysis } from "@/lib/product-creative-ai-analysis";
import { buildProductIntakeInsights } from "@/lib/product-intake-insights";
import { buildProductMaterialGenerationPlan } from "@/lib/product-material-generation-plan";

function getGraphicAsset(assets: AssetOutput[]) {
  return (
    assets.find((asset) => asset.targetChannel === "小红书") ??
    assets.find((asset) => asset.assetType === "free_asset_post") ??
    assets[0]
  );
}

function getVideoAsset(assets: AssetOutput[]) {
  return (
    assets.find((asset) => asset.targetChannel === "抖音") ??
    assets.find((asset) => asset.assetType === "demo_post") ??
    assets[0]
  );
}

export default async function AssetsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);
  const bundle = getExportBundle(projectId);

  if (!project || !bundle) {
    notFound();
  }

  const graphicAsset = getGraphicAsset(project.assetOutputs);
  const videoAsset = getVideoAsset(project.assetOutputs);
  const avatarExplainerVideo = bundle.compiledObjects.avatarExplainerVideo;
  const derivedTruth = bundle.compiledObjects.derivedTruth;
  const launchCompilationPlan = bundle.compiledObjects.launchCompilationPlan;
  const creativeImports = project.creativeImports;
  const creativeImportSignals = derivedTruth.creativeImportSignals;
  const creativeRouteOverride = project.creativeRouteOverride;
  const materialPreview = buildPlatformMaterialPreview(
    project.name,
    derivedTruth,
    project.assetOutputs,
    avatarExplainerVideo,
    { creativeRouteOverride },
  );
  const productCreativeRoute = materialPreview.creativeRoute;
  const analysis = buildProductCreativeAiAnalysis(project, derivedTruth, {
    route: productCreativeRoute,
  });
  const materialImageGenerationPlan = buildProductMaterialGenerationPlan(project, derivedTruth);
  const xiaohongshuCreativePattern = selectChinaCreativePattern(derivedTruth, "xiaohongshu");
  const douyinCreativePattern = selectChinaCreativePattern(derivedTruth, "douyin");
  const collectorSummary = buildChinaCreativeCollectorSummary(derivedTruth);
  const collectorEvidenceCounts = collectorSummary.evidenceLevelCounts;
  const publicMetadataPreviewCases = collectorSummary.publicMetadataCases.slice(0, 4);
  const intakeInsights = buildProductIntakeInsights(project);
  const primaryCustomerSignal = intakeInsights.customerSignals.find((signal) => signal.status === "ready");
  const primaryProofSignal = intakeInsights.proofSignals[0];
  const primaryMissingInput = intakeInsights.missingInputs[0];
  const draftAction = getChannelDraftAction(graphicAsset);
  const standards = getPlatformMaterialStandards();
  const xiaohongshuStandard = standards.find((standard) => standard.id === "xiaohongshu");
  const douyinStandard = standards.find((standard) => standard.id === "douyin");
  const relatedClaims = project.claims
    .filter((claim) => graphicAsset.sourceClaimIds.includes(claim.id))
    .map((claim) => claim.statement);
  const openIssueCount = project.reviewIssues.filter((issue) => issue.resolutionStatus === "open").length;
  const publishHref = `/projects/${project.id}/export`;
  const previewHref = `/projects/${project.id}/video-preview`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_right,#fff9ef_0%,#fffdf8_34%,#f4eadc_100%)] text-[var(--ink)] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen lg:h-screen lg:grid-cols-[212px_1fr]">
        <aside className="hidden border-r border-[var(--border)] bg-white/48 px-7 py-8 backdrop-blur lg:flex lg:flex-col">
          <Link href="/" className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(180deg,#ff8b55_0%,#ff6433_100%)] text-white shadow-[0_14px_28px_rgba(255,102,49,0.22)]">
              <span className="text-base font-bold leading-none tracking-[-0.08em]">AI</span>
            </span>
            <span className="section-title text-[24px]">平台素材包工作台</span>
          </Link>

          <nav className="relative mt-[4.5rem] space-y-8 pl-1">
            <span className="absolute left-5 top-7 h-[196px] w-px bg-[linear-gradient(180deg,rgba(255,107,52,0.36),rgba(255,107,52,0.08))]" />
            <div className="relative flex gap-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-base font-semibold text-white">
                1
              </span>
              <span>
                <span className="block text-[18px] font-semibold">资料</span>
                <span className="mt-1 block text-sm text-[var(--ink-soft)]">已完善</span>
              </span>
            </div>
            <div className="relative flex gap-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-base font-semibold text-white">
                2
              </span>
              <span>
                <span className="block text-[18px] font-semibold">素材</span>
                <span className="mt-1 block text-sm text-[var(--ink-soft)]">素材包已生成</span>
              </span>
            </div>
            <div className="relative flex gap-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#aba39a] text-base font-semibold text-white">
                3
              </span>
              <span>
                <span className="block text-[18px] font-semibold text-[var(--ink-soft)]">分发</span>
                <span className="mt-1 block text-sm text-[var(--ink-soft)]">待发布</span>
              </span>
            </div>
          </nav>

          <div className="mt-auto rounded-[28px] bg-[linear-gradient(135deg,#f0e1cf,#deece7)] p-5 text-sm leading-7 text-[var(--ink-soft)]">
            <span className="block text-base font-semibold text-[var(--ink)]">资料已汇总</span>
            已整理 {project.sources.length} 份产品信息，当前预览会围绕卖点、使用感和日常场景展开。
          </div>
        </aside>

        <main className="px-4 py-4 pb-10 sm:px-7 lg:px-9 lg:py-6 lg:pb-0">
          <header className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                  平台素材包工作台
                </p>
                <h1 className="hero-title text-[28px] leading-none sm:text-[32px]">
                  {project.name} | 小红书图文 + 抖音短视频
                </h1>
              </div>
              <Link
                href={`/projects/${project.id}/sources`}
                className="btn-secondary rounded-full px-3 py-1 text-sm font-semibold text-[var(--ink-soft)]"
              >
                编辑资料
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--success)]/10 px-4 py-2 text-base font-semibold text-[var(--success)]">
                ✓ 素材包已生成
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#fff2e8] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
                自动/半自动分发边界已锁定
              </span>
            </div>
            <Link
              href="/"
              className="btn-secondary inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold text-[var(--ink-soft)]"
            >
              返回上传页
            </Link>
          </header>

          <LaunchCompilationStatusRail
            plan={launchCompilationPlan}
            actionTargets={{
              productTypeHref: "#ai-product-analysis",
              materialHref: "#material-image-generation",
              videoHref: previewHref,
              distributionHref: `${publishHref}#distribution-actions`,
            }}
          />

          <section
            data-product-intake-insights="assets"
            className="mt-4 grid gap-3 rounded-[28px] border border-[var(--border)] bg-white/68 p-4 shadow-[0_18px_45px_rgba(80,48,20,0.06)] backdrop-blur xl:grid-cols-[1fr_1fr_1fr]"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">素材生成依据</p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">这些素材会围绕产品重点展开</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{intakeInsights.summaryLine}</p>
            </div>
            <div className="rounded-[18px] bg-[var(--paper)] px-4 py-3">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">先讲给谁听</p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink)]">
                {primaryCustomerSignal?.value ?? "继续补充人群和使用场景后，素材会更准确。"}
              </p>
            </div>
            <div className="rounded-[18px] bg-[var(--paper)] px-4 py-3">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">
                {primaryProofSignal ? "可以支撑的细节" : "还建议补充"}
              </p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink)]">
                {primaryProofSignal?.value ?? primaryMissingInput?.value ?? "可以补充更多产品细节，让素材更像真实种草内容。"}
              </p>
            </div>
          </section>

          <section
            id="ai-product-analysis"
            data-product-creative-ai-analysis="assets"
            className="mt-3 grid gap-3 rounded-[28px] border border-[#ffd8c6] bg-white/82 p-4 shadow-[0_18px_45px_rgba(255,103,47,0.08)] xl:grid-cols-[0.9fr_1fr_1fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                AI Product Read
              </p>
              <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">AI 产品类型分析</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                先根据已确认资料判断产品类型，再决定要生成哪些素材图，以及用哪一种短视频模板来组装。
              </p>
              <a
                href={`/api/projects/${project.id}/creative-analysis`}
                className="mt-3 inline-flex min-h-10 items-center justify-center rounded-full border border-[#f1d4bd] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
              >
                查看分析 JSON
              </a>
              <ConfirmCreativeRouteButton
                projectId={project.id}
                productType={analysis.productTypeRecommendation.productType}
                productTypeLabel={analysis.productTypeRecommendation.label}
                confirmedProductType={creativeRouteOverride?.productType ?? null}
                confirmLabel="确认这个类型"
                confirmedLabel="已确认类型"
              />
            </div>

            <article className="rounded-[22px] bg-[#fff6ed] p-4">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">识别结果</p>
              <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                {analysis.productTypeRecommendation.label}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                置信度：{analysis.productTypeRecommendation.confidence} · 来源 {analysis.sourceDigest.sourceCount} 份资料，
                {analysis.sourceDigest.imageReferenceCount} 个图片线索
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.productTypeRecommendation.reasoning.slice(0, 3).map((reason) => (
                  <span key={reason} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                    {reason}
                  </span>
                ))}
              </div>
            </article>

            <article className="rounded-[22px] bg-[#11181d] p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ffbd4f]">生成策略</p>
              <h3 className="mt-2 text-lg font-semibold">{analysis.videoTemplateRecommendation.label}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">
                {analysis.materialImageStrategy.referenceImageUse}
              </p>
              <p className="mt-2 text-sm leading-6 text-white/70">
                {analysis.videoTemplateRecommendation.firstThreeSeconds}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.materialImageStrategy.firstRecipes.map((recipe) => (
                  <span key={recipe} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/76">
                    {recipe}
                  </span>
                ))}
              </div>
            </article>
          </section>

          <section
            data-product-creative-route="assets"
            className="mt-3 grid gap-3 rounded-[28px] border border-[#ffd8c6] bg-[#fffaf3] p-4 shadow-[0_18px_45px_rgba(255,103,47,0.08)] xl:grid-cols-[0.85fr_1.25fr_0.9fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                Product Creative Route
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--ink)]">
                识别为：{productCreativeRoute.productTypeLabel}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                {productCreativeRoute.imageOptimizationStrategy}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {productCreativeRoute.diagnosisSignals.slice(0, 3).map((signal) => (
                  <span
                    key={signal}
                    className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)] shadow-[0_8px_18px_rgba(80,48,20,0.06)]"
                  >
                    {signal}
                  </span>
                ))}
              </div>
            </div>

            <article className="rounded-[22px] bg-white/78 p-4 ring-1 ring-[#f2d4c0]">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">素材图生成配方</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {productCreativeRoute.materialRecipes.slice(0, 3).map((recipe) => (
                  <div key={recipe.id} className="rounded-[18px] bg-[var(--paper)] px-3 py-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                      {recipe.targetAspectRatio} · {recipe.targetPlatform}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--ink)]">{recipe.label}</h3>
                    <p className="mt-1 max-h-[3.75rem] overflow-hidden text-xs leading-5 text-[var(--ink-soft)]">
                      {recipe.visualRole}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[22px] bg-[#11181d] p-4 text-white shadow-[0_18px_40px_rgba(17,24,29,0.14)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffbd4f]">
                首选视频模板
              </p>
              <h3 className="mt-3 text-lg font-semibold">{productCreativeRoute.douyinVideoTemplate.label}</h3>
              <p className="mt-2 text-sm leading-6 text-white/72">
                {productCreativeRoute.douyinVideoTemplate.firstThreeSeconds}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {productCreativeRoute.douyinVideoTemplate.motionGrammar.slice(0, 3).map((motion) => (
                  <span key={motion} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/76">
                    {motion}
                  </span>
                ))}
              </div>
              <div className="mt-4 rounded-[18px] bg-white/10 p-3">
                <p className="text-xs font-semibold text-[#ffbd4f]">模板会怎么用素材</p>
                <div className="mt-2 space-y-2">
                  {productCreativeRoute.douyinVideoTemplate.materialSlots.map((slot) => (
                    <div key={slot.id} className="rounded-[14px] bg-white/8 px-3 py-2">
                      <p className="text-xs font-semibold text-white">{slot.label}</p>
                      <p className="mt-1 text-[11px] leading-5 text-white/68">
                        {slot.scenePurpose} · {slot.motionUse}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </section>

          <div id="material-image-generation" className="scroll-mt-6">
            <MaterialImageGenerationPanel
              initialPlan={materialImageGenerationPlan}
              productionBlueprint={launchCompilationPlan.productionBlueprint}
              projectId={project.id}
            />
          </div>

          <section
            data-china-creative-intelligence="assets"
            data-domestic-pattern-evidence="assets"
            className="mt-3 grid gap-3 rounded-[28px] border border-[var(--border)] bg-[#11181d] p-4 text-white shadow-[0_20px_55px_rgba(17,24,29,0.16)] xl:grid-cols-[0.8fr_1fr_1fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffbd4f]">
                China Creative Intelligence
              </p>
              <h2 className="mt-2 text-lg font-semibold">国内爆款模式依据</h2>
              <p className="mt-2 text-sm leading-7 text-white/68">
                当前素材先匹配国内平台案例结构，再生成图文、短视频和分发动作；只保存模式，不存储第三方原视频。
              </p>
            </div>
            <article className="rounded-[22px] bg-white/10 p-4 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#ff4f36] px-3 py-1 text-xs font-semibold">抖音</span>
                <span className="text-xs text-white/56">{douyinCreativePattern.caseId}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold">{douyinCreativePattern.caseSummary}</h3>
              <p className="mt-2 text-sm leading-6 text-white/68">
                {douyinCreativePattern.videoTimelinePattern.firstThreeSeconds}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {douyinCreativePattern.performanceSignals.slice(0, 3).map((signal) => (
                  <span key={signal} className="rounded-full bg-white/12 px-3 py-1 text-xs text-white/76">
                    {signal}
                  </span>
                ))}
              </div>
              <div className="mt-4 rounded-[16px] border border-white/10 bg-white/8 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ffbd4f]">
                  evidence strength
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {douyinCreativePattern.evidenceSummary.strongestEvidenceLevel}
                  {douyinCreativePattern.evidenceSummary.isSeedOnly ? " / seed-only" : ""}
                </p>
                <p className="mt-1 text-xs leading-5 text-white/60">
                  candidates {douyinCreativePattern.evidenceSummary.candidateCount} / analysis{" "}
                  {douyinCreativePattern.evidenceSummary.analysisCount}
                </p>
                <p className="mt-1 text-xs leading-5 text-white/60">
                  公开样本 {douyinCreativePattern.evidenceSummary.evidenceLevelCounts["public-metadata"]} · 授权导入{" "}
                  {douyinCreativePattern.evidenceSummary.evidenceLevelCounts["authorized-export"]}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-white/48">
                  {douyinCreativePattern.evidenceSummary.sourceIds.slice(0, 2).join(" · ")}
                </p>
              </div>
            </article>
            <article className="rounded-[22px] bg-white/10 p-4 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#ff2f55] px-3 py-1 text-xs font-semibold">小红书</span>
                <span className="text-xs text-white/56">{xiaohongshuCreativePattern.caseId}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold">{xiaohongshuCreativePattern.caseSummary}</h3>
              <p className="mt-2 text-sm leading-6 text-white/68">
                {xiaohongshuCreativePattern.copyPattern.titleStyle}，{xiaohongshuCreativePattern.copyPattern.ctaStyle}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {xiaohongshuCreativePattern.performanceSignals.slice(0, 3).map((signal) => (
                  <span key={signal} className="rounded-full bg-white/12 px-3 py-1 text-xs text-white/76">
                    {signal}
                  </span>
                ))}
              </div>
              <div className="mt-4 rounded-[16px] border border-white/10 bg-white/8 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ffbd4f]">
                  evidence strength
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {xiaohongshuCreativePattern.evidenceSummary.strongestEvidenceLevel}
                  {xiaohongshuCreativePattern.evidenceSummary.isSeedOnly ? " / seed-only" : ""}
                </p>
                <p className="mt-1 text-xs leading-5 text-white/60">
                  candidates {xiaohongshuCreativePattern.evidenceSummary.candidateCount} / analysis{" "}
                  {xiaohongshuCreativePattern.evidenceSummary.analysisCount}
                </p>
                <p className="mt-1 text-xs leading-5 text-white/60">
                  公开样本 {xiaohongshuCreativePattern.evidenceSummary.evidenceLevelCounts["public-metadata"]} · 授权导入{" "}
                  {xiaohongshuCreativePattern.evidenceSummary.evidenceLevelCounts["authorized-export"]}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-white/48">
                  {xiaohongshuCreativePattern.evidenceSummary.sourceIds.slice(0, 2).join(" · ")}
                </p>
              </div>
            </article>
          </section>

          <section
            data-china-creative-collector="assets"
            className="mt-3 grid gap-3 rounded-[28px] border border-[#f0d6bd] bg-white/82 p-4 shadow-[0_18px_42px_rgba(255,108,48,0.08)] backdrop-blur xl:grid-cols-[0.85fr_1.15fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                China Collector
              </p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">自动采集国内爆款案例</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                系统会先从国内公开趋势和授权导出源生成候选案例池，再把标题结构、封面标签、
                动效节奏和互动信号抽象成可复用模式。
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#fff2e8] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                  采集候选 {collectorSummary.candidateCount}
                </span>
                <span
                  data-domestic-public-metadata-count="assets"
                  className="rounded-full bg-[#effbf6] px-3 py-1 text-xs font-semibold text-[var(--success)]"
                >
                  公开样本库 {collectorEvidenceCounts["public-metadata"]}
                </span>
                <span className="rounded-full bg-[#fff7df] px-3 py-1 text-xs font-semibold text-[#b16a00]">
                  授权导入 {collectorEvidenceCounts["authorized-export"]}
                </span>
                <span className="rounded-full bg-[#f4f0ea] px-3 py-1 text-xs text-[var(--ink-soft)]">
                  安全种子 {collectorEvidenceCounts.seed}
                </span>
                {collectorSummary.guardrails.slice(0, 3).map((guardrail) => (
                  <span key={guardrail} className="rounded-full bg-[#f5eee5] px-3 py-1 text-xs text-[var(--ink-soft)]">
                    {guardrail}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {collectorSummary.sources.map((source) => {
                const candidateCase = collectorSummary.candidateCases.find((item) => item.sourceId === source.id);
                const analysisResult = candidateCase
                  ? collectorSummary.analysisResults.find((item) => item.candidateId === candidateCase.id)
                  : undefined;

                return (
                  <article key={source.id} className="rounded-[22px] border border-[#f1dec8] bg-[#fffaf2] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                        {source.platform === "douyin" ? "抖音" : "小红书"}
                      </span>
                      <span className="text-xs text-[var(--ink-soft)]">
                        {source.noLoginRequired ? "无登录" : "需授权"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{source.label}</h3>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{candidateCase?.title}</p>
                    <p className="mt-2 text-xs leading-6 text-[var(--success)]">
                      {source.metadataOnly ? "只采集元数据" : "需复核数据范围"} ·{" "}
                      {source.noBulkVideoDownload ? "不下载原视频" : "需人工确认素材权利"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(analysisResult?.patternHints ?? source.suggestedKeywords).slice(0, 3).map((hint) => (
                        <span key={hint} className="rounded-full bg-white px-2.5 py-1 text-[11px] text-[var(--ink-soft)]">
                          {hint}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
              <article
                data-domestic-public-metadata-cases="assets"
                className="rounded-[22px] border border-[#dcefe5] bg-[#f4fbf7] p-4 sm:col-span-2"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--success)]">
                      Public Metadata Pattern Catalog
                    </p>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--ink)]">
                      当前产品命中的公开视频结构样本
                    </h3>
                  </div>
                  <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--success)]">
                    {collectorSummary.publicMetadataCases.length} 条可用
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {publicMetadataPreviewCases.map((candidateCase) => (
                    <div key={candidateCase.id} className="rounded-[16px] bg-white px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {candidateCase.platform === "douyin" ? "抖音" : "小红书"} · {candidateCase.category}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--success)]">
                          {candidateCase.evidenceLevel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{candidateCase.title}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                  这里保存的是公开元数据拆解后的结构，不复制第三方原文案、不保存第三方原视频；后续模板会优先参考这些结构，再生成属于当前产品的素材。
                </p>
              </article>
            </div>
          </section>

          <div data-china-creative-authorized-export="assets">
            <CreativeExportImportPanel
              projectId={project.id}
              productCategory={derivedTruth.productCategory}
              initialImportCount={creativeImports.length}
            />
            {creativeImports.length > 0 ? (
              <div className="mt-2 rounded-[18px] border border-[#f0dcc8] bg-white/72 px-4 py-3 text-sm text-[var(--ink-soft)]">
                <p>
                  已保存案例 {creativeImports.reduce((total, creativeImport) => total + creativeImport.rowCount, 0)} 条，
                  最新导入会进入素材生成参考。
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#fff2e8] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                    已应用到视频节奏
                  </span>
                  <span className="rounded-full bg-[#fff2e8] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                    已应用到图文文案
                  </span>
                  {creativeImportSignals.slice(0, 3).map((signal) => (
                    <span key={signal} className="rounded-full bg-[#f6efe7] px-3 py-1 text-xs text-[var(--ink-soft)]">
                      {signal}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div data-material-preview-source="truth-model">
            <AnimatedAssetsStudio
              projectId={project.id}
              projectName={project.name}
              productCategory={derivedTruth.productCategory}
              materialPreview={materialPreview}
              graphicStatus={formatReviewStatus(graphicAsset.reviewStatus)}
              videoAssetTitle={videoAsset.title}
              publishHref={publishHref}
              previewHref={previewHref}
              openIssueCount={openIssueCount}
              xiaohongshuFormats={xiaohongshuStandard?.primaryFormats ?? []}
              douyinFormats={douyinStandard?.primaryFormats ?? []}
              draftOpenLabel={draftAction.openLabel}
              copyText={materialPreview.copyText}
              relatedClaims={relatedClaims}
              videoScenes={avatarExplainerVideo.scenes}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
