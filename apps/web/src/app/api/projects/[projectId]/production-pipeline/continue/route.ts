import { buildAvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import {
  buildBrowserAssistedDistributionTask,
  type BrowserAssistedDistributionTask,
} from "@/lib/browser-assisted-distribution-task";
import { deriveProductTruth } from "@/lib/derived-product-truth";
import { getExportBundle, getProject } from "@/lib/first-slice-project";
import { normalizeOpenAiImageModel } from "@/lib/product-material-generation-plan";

export const runtime = "nodejs";

type ContinuePipelinePayload = {
  confirmContinue?: unknown;
  dryRunOnly?: unknown;
  executeCurrentStageOnly?: unknown;
  stopBeforeExternalSubmit?: unknown;
};

type PipelineStepResult = {
  step: "generate_materials" | "render_video" | "start_distribution" | "browser_fill_session";
  status: string;
  payload: unknown;
};

type PipelineNextAction = BrowserAssistedDistributionTask["productionPipeline"]["nextAction"];
type PipelineProgressTrailItem = {
  step: PipelineStepResult["step"];
  label: string;
  status: string;
  sourceNextAction: PipelineNextAction;
  resultingNextAction: PipelineNextAction;
  summary: string;
};
type MaterialGenerationAction = NonNullable<
  BrowserAssistedDistributionTask["productionPipeline"]["materialGenerationAction"]
>;
type MaterialRecoveryPlan = MaterialGenerationAction["recoveryPlan"];
type ExportBundle = NonNullable<ReturnType<typeof getExportBundle>>;
type MaterialProductionQueue =
  ExportBundle["compiledObjects"]["launchCompilationPlan"]["productionBlueprint"]["materialProductionQueue"];

type PipelineMaterialRecoverySnapshot = {
  planKind: "product_material_recovery_plan";
  pendingCount: number;
  pendingRecipeIds: string[];
  generatedReadyCount: number;
  readyToGenerateCount: number;
  needsSourceImageCount: number;
  staleAnalysisTraceCount: number;
  nextAction: string;
  recoveryItems: Array<{
    recipeId: string;
    label: string;
    status: string;
    reasonCode: string;
    reasonLabel: string;
    actionLabel: string;
    expectedPublicPath: string;
    existingGeneratedFilePresent: boolean;
    manifestAttached: boolean;
    productType: string;
    videoTemplateFamily: string;
  }>;
};

type PipelineMaterialProductionQueueSnapshot = {
  queueKind: MaterialProductionQueue["queueKind"];
  totalJobCount: number;
  queuedJobCount: number;
  generatedJobCount: number;
  needsSourceImageCount: number;
  queuedRecipeIds: string[];
  generatedRecipeIds: string[];
  needsSourceRecipeIds: string[];
  nextRecipeId: string | null;
  nextActionLabel: string;
  jobs: Array<{
    recipeId: string;
    label: string;
    status: string;
    recoveryReason: string;
    recoveryReasonLabel: string;
    expectedPublicPath: string;
    targetAspectRatio: string;
    generationMode: string;
    videoSlotUse: MaterialProductionQueue["jobs"][number]["videoSlotUse"];
  }>;
};

type PipelineStageCostSummary = {
  summaryKind: "pipeline_stage_cost_confirmation";
  stage: PipelineStepResult["step"];
  requiresExplicitConfirmation: boolean;
  wouldCallExternalImageApi: boolean;
  configuredImageModel: string;
  queuedRecipeIds: string[];
  materialCount: number;
  estimatedExternalCalls: number;
  confirmationLabel: string;
  stopBeforeExternalSubmit: true;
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
  stopBeforeExternalSubmit: true;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineStageReport = {
  reportKind: "production_pipeline_stage_report";
  initialNextAction: PipelineNextAction;
  refreshedNextAction: PipelineNextAction;
  executedSteps: Array<{
    step: PipelineStepResult["step"];
    status: string;
  }>;
  pipelineProgressTrail: PipelineProgressTrailItem[];
  materialRecoveryBefore: PipelineMaterialRecoverySnapshot | null;
  materialRecoveryAfter: PipelineMaterialRecoverySnapshot | null;
  materialRecoveryDelta: {
    pendingBefore: number | null;
    pendingAfter: number | null;
    generatedReadyBefore: number | null;
    generatedReadyAfter: number | null;
    staleAnalysisTraceBefore: number | null;
    staleAnalysisTraceAfter: number | null;
  };
  materialProductionQueueBefore: PipelineMaterialProductionQueueSnapshot | null;
  materialProductionQueueAfter: PipelineMaterialProductionQueueSnapshot | null;
  materialProductionQueueDelta: {
    queuedBefore: number | null;
    queuedAfter: number | null;
    generatedBefore: number | null;
    generatedAfter: number | null;
    queuedRecipeIdsBefore: string[];
    queuedRecipeIdsAfter: string[];
  };
  nextHumanMessage: string;
  stopBeforeExternalSubmit: true;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineDryRunReport = {
  reportKind: "production_pipeline_dry_run_report";
  dryRunOnly: true;
  projectId: string;
  initialNextAction: PipelineNextAction;
  simulatedFinalNextAction: PipelineNextAction;
  simulatedSteps: PipelineProgressTrailItem[];
  materialProductionQueue: PipelineMaterialProductionQueueSnapshot | null;
  queuedRecipeIds: string[];
  stageCostSummary: PipelineStageCostSummary;
  materialStageVerificationReport: PipelineMaterialStageVerificationReport;
  wouldCallExternalImageApi: boolean;
  wouldRenderVideo: boolean;
  wouldRecordSubmitted: boolean;
  wouldPrepareBrowserFillSession: boolean;
  nextHumanMessage: string;
  stopBeforeExternalSubmit: true;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

type PipelineStageExecutionReport = {
  reportKind: "production_pipeline_stage_execution_report";
  executeCurrentStageOnly: true;
  initialNextAction: PipelineNextAction;
  completedStage: PipelineStepResult["step"] | null;
  resultingNextAction: PipelineNextAction;
  nextRecommendedAction: string;
  pipelineProgressTrail: PipelineProgressTrailItem[];
  stopBeforeExternalSubmit: true;
  willClickExternalSubmit: false;
  storesCredentials: false;
};

async function readPayload(request: Request) {
  return (await request.json().catch(() => ({}))) as ContinuePipelinePayload;
}

function buildTaskPackage(projectId: string) {
  const project = getProject(projectId);

  if (!project) {
    return null;
  }

  const derivedTruth = deriveProductTruth(project);
  const avatarExplainerVideo = buildAvatarExplainerVideo(project, derivedTruth);

  return buildBrowserAssistedDistributionTask(project, {
    avatarExplainerVideo,
  });
}

function getMaterialProductionQueue(projectId: string): MaterialProductionQueue | null {
  const bundle = getExportBundle(projectId);

  return bundle?.compiledObjects.launchCompilationPlan.productionBlueprint.materialProductionQueue ?? null;
}

function getQueuedRecipeIdsForGeneration(
  materialProductionQueue: MaterialProductionQueue | null,
  materialGenerationAction: MaterialGenerationAction,
) {
  if (materialProductionQueue?.queuedRecipeIds.length) {
    return materialProductionQueue.queuedRecipeIds;
  }

  return materialGenerationAction.pendingRecipeIds;
}

function getConfiguredImageModel() {
  return normalizeOpenAiImageModel(process.env.OPENAI_IMAGE_MODEL);
}

function getPipelineStepLabel(step: PipelineStepResult["step"]) {
  if (step === "generate_materials") {
    return "生成缺失素材图";
  }

  if (step === "render_video") {
    return "渲染可分发视频";
  }

  if (step === "start_distribution") {
    return "记录 submitted 分发任务";
  }

  return "生成浏览器填写会话";
}

function buildPipelineStageCostSummary({
  simulatedSteps,
  queuedRecipeIds,
}: {
  simulatedSteps: PipelineProgressTrailItem[];
  queuedRecipeIds: string[];
}): PipelineStageCostSummary {
  const wouldCallExternalImageApi = simulatedSteps.some((step) => step.step === "generate_materials") && queuedRecipeIds.length > 0;

  return {
    summaryKind: "pipeline_stage_cost_confirmation",
    stage: "generate_materials",
    requiresExplicitConfirmation: wouldCallExternalImageApi,
    wouldCallExternalImageApi,
    configuredImageModel: getConfiguredImageModel(),
    queuedRecipeIds,
    materialCount: queuedRecipeIds.length,
    estimatedExternalCalls: wouldCallExternalImageApi ? queuedRecipeIds.length : 0,
    confirmationLabel: wouldCallExternalImageApi
      ? "Real execution will call the external image API for the queued material images."
      : "Real execution does not need external image API calls for the current stage.",
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

function findVideoTask(taskPackage: BrowserAssistedDistributionTask) {
  return taskPackage.tasks.find((task) => task.mediaReadinessGate.mediaKind === "video") ?? null;
}

function buildPipelineMaterialStageVerificationReport(
  taskPackage: BrowserAssistedDistributionTask,
  materialProductionQueue: MaterialProductionQueue | null,
): PipelineMaterialStageVerificationReport {
  const videoTask = findVideoTask(taskPackage);
  const mediaReadinessGate = videoTask?.mediaReadinessGate ?? null;
  const materialGenerationReadiness = mediaReadinessGate?.materialGenerationReadiness ?? null;
  const queuedRecipeIds =
    materialProductionQueue?.queuedRecipeIds.length
      ? materialProductionQueue.queuedRecipeIds
      : (mediaReadinessGate?.materialGenerationAction?.pendingRecipeIds ?? []);
  const generatedRecipeIds = materialProductionQueue?.generatedRecipeIds ?? [];
  const missingRecipeIds = queuedRecipeIds.filter((recipeId) => !generatedRecipeIds.includes(recipeId));
  const materialReadyForTemplateRendering = mediaReadinessGate?.materialReadyForTemplateRendering ?? false;
  const canRenderVideo =
    materialReadyForTemplateRendering &&
    (taskPackage.productionPipeline.nextAction === "render_video" || mediaReadinessGate?.status === "render_required");
  const nextRecommendedAction = canRenderVideo
    ? "素材已可回填视频模板，下一步可以生成 MP4 成片。"
    : materialReadyForTemplateRendering
      ? "素材已可回填模板，等待视频渲染或分发状态刷新。"
      : missingRecipeIds.length > 0
        ? "还有素材图未生成，请先执行素材生成阶段。"
        : "请检查素材绑定和视频模板状态后再继续。";

  return {
    reportKind: "pipeline_material_stage_verification_report",
    materialReadyForTemplateRendering,
    canRenderVideo,
    generatedRecipeIds,
    missingRecipeIds,
    queuedRecipeIds,
    generatedJobCount: materialProductionQueue?.generatedJobCount ?? generatedRecipeIds.length,
    queuedJobCount: materialProductionQueue?.queuedJobCount ?? queuedRecipeIds.length,
    needsSourceImageCount: materialProductionQueue?.needsSourceImageCount ?? 0,
    materialBindingCount: mediaReadinessGate?.materialBindingCount ?? materialGenerationReadiness?.bindingCount ?? 0,
    fallbackMaterialCount: materialGenerationReadiness?.fallbackMaterialCount ?? 0,
    manifestCoverageLabel: materialGenerationReadiness?.manifestCoverageLabel ?? null,
    nextRecommendedAction,
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

function recordPipelineProgress({
  pipelineProgressTrail,
  result,
  sourceNextAction,
  resultingNextAction,
}: {
  pipelineProgressTrail: PipelineProgressTrailItem[];
  result: PipelineStepResult;
  sourceNextAction: PipelineNextAction;
  resultingNextAction: PipelineNextAction;
}) {
  const label = getPipelineStepLabel(result.step);

  pipelineProgressTrail.push({
    step: result.step,
    label,
    status: result.status,
    sourceNextAction,
    resultingNextAction,
    summary: `${label}: ${sourceNextAction} -> ${resultingNextAction}`,
  });
}

function appendDryRunProgressTrailItem({
  pipelineProgressTrail,
  step,
  sourceNextAction,
  resultingNextAction,
}: {
  pipelineProgressTrail: PipelineProgressTrailItem[];
  step: PipelineStepResult["step"];
  sourceNextAction: PipelineNextAction;
  resultingNextAction: PipelineNextAction;
}) {
  recordPipelineProgress({
    pipelineProgressTrail,
    result: {
      step,
      status: "dry_run_planned",
      payload: null,
    },
    sourceNextAction,
    resultingNextAction,
  });
}

function buildDryRunProgressTrail(nextAction: PipelineNextAction) {
  const pipelineProgressTrail: PipelineProgressTrailItem[] = [];

  if (nextAction === "generate_materials") {
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "generate_materials",
      sourceNextAction: "generate_materials",
      resultingNextAction: "render_video",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "render_video",
      sourceNextAction: "render_video",
      resultingNextAction: "start_distribution",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "start_distribution",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "browser_fill_session",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });

    return pipelineProgressTrail;
  }

  if (nextAction === "render_video") {
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "render_video",
      sourceNextAction: "render_video",
      resultingNextAction: "start_distribution",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "start_distribution",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "browser_fill_session",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });

    return pipelineProgressTrail;
  }

  if (nextAction === "start_distribution") {
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "start_distribution",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });
    appendDryRunProgressTrailItem({
      pipelineProgressTrail,
      step: "browser_fill_session",
      sourceNextAction: "start_distribution",
      resultingNextAction: "start_distribution",
    });
  }

  return pipelineProgressTrail;
}

async function postJson(requestUrl: string, endpoint: string, method: "POST", payload: unknown) {
  const response = await fetch(new URL(endpoint, requestUrl), {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const responsePayload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    throw new Error(
      typeof responsePayload.error === "string" ? responsePayload.error : `Pipeline step failed: ${endpoint}`,
    );
  }

  return {
    status: typeof responsePayload.status === "string" ? responsePayload.status : "ok",
    payload: responsePayload,
  };
}

function findTargetTask(taskPackage: BrowserAssistedDistributionTask) {
  return (
    taskPackage.tasks.find((task) => task.taskId === taskPackage.productionPipeline.targetTaskId) ??
    taskPackage.tasks.find((task) => task.mediaReadinessGate.readyForPlatformHandoff) ??
    taskPackage.tasks[0] ??
    null
  );
}

function getMaterialRecoveryPlan(taskPackage: BrowserAssistedDistributionTask): MaterialRecoveryPlan | null {
  const pipelineRecoveryPlan = taskPackage.productionPipeline.materialGenerationAction?.recoveryPlan ?? null;

  if (pipelineRecoveryPlan) {
    return pipelineRecoveryPlan;
  }

  return (
    taskPackage.tasks.find((task) => task.mediaReadinessGate.materialGenerationAction?.recoveryPlan)
      ?.mediaReadinessGate.materialGenerationAction?.recoveryPlan ?? null
  );
}

function buildMaterialRecoverySnapshot(
  materialRecoveryPlan: MaterialRecoveryPlan | null,
): PipelineMaterialRecoverySnapshot | null {
  if (!materialRecoveryPlan) {
    return null;
  }

  return {
    planKind: materialRecoveryPlan.planKind,
    pendingCount: materialRecoveryPlan.pendingCount,
    pendingRecipeIds: materialRecoveryPlan.pendingRecipeIds,
    generatedReadyCount: materialRecoveryPlan.generatedReadyCount,
    readyToGenerateCount: materialRecoveryPlan.readyToGenerateCount,
    needsSourceImageCount: materialRecoveryPlan.needsSourceImageCount,
    staleAnalysisTraceCount: materialRecoveryPlan.staleAnalysisTraceCount,
    nextAction: materialRecoveryPlan.nextAction,
    recoveryItems: materialRecoveryPlan.recoveryItems.map((item) => ({
      recipeId: item.recipeId,
      label: item.label,
      status: item.status,
      reasonCode: item.reasonCode,
      reasonLabel: item.reasonLabel,
      actionLabel: item.actionLabel,
      expectedPublicPath: item.expectedPublicPath,
      existingGeneratedFilePresent: item.existingGeneratedFilePresent,
      manifestAttached: item.manifestAttached,
      productType: item.productType,
      videoTemplateFamily: item.videoTemplateFamily,
    })),
  };
}

function buildMaterialProductionQueueSnapshot(
  materialProductionQueue: MaterialProductionQueue | null,
): PipelineMaterialProductionQueueSnapshot | null {
  if (!materialProductionQueue) {
    return null;
  }

  return {
    queueKind: materialProductionQueue.queueKind,
    totalJobCount: materialProductionQueue.totalJobCount,
    queuedJobCount: materialProductionQueue.queuedJobCount,
    generatedJobCount: materialProductionQueue.generatedJobCount,
    needsSourceImageCount: materialProductionQueue.needsSourceImageCount,
    queuedRecipeIds: materialProductionQueue.queuedRecipeIds,
    generatedRecipeIds: materialProductionQueue.generatedRecipeIds,
    needsSourceRecipeIds: materialProductionQueue.needsSourceRecipeIds,
    nextRecipeId: materialProductionQueue.nextRecipeId,
    nextActionLabel: materialProductionQueue.nextActionLabel,
    jobs: materialProductionQueue.jobs.map((job) => ({
      recipeId: job.recipeId,
      label: job.label,
      status: job.status,
      recoveryReason: job.recoveryReason,
      recoveryReasonLabel: job.recoveryReasonLabel,
      expectedPublicPath: job.expectedPublicPath,
      targetAspectRatio: job.targetAspectRatio,
      generationMode: job.generationMode,
      videoSlotUse: job.videoSlotUse,
    })),
  };
}

function buildNextHumanMessage(nextAction: PipelineNextAction, recoverySnapshot: PipelineMaterialRecoverySnapshot | null) {
  if (nextAction === "generate_materials") {
    const pendingCount = recoverySnapshot?.pendingCount ?? 0;

    return pendingCount > 0
      ? `还有 ${pendingCount} 张产品素材图需要按当前产品类型生成或修复。`
      : "素材状态需要刷新后再继续生成视频。";
  }

  if (nextAction === "render_video") {
    return "产品素材图已可用于模板渲染，下一步生成平台可发布视频。";
  }

  if (nextAction === "start_distribution") {
    return "视频和图文素材已进入可分发状态，下一步只会记录 submitted 并准备平台填写，不会点击外部提交。";
  }

  return "视频场景编排还未完整，需要先修复素材和场景绑定。";
}

function buildPipelineStageReport({
  initialNextAction,
  refreshedNextAction,
  stepResults,
  pipelineProgressTrail,
  initialMaterialRecoveryPlan,
  refreshedMaterialRecoveryPlan,
  initialMaterialProductionQueue,
  refreshedMaterialProductionQueue,
}: {
  initialNextAction: PipelineNextAction;
  refreshedNextAction: PipelineNextAction;
  stepResults: PipelineStepResult[];
  pipelineProgressTrail: PipelineProgressTrailItem[];
  initialMaterialRecoveryPlan: MaterialRecoveryPlan | null;
  refreshedMaterialRecoveryPlan: MaterialRecoveryPlan | null;
  initialMaterialProductionQueue: MaterialProductionQueue | null;
  refreshedMaterialProductionQueue: MaterialProductionQueue | null;
}): PipelineStageReport {
  const materialRecoveryBefore = buildMaterialRecoverySnapshot(initialMaterialRecoveryPlan);
  const materialRecoveryAfter = buildMaterialRecoverySnapshot(refreshedMaterialRecoveryPlan);
  const materialProductionQueueBefore = buildMaterialProductionQueueSnapshot(initialMaterialProductionQueue);
  const materialProductionQueueAfter = buildMaterialProductionQueueSnapshot(refreshedMaterialProductionQueue);

  return {
    reportKind: "production_pipeline_stage_report",
    initialNextAction,
    refreshedNextAction,
    executedSteps: stepResults.map((result) => ({
      step: result.step,
      status: result.status,
    })),
    pipelineProgressTrail,
    materialRecoveryBefore,
    materialRecoveryAfter,
    materialRecoveryDelta: {
      pendingBefore: materialRecoveryBefore?.pendingCount ?? null,
      pendingAfter: materialRecoveryAfter?.pendingCount ?? null,
      generatedReadyBefore: materialRecoveryBefore?.generatedReadyCount ?? null,
      generatedReadyAfter: materialRecoveryAfter?.generatedReadyCount ?? null,
      staleAnalysisTraceBefore: materialRecoveryBefore?.staleAnalysisTraceCount ?? null,
      staleAnalysisTraceAfter: materialRecoveryAfter?.staleAnalysisTraceCount ?? null,
    },
    materialProductionQueueBefore,
    materialProductionQueueAfter,
    materialProductionQueueDelta: {
      queuedBefore: materialProductionQueueBefore?.queuedJobCount ?? null,
      queuedAfter: materialProductionQueueAfter?.queuedJobCount ?? null,
      generatedBefore: materialProductionQueueBefore?.generatedJobCount ?? null,
      generatedAfter: materialProductionQueueAfter?.generatedJobCount ?? null,
      queuedRecipeIdsBefore: materialProductionQueueBefore?.queuedRecipeIds ?? [],
      queuedRecipeIdsAfter: materialProductionQueueAfter?.queuedRecipeIds ?? [],
    },
    nextHumanMessage: buildNextHumanMessage(refreshedNextAction, materialRecoveryAfter),
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

function buildPipelineDryRunReport({
  projectId,
  taskPackage,
  materialProductionQueue,
}: {
  projectId: string;
  taskPackage: BrowserAssistedDistributionTask;
  materialProductionQueue: MaterialProductionQueue | null;
}): PipelineDryRunReport {
  const initialNextAction = taskPackage.productionPipeline.nextAction;
  const simulatedSteps = buildDryRunProgressTrail(initialNextAction);
  const simulatedFinalNextAction = simulatedSteps.at(-1)?.resultingNextAction ?? initialNextAction;
  const queuedRecipeIds = materialProductionQueue?.queuedRecipeIds ?? [];
  const simulatedStepSet = new Set(simulatedSteps.map((step) => step.step));
  const stageCostSummary = buildPipelineStageCostSummary({
    simulatedSteps,
    queuedRecipeIds,
  });
  const materialStageVerificationReport = buildPipelineMaterialStageVerificationReport(
    taskPackage,
    materialProductionQueue,
  );

  return {
    reportKind: "production_pipeline_dry_run_report",
    dryRunOnly: true,
    projectId,
    initialNextAction,
    simulatedFinalNextAction,
    simulatedSteps,
    materialProductionQueue: buildMaterialProductionQueueSnapshot(materialProductionQueue),
    queuedRecipeIds,
    stageCostSummary,
    materialStageVerificationReport,
    wouldCallExternalImageApi: stageCostSummary.wouldCallExternalImageApi,
    wouldRenderVideo: simulatedStepSet.has("render_video"),
    wouldRecordSubmitted: simulatedStepSet.has("start_distribution"),
    wouldPrepareBrowserFillSession: simulatedStepSet.has("browser_fill_session"),
    nextHumanMessage:
      simulatedSteps.length > 0
        ? "Dry-run completed. Real execution would follow the listed steps and still stop before external submit."
        : "Dry-run completed. The current pipeline needs source or scene fixes before it can advance.",
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

function shouldStopAfterCurrentStage(payload: ContinuePipelinePayload) {
  return payload.executeCurrentStageOnly === true;
}

function buildPipelineStageExecutionReport({
  currentTaskPackage,
  initialNextAction,
  pipelineProgressTrail,
  stepResults,
}: {
  currentTaskPackage: BrowserAssistedDistributionTask;
  initialNextAction: PipelineNextAction;
  pipelineProgressTrail: PipelineProgressTrailItem[];
  stepResults: PipelineStepResult[];
}): PipelineStageExecutionReport {
  return {
    reportKind: "production_pipeline_stage_execution_report",
    executeCurrentStageOnly: true,
    initialNextAction,
    completedStage: stepResults.at(-1)?.step ?? null,
    resultingNextAction: currentTaskPackage.productionPipeline.nextAction,
    nextRecommendedAction:
      currentTaskPackage.productionPipeline.primaryActionLabel || currentTaskPackage.productionPipeline.explanation,
    pipelineProgressTrail,
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

function buildPipelineContinuePayload({
  browserFillSessionPayload,
  currentTaskPackage,
  initialMaterialProductionQueue,
  initialMaterialRecoveryPlan,
  initialNextAction,
  pipelineProgressTrail,
  projectId,
  stageExecutionReport,
  status,
  stepResults,
}: {
  browserFillSessionPayload: Record<string, unknown> | null;
  currentTaskPackage: BrowserAssistedDistributionTask;
  initialMaterialProductionQueue: MaterialProductionQueue | null;
  initialMaterialRecoveryPlan: MaterialRecoveryPlan | null;
  initialNextAction: PipelineNextAction;
  pipelineProgressTrail: PipelineProgressTrailItem[];
  projectId: string;
  stageExecutionReport?: PipelineStageExecutionReport;
  status: "pipeline_progressed" | "pipeline_stage_executed";
  stepResults: PipelineStepResult[];
}) {
  const refreshedNextAction = currentTaskPackage.productionPipeline.nextAction;
  const refreshedMaterialRecoveryPlan = getMaterialRecoveryPlan(currentTaskPackage);
  const refreshedMaterialProductionQueue = getMaterialProductionQueue(projectId);
  const materialStageVerificationReport = buildPipelineMaterialStageVerificationReport(
    currentTaskPackage,
    refreshedMaterialProductionQueue,
  );
  const pipelineStageReport = buildPipelineStageReport({
    initialNextAction,
    refreshedNextAction,
    stepResults,
    pipelineProgressTrail,
    initialMaterialRecoveryPlan,
    refreshedMaterialRecoveryPlan,
    initialMaterialProductionQueue,
    refreshedMaterialProductionQueue,
  });

  return {
    status,
    projectId,
    initialNextAction,
    refreshedNextAction,
    nextAction: refreshedNextAction,
    initialMaterialRecoveryPlan,
    refreshedMaterialRecoveryPlan,
    initialMaterialProductionQueue,
    refreshedMaterialProductionQueue,
    pipelineStageReport,
    materialStageVerificationReport,
    stageExecutionReport,
    productionPipeline: currentTaskPackage.productionPipeline,
    browserFillSession: browserFillSessionPayload,
    browserFillReadyStatus: browserFillSessionPayload ? "browser_fill_ready" : null,
    browserExecutionManifest: browserFillSessionPayload?.browserExecutionManifest ?? null,
    browserExecutionDryRunReport: browserFillSessionPayload?.browserExecutionDryRunReport ?? null,
    browserExecutionRunnerBundle: browserFillSessionPayload?.browserExecutionRunnerBundle ?? null,
    browserCommandRunnerSession: browserFillSessionPayload?.browserCommandRunnerSession ?? null,
    stepResults,
    pipelineProgressTrail,
    stopCondition: {
      stopStepId: "stop_before_external_submit",
      willClickExternalSubmit: false,
    },
    stopBeforeExternalSubmit: true,
    willClickExternalSubmit: false,
    storesCredentials: false,
  };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = await readPayload(request);

  if (payload.dryRunOnly === true) {
    if (payload.stopBeforeExternalSubmit !== true) {
      return Response.json(
        {
          error: "Dry-run requires stopBeforeExternalSubmit=true.",
          status: "needs_dry_run_boundary",
          willClickExternalSubmit: false,
          storesCredentials: false,
        },
        { status: 400 },
      );
    }

    const dryRunTaskPackage = buildTaskPackage(projectId);

    if (!dryRunTaskPackage) {
      return Response.json({ error: "Project not found." }, { status: 404 });
    }

    const pipelineDryRunReport = buildPipelineDryRunReport({
      projectId,
      taskPackage: dryRunTaskPackage,
      materialProductionQueue: getMaterialProductionQueue(projectId),
    });

    return Response.json({
      status: "pipeline_dry_run_ready",
      projectId,
      dryRunOnly: true,
      pipelineDryRunReport,
      materialStageVerificationReport: pipelineDryRunReport.materialStageVerificationReport,
      pipelineProgressTrail: pipelineDryRunReport.simulatedSteps,
      productionPipeline: dryRunTaskPackage.productionPipeline,
      stopCondition: {
        stopStepId: "stop_before_external_submit",
        willClickExternalSubmit: false,
      },
      stopBeforeExternalSubmit: true,
      willClickExternalSubmit: false,
      storesCredentials: false,
    });
  }

  if (payload.confirmContinue !== true || payload.stopBeforeExternalSubmit !== true) {
    return Response.json(
      {
        error: "继续生产管道需要明确确认，并且必须停在外部平台最终提交前。",
        status: "needs_pipeline_confirmation",
        willClickExternalSubmit: false,
        storesCredentials: false,
      },
      { status: 400 },
    );
  }

  const initialTaskPackage = buildTaskPackage(projectId);

  if (!initialTaskPackage) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const stepResults: PipelineStepResult[] = [];
  const pipelineProgressTrail: PipelineProgressTrailItem[] = [];
  let browserFillSessionPayload: Record<string, unknown> | null = null;
  let currentTaskPackage = initialTaskPackage;
  const initialNextAction = currentTaskPackage.productionPipeline.nextAction;
  const initialMaterialRecoveryPlan = getMaterialRecoveryPlan(initialTaskPackage);
  const initialMaterialProductionQueue = getMaterialProductionQueue(projectId);

  try {
    if (currentTaskPackage.productionPipeline.nextAction === "generate_materials") {
      const sourceNextAction = currentTaskPackage.productionPipeline.nextAction;
      const materialGenerationAction = currentTaskPackage.productionPipeline.materialGenerationAction;

      if (!materialGenerationAction) {
        throw new Error("当前生产管道缺少素材生成动作。");
      }

      const queuedRecipeIds = getQueuedRecipeIdsForGeneration(initialMaterialProductionQueue, materialGenerationAction);
      const result = await postJson(request.url, materialGenerationAction.materialImagesEndpoint, materialGenerationAction.method, {
        ...materialGenerationAction.payloadTemplate,
        confirmCost: true,
        batch: true,
        recipeIds: queuedRecipeIds,
      });
      const stepResult: PipelineStepResult = {
        step: "generate_materials",
        status: result.status,
        payload: result.payload,
      };
      stepResults.push(stepResult);

      currentTaskPackage = buildTaskPackage(projectId) ?? currentTaskPackage;
      recordPipelineProgress({
        pipelineProgressTrail,
        result: stepResult,
        sourceNextAction,
        resultingNextAction: currentTaskPackage.productionPipeline.nextAction,
      });

      if (shouldStopAfterCurrentStage(payload)) {
        const stageExecutionReport = buildPipelineStageExecutionReport({
          currentTaskPackage,
          initialNextAction,
          pipelineProgressTrail,
          stepResults,
        });

        return Response.json(
          buildPipelineContinuePayload({
            browserFillSessionPayload,
            currentTaskPackage,
            initialMaterialProductionQueue,
            initialMaterialRecoveryPlan,
            initialNextAction,
            pipelineProgressTrail,
            projectId,
            stageExecutionReport,
            status: "pipeline_stage_executed",
            stepResults,
          }),
        );
      }
    }

    if (currentTaskPackage.productionPipeline.nextAction === "render_video") {
      const sourceNextAction = currentTaskPackage.productionPipeline.nextAction;
      const videoRenderAction = currentTaskPackage.productionPipeline.videoRenderAction;

      if (!videoRenderAction) {
        throw new Error("当前生产管道缺少视频渲染动作。");
      }

      const result = await postJson(request.url, videoRenderAction.renderEndpoint, videoRenderAction.method, {
        ...videoRenderAction.payloadTemplate,
        confirmRender: true,
      });
      const stepResult: PipelineStepResult = {
        step: "render_video",
        status: result.status,
        payload: result.payload,
      };
      stepResults.push(stepResult);

      currentTaskPackage = buildTaskPackage(projectId) ?? currentTaskPackage;
      recordPipelineProgress({
        pipelineProgressTrail,
        result: stepResult,
        sourceNextAction,
        resultingNextAction: currentTaskPackage.productionPipeline.nextAction,
      });

      if (shouldStopAfterCurrentStage(payload)) {
        const stageExecutionReport = buildPipelineStageExecutionReport({
          currentTaskPackage,
          initialNextAction,
          pipelineProgressTrail,
          stepResults,
        });

        return Response.json(
          buildPipelineContinuePayload({
            browserFillSessionPayload,
            currentTaskPackage,
            initialMaterialProductionQueue,
            initialMaterialRecoveryPlan,
            initialNextAction,
            pipelineProgressTrail,
            projectId,
            stageExecutionReport,
            status: "pipeline_stage_executed",
            stepResults,
          }),
        );
      }
    }

    if (currentTaskPackage.productionPipeline.nextAction === "start_distribution") {
      const sourceNextAction = currentTaskPackage.productionPipeline.nextAction;
      const targetTask = findTargetTask(currentTaskPackage);

      if (!targetTask) {
        throw new Error("当前没有可分发任务。");
      }

      const result = await postJson(
        request.url,
        `/api/projects/${projectId}/distribution-assistant/execute`,
        "POST",
        {
          taskId: targetTask.taskId,
        },
      );
      const distributionStepResult: PipelineStepResult = {
        step: "start_distribution",
        status: result.status,
        payload: result.payload,
      };
      stepResults.push(distributionStepResult);
      recordPipelineProgress({
        pipelineProgressTrail,
        result: distributionStepResult,
        sourceNextAction,
        resultingNextAction: currentTaskPackage.productionPipeline.nextAction,
      });

      const browserFillSessionResult = await postJson(
        request.url,
        targetTask.browserFillSessionEndpoint,
        "POST",
        {
          taskId: targetTask.taskId,
        },
      );
      browserFillSessionPayload = browserFillSessionResult.payload as Record<string, unknown>;
      const browserFillStepResult: PipelineStepResult = {
        step: "browser_fill_session",
        status:
          typeof browserFillSessionPayload.status === "string"
            ? browserFillSessionPayload.status
            : browserFillSessionResult.status,
        payload: browserFillSessionPayload,
      };
      stepResults.push(browserFillStepResult);

      currentTaskPackage = buildTaskPackage(projectId) ?? currentTaskPackage;
      recordPipelineProgress({
        pipelineProgressTrail,
        result: browserFillStepResult,
        sourceNextAction,
        resultingNextAction: currentTaskPackage.productionPipeline.nextAction,
      });

      if (shouldStopAfterCurrentStage(payload)) {
        const stageExecutionReport = buildPipelineStageExecutionReport({
          currentTaskPackage,
          initialNextAction,
          pipelineProgressTrail,
          stepResults,
        });

        return Response.json(
          buildPipelineContinuePayload({
            browserFillSessionPayload,
            currentTaskPackage,
            initialMaterialProductionQueue,
            initialMaterialRecoveryPlan,
            initialNextAction,
            pipelineProgressTrail,
            projectId,
            stageExecutionReport,
            status: "pipeline_stage_executed",
            stepResults,
          }),
        );
      }
    }

    return Response.json(
      buildPipelineContinuePayload({
        browserFillSessionPayload,
        currentTaskPackage,
        initialMaterialProductionQueue,
        initialMaterialRecoveryPlan,
        initialNextAction,
        pipelineProgressTrail,
        projectId,
        status: "pipeline_progressed",
        stepResults,
      }),
    );
  } catch (error) {
    const refreshedNextAction = currentTaskPackage.productionPipeline.nextAction;
    const refreshedMaterialRecoveryPlan = getMaterialRecoveryPlan(currentTaskPackage);
    const refreshedMaterialProductionQueue = getMaterialProductionQueue(projectId);
    const materialStageVerificationReport = buildPipelineMaterialStageVerificationReport(
      currentTaskPackage,
      refreshedMaterialProductionQueue,
    );
    const pipelineStageReport = buildPipelineStageReport({
      initialNextAction,
      refreshedNextAction,
      stepResults,
      pipelineProgressTrail,
      initialMaterialRecoveryPlan,
      refreshedMaterialRecoveryPlan,
      initialMaterialProductionQueue,
      refreshedMaterialProductionQueue,
    });

    return Response.json(
      {
        error: error instanceof Error ? error.message : "继续生产管道失败。",
        status: "pipeline_step_failed",
        projectId,
        initialNextAction,
        refreshedNextAction,
        stepResults,
        pipelineProgressTrail,
        initialMaterialRecoveryPlan,
        refreshedMaterialRecoveryPlan,
        initialMaterialProductionQueue,
        refreshedMaterialProductionQueue,
        pipelineStageReport,
        materialStageVerificationReport,
        productionPipeline: currentTaskPackage.productionPipeline,
        willClickExternalSubmit: false,
        storesCredentials: false,
      },
      { status: 409 },
    );
  }
}
