import type { AvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import { getExportBundle, getProject } from "@/lib/first-slice-project";
import type { LaunchDistributionCompilationPlan } from "@/lib/launch-distribution-compilation-plan";

export const runtime = "nodejs";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJsonForScript(value: unknown) {
  return JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
}

function toSafeFileName(value: string) {
  return value.trim().replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]+/g, "-").replace(/-+/g, "-");
}

type ProductionBlueprint = LaunchDistributionCompilationPlan["productionBlueprint"];

function summarizeProductionBlueprint(productionBlueprint: ProductionBlueprint) {
  return {
    blueprintKind: productionBlueprint.blueprintKind,
    readinessLevel: productionBlueprint.readinessLevel,
    productTypeLabel: productionBlueprint.productAnalysis.productTypeLabel,
    strategyId: productionBlueprint.productAnalysis.creativeStrategy.strategyId,
    visualHookPattern: productionBlueprint.videoAssembly.visualHookPattern,
    videoRhythmPattern: productionBlueprint.videoAssembly.videoRhythmPattern,
    templateEvidenceProfile: productionBlueprint.videoAssembly.templateEvidenceProfile,
    templateRankingAdaptation: productionBlueprint.videoAssembly.templateRankingAdaptation,
    materialImageJobCount: productionBlueprint.materialImageJobs.length,
    materialProductionQueue: productionBlueprint.materialProductionQueue,
    templateFamily: productionBlueprint.videoAssembly.templateFamily,
    nextAction: productionBlueprint.distributionExecution.nextAction,
    userNextStep: productionBlueprint.userNextStep,
  };
}

function summarizeDomesticCreativePattern(pattern: AvatarExplainerVideo["renderPackage"]["domesticCreativePattern"]) {
  return {
    platform: pattern.platform,
    caseId: pattern.caseId,
    caseSummary: pattern.caseSummary,
    selectedReason: pattern.selectedReason,
    evidenceSummary: pattern.evidenceSummary,
    visualPattern: pattern.visualPattern,
    videoTimelinePattern: pattern.videoTimelinePattern,
  };
}

function buildStandaloneVideoPackageHtml(
  projectId: string,
  projectName: string,
  video: AvatarExplainerVideo,
  productionBlueprint: ProductionBlueprint,
) {
  const productionBlueprintSummary = summarizeProductionBlueprint(productionBlueprint);
  const domesticCreativePatternSummary = summarizeDomesticCreativePattern(video.renderPackage.domesticCreativePattern);
  const domesticEvidenceBreakdown = domesticCreativePatternSummary.evidenceSummary.evidenceLevelCounts;
  const manifest = {
    packageType: "douyin_video_delivery_package",
    projectId,
    projectName,
    productionBlueprint,
    productionBlueprintSummary,
    videoTitle: video.videoTitle,
    targetRatio: video.renderPackage.targetRatio,
    durationSeconds: video.renderPackage.durationSeconds,
    sceneCount: video.scenes.length,
    subtitles: video.renderPackage.subtitleTrack,
    voiceover: video.renderPackage.ttsScript,
    humanizedVoiceover: video.renderPackage.productionAudio.humanizedTtsScript,
    voiceActingDirection: video.renderPackage.productionAudio.voiceActingDirection,
    voicePerformancePrompt: video.renderPackage.productionAudio.voicePerformancePrompt,
    narrationPerformancePlan: video.renderPackage.productionAudio.narrationPerformancePlan,
    sceneTimeline: video.renderPackage.sceneTimeline,
    domesticCreativePattern: video.renderPackage.domesticCreativePattern,
    domesticCreativePatternSummary,
    domesticEvidenceBreakdown,
    templateVariantProfile: video.renderPackage.videoTemplate.variantProfile,
    templateRenderSpec: video.renderPackage.templateRenderSpec,
    strategyVideoStructure: video.renderPackage.strategyVideoStructure,
    productTypeShotDirector: video.renderPackage.productTypeShotDirector,
    renderDirectives: video.renderPackage.templateRenderSpec.sceneDirectives,
    hyperframesHandoff: video.renderPackage.templateRenderSpec.hyperframesHandoff,
  };

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(video.videoTitle)} · 成片制作包</title>
    <style>
      :root {
        color: #13242d;
        background: #fff9f1;
        font-family: "IBM Plex Sans", "Microsoft YaHei", sans-serif;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background:
          radial-gradient(circle at top right, rgba(255, 112, 54, 0.2), rgba(255, 112, 54, 0) 34%),
          linear-gradient(135deg, #fff9f1 0%, #f6eadb 100%);
      }

      .package-shell {
        box-sizing: border-box;
        display: grid;
        gap: 24px;
        width: min(1180px, 100%);
        margin: 0 auto;
        padding: 32px 20px 48px;
      }

      .package-header,
      .package-note {
        border: 1px solid rgba(232, 106, 51, 0.2);
        border-radius: 28px;
        background: rgba(255, 255, 255, 0.72);
        box-shadow: 0 24px 64px rgba(80, 48, 20, 0.08);
        padding: 24px;
      }

      .eyebrow {
        margin: 0 0 10px;
        color: #e86a33;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: clamp(28px, 5vw, 46px);
        line-height: 1.04;
        letter-spacing: -0.05em;
      }

      .summary {
        margin: 14px 0 0;
        color: #5d6b74;
        font-size: 15px;
        line-height: 1.8;
      }

      .pills {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 18px;
      }

      .pill {
        border-radius: 999px;
        background: #fff3ec;
        color: #5d6b74;
        font-size: 13px;
        font-weight: 700;
        padding: 8px 12px;
      }

      .stage-wrap {
        display: grid;
        place-items: center;
        border-radius: 32px;
        background: #0f1418;
        padding: 18px;
        box-shadow: 0 30px 80px rgba(19, 36, 45, 0.22);
        overflow: hidden;
      }

      .stage-wrap [data-composition-id] {
        max-width: min(100%, 440px);
        max-height: 82vh;
      }

      .package-note {
        display: grid;
        gap: 12px;
      }

      .note-title {
        margin: 0;
        font-size: 20px;
        font-weight: 800;
      }

      .note-body {
        margin: 0;
        color: #5d6b74;
        font-size: 14px;
        line-height: 1.8;
      }

      .blueprint-grid {
        display: grid;
        gap: 10px;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      }

      .blueprint-item {
        border-radius: 18px;
        background: rgba(255, 243, 236, 0.74);
        padding: 12px;
      }

      .blueprint-label {
        margin: 0 0 4px;
        color: #8a6a52;
        font-size: 12px;
        font-weight: 800;
      }

      .blueprint-value {
        margin: 0;
        color: #13242d;
        font-size: 15px;
        font-weight: 900;
      }
    </style>
  </head>
  <body>
    <main
      class="package-shell"
      data-production-blueprint="${escapeHtml(productionBlueprint.blueprintKind)}"
      data-production-blueprint-readiness="${escapeHtml(productionBlueprint.readinessLevel)}"
      data-production-blueprint-strategy="${escapeHtml(productionBlueprintSummary.strategyId)}"
      data-template-ranking-mode="${escapeHtml(productionBlueprintSummary.templateEvidenceProfile.rankingMode)}"
      data-template-ranking-adaptation="${escapeHtml(productionBlueprintSummary.templateRankingAdaptation.adaptationKind)}"
      data-domestic-evidence-level="${escapeHtml(domesticCreativePatternSummary.evidenceSummary.strongestEvidenceLevel)}"
      data-narration-performance-plan="${escapeHtml(video.renderPackage.productionAudio.narrationPerformancePlan.map((step) => `${step.emotionCue}:${step.pace}`).join(" -> "))}"
      data-domestic-public-metadata-count="${domesticEvidenceBreakdown["public-metadata"]}"
      data-domestic-authorized-export-count="${domesticEvidenceBreakdown["authorized-export"]}"
      data-template-variant-profile="${escapeHtml(video.renderPackage.videoTemplate.variantProfile.variantId)}"
      data-strategy-video-structure="${escapeHtml(video.renderPackage.strategyVideoStructure.structureId)}"
      data-product-type-shot-system="${escapeHtml(video.renderPackage.productTypeShotDirector.shotSystemId)}"
    >
      <header class="package-header">
        <p class="eyebrow">Douyin Video Package</p>
        <h1>${escapeHtml(video.videoTitle)} · 成片制作包</h1>
        <p class="summary">
          这个文件包含竖屏成片画面、字幕、口播文案和时间线。可以先离线预览，也可以交给剪辑或渲染工具继续生成 MP4。
        </p>
        <div class="pills" aria-label="成片信息">
          <span class="pill">${escapeHtml(video.renderPackage.targetRatio)}</span>
          <span class="pill">${video.renderPackage.durationSeconds} 秒</span>
          <span class="pill">${video.scenes.length} 段画面</span>
          <span class="pill">含字幕和口播</span>
        </div>
      </header>

      <section class="stage-wrap" aria-label="成片预览">
        ${video.renderPackage.compositionHtml}
      </section>

      <section class="package-note" aria-label="生产蓝图">
        <p class="note-title">生产蓝图</p>
        <p class="note-body">
          这支视频来自产品类型分析、素材生成计划和模板选择结果，不是通用文案模板。
        </p>
        <div class="blueprint-grid">
          <div class="blueprint-item">
            <p class="blueprint-label">产品类型</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.productTypeLabel)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">素材任务</p>
            <p class="blueprint-value">${productionBlueprintSummary.materialImageJobCount} 个</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">视频模板</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.templateFamily)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Template Variant</p>
            <p class="blueprint-value">${escapeHtml(video.renderPackage.videoTemplate.variantProfile.variantLabel)} · ${escapeHtml(video.renderPackage.videoTemplate.variantProfile.variantId)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Strategy</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.strategyId)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Hook / Rhythm</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.visualHookPattern)} · ${escapeHtml(productionBlueprintSummary.videoRhythmPattern)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Evidence Level</p>
            <p class="blueprint-value">${escapeHtml(domesticCreativePatternSummary.evidenceSummary.strongestEvidenceLevel)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Template Ranking</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.templateEvidenceProfile.rankingMode)} · ${productionBlueprintSummary.templateEvidenceProfile.templateScore}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Ranking Adaptation</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.templateRankingAdaptation.openingRewrite)}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Evidence Cases</p>
            <p class="blueprint-value">${domesticCreativePatternSummary.evidenceSummary.candidateCount} candidates / ${domesticCreativePatternSummary.evidenceSummary.analysisCount} analyses</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">Evidence Mix</p>
            <p class="blueprint-value">公开样本 ${domesticEvidenceBreakdown["public-metadata"]} · 授权导入 ${domesticEvidenceBreakdown["authorized-export"]} · 安全种子 ${domesticEvidenceBreakdown.seed}</p>
          </div>
          <div class="blueprint-item">
            <p class="blueprint-label">下一步</p>
            <p class="blueprint-value">${escapeHtml(productionBlueprintSummary.nextAction)}</p>
          </div>
        </div>
      </section>

      <section class="package-note">
        <p class="note-title">下一步怎么用</p>
        <p class="note-body">
          如果要发布前再精修，可以把这个文件作为画面和时间线依据；正式口播 MP3 生成后，也可以替换临时试听音，再渲染最终 MP4。
        </p>
      </section>
    </main>
    <script id="video-package-manifest" type="application/json">${escapeJsonForScript(manifest)}</script>
    <script id="video-package-production-blueprint" type="application/json">${escapeJsonForScript(productionBlueprint)}</script>
  </body>
</html>`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const project = getProject(projectId);
  const bundle = getExportBundle(projectId);

  if (!project || !bundle) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const video = bundle.compiledObjects.avatarExplainerVideo;
  const productionBlueprint = bundle.compiledObjects.launchCompilationPlan.productionBlueprint;
  const productionBlueprintSummary = summarizeProductionBlueprint(productionBlueprint);
  const domesticCreativePatternSummary = summarizeDomesticCreativePattern(video.renderPackage.domesticCreativePattern);
  const domesticEvidenceBreakdown = domesticCreativePatternSummary.evidenceSummary.evidenceLevelCounts;
  const content = buildStandaloneVideoPackageHtml(project.id, project.name, video, productionBlueprint);
  const fileName = `${toSafeFileName(project.name || project.id)}-douyin-video-package.html`;

  return Response.json({
    status: "ready",
    fileName,
    mimeType: "text/html",
    content,
    packageSummary: {
      title: "成片制作包",
      targetRatio: video.renderPackage.targetRatio,
      durationSeconds: video.renderPackage.durationSeconds,
      sceneCount: video.scenes.length,
      strategyVideoStructure: {
        structureId: video.renderPackage.strategyVideoStructure.structureId,
        openingVisualRule: video.renderPackage.strategyVideoStructure.openingVisualRule,
        primaryMaterialRule: video.renderPackage.strategyVideoStructure.primaryMaterialRule,
        sceneBlueprintCount: video.renderPackage.strategyVideoStructure.sceneBlueprints.length,
      },
      productionBlueprintSummary,
      domesticCreativePatternSummary,
      domesticEvidenceBreakdown,
      templateVariantProfile: video.renderPackage.videoTemplate.variantProfile,
      includes: ["成片画面", "字幕", "口播文案", "时间线", "模板渲染规格", "国内爆款模式"],
    },
  });
}
