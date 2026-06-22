import Link from "next/link";
import { notFound } from "next/navigation";

import { VideoPreviewDeliveryActions } from "@/components/video-preview-delivery-actions";
import { VideoPublishReadinessSummary } from "@/components/video-publish-readiness-summary";
import { VideoSceneReviewPanel } from "@/components/video-scene-review-panel";
import { getExportBundle, getProject } from "@/lib/first-slice-project";
import { buildProductCreativeRoute } from "@/lib/product-creative-router";

function buildPreviewDocument(compositionHtml: string) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body {
        margin: 0;
        min-height: 100%;
        background:
          radial-gradient(circle at top, rgba(255, 93, 50, 0.28), rgba(255, 93, 50, 0) 34%),
          linear-gradient(180deg, #11171b 0%, #070b0f 100%);
      }

      body {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        box-sizing: border-box;
      }
    </style>
  </head>
  <body>
    ${compositionHtml}
  </body>
</html>`;
}

function getCompositionDurationSeconds(compositionHtml: string, fallbackDurationSeconds: number) {
  const match = compositionHtml.match(/data-duration="([0-9.]+)"/);
  const durationSeconds = Number(match?.[1]);

  return Number.isFinite(durationSeconds) ? durationSeconds : fallbackDurationSeconds;
}

const sceneTypeLabels: Record<string, string> = {
  hook: "开头钩子",
  "pain-point": "痛点共鸣",
  mechanism: "卖点展示",
  scenario: "使用场景",
  proof: "对比证明",
  cta: "收藏收尾",
};

export default async function VideoPreviewPage({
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

  const avatarExplainerVideo = bundle.compiledObjects.avatarExplainerVideo;
  const derivedTruth = bundle.compiledObjects.derivedTruth;
  const creativeImportSignals = derivedTruth.creativeImportSignals;
  const productCreativeRoute = buildProductCreativeRoute(derivedTruth);
  const exportHref = `/projects/${project.id}/export`;
  const previewDocument = buildPreviewDocument(avatarExplainerVideo.renderPackage.compositionHtml);
  const previewDurationSeconds = getCompositionDurationSeconds(
    avatarExplainerVideo.renderPackage.compositionHtml,
    avatarExplainerVideo.durationSeconds,
  );
  const sceneTimeline = new Map(
    avatarExplainerVideo.renderPackage.sceneTimeline.map((scene) => [scene.id, scene]),
  );
  const reviewFlags =
    avatarExplainerVideo.reviewFlags.length > 0
      ? avatarExplainerVideo.reviewFlags
      : [
          {
            severity: "warning" as const,
            message: "当前成片预览已生成，适合先检查开头钩子、痛点反差、卖点证明和收藏收尾是否清楚。",
          },
        ];
  const videoDeliveryScript = [
    avatarExplainerVideo.videoTitle,
    `开头：${avatarExplainerVideo.hookLine}`,
    ...avatarExplainerVideo.scenes.map((scene, index) =>
      [
        `${index + 1}. ${scene.headline}`,
        `口播：${
          avatarExplainerVideo.renderPackage.productionAudio.humanizedTtsScript[index] ??
          scene.voiceover
        }`,
        `字幕：${scene.subtitle}`,
      ].join("\n"),
    ),
    `表演方向：${avatarExplainerVideo.renderPackage.productionAudio.voiceActingDirection}`,
  ].join("\n\n");
  const sceneReviewItems = avatarExplainerVideo.scenes.map((scene) => {
    const timeline = sceneTimeline.get(scene.id);
    const startSeconds = timeline?.startSeconds ?? 0;

    return {
      id: scene.id,
      sceneTypeLabel: sceneTypeLabels[scene.type] ?? "视频片段",
      headline: scene.headline,
      subtitle: scene.subtitle,
      voiceover: scene.voiceover,
      startSeconds,
      endSeconds: startSeconds + scene.durationSeconds,
    };
  });

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,#fff9ef_0%,#fffdf8_34%,#f4eadc_100%)] px-4 py-6 text-[var(--ink)] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1380px]">
        <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-[var(--accent)]">
              抖音成片预览
            </p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-[2.25rem]">
              {avatarExplainerVideo.renderPackage.previewTitle}
            </h1>
            <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)] sm:text-[15px]">
              这里先看终端用户会刷到的短视频成品：开头够不够抓人、字幕够不够短、
              画面和口播是不是像真实种草，而不是制作流程说明。
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/projects/${project.id}/assets`}
              className="rounded-[14px] border border-[var(--border)] bg-white/75 px-4 py-2 text-sm font-semibold text-[var(--ink-soft)] transition-transform hover:-translate-y-0.5"
            >
              返回素材工作台
            </Link>
            <Link
              href={exportHref}
              className="rounded-[14px] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              返回分发确认
            </Link>
          </div>
        </header>

        <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,720px)_360px] xl:items-start">
          <div
            data-video-preview-surface="avatar-explainer"
            className="surface-card rounded-[28px] p-4 sm:p-5 xl:sticky xl:top-6"
          >
            <div className="rounded-[28px] bg-[#0f1418] p-3 shadow-[0_30px_60px_rgba(16,33,43,0.2)] sm:p-4">
              <div className="flex items-center justify-between gap-3 rounded-[18px] bg-white/6 px-4 py-3 text-xs font-semibold uppercase text-white/75">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#38d996]" />
                  成片视频预览
                </span>
                <span>
                  {previewDurationSeconds}s /{" "}
                  {avatarExplainerVideo.renderPackage.targetRatio}
                </span>
              </div>

              <div className="mt-3 overflow-hidden rounded-[32px] border border-white/10 bg-[#090d10]">
                <iframe
                  title={avatarExplainerVideo.renderPackage.previewTitle}
                  srcDoc={previewDocument}
                  sandbox="allow-same-origin allow-scripts"
                  loading="eager"
                  className="aspect-[9/16] w-full border-0 bg-transparent"
                />
              </div>

              <div className="mt-3 rounded-[20px] bg-white/6 px-4 py-4 text-sm leading-7 text-white/80">
                先看这条视频像不像真实用户会停留的内容：前三秒钩子、痛点反差、
                卖点证明和收藏收尾都在同一条竖屏预览里。
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <article className="surface-card rounded-[26px] border border-[#ffd7c2] bg-[#fffaf4] p-5 shadow-[0_18px_42px_rgba(255,105,48,0.1)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                单焦点成片模板
              </p>
              <h2 className="mt-3 text-2xl font-semibold leading-8">先看它像不像一条真实短视频</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                默认只看成片，不看制作标签。只保留一个视觉重点：每一段只保留一个主画面、一句短字幕和一个动作重点，
                先判断用户会不会停留。
              </p>
              <div className="mt-5 grid gap-2 text-sm font-semibold text-[var(--ink)]">
                <span className="rounded-[16px] bg-white/78 px-4 py-3">1 个视觉重点</span>
                <span className="rounded-[16px] bg-white/78 px-4 py-3">1 句口语字幕</span>
                <span className="rounded-[16px] bg-white/78 px-4 py-3">5 段不同镜头</span>
              </div>
              <div className="mt-4 rounded-[20px] border border-[#ffd7c2] bg-white/82 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                  已按产品类型生成
                </p>
                <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">
                  {productCreativeRoute.productTypeLabel} · {productCreativeRoute.douyinVideoTemplate.label}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                  {productCreativeRoute.douyinVideoTemplate.whyItFits}
                </p>
              </div>
              {creativeImportSignals.length > 0 ? (
                <p className="mt-4 rounded-[18px] bg-[#fff2e8] px-4 py-3 text-xs font-semibold leading-6 text-[var(--accent)]">
                  已吸收 {creativeImportSignals.length} 个案例信号，但不再把它们做成标签墙。
                </p>
              ) : null}
              <Link
                href={exportHref}
                className="btn-primary mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-[18px] px-5 py-3 text-base font-semibold"
              >
                确认后去分发
              </Link>
            </article>

            <details className="surface-card rounded-[24px] p-5">
              <summary className="cursor-pointer text-base font-semibold text-[var(--ink)]">
                查看制作包、口播和下载
              </summary>
              <div className="mt-4 space-y-4">
                <VideoPublishReadinessSummary
                  durationSeconds={previewDurationSeconds}
                  exportHref={exportHref}
                  hookLine={avatarExplainerVideo.hookLine}
                  issues={reviewFlags}
                  sceneCount={avatarExplainerVideo.scenes.length}
                />

                <VideoPreviewDeliveryActions
                  copyText={videoDeliveryScript}
                  exportHref={exportHref}
                  projectId={project.id}
                  productionAudio={avatarExplainerVideo.renderPackage.productionAudio}
                />
              </div>
            </details>

            <details className="surface-card rounded-[24px] p-5">
              <summary className="cursor-pointer text-base font-semibold text-[var(--ink)]">
                查看分镜审阅
              </summary>
              <div className="mt-4 space-y-4">
                <VideoSceneReviewPanel scenes={sceneReviewItems} />

                <article className="rounded-[22px] border border-[var(--border)] bg-white/78 p-4">
                  <h2 className="text-lg font-semibold">当前审阅提示</h2>
                  <div className="mt-4 space-y-3">
                    {reviewFlags.map((flag) => (
                      <div
                        key={`${flag.severity}-${flag.message}`}
                        className={`rounded-[18px] px-4 py-3 text-sm leading-7 ${
                          flag.severity === "blocker"
                            ? "bg-[#fff1ef] text-[#b7462f]"
                            : "bg-[#fff8ed] text-[var(--ink-soft)]"
                        }`}
                      >
                        <span className="font-semibold">
                          {flag.severity === "blocker" ? "需处理" : "提示"}
                        </span>
                        {" · "}
                        {flag.message}
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </details>
          </aside>
        </section>
      </div>
    </main>
  );
}
