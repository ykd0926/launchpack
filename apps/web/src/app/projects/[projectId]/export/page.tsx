import Link from "next/link";
import { notFound } from "next/navigation";

import { ExportDistributionAssistantActions } from "@/components/export-distribution-assistant-actions";
import { ExportMaterialPreviewStage } from "@/components/export-material-preview-stage";
import { ExportPublishActions } from "@/components/export-publish-actions";
import { ExportVideoHandoffActions } from "@/components/export-video-handoff-actions";
import { ExportVideoReadinessCard } from "@/components/export-video-readiness-card";
import { LaunchCompilationStatusRail } from "@/components/launch-compilation-status-rail";
import { getChannelDraftAction } from "@/lib/channel-draft-action";
import { buildExportVideoReadinessSummary } from "@/lib/export-video-readiness";
import {
  formatReviewStatus,
  getExportBundle,
  getProject,
  type AssetOutput,
} from "@/lib/first-slice-project";
import { buildPlatformMaterialPreview } from "@/lib/platform-material-preview";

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

function buildDraftText(asset: AssetOutput, tags: string[]) {
  return [asset.title, ...asset.body, asset.cta, tags.join(" ")].filter(Boolean).join("\n\n");
}

function parsePreviewCopy(copyText: string, fallback: AssetOutput) {
  const copyTextLines = copyText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const tagIndex = copyTextLines.findIndex((line) => line.startsWith("#"));
  const contentLines = tagIndex >= 0 ? copyTextLines.slice(0, tagIndex) : copyTextLines;
  const tagLine = tagIndex >= 0 ? copyTextLines[tagIndex] : undefined;
  const ctaLine = contentLines.length > 2 ? contentLines[contentLines.length - 1] : fallback.cta;
  const bodyLines = contentLines.slice(1, -1).slice(0, 4);

  return {
    copyTextLines,
    title: contentLines[0] ?? fallback.title,
    body: bodyLines.length > 0 ? bodyLines : fallback.body,
    cta: ctaLine || fallback.cta,
    tagLine,
  };
}

function buildWritebackHref(projectId: string, assetType: AssetOutput["assetType"], submittedEventId: string) {
  const params = new URLSearchParams({
    assetType,
    eventType: "published",
    intake: "externalResult",
    submissionReferenceId: submittedEventId,
    returnTo: `/projects/${projectId}/export`,
  });

  return `/projects/${projectId}/feedback?${params.toString()}`;
}

function buildAcknowledgementHref(
  projectId: string,
  assetType: AssetOutput["assetType"],
  submittedEventId: string,
) {
  const params = new URLSearchParams({
    assetType,
    eventType: "submitted",
    intake: "externalAcknowledgement",
    submissionReferenceId: submittedEventId,
    returnTo: `/projects/${projectId}/export`,
  });

  return `/projects/${projectId}/feedback?${params.toString()}`;
}

function formatReceiptStatus(status?: string | null) {
  if (status === "pending_review") {
    return "平台审核中";
  }

  if (status === "published") {
    return "已发布";
  }

  if (status === "rejected") {
    return "被驳回";
  }

  return "等待回执";
}

export default async function ExportPage({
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
  const launchCompilationPlan = bundle.compiledObjects.launchCompilationPlan;
  const browserAssistedDistributionTask = bundle.distributionAssistant;
  const distributionAssistantUrl = `/api/projects/${project.id}/distribution-assistant`;
  const derivedTruth = bundle.compiledObjects.derivedTruth;
  const materialPreview = buildPlatformMaterialPreview(
    project.name,
    derivedTruth,
    project.assetOutputs,
    avatarExplainerVideo,
    { creativeRouteOverride: project.creativeRouteOverride },
  );
  const videoReadinessSummary = buildExportVideoReadinessSummary(
    avatarExplainerVideo,
    materialPreview.creativeRoute,
  );
  const draftAction = getChannelDraftAction(graphicAsset);
  const videoDraftAction = getChannelDraftAction(videoAsset);
  const publishUrl =
    graphicAsset.targetChannel === "小红书"
      ? "https://creator.xiaohongshu.com/publish/publish?from=menu&target=article"
      : draftAction.openUrl || "https://creator.xiaohongshu.com/";
  const videoPublishUrl = videoDraftAction.openUrl || "https://creator.douyin.com/creator-micro/content/publish";
  const previewCopy = parsePreviewCopy(materialPreview.copyText, graphicAsset);
  const copyTextLines = previewCopy.copyTextLines;
  const draftText = materialPreview.copyText || draftAction.draftText || buildDraftText(graphicAsset, materialPreview.tags);
  const orderedFeedbackEvents = [...project.feedbackEvents].sort(
    (left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt),
  );
  const latestSubmittedEvent =
    orderedFeedbackEvents.find(
      (event) => event.assetType === graphicAsset.assetType && event.eventType === "submitted",
    ) ?? null;
  const latestSubmittedWritebackHref = latestSubmittedEvent
    ? buildWritebackHref(project.id, graphicAsset.assetType, latestSubmittedEvent.id)
    : null;
  const latestSubmittedAcknowledgementHref = latestSubmittedEvent
    ? buildAcknowledgementHref(project.id, graphicAsset.assetType, latestSubmittedEvent.id)
    : null;
  const latestVideoSubmittedEvent =
    orderedFeedbackEvents.find((event) => event.assetType === videoAsset.assetType && event.eventType === "submitted") ??
    null;
  const latestVideoSubmittedWritebackHref = latestVideoSubmittedEvent
    ? buildWritebackHref(project.id, videoAsset.assetType, latestVideoSubmittedEvent.id)
    : null;
  const latestVideoSubmittedAcknowledgementHref = latestVideoSubmittedEvent
    ? buildAcknowledgementHref(project.id, videoAsset.assetType, latestVideoSubmittedEvent.id)
    : null;
  const videoTask =
    browserAssistedDistributionTask.tasks.find((task) => task.taskId === browserAssistedDistributionTask.productionPipeline.targetTaskId) ??
    browserAssistedDistributionTask.tasks.find((task) => task.mediaReadinessGate.mediaKind === "video") ??
    null;
  const renderedVideoPath = videoTask?.mediaReadinessGate.renderedAssetPath ?? null;
  const isVideoReadyForPublish = Boolean(
    renderedVideoPath &&
      videoTask?.mediaReadinessGate.readyForPlatformHandoff &&
      browserAssistedDistributionTask.productionPipeline.readyForDistribution,
  );
  const latestVideoAcknowledgement =
    latestVideoSubmittedEvent?.publishReceipt?.externalAcknowledgement ?? null;
  const latestVideoAcknowledgementLabel =
    latestVideoAcknowledgement?.receiptLabel ??
    latestVideoSubmittedEvent?.publishReceipt?.outcomeSummary ??
    "等待平台回执写回";
  const latestVideoReceiptStatus = latestVideoSubmittedEvent?.publishReceipt?.channelOutcome?.status ?? null;
  const previewHref = `/projects/${project.id}/video-preview`;
  const videoScriptText = [
    `${project.name} - ${videoAsset.title}`,
    `开头：${avatarExplainerVideo.hookLine}`,
    ...avatarExplainerVideo.scenes.map((scene, index) =>
      [
        `${index + 1}. ${scene.headline}`,
        avatarExplainerVideo.renderPackage.productionAudio.humanizedTtsScript[index] ||
          scene.voiceover ||
          scene.subtitle,
      ]
        .filter(Boolean)
        .join("\n"),
    ),
    `表演方向：${avatarExplainerVideo.renderPackage.productionAudio.voiceActingDirection}`,
  ].join("\n\n");

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background)] text-[var(--ink)] lg:h-screen lg:overflow-hidden">
      <header className="grid gap-4 border-b border-[var(--border)] bg-white/58 px-4 py-4 backdrop-blur md:min-h-[92px] md:grid-cols-[310px_1fr_248px] md:items-center md:px-6 md:py-0">
        <Link href="/" className="flex items-center gap-3 md:py-5">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-[16px] bg-[linear-gradient(180deg,#ff8b55_0%,#ff6433_100%)] text-white shadow-[0_16px_32px_rgba(255,102,49,0.24)]">
            <span className="text-lg font-bold leading-none tracking-[-0.08em]">AI</span>
          </span>
          <span>
            <span className="block text-xl font-semibold tracking-[-0.03em]">冷启动素材工坊</span>
            <span className="block text-sm text-[var(--ink-soft)]">小红书 / 抖音 一键生成</span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center justify-start gap-3 text-lg text-[var(--ink-soft)] sm:justify-center sm:gap-5 sm:text-[20px] lg:text-[22px]">
          <Link href="/" className="transition-colors hover:text-[var(--ink)]">
            产品资料
          </Link>
          <span>→</span>
          <Link
            href={`/projects/${project.id}/assets`}
            className="border-b-2 border-[var(--accent)] pb-3 font-semibold text-[var(--accent)]"
          >
            素材预览
          </Link>
          <span>→</span>
          <span className="text-[var(--ink)]">分发确认</span>
        </nav>

        <div className="flex justify-start md:justify-end md:py-5">
          <Link
            href={`/projects/${project.id}/assets`}
            className="btn-secondary inline-flex items-center gap-3 rounded-[14px] px-5 py-3 text-base font-semibold"
          >
            <span>✎</span>
            微调文案
            <span>⌄</span>
          </Link>
        </div>
      </header>

      <main className="grid min-h-[calc(100vh-92px)] lg:h-[calc(100vh-92px)] lg:grid-cols-[0.98fr_1fr]">
        <ExportMaterialPreviewStage
          projectName={project.name}
          productCategory={derivedTruth.productCategory}
          materialPreview={materialPreview}
          viralGraphicTitle={previewCopy.title}
          viralGraphicBody={previewCopy.body}
          viralGraphicCta={previewCopy.cta}
          videoTitle={videoAsset.title}
          videoDurationSeconds={avatarExplainerVideo.durationSeconds}
          videoScenes={avatarExplainerVideo.scenes}
        />

        <section className="px-4 py-6 pb-10 sm:px-6 lg:px-10 lg:py-8 lg:pb-0 xl:px-14 xl:py-9">
          <div className="mx-auto max-w-[640px] space-y-3">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                分发确认
              </p>
              <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.04em] text-[var(--ink)]">
                检查素材，确认后去发布
              </h1>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                先复制图文或查看视频成片，再打开平台发布页；发布回来后继续记录真实结果。
              </p>
            </div>

            <LaunchCompilationStatusRail
              plan={launchCompilationPlan}
              compact
              actionTargets={{
                productTypeHref: `/projects/${project.id}/assets#ai-product-analysis`,
                materialHref: `/projects/${project.id}/assets#material-image-generation`,
                videoHref: previewHref,
                distributionHref: "#distribution-actions",
              }}
            />

            <article className="surface-card rounded-[22px] p-6">
              <div className="grid gap-5 sm:grid-cols-[56px_minmax(0,1fr)] lg:grid-cols-[56px_minmax(280px,1fr)_auto] lg:items-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--success)] text-3xl text-white">
                  ✓
                </span>
                <div className="min-w-0">
                  <h2 className="section-title text-[28px]">产品信息已整理</h2>
                  <p className="mt-4 text-lg text-[var(--ink-soft)]">已整理 {project.sources.length} 份产品信息</p>
                  <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                    产品介绍、卖点文档、用户反馈、竞品分析、品牌故事
                  </p>
                </div>
                <Link href={`/projects/${project.id}/sources`} className="text-sm font-semibold text-[var(--ink-soft)]">
                  查看详情 →
                </Link>
              </div>
            </article>

            <article className="surface-card rounded-[22px] p-6">
              <div className="grid gap-5 sm:grid-cols-[56px_minmax(0,1fr)] lg:grid-cols-[56px_minmax(280px,1fr)_auto] lg:items-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--success)] text-3xl text-white">
                  ✓
                </span>
                <div className="min-w-0">
                  <h2 className="section-title text-[28px]">内容可预览</h2>
                  <p className="mt-4 text-lg text-[var(--ink-soft)]">图文、标题和话题已经准备好</p>
                  <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                    封面图、标题、正文、话题标签均已就绪；审核状态：{formatReviewStatus(graphicAsset.reviewStatus)}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                    抖音讲解视频：{avatarExplainerVideo.scenes.length} 段 / {avatarExplainerVideo.durationSeconds} 秒
                  </p>
                </div>
                <Link href={`/projects/${project.id}/assets`} className="text-sm font-semibold text-[var(--ink-soft)]">
                  查看详情 →
                </Link>
              </div>
            </article>

            <article className="surface-card rounded-[22px] p-6">
              <div className="grid gap-5 sm:grid-cols-[56px_minmax(0,1fr)] lg:grid-cols-[56px_minmax(280px,1fr)_auto] lg:items-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#f5b12a] text-2xl font-semibold text-white">
                  L
                </span>
                <div className="min-w-0">
                  <h2 className="section-title text-[28px]">分发待确认</h2>
                  <p className="mt-4 text-lg text-[var(--ink-soft)]">确认后即可分发至小红书</p>
                  <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                    可复制图文素材或直接打开发布页；抖音视频素材来自 {videoAsset.title}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                    视频主卖点：{derivedTruth.heroBenefit}。视频钩子：{avatarExplainerVideo.hookLine}
                  </p>
                </div>
                <Link href={`/projects/${project.id}/feedback`} className="text-sm font-semibold text-[var(--ink-soft)]">
                  查看详情 →
                </Link>
              </div>
            </article>

            <div className="status-hint rounded-[16px] px-5 py-3 text-sm text-[var(--ink-soft)]">
              小贴士：建议发布时间选择合适话题，可获得更多曝光哦。
            </div>

            <article
              data-export-final-handoff-status="video-distribution-closed-loop"
              className="surface-card overflow-hidden rounded-[24px] border border-[#ffd7c2] bg-[#fffaf4] p-5"
            >
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                    视频分发闭环
                  </p>
                  <h2 className="mt-2 section-title text-2xl">成片、发布、回执都在这里确认</h2>
                </div>
                <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--signal)] shadow-sm">
                  {isVideoReadyForPublish ? "已可交付发布" : "等待成片就绪"}
                </span>
              </div>

              <div className="grid gap-3 lg:grid-cols-3">
                <section
                  data-final-handoff-step="rendered-video"
                  className="rounded-[20px] border border-[#f6dfcf] bg-white p-4"
                >
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">1 / 成片</p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--ink)]">成片已生成</h3>
                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-[var(--ink-soft)]">
                    {renderedVideoPath
                      ? "短视频素材已经渲染完成，可以先预览节奏和画面。"
                      : "先完成视频渲染，再进入发布准备。"}
                  </p>
                  {renderedVideoPath ? (
                    <a
                      href={renderedVideoPath}
                      className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)]"
                    >
                      打开成片
                    </a>
                  ) : (
                    <Link href={previewHref} className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)]">
                      去生成视频
                    </Link>
                  )}
                </section>

                <section
                  data-final-handoff-step="publish-ready"
                  className="rounded-[20px] border border-[#f6dfcf] bg-white p-4"
                >
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">2 / 发布</p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--ink)]">去发布</h3>
                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-[var(--ink-soft)]">
                    {isVideoReadyForPublish
                      ? "系统已准备好成片、文案和发布页资料，可以打开平台继续。"
                      : "发布前还需要确认成片、文案和平台资料。"}
                  </p>
                  {isVideoReadyForPublish ? (
                    <a
                      href={videoPublishUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)]"
                    >
                      打开抖音发布页
                    </a>
                  ) : (
                    <a href="#distribution-actions" className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)]">
                      查看发布准备
                    </a>
                  )}
                </section>

                <section
                  data-final-handoff-step="receipt-writeback"
                  className="rounded-[20px] border border-[#f6dfcf] bg-white p-4"
                >
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">3 / 回执</p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--ink)]">
                    {latestVideoAcknowledgement ? "回执已写回" : "等待回执写回"}
                  </h3>
                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-[var(--ink-soft)]">
                    {latestVideoAcknowledgementLabel}
                  </p>
                  <p className="text-xs font-semibold text-[var(--signal)]">
                    {formatReceiptStatus(latestVideoReceiptStatus)}
                  </p>
                  {latestVideoSubmittedAcknowledgementHref ? (
                    <Link
                      href={latestVideoSubmittedAcknowledgementHref}
                      className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)]"
                    >
                      继续写回平台回执
                    </Link>
                  ) : null}
                </section>
              </div>
            </article>

            <ExportVideoReadinessCard summary={videoReadinessSummary} />

            <div id="distribution-actions" className="scroll-mt-6 space-y-3">
              <ExportDistributionAssistantActions
                task={browserAssistedDistributionTask}
                distributionAssistantUrl={distributionAssistantUrl}
              />

            <article
              data-export-platform-handoff="douyin-video"
              className="surface-card relative overflow-hidden rounded-[22px] p-5"
            >
              <span
                className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-[#ff8b55]/16 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">抖音短视频</p>
                  <h2 className="mt-2 section-title text-2xl">抖音讲解视频已准备</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
                    先看成片节奏，再复制口播脚本；这一步会先记录已提交渠道，再打开抖音发布页。
                  </p>
                </div>
                <span className="inline-flex w-fit items-center rounded-full bg-[#fff4ec] px-3 py-1 text-xs font-semibold text-[var(--signal)]">
                  {avatarExplainerVideo.scenes.length} 段 / {avatarExplainerVideo.durationSeconds} 秒
                </span>
              </div>
              <ExportVideoHandoffActions
                projectId={project.id}
                assetType={videoAsset.assetType}
                targetChannel={videoAsset.targetChannel}
                copyText={videoScriptText}
                previewHref={previewHref}
                publishUrl={videoPublishUrl}
                latestSubmittedWritebackHref={latestVideoSubmittedWritebackHref}
                latestSubmittedAcknowledgementHref={latestVideoSubmittedAcknowledgementHref}
              />
            </article>

              <ExportPublishActions
                projectId={project.id}
                assetType={graphicAsset.assetType}
                targetChannel={graphicAsset.targetChannel}
                draftText={draftText}
                publishUrl={publishUrl}
                latestSubmittedEventId={latestSubmittedEvent?.id ?? null}
                latestSubmittedWritebackHref={latestSubmittedWritebackHref}
                latestSubmittedAcknowledgementHref={latestSubmittedAcknowledgementHref}
              />
            </div>

            <p className="sr-only">
              本页会先记录提交状态，再打开平台发布页；发布结果回来后可以继续记录到同一个项目里。导出门槛：
              {bundle.exportGate.reason}。当前平台爆款文案共 {copyTextLines.length} 行。
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
