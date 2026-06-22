"use client";

import { useEffect, useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { BrowserCommandRunnerSession } from "@/lib/browser-command-runner-session";
import type {
  BrowserAssistedDistributionTask,
  BrowserAssistedDistributionTaskItem,
} from "@/lib/browser-assisted-distribution-task";
import type {
  BrowserExecutionDryRunReport,
  BrowserExecutionRunnerBundle,
} from "@/lib/browser-execution-manifest";

type AssistedDistributionRunState = "idle" | "running" | "handoff_ready" | "failed";
type BrowserFillSessionState = "idle" | "running" | "ready" | "failed";
type MaterialRecoveryState = "idle" | "generating" | "generated" | "failed";
type VideoRenderRecoveryState = "idle" | "rendering" | "rendered" | "failed";
type ProductionPipelineState = "idle" | "running" | "ready" | "failed";

interface AssistedDistributionExecuteResult {
  error?: string;
  openUrl?: string | null;
  platformFillPayload?: BrowserAssistedDistributionTaskItem["platformFillPayload"];
  platformAutomationPlan?: BrowserAssistedDistributionTaskItem["automationPlan"];
  requiresExternalConfirmation?: boolean;
}

interface BrowserFillSessionResult {
  error?: string;
  requiresSubmittedEvent?: boolean;
  submittedEventId?: string;
  willClickExternalSubmit?: boolean;
  browserExecutionManifest?: {
    manifestKind: string;
    stopCondition: {
      willClickExternalSubmit: boolean;
      stopStepId: string;
    };
  };
  browserExecutionDryRunReport?: BrowserExecutionDryRunReport;
  browserExecutionRunnerBundle?: BrowserExecutionRunnerBundle;
  browserCommandRunnerSession?: BrowserCommandRunnerSession;
  browserExecutorPlan?: {
    willClickExternalSubmit: boolean;
    steps: Array<{ stepId: string }>;
  };
}

interface MaterialGenerationRecoveryResult {
  assets?: Array<{ publicPath: string }>;
  batchSummary?: {
    requested: number;
    pending: number;
    skipped: number;
    generated?: number;
  };
  error?: string;
  status?: string;
}

interface VideoRenderRecoveryResult {
  assetPath?: string;
  error?: string;
  manifestPublicPath?: string;
  status?: string;
}

type PipelineStageReport = {
  reportKind: "production_pipeline_stage_report";
  initialNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  refreshedNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  executedSteps: Array<{ step: string; status: string }>;
  pipelineProgressTrail: Array<{
    step: string;
    label: string;
    status: string;
    sourceNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
    resultingNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
    summary: string;
  }>;
  materialRecoveryDelta: {
    pendingBefore: number | null;
    pendingAfter: number | null;
    generatedReadyBefore: number | null;
    generatedReadyAfter: number | null;
    staleAnalysisTraceBefore: number | null;
    staleAnalysisTraceAfter: number | null;
  };
  materialRecoveryAfter: {
    pendingCount: number;
    pendingRecipeIds: string[];
    generatedReadyCount: number;
    nextAction: string;
  } | null;
  nextHumanMessage: string;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineMaterialStageVerificationReport = {
  reportKind: "pipeline_material_stage_verification_report";
  materialReadyForTemplateRendering: boolean;
  canRenderVideo: boolean;
  generatedRecipeIds: string[];
  missingRecipeIds: string[];
  queuedRecipeIds: string[];
  generatedJobCount: number;
  queuedJobCount: number;
  needsSourceImageCount: number;
  materialBindingCount: number;
  fallbackMaterialCount: number;
  manifestCoverageLabel: string | null;
  nextRecommendedAction: string;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineDryRunReport = {
  reportKind: "production_pipeline_dry_run_report";
  dryRunOnly: true;
  projectId: string;
  initialNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  simulatedFinalNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  simulatedSteps: Array<{
    step: string;
    label: string;
    status: string;
    sourceNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
    resultingNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
    summary: string;
  }>;
  queuedRecipeIds: string[];
  stageCostSummary: PipelineStageCostSummary;
  materialStageVerificationReport: PipelineMaterialStageVerificationReport;
  wouldCallExternalImageApi: boolean;
  wouldRenderVideo: boolean;
  wouldRecordSubmitted: boolean;
  wouldPrepareBrowserFillSession: boolean;
  nextHumanMessage: string;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineStageCostSummary = {
  summaryKind: "pipeline_stage_cost_confirmation";
  stage: string;
  requiresExplicitConfirmation: boolean;
  wouldCallExternalImageApi: boolean;
  configuredImageModel: string;
  queuedRecipeIds: string[];
  materialCount: number;
  estimatedExternalCalls: number;
  confirmationLabel: string;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineStageExecutionReport = {
  reportKind: "production_pipeline_stage_execution_report";
  executeCurrentStageOnly: true;
  initialNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  completedStage: string | null;
  resultingNextAction: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
  nextRecommendedAction: string;
  pipelineProgressTrail: PipelineStageReport["pipelineProgressTrail"];
  willClickExternalSubmit: false;
  storesCredentials: false;
};

interface ExportDistributionAssistantActionsProps {
  task: BrowserAssistedDistributionTask;
  distributionAssistantUrl: string;
}

function downloadTextFile(fileName: string, content: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportDistributionAssistantActions({
  task,
  distributionAssistantUrl,
}: ExportDistributionAssistantActionsProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "downloaded" | "failed">("idle");
  const [runState, setRunState] = useState<AssistedDistributionRunState>("idle");
  const [runMessage, setRunMessage] = useState("");
  const [fillSessionState, setFillSessionState] = useState<BrowserFillSessionState>("idle");
  const [fillSessionMessage, setFillSessionMessage] = useState("");
  const [browserExecutionManifestJson, setBrowserExecutionManifestJson] = useState("");
  const [browserExecutionRunnerBundleJson, setBrowserExecutionRunnerBundleJson] = useState("");
  const [browserCommandRunnerSessionJson, setBrowserCommandRunnerSessionJson] = useState("");
  const [browserExecutionDryRunSummary, setBrowserExecutionDryRunSummary] = useState("");
  const [materialRecoveryState, setMaterialRecoveryState] = useState<MaterialRecoveryState>("idle");
  const [materialRecoveryMessage, setMaterialRecoveryMessage] = useState("");
  const [videoRenderState, setVideoRenderState] = useState<VideoRenderRecoveryState>("idle");
  const [videoRenderMessage, setVideoRenderMessage] = useState("");
  const [pipelineState, setPipelineState] = useState<ProductionPipelineState>("idle");
  const [pipelineMessage, setPipelineMessage] = useState("");
  const [pipelineStageReport, setPipelineStageReport] = useState<PipelineStageReport | null>(null);
  const [pipelineDryRunReport, setPipelineDryRunReport] = useState<PipelineDryRunReport | null>(null);
  const [stageExecutionReport, setStageExecutionReport] = useState<PipelineStageExecutionReport | null>(null);
  const [materialStageVerificationReport, setMaterialStageVerificationReport] =
    useState<PipelineMaterialStageVerificationReport | null>(null);
  const taskJson = JSON.stringify(task, null, 2);
  const stageExecutionStorageKey = `ai-cold-start:${task.projectId}:stage-execution-report`;
  const materialVerificationStorageKey = `ai-cold-start:${task.projectId}:material-stage-verification`;
  const productionPipeline = task.productionPipeline;
  const activeTasks = task.tasks.filter((item) => item.publishUrl);
  const readyHandoffTasks = activeTasks.filter((item) => item.mediaReadinessGate.readyForPlatformHandoff);
  const preferredTask = readyHandoffTasks[0] ?? activeTasks[0] ?? task.tasks[0] ?? null;
  const videoTask = task.tasks.find((item) => item.mediaReadinessGate.mediaKind === "video") ?? null;
  const videoMaterialGenerationReadiness = videoTask?.mediaReadinessGate.materialGenerationReadiness ?? null;
  const materialGenerationAction = videoTask?.mediaReadinessGate.materialGenerationAction ?? null;
  const videoRenderAction = videoTask?.mediaReadinessGate.videoRenderAction ?? null;
  const videoReadinessActionLabel = videoTask?.mediaReadinessGate.readyForPlatformHandoff
    ? "可上传"
    : videoTask?.mediaReadinessGate.status === "material_generation_required"
      ? "需先补素材图"
      : "需先生成 MP4";
  const fillPayloadPreview = preferredTask?.platformFillPayload ?? null;
  const automationPlanPreview = preferredTask?.automationPlan ?? null;
  const runbookPreview = task.tasks[0]?.runbook ?? [];

  useEffect(() => {
    try {
      const storedStageExecutionReport = window.sessionStorage.getItem(stageExecutionStorageKey);
      const storedMaterialVerificationReport = window.sessionStorage.getItem(materialVerificationStorageKey);

      if (storedStageExecutionReport) {
        const parsedStageExecutionReport = JSON.parse(storedStageExecutionReport) as PipelineStageExecutionReport;

        if (parsedStageExecutionReport.reportKind !== "production_pipeline_stage_execution_report") {
          window.sessionStorage.removeItem(stageExecutionStorageKey);
        } else {
          window.setTimeout(() => {
            setStageExecutionReport(parsedStageExecutionReport);
            setPipelineMessage(`上一阶段已完成，下一步建议：${parsedStageExecutionReport.nextRecommendedAction}`);
          }, 0);
          window.sessionStorage.removeItem(stageExecutionStorageKey);
        }
      }

      if (storedMaterialVerificationReport) {
        const parsedMaterialVerificationReport = JSON.parse(
          storedMaterialVerificationReport,
        ) as PipelineMaterialStageVerificationReport;

        if (parsedMaterialVerificationReport.reportKind !== "pipeline_material_stage_verification_report") {
          window.sessionStorage.removeItem(materialVerificationStorageKey);
        } else {
          window.setTimeout(() => {
            setMaterialStageVerificationReport(parsedMaterialVerificationReport);
          }, 0);
          window.sessionStorage.removeItem(materialVerificationStorageKey);
        }
      }
    } catch {
      window.sessionStorage.removeItem(stageExecutionStorageKey);
      window.sessionStorage.removeItem(materialVerificationStorageKey);
    }
  }, [materialVerificationStorageKey, stageExecutionStorageKey]);

  async function copyTaskPackage() {
    try {
      await writeClientClipboardText(taskJson);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  function downloadTaskPackage() {
    downloadTextFile(`${task.projectId}-browser-assisted-distribution-task.json`, taskJson);
    setStatus("downloaded");
  }

  async function copyBrowserExecutionManifest() {
    if (!browserExecutionManifestJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    await writeClientClipboardText(browserExecutionManifestJson);
    setFillSessionMessage("执行清单已复制，可交给 Browser/Chrome 执行。");
  }

  function downloadBrowserExecutionManifest() {
    if (!browserExecutionManifestJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    downloadTextFile(`${task.projectId}-browser-execution-manifest.json`, browserExecutionManifestJson);
    setFillSessionMessage("执行清单已下载。");
  }

  async function copyBrowserExecutionRunnerBundle() {
    if (!browserExecutionRunnerBundleJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    await writeClientClipboardText(browserExecutionRunnerBundleJson);
    setFillSessionMessage("运行包已复制，可交给 Browser/Chrome 执行到 stop_before_external_submit。");
  }

  function downloadBrowserExecutionRunnerBundle() {
    if (!browserExecutionRunnerBundleJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    downloadTextFile(`${task.projectId}-browser-execution-runner-bundle.json`, browserExecutionRunnerBundleJson);
    setFillSessionMessage("运行包已下载，bundleKind=browser_execution_runner_bundle。");
  }

  async function copyBrowserCommandRunnerSession() {
    if (!browserCommandRunnerSessionJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    await writeClientClipboardText(browserCommandRunnerSessionJson);
    setFillSessionMessage("执行会话已复制，sessionKind=browser_command_runner_session。");
  }

  function downloadBrowserCommandRunnerSession() {
    if (!browserCommandRunnerSessionJson) {
      setFillSessionState("failed");
      setFillSessionMessage("请先生成浏览器填充会话。");
      return;
    }

    downloadTextFile(`${task.projectId}-browser-command-runner-session.json`, browserCommandRunnerSessionJson);
    setFillSessionMessage("执行会话已下载，browser_command_runner_session 会停在外部提交前。");
  }

  async function copyTitleText() {
    if (!fillPayloadPreview) {
      setStatus("failed");
      return;
    }

    try {
      await writeClientClipboardText(fillPayloadPreview.titleText);
      setStatus("copied");
      setRunMessage("标题已复制，可以粘贴到平台标题栏。");
    } catch {
      setStatus("failed");
    }
  }

  async function copyBodyText() {
    if (!fillPayloadPreview) {
      setStatus("failed");
      return;
    }

    try {
      const bodyText = [
        fillPayloadPreview.bodyText,
        fillPayloadPreview.topicTags.join(" "),
      ]
        .filter(Boolean)
        .join("\n\n");
      await writeClientClipboardText(bodyText);
      setStatus("copied");
      setRunMessage("正文已复制，可以粘贴到平台正文/描述栏。");
    } catch {
      setStatus("failed");
    }
  }

  async function generateMissingVideoMaterials() {
    if (!materialGenerationAction) {
      setMaterialRecoveryState("failed");
      setMaterialRecoveryMessage("当前视频没有可执行的素材补齐动作。");
      return;
    }

    const pendingCount = materialGenerationAction.pendingRecipeIds.length || materialGenerationAction.fallbackMaterialCount;
    const confirmed = window.confirm(
      `会调用外部生图接口生成 ${pendingCount} 张视频素材图，并写入当前素材包。确认继续吗？`,
    );

    if (!confirmed) {
      return;
    }

    setMaterialRecoveryState("generating");
    setMaterialRecoveryMessage("");

    try {
      const response = await fetch(materialGenerationAction.materialImagesEndpoint, {
        method: materialGenerationAction.method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...materialGenerationAction.payloadTemplate,
          confirmCost: true,
          batch: true,
        }),
      });
      const result = (await response.json()) as MaterialGenerationRecoveryResult;

      if (!response.ok) {
        throw new Error(result.error || "生成缺失素材图失败。");
      }

      const generatedCount = result.assets?.length ?? result.batchSummary?.generated ?? 0;
      setMaterialRecoveryState("generated");
      setMaterialRecoveryMessage(`已生成 ${generatedCount} 张素材图，正在刷新视频分发状态。`);
      window.setTimeout(() => window.location.reload(), 800);
    } catch (error) {
      setMaterialRecoveryState("failed");
      setMaterialRecoveryMessage(error instanceof Error ? error.message : "生成缺失素材图失败。");
    }
  }

  async function renderVideoForPlatformHandoff() {
    if (!videoRenderAction) {
      setVideoRenderState("failed");
      setVideoRenderMessage("当前视频还没有可执行的 MP4 成片生成动作。");
      return;
    }

    const confirmed = window.confirm(
      "会启动本地视频渲染器生成可分发 MP4 成片，并写入成片 manifest 供分发 gate 复检。确认继续吗？",
    );

    if (!confirmed) {
      return;
    }

    setVideoRenderState("rendering");
    setVideoRenderMessage("");

    try {
      const response = await fetch(videoRenderAction.renderEndpoint, {
        method: videoRenderAction.method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...videoRenderAction.payloadTemplate,
          confirmRender: true,
        }),
      });
      const result = (await response.json()) as VideoRenderRecoveryResult;

      if (!response.ok) {
        throw new Error(result.error || "生成 MP4 成片失败。");
      }

      setVideoRenderState("rendered");
      setVideoRenderMessage(
        `已生成 MP4 成片：${result.assetPath ?? "等待系统刷新路径"}，正在刷新分发状态。`,
      );
      window.setTimeout(() => window.location.reload(), 800);
    } catch (error) {
      setVideoRenderState("failed");
      setVideoRenderMessage(error instanceof Error ? error.message : "生成 MP4 成片失败。");
    }
  }

  async function runProductionPipelineDryRun() {
    if (!productionPipeline) {
      setPipelineState("failed");
      setPipelineMessage("当前任务包缺少生产管道，请重新生成平台素材包。");
      return;
    }

    setPipelineState("running");
    setPipelineMessage("");

    try {
      const response = await fetch(productionPipeline.continueEndpoint, {
        method: productionPipeline.method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dryRunOnly: true,
          stopBeforeExternalSubmit: true,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        materialStageVerificationReport?: PipelineMaterialStageVerificationReport;
        pipelineDryRunReport?: PipelineDryRunReport;
        status?: string;
      };

      if (!response.ok) {
        throw new Error(result.error || "生产链路预检失败。");
      }

      if (result.pipelineDryRunReport) {
        setPipelineDryRunReport(result.pipelineDryRunReport);
        setMaterialStageVerificationReport(result.pipelineDryRunReport.materialStageVerificationReport);
      }
      if (result.materialStageVerificationReport) {
        setMaterialStageVerificationReport(result.materialStageVerificationReport);
      }

      setPipelineState("ready");
      setPipelineMessage(result.pipelineDryRunReport?.nextHumanMessage || "生产链路预检完成，未调用外部生成或分发接口。");
    } catch (error) {
      setPipelineState("failed");
      setPipelineMessage(error instanceof Error ? error.message : "生产链路预检失败。");
    }
  }

  async function executeCurrentPipelineStage() {
    if (!productionPipeline) {
      setPipelineState("failed");
      setPipelineMessage("当前任务包缺少生产管道，请重新生成平台素材包。");
      return;
    }

    const stageCostSummary = pipelineDryRunReport?.stageCostSummary ?? null;

    if (productionPipeline.nextAction === "generate_materials" && !stageCostSummary) {
      setPipelineState("failed");
      setPipelineMessage("请先预检生产链路，确认将生成的素材数量、模型和外部 API 调用后再执行当前阶段。");
      return;
    }

    const confirmed =
      stageCostSummary?.requiresExplicitConfirmation === true
        ? window.confirm(
            [
              `将使用 ${stageCostSummary.configuredImageModel} 生成 ${stageCostSummary.materialCount} 张素材图。`,
              `预计外部 API 调用：${stageCostSummary.estimatedExternalCalls} 次。`,
              `队列：${stageCostSummary.queuedRecipeIds.join(" / ")}`,
              "只执行当前阶段，不会继续渲染视频或进入分发填写。继续吗？",
            ].join("\n"),
          )
        : window.confirm(
            "只会执行当前阶段，例如当前是生成素材就只生成素材，不会继续渲染视频或进入分发填写。继续吗？",
          );

    if (!confirmed) {
      return;
    }

    setPipelineState("running");
    setPipelineMessage("");

    try {
      const response = await fetch(productionPipeline.continueEndpoint, {
        method: productionPipeline.method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...productionPipeline.payloadTemplate,
          confirmContinue: true,
          executeCurrentStageOnly: true,
          stopBeforeExternalSubmit: true,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        materialStageVerificationReport?: PipelineMaterialStageVerificationReport;
        pipelineStageReport?: PipelineStageReport;
        stageExecutionReport?: PipelineStageExecutionReport;
        status?: string;
      };

      if (result.pipelineStageReport) {
        setPipelineStageReport(result.pipelineStageReport);
      }
      if (result.stageExecutionReport) {
        setStageExecutionReport(result.stageExecutionReport);
        window.sessionStorage.setItem(stageExecutionStorageKey, JSON.stringify(result.stageExecutionReport));
      }
      if (result.materialStageVerificationReport) {
        setMaterialStageVerificationReport(result.materialStageVerificationReport);
        window.sessionStorage.setItem(
          materialVerificationStorageKey,
          JSON.stringify(result.materialStageVerificationReport),
        );
      }

      if (!response.ok) {
        throw new Error(result.error || "当前阶段执行失败。");
      }

      setPipelineState("ready");
      setPipelineMessage(result.stageExecutionReport?.nextRecommendedAction || "当前阶段已执行，正在刷新下一步状态。");
      window.setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      setPipelineState("failed");
      setPipelineMessage(error instanceof Error ? error.message : "当前阶段执行失败。");
    }
  }

  async function continueProductionPipeline() {
    if (!productionPipeline) {
      setPipelineState("failed");
      setPipelineMessage("当前任务包缺少生产管道，请重新生成平台素材包。");
      return;
    }

    const confirmed = window.confirm(
      "会按当前产品类型继续生成素材图或 MP4 成片；外部平台最终提交仍需要你确认。继续吗？",
    );

    if (!confirmed) {
      return;
    }

    setPipelineState("running");
    setPipelineMessage("");

    try {
      if (productionPipeline.nextAction === "generate_materials") {
        setMaterialRecoveryState("generating");
      } else if (productionPipeline.nextAction === "render_video") {
        setVideoRenderState("rendering");
      } else if (productionPipeline.nextAction === "start_distribution") {
        setRunState("running");
      }

      const response = await fetch(productionPipeline.continueEndpoint, {
        method: productionPipeline.method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...productionPipeline.payloadTemplate,
          confirmContinue: true,
          stopBeforeExternalSubmit: true,
        }),
      });
      const result = (await response.json()) as {
        browserExecutionDryRunReport?: BrowserExecutionDryRunReport;
        browserExecutionManifest?: BrowserFillSessionResult["browserExecutionManifest"];
        browserExecutionRunnerBundle?: BrowserExecutionRunnerBundle;
        browserCommandRunnerSession?: BrowserCommandRunnerSession;
        error?: string;
        materialStageVerificationReport?: PipelineMaterialStageVerificationReport;
        nextAction?: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
        pipelineStageReport?: PipelineStageReport;
        productionPipeline?: BrowserAssistedDistributionTask["productionPipeline"];
        refreshedNextAction?: BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
        status?: string;
        stepResults?: Array<{ step: string; status: string }>;
      };

      if (result.pipelineStageReport) {
        setPipelineStageReport(result.pipelineStageReport);
      }
      if (result.materialStageVerificationReport) {
        setMaterialStageVerificationReport(result.materialStageVerificationReport);
      }

      if (!response.ok) {
        throw new Error(result.error || "继续生成失败。");
      }

      setPipelineState("ready");
      setMaterialRecoveryState("generated");
      setVideoRenderState("rendered");
      if (result.browserExecutionManifest) {
        setBrowserExecutionManifestJson(JSON.stringify(result.browserExecutionManifest, null, 2));
      }
      if (result.browserExecutionRunnerBundle) {
        setBrowserExecutionRunnerBundleJson(JSON.stringify(result.browserExecutionRunnerBundle, null, 2));
      }
      if (result.browserCommandRunnerSession) {
        setBrowserCommandRunnerSessionJson(JSON.stringify(result.browserCommandRunnerSession, null, 2));
      }
      if (result.browserExecutionDryRunReport) {
        setBrowserExecutionDryRunSummary(
          `${result.browserExecutionDryRunReport.status} · ${result.browserExecutionDryRunReport.actionChecks.length} 个填表动作 · stop_before_external_submit`,
        );
        setFillSessionState("ready");
        setFillSessionMessage("生产管道已生成浏览器填充清单，执行器会停在外部平台最终提交前。");
      }
      setPipelineMessage(
        result.pipelineStageReport?.nextHumanMessage ||
          result.productionPipeline?.explanation ||
          result.stepResults?.map((step) => `${step.step}:${step.status}`).join(" / ") ||
          "生产管道已推进，正在刷新状态。",
      );
      window.setTimeout(() => window.location.reload(), 800);
    } catch (error) {
      setPipelineState("failed");
      setPipelineMessage(error instanceof Error ? error.message : "继续生成失败，请检查素材和渲染环境。");
    }
  }

  async function startAssistedDistribution(taskItem: BrowserAssistedDistributionTaskItem | null) {
    if (!taskItem) {
      setRunState("failed");
      setRunMessage("还没有可执行的分发任务。");
      return;
    }

    if (!taskItem.mediaReadinessGate.readyForPlatformHandoff) {
      setRunState("failed");
      setRunMessage(taskItem.mediaReadinessGate.requirementLabel);
      return;
    }

    const recordStep = taskItem.runbook.find((step) => step.stepId === "record_submitted");

    if (!recordStep?.endpoint || !recordStep.payloadTemplate) {
      setRunState("failed");
      setRunMessage("任务包缺少提交记录步骤，请重新生成素材包。");
      return;
    }

    setRunState("running");
    setRunMessage("");

    try {
      const response = await fetch(taskItem.executeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskId: taskItem.taskId,
        }),
      });
      const result = (await response.json()) as AssistedDistributionExecuteResult;

      if (!response.ok) {
        throw new Error(result.error || "记录提交状态失败。");
      }

      const resultFillPayload = result.platformFillPayload ?? taskItem.platformFillPayload;
      const resultDraftText = [
        resultFillPayload.titleText,
        resultFillPayload.bodyText,
        resultFillPayload.topicTags.join(" "),
      ]
        .filter(Boolean)
        .join("\n\n");

      await writeClientClipboardText(resultDraftText || taskItem.draftText);

      if (result.openUrl) {
        window.open(result.openUrl, "_blank", "noopener,noreferrer");
      }

      await generateBrowserFillSession(taskItem);
      setRunState("handoff_ready");
      setRunMessage("已记录提交，并复制素材文案。请在平台页确认发布/提交后，把平台回执粘贴回本页。");
    } catch (error) {
      setRunState("failed");
      setRunMessage(error instanceof Error ? error.message : "辅助发布启动失败。");
    }
  }

  async function generateBrowserFillSession(taskItem: BrowserAssistedDistributionTaskItem | null) {
    if (!taskItem) {
      setFillSessionState("failed");
      setFillSessionMessage("还没有可生成的浏览器填充会话。");
      return;
    }

    setFillSessionState("running");
    setFillSessionMessage("");
    setBrowserExecutionDryRunSummary("");
    setBrowserExecutionRunnerBundleJson("");
    setBrowserCommandRunnerSessionJson("");

    try {
      const response = await fetch(taskItem.browserFillSessionEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskId: taskItem.taskId,
        }),
      });
      const result = (await response.json()) as BrowserFillSessionResult;

      if (!response.ok) {
        throw new Error(
          result.requiresSubmittedEvent
            ? `${result.error || "需要先保存发布记录。"} 请先点击“开始辅助发布”。`
            : result.error || "生成浏览器填充会话失败。",
        );
      }

      const stepCount = result.browserExecutorPlan?.steps.length ?? 0;
      const willClickExternalSubmit =
        result.browserExecutionManifest?.stopCondition.willClickExternalSubmit ??
        result.browserExecutorPlan?.willClickExternalSubmit ??
        result.willClickExternalSubmit ??
        false;
      setBrowserExecutionManifestJson(JSON.stringify(result.browserExecutionManifest ?? {}, null, 2));
      setBrowserExecutionRunnerBundleJson(JSON.stringify(result.browserExecutionRunnerBundle ?? {}, null, 2));
      setBrowserCommandRunnerSessionJson(JSON.stringify(result.browserCommandRunnerSession ?? {}, null, 2));
      const dryRunReport = result.browserExecutionDryRunReport;
      const readyActionCount = dryRunReport?.actionChecks.filter((check) => check.status === "ready").length ?? 0;
      const requiresLogin = dryRunReport?.preconditionChecks.some(
        (check) => check.checkId === "authenticated_session" && check.status === "requires_action",
      );
      const stopStatus = dryRunReport?.stopCheck.status ?? "will_stop_before_external_submit";
      setBrowserExecutionDryRunSummary(
        dryRunReport
          ? `执行预检：${readyActionCount} 个字段动作已准备，${
              requiresLogin ? "需要登录平台账号" : "平台登录状态已确认"
            }，停止策略=${stopStatus}。`
          : "",
      );

      setFillSessionState("ready");
      setFillSessionMessage(
        `浏览器填充会话已生成：${stepCount} 步，manifestKind=${
          result.browserExecutionManifest?.manifestKind ?? "browser_execution_manifest"
        }，willClickExternalSubmit=${String(
          willClickExternalSubmit,
        )}，会在 stop_before_external_submit 停住。`,
      );
    } catch (error) {
      setFillSessionState("failed");
      setFillSessionMessage(error instanceof Error ? error.message : "生成浏览器填充会话失败。");
    }
  }

  return (
    <article className="surface-card relative overflow-hidden rounded-[22px] p-5">
      <span
        className="pointer-events-none absolute -right-12 top-8 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Assisted Publish
            </p>
            <h2 className="mt-2 section-title text-2xl">浏览器辅助发布任务</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
              已把平台发布页、素材文案、提交确认回写地址整理成任务包。后续可交给浏览器助手执行，平台侧仍需用户确认。
            </p>
          </div>
          <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {activeTasks.length}/{task.tasks.length} 个任务可直达平台
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[16px] border border-[var(--line)] bg-white/70 p-3">
            <p className="text-xs font-semibold text-[var(--ink-soft)]">任务模式</p>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)]">人工确认后发布</p>
          </div>
          <div className="rounded-[16px] border border-[var(--line)] bg-white/70 p-3">
            <p className="text-xs font-semibold text-[var(--ink-soft)]">回执写回</p>
            <p className="mt-1 truncate text-sm font-semibold text-[var(--ink)]">{distributionAssistantUrl}</p>
          </div>
          <div className="rounded-[16px] border border-[var(--line)] bg-white/70 p-3">
            <p className="text-xs font-semibold text-[var(--ink-soft)]">账号信息</p>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
              {task.storesCredentials ? "包含账号" : "不保存账号"}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[18px] border border-[var(--line)] bg-white/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[var(--ink)]">执行顺序</p>
            <p className="text-xs font-semibold text-[var(--ink-soft)]">runbook</p>
          </div>
          <div className="mt-3 grid gap-2">
            {runbookPreview.slice(0, 5).map((step, index) => (
              <div
                key={step.stepId}
                className="flex items-center justify-between gap-3 rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[var(--ink)]">
                  {index + 1}. {step.label}
                </span>
                <span className="rounded-full bg-white px-2 py-1 font-semibold text-[var(--ink-soft)]">
                  {step.stepId}
                </span>
              </div>
            ))}
          </div>
        </div>

        {fillPayloadPreview ? (
          <div className="mt-4 rounded-[18px] border border-[var(--line)] bg-white/70 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">填表载荷</p>
                <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                  已拆成平台表单字段：{fillPayloadPreview.fieldMapping.title} /{" "}
                  {fillPayloadPreview.fieldMapping.body} / {fillPayloadPreview.fieldMapping.media}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyTitleText}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold"
                >
                  复制标题
                </button>
                <button
                  type="button"
                  onClick={copyBodyText}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold"
                >
                  复制正文
                </button>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                <span className="font-semibold text-[var(--ink)]">标题：</span>
                {fillPayloadPreview.titleText}
              </div>
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                <span className="font-semibold text-[var(--ink)]">媒体：</span>
                {fillPayloadPreview.mediaChecklist.join(" / ")}
              </div>
            </div>
          </div>
        ) : null}

        {automationPlanPreview ? (
          <div className="mt-4 rounded-[18px] border border-[var(--line)] bg-white/70 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">自动填充计划</p>
                <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                  {automationPlanPreview.readyForAutoFill
                    ? "已拆成可交给浏览器执行器的字段动作。"
                    : automationPlanPreview.blockedReason}
                </p>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  automationPlanPreview.readyForAutoFill
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-[#fff1ef] text-[#b7462f]"
                }`}
              >
                {automationPlanPreview.readyForAutoFill ? "可自动填充" : "需先补齐素材"}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                <span className="font-semibold text-[var(--ink)]">平台适配：</span>
                {automationPlanPreview.platformAdapter.label}
              </div>
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                <span className="font-semibold text-[var(--ink)]">媒体策略：</span>
                {automationPlanPreview.platformAdapter.mediaUploadStrategy}
              </div>
              {automationPlanPreview.fillActions.slice(0, 4).map((action) => (
                <div
                  key={action.actionId}
                  className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]"
                >
                  <span className="font-semibold text-[var(--ink)]">{action.platformFieldLabel}：</span>
                  {action.actionType === "upload_media" ? "上传/核对素材" : "粘贴文本"}
                  <span className="mt-1 block truncate">
                    locatorHints: {action.fieldStrategy.locatorHints.join(" / ")}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
              {automationPlanPreview.platformAdapter.submitBoundary.requiresHumanSubmit &&
              automationPlanPreview.confirmationBoundary.requiredBeforeExternalSubmit
                ? "不会自动提交平台内容，发布/提交审核前仍需用户或授权执行器确认。"
                : "当前计划不需要外部提交确认。"}
            </p>
            <div className="mt-3 rounded-[14px] border border-[var(--line)] bg-white px-3 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[var(--ink)]">浏览器填充会话</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                    生成后可交给 Browser/Chrome 执行字段填充；会先确认已有发布记录，且不会点击外部提交。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => generateBrowserFillSession(preferredTask)}
                  disabled={fillSessionState === "running"}
                  className="btn-secondary inline-flex w-fit items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {fillSessionState === "running" ? "生成中..." : "生成填充会话"}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyBrowserExecutionManifest}
                  disabled={!browserExecutionManifestJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  复制执行清单
                </button>
                <button
                  type="button"
                  onClick={downloadBrowserExecutionManifest}
                  disabled={!browserExecutionManifestJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  下载执行清单
                </button>
                <button
                  type="button"
                  onClick={copyBrowserExecutionRunnerBundle}
                  disabled={!browserExecutionRunnerBundleJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  复制运行包
                </button>
                <button
                  type="button"
                  onClick={downloadBrowserExecutionRunnerBundle}
                  disabled={!browserExecutionRunnerBundleJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  下载运行包
                </button>
                <button
                  type="button"
                  onClick={copyBrowserCommandRunnerSession}
                  disabled={!browserCommandRunnerSessionJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  复制执行会话
                </button>
                <button
                  type="button"
                  onClick={downloadBrowserCommandRunnerSession}
                  disabled={!browserCommandRunnerSessionJson}
                  className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  下载执行会话
                </button>
              </div>
              <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                {fillSessionMessage ||
                  "会话会在 stop_before_external_submit 停住，willClickExternalSubmit=false，等待平台侧人工/授权确认。"}
              </p>
              {browserExecutionDryRunSummary ? (
                <div className="mt-3 rounded-[14px] border border-emerald-100 bg-emerald-50/70 px-3 py-2">
                  <p className="text-xs font-semibold text-emerald-700">执行预检</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800">
                    {browserExecutionDryRunSummary}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {productionPipeline ? (
          <div
            data-production-pipeline-next-action={productionPipeline.nextAction}
            className="mt-4 rounded-[20px] border border-[#ffd7c2] bg-gradient-to-br from-[#fff7ed] via-white to-[#ecfdf5] p-4 shadow-[0_18px_50px_rgba(255,99,56,0.12)]"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ff6238]">
                  推荐下一步
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                  {productionPipeline.currentStepLabel}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-soft)]">
                  {productionPipeline.explanation}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={runProductionPipelineDryRun}
                  disabled={pipelineState === "running"}
                  className="btn-secondary inline-flex min-h-[56px] items-center justify-center rounded-[18px] px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  预检生产链路
                </button>
                <button
                  type="button"
                  onClick={executeCurrentPipelineStage}
                  disabled={pipelineState === "running"}
                  className="btn-secondary inline-flex min-h-[56px] items-center justify-center rounded-[18px] px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  只执行当前阶段
                </button>
                <button
                  type="button"
                  onClick={continueProductionPipeline}
                  disabled={pipelineState === "running"}
                  className="btn-primary inline-flex min-h-[56px] items-center justify-center rounded-[18px] px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pipelineState === "running" ? "生成中..." : productionPipeline.primaryActionLabel || "继续生成可分发视频"}
                </button>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
              {pipelineMessage ||
                "这一步只会生成素材、渲染 MP4 或保存发布记录；不会自动点击外部平台的最终发布按钮。"}
            </p>
            {pipelineDryRunReport ? (
              <div
                data-production-pipeline-dry-run-report={pipelineDryRunReport.reportKind}
                className="mt-4 rounded-[18px] border border-[#d9f4e7] bg-emerald-50/70 p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                      Dry-run Report
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                      {pipelineDryRunReport.initialNextAction} {"->"} {pipelineDryRunReport.simulatedFinalNextAction}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                    dryRunOnly={String(pipelineDryRunReport.dryRunOnly)}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-4">
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs text-[var(--ink-soft)]">
                    生图 API：{pipelineDryRunReport.wouldCallExternalImageApi ? "真实执行会调用" : "本次不需要"}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs text-[var(--ink-soft)]">
                    视频渲染：{pipelineDryRunReport.wouldRenderVideo ? "会进入 MP4" : "暂不进入"}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs text-[var(--ink-soft)]">
                    发布记录：{pipelineDryRunReport.wouldRecordSubmitted ? "会先保存" : "暂不保存"}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs text-[var(--ink-soft)]">
                    填写会话：{pipelineDryRunReport.wouldPrepareBrowserFillSession ? "会准备" : "暂不准备"}
                  </div>
                </div>
                <div
                  data-production-pipeline-cost-confirmation={pipelineDryRunReport.stageCostSummary.summaryKind}
                  className="mt-3 rounded-[14px] border border-[#d9f4e7] bg-white px-3 py-3"
                >
                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="text-xs leading-5 text-[var(--ink-soft)]">
                      <span className="font-semibold text-[var(--ink)]">模型：</span>
                      {pipelineDryRunReport.stageCostSummary.configuredImageModel}
                    </div>
                    <div className="text-xs leading-5 text-[var(--ink-soft)]">
                      <span className="font-semibold text-[var(--ink)]">素材：</span>
                      {pipelineDryRunReport.stageCostSummary.materialCount} 张
                    </div>
                    <div className="text-xs leading-5 text-[var(--ink-soft)]">
                      <span className="font-semibold text-[var(--ink)]">预计调用：</span>
                      {pipelineDryRunReport.stageCostSummary.estimatedExternalCalls} 次
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                    {pipelineDryRunReport.stageCostSummary.requiresExplicitConfirmation
                      ? "执行当前素材阶段前会再次确认，确认后才会调用外部生图 API。"
                      : "当前阶段不需要外部生图 API 调用。"}
                  </p>
                </div>
                {pipelineDryRunReport.queuedRecipeIds.length > 0 ? (
                  <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
                    将按队列生成：{pipelineDryRunReport.queuedRecipeIds.join(" / ")}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {pipelineDryRunReport.simulatedSteps.map((step, index) => (
                    <span
                      key={`${step.step}-${index}`}
                      className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]"
                    >
                      {index + 1}. {step.label}: {step.sourceNextAction} {"->"} {step.resultingNextAction}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {materialStageVerificationReport ? (
              <div
                data-production-pipeline-material-verification={materialStageVerificationReport.reportKind}
                className="mt-4 rounded-[18px] border border-[#ffe1d1] bg-[#fffaf4] p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff6238]">
                      Material Template Check
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                      {materialStageVerificationReport.materialReadyForTemplateRendering
                        ? "素材已可回填视频模板"
                        : "素材还没有完全回填到视频模板"}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#b7462f]">
                    canRenderVideo={String(materialStageVerificationReport.canRenderVideo)}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">已生成：</span>
                    {materialStageVerificationReport.generatedRecipeIds.join(" / ") || "暂无"}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">还缺：</span>
                    {materialStageVerificationReport.missingRecipeIds.join(" / ") || "无"}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">模板绑定：</span>
                    {materialStageVerificationReport.materialBindingCount} 个
                  </div>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    materialReadyForTemplateRendering=
                    {String(materialStageVerificationReport.materialReadyForTemplateRendering)}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    fallbackMaterialCount={materialStageVerificationReport.fallbackMaterialCount}
                  </div>
                  <div className="rounded-[14px] bg-white px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                    {materialStageVerificationReport.manifestCoverageLabel || "等待素材 manifest 覆盖"}
                  </div>
                </div>
                {materialStageVerificationReport.queuedRecipeIds.length > 0 ? (
                  <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
                    当前队列：{materialStageVerificationReport.queuedRecipeIds.join(" / ")}
                  </p>
                ) : null}
                <p className="mt-3 rounded-[14px] bg-white px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink)]">
                  下一步：{materialStageVerificationReport.nextRecommendedAction}
                </p>
              </div>
            ) : null}
            {stageExecutionReport ? (
              <div
                data-production-pipeline-stage-execution-report={stageExecutionReport.reportKind}
                className="mt-4 rounded-[18px] border border-[#ffe1d1] bg-white/85 p-4"
              >
                <div
                  data-production-pipeline-resume-banner="stage_execution_resume"
                  className="mb-3 rounded-[14px] border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-800"
                >
                  上一阶段已完成，当前状态已刷新到 {stageExecutionReport.resultingNextAction}。下一步建议：
                  {stageExecutionReport.nextRecommendedAction}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff6238]">
                      Stage Execution
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                      {stageExecutionReport.completedStage || "no_stage"}: {stageExecutionReport.initialNextAction}{" "}
                      {"->"} {stageExecutionReport.resultingNextAction}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-[#fff7ed] px-3 py-1 text-xs font-semibold text-[#b7462f]">
                    executeCurrentStageOnly={String(stageExecutionReport.executeCurrentStageOnly)}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
                  下一步建议：{stageExecutionReport.nextRecommendedAction}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {stageExecutionReport.pipelineProgressTrail.map((step, index) => (
                    <span
                      key={`${step.step}-${step.status}-${index}`}
                      className="inline-flex rounded-full bg-[#fff8f0] px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]"
                    >
                      {index + 1}. {step.label}: {step.status}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {pipelineStageReport ? (
              <div
                data-production-pipeline-stage-report={pipelineStageReport.reportKind}
                className="mt-4 rounded-[18px] border border-[#ffd7c2] bg-white/80 p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff6238]">
                      Pipeline Report
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                      {pipelineStageReport.initialNextAction} {"->"} {pipelineStageReport.refreshedNextAction}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    willClickExternalSubmit={String(pipelineStageReport.willClickExternalSubmit)}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">素材缺口：</span>
                    {pipelineStageReport.materialRecoveryDelta.pendingBefore ?? "-"} {"->"}{" "}
                    {pipelineStageReport.materialRecoveryDelta.pendingAfter ?? "-"}
                  </div>
                  <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">可用素材：</span>
                    {pipelineStageReport.materialRecoveryDelta.generatedReadyBefore ?? "-"} {"->"}{" "}
                    {pipelineStageReport.materialRecoveryDelta.generatedReadyAfter ?? "-"}
                  </div>
                  <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">待处理：</span>
                    {pipelineStageReport.materialRecoveryAfter?.pendingRecipeIds.join(" / ") || "无"}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
                  {pipelineStageReport.nextHumanMessage}
                </p>
                {pipelineStageReport.pipelineProgressTrail.length > 0 ? (
                  <div
                    data-production-pipeline-progress-trail="pipeline_progress_trail"
                    className="mt-3 grid gap-2"
                  >
                    {pipelineStageReport.pipelineProgressTrail.map((trailItem, index) => (
                      <div
                        key={`${trailItem.step}-${trailItem.status}-${index}`}
                        className="rounded-[14px] border border-[#ffe1d1] bg-white px-3 py-2"
                      >
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <span className="text-xs font-semibold text-[var(--ink)]">
                            {index + 1}. {trailItem.label}
                          </span>
                          <span className="inline-flex w-fit rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                            {trailItem.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                          {trailItem.sourceNextAction} {"->"} {trailItem.resultingNextAction}
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-[var(--ink-soft)]">
                          {trailItem.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
                {pipelineStageReport.executedSteps.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {pipelineStageReport.executedSteps.map((step) => (
                      <span
                        key={`${step.step}-${step.status}`}
                        className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]"
                      >
                        {step.step}: {step.status}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {videoTask ? (
          <div
            data-video-distribution-readiness={videoTask.mediaReadinessGate.status}
            data-material-generation-readiness={videoMaterialGenerationReadiness?.readinessKind ?? "not_applicable"}
            className="mt-4 rounded-[18px] border border-[var(--line)] bg-white/70 p-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">视频成片状态</p>
                <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                  {videoTask.mediaReadinessGate.requirementLabel}
                </p>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  videoTask.mediaReadinessGate.readyForPlatformHandoff
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-[#fff1ef] text-[#b7462f]"
                }`}
              >
                {videoReadinessActionLabel}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                场景：{videoTask.mediaReadinessGate.sceneAssemblyCount}/{videoTask.mediaReadinessGate.sceneCount}
              </div>
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                素材：{videoTask.mediaReadinessGate.materialBindingCount} 个绑定
              </div>
              <div className="rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                素材图：
                {videoTask.mediaReadinessGate.materialReadyForTemplateRendering
                  ? "已就绪"
                  : videoMaterialGenerationReadiness?.manifestCoverageLabel ?? "待生成"}
              </div>
              <div className="truncate rounded-[14px] bg-[#fff8f0] px-3 py-2 text-xs text-[var(--ink-soft)]">
                {videoTask.mediaReadinessGate.renderedAssetPath ?? videoTask.mediaReadinessGate.renderEndpoint}
              </div>
            </div>
            {materialGenerationAction ? (
              <div className="mt-3 rounded-[16px] border border-[#ffd7c2] bg-[#fff7ed] px-3 py-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">先补齐视频素材图</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                      还有 {materialGenerationAction.fallbackMaterialCount} 个视频素材位在使用示例图，
                      缺失配方：{materialGenerationAction.pendingRecipeIds.join(" / ") || "待系统识别"}。
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/projects/${task.projectId}/assets`}
                      className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold"
                    >
                      去素材工作台
                    </a>
                    <button
                      type="button"
                      onClick={generateMissingVideoMaterials}
                      disabled={materialRecoveryState === "generating"}
                      className="btn-primary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {materialRecoveryState === "generating" ? "生成中..." : "生成缺失素材图"}
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                  {materialRecoveryMessage ||
                    "生成完成后会刷新本页，视频分发 gate 会重新检查素材 manifest，再决定是否进入 MP4 渲染。"}
                </p>
              </div>
            ) : null}
            {videoRenderAction ? (
              <div className="mt-3 rounded-[16px] border border-emerald-100 bg-emerald-50/80 px-3 py-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">生成可分发 MP4 成片</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">
                      素材图已齐，可以先预览视频节奏，再渲染带 manifest 的 MP4 成片供分发 gate 复检。
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={videoRenderAction.previewPath}
                      className="btn-secondary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold"
                    >
                      预览视频
                    </a>
                    <button
                      type="button"
                      onClick={renderVideoForPlatformHandoff}
                      disabled={videoRenderState === "rendering"}
                      className="btn-primary inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {videoRenderState === "rendering" ? "生成中..." : "生成 MP4 成片"}
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                  {videoRenderMessage ||
                    `会调用 ${videoRenderAction.renderEndpoint}，并要求写入 ${videoRenderAction.expectedManifestKind}。`}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => startAssistedDistribution(preferredTask)}
            disabled={runState === "running" || !preferredTask}
            className="btn-primary inline-flex items-center justify-center rounded-[16px] px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
          >
            {runState === "running" ? "正在准备发布..." : "开始辅助发布"}
          </button>
          <button
            type="button"
            onClick={copyTaskPackage}
            className="btn-secondary inline-flex items-center justify-center rounded-[16px] px-5 py-3 text-sm font-semibold"
          >
            复制任务包
          </button>
          <button
            type="button"
            onClick={downloadTaskPackage}
            className="btn-primary inline-flex items-center justify-center rounded-[16px] px-5 py-3 text-sm font-semibold"
          >
            下载任务包
          </button>
          <a
            href={distributionAssistantUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary inline-flex items-center justify-center rounded-[16px] px-5 py-3 text-sm font-semibold"
          >
            查看 JSON
          </a>
        </div>

        <p className="mt-3 text-xs leading-5 text-[var(--ink-soft)]">
          {runMessage ||
          (status === "copied"
            ? "任务包已复制，可交给浏览器辅助流程读取。"
            : status === "downloaded"
              ? "任务包已下载。"
              : status === "failed"
                ? "复制失败，请使用下载任务包。"
                : "任务包只整理执行信息，不会自动提交平台内容。")}
        </p>
      </div>
    </article>
  );
}
