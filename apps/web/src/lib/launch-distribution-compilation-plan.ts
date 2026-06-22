import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import type { AvatarExplainerVideo } from "./avatar-explainer-video";
import { buildBrowserAssistedDistributionTask } from "./browser-assisted-distribution-task";
import type { DerivedProductTruth } from "./derived-product-truth";
import type { FirstSliceProject } from "./first-slice-project";
import {
  buildProductCreativeAiAnalysis,
  buildProductCreativeAnalysisTrace,
} from "./product-creative-ai-analysis";
import {
  buildProductMaterialGenerationPlan,
  type ProductMaterialGeneratedAssetManifest,
  type ProductMaterialImageCandidate,
} from "./product-material-generation-plan";

type MaterialVisualSystemSummary = Pick<
  ProductMaterialImageCandidate["materialVisualSystem"],
  | "productType"
  | "productTypeLabel"
  | "visualSystemId"
  | "shotLanguage"
  | "compositionCue"
  | "paletteCue"
  | "sourceImagePolicy"
  | "outputObjectFocus"
  | "negativePromptRules"
>;

export interface LaunchDistributionCompilationPlan {
  planVersion: 1;
  projectId: string;
  productName: string;
  productCreativeAnalysis: ReturnType<typeof buildProductCreativeAnalysisTrace>;
  productionBlueprint: {
    blueprintVersion: 1;
    blueprintKind: "product_creative_production_blueprint";
    readinessLevel: "blocked_for_sources" | "needs_materials" | "ready_to_render" | "ready_to_distribute";
    productAnalysis: {
      productType: string;
      productTypeLabel: string;
      confidence: string;
      routingSource: "ai_confirmed" | "manual_override" | "rule_fallback";
      materialStrategy: string;
      creativeStrategy: ReturnType<typeof buildProductCreativeAiAnalysis>["route"]["creativeStrategy"];
      templateEvidenceProfile: ReturnType<typeof buildProductCreativeAiAnalysis>["route"]["douyinVideoTemplate"]["evidenceProfile"];
      templateRankingAdaptation: ReturnType<typeof buildProductCreativeAiAnalysis>["route"]["douyinVideoTemplate"]["rankingAdaptation"];
      selectedTemplateFamily: string;
      firstThreeSeconds: string;
      diagnosisSignals: string[];
    };
    materialImageJobs: Array<{
      recipeId: string;
      label: string;
      outputObject: string;
      targetPlatform: string;
      targetAspectRatio: string;
      status: string;
      generationMode: string;
      strategyId: string;
      referenceImageCount: number;
      sourceImageUse: string;
      expectedPublicPath: string;
      recoveryReason: string;
      recoveryReasonLabel: string;
      videoSlotUse: {
        templateSlotId: string | null;
        templateSlotLabel: string | null;
        scenePurpose: string;
        motionUse: string;
        distributionUse: string;
      };
    }>;
    materialProductionQueue: {
      queueKind: "blueprint_material_generation_queue";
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
        videoSlotUse: {
          templateSlotId: string | null;
          templateSlotLabel: string | null;
          scenePurpose: string;
          motionUse: string;
          distributionUse: string;
        };
      }>;
    };
    videoAssembly: {
      templateId: string;
      label: string;
      templateFamily: string;
      strategyId: string;
      visualHookPattern: string;
      videoRhythmPattern: string;
      templateEvidenceProfile: ReturnType<typeof buildProductCreativeAiAnalysis>["route"]["douyinVideoTemplate"]["evidenceProfile"];
      templateRankingAdaptation: ReturnType<typeof buildProductCreativeAiAnalysis>["route"]["douyinVideoTemplate"]["rankingAdaptation"];
      firstThreeSeconds: string;
      motionGrammar: string[];
      sceneCount: number;
      durationSeconds: number;
      materialSlotCount: number;
      sceneAssemblyCount: number;
      previewPath: string;
    };
    distributionExecution: {
      nextAction: string;
      currentStepLabel: string;
      primaryActionLabel: string;
      readyForDistribution: boolean;
      channels: string[];
      submittedFirstRunbook: boolean;
      requiresHumanConfirmation: boolean;
      willClickExternalSubmit: false;
      storesCredentials: false;
    };
    userNextStep: string;
  };
  creativeRoutingReport: {
    reportVersion: 1;
    reportKind: "product_type_material_video_routing";
    routingSource: "ai_confirmed" | "manual_override" | "rule_fallback";
    productType: string;
    productTypeLabel: string;
    confidence: string;
    diagnosisSignals: string[];
    sourceDigest: ReturnType<typeof buildProductCreativeAiAnalysis>["sourceDigest"];
    materialRouting: {
      requestedCount: number;
      generatedCount: number;
      readyToGenerateCount: number;
      needsSourceImageCount: number;
      generatorPreference: ReturnType<typeof buildProductMaterialGenerationPlan>["generatorPreference"];
      recipeCoverage: Array<{
        recipeId: string;
        label: string;
        targetPlatform: string;
        outputObject: string;
        targetAspectRatio: string;
        generationMode: string;
        referenceImageCount: number;
        sourceImageUse: string;
        videoShotType: string;
        editCue: string;
        materialVisualSystem: MaterialVisualSystemSummary;
        routingGuidance: {
          templateFamily: string;
          templateSlotId: string | null;
          templateSlotLabel: string | null;
          templateMoment: string;
          platformFit: string;
          distributionUse: string;
        };
      }>;
    };
    videoRouting: {
      templateId: string;
      label: string;
      templateFamily: string;
      firstThreeSeconds: string;
      whyItFits: string;
      materialSlotCoverage: Array<{
        slotId: string;
        label: string;
        materialRole: string;
        recipeOutputObject: string;
        matchedRecipeIds: string[];
        bindingSourceTypes: string[];
        motionUse: string;
      }>;
      sceneAssemblyCoverage: {
        sceneCount: number;
        assemblyCount: number;
        templateMoments: string[];
        materialRoles: string[];
        sourceTypes: string[];
        shotTypes: string[];
      };
    };
    distributionRouting: {
      taskCount: number;
      channels: string[];
      readyHandoffTaskCount: number;
      videoTaskReady: boolean;
      videoMaterialReady: boolean;
      fallbackMaterialCount: number;
      submittedFirstRunbook: boolean;
    };
    nextRoutingDecision: string;
  };
  productTypeDecision: {
    source: "ai_confirmed" | "manual_override" | "rule_fallback";
    productType: string;
    label: string;
    confidence: string;
    reasoning: string[];
    sourceDigest: ReturnType<typeof buildProductCreativeAiAnalysis>["sourceDigest"];
    productCreativeAnalysis: ReturnType<typeof buildProductCreativeAnalysisTrace>;
  };
  materialPipeline: {
    generatorPreference: ReturnType<typeof buildProductMaterialGenerationPlan>["generatorPreference"];
    requestedCount: number;
    generatedCount: number;
    readyToGenerateCount: number;
    needsSourceImageCount: number;
    materialRecoveryPlan: ReturnType<typeof buildProductMaterialGenerationPlan>["materialRecoveryPlan"];
    candidates: Array<{
      recipeId: string;
      label: string;
      targetPlatform: string;
      outputObject: string;
      targetAspectRatio: string;
      status: string;
      generationMode: string;
      expectedPublicPath: string;
      generatedPublicPath: string | null;
      referenceImageCount: number;
      sourceImageUse: string;
      videoShotType: string;
      editCue: string;
      materialVisualSystem: MaterialVisualSystemSummary;
      routingGuidance: {
        productType: string;
        productTypeLabel: string;
        templateFamily: string;
        templateSlotId: string | null;
        templateSlotLabel: string | null;
        templateMoment: string;
        platformFit: string;
        distributionUse: string;
      };
    }>;
    nextAction: string;
  };
  videoPipeline: {
    templateId: string;
    label: string;
    templateFamily: string;
    templateFamilyEffect: string;
    firstThreeSeconds: string;
    previewPath: string;
    durationSeconds: number;
    sceneCount: number;
    materialBindings: Array<{
      role: string;
      recipeId: string;
      sourceType: string;
      publicPath: string;
      videoShotType: string;
    }>;
  };
  distributionPipeline: {
    mode: string;
    requiresHumanConfirmation: boolean;
    storesCredentials: boolean;
    taskCount: number;
    submittedFirstRunbook: boolean;
    productionPipeline: {
      pipelineKind: string;
      nextAction: string;
      continueEndpoint: string;
      currentStepLabel: string;
      primaryActionLabel: string;
      explanation: string;
      targetTaskId: string | null;
      readyForDistribution: boolean;
      willClickExternalSubmit: false;
      storesCredentials: false;
    };
    tasks: Array<{
      taskId: string;
      assetType: string;
      channel: string;
      publishUrl: string | null;
      submittedEndpoint: string;
      browserFillSessionEndpoint: string;
      acknowledgementEndpoint: string;
      platformFillFields: string[];
      platformAutomationPlan: {
        readyForAutoFill: boolean;
        blockedReason: string | null;
        platformAdapterId: string;
        adapterLabel: string;
        fillActionCount: number;
        fieldStrategyCount: number;
        confirmationRequired: boolean;
      };
      writebackReady: boolean;
      mediaReadinessGate: {
        mediaKind: string;
        status: string;
        readyForPlatformHandoff: boolean;
        renderedAssetPath: string | null;
        materialReadyForTemplateRendering: boolean;
        fallbackMaterialCount: number;
        manifestCoverageLabel: string | null;
        materialGenerationAction: {
          actionId: string;
          label: string;
          materialImagesEndpoint: string;
          assetsPagePath: string;
          pendingRecipeIds: string[];
          requiresCostConfirmation: boolean;
          staleAnalysisTraceCount: number;
          needsSourceImageCount: number;
          recoveryReason: string;
          recoveryItems: Array<{
            recipeId: string;
            label: string;
            reasonCode: string;
            reasonLabel: string;
            actionLabel: string;
          }>;
        } | null;
        videoRenderAction: {
          actionId: string;
          label: string;
          renderEndpoint: string;
          previewPath: string;
          requiresRenderConfirmation: boolean;
          expectedManifestKind: string;
        } | null;
      };
    }>;
  };
  nextSteps: string[];
}

function getGeneratedMaterialPathMap(plan: ReturnType<typeof buildProductMaterialGenerationPlan>) {
  return Object.fromEntries(
    plan.candidates.map((candidate) => {
      const relativePublicPath = candidate.expectedPublicPath.replace(/^\/+/, "");
      const filePath = path.join(process.cwd(), "public", relativePublicPath);

      return [candidate.recipeId, existsSync(filePath) ? candidate.expectedPublicPath : null];
    }),
  );
}

function getGeneratedMaterialManifestMap(
  plan: ReturnType<typeof buildProductMaterialGenerationPlan>,
): Record<string, ProductMaterialGeneratedAssetManifest | null> {
  return Object.fromEntries(
    plan.candidates.map((candidate) => {
      const relativePublicPath = candidate.expectedPublicPath
        .replace(/\.png$/u, ".manifest.json")
        .replace(/^\/+/, "");
      const filePath = path.join(process.cwd(), "public", relativePublicPath);

      if (!existsSync(filePath)) {
        return [candidate.recipeId, null];
      }

      try {
        return [candidate.recipeId, JSON.parse(readFileSync(filePath, "utf8")) as ProductMaterialGeneratedAssetManifest];
      } catch {
        return [candidate.recipeId, null];
      }
    }),
  );
}

function extractTemplateFamilyEffect(compositionHtml: string) {
  return compositionHtml.match(/data-template-family-effect="([^"]+)"/)?.[1] ?? "unavailable";
}

function buildMaterialNextAction(
  generatedCount: number,
  readyToGenerateCount: number,
  needsSourceImageCount: number,
) {
  if (needsSourceImageCount > 0) {
    return "先补充或确认可用的产品图片，再生成缺失素材。";
  }

  if (readyToGenerateCount > 0) {
    return "按当前产品类型一键生成剩余平台素材图。";
  }

  if (generatedCount > 0) {
    return "素材图已可进入视频成片和分发确认。";
  }

  return "先确认产品类型，再生成平台素材图。";
}

function hasRunbookStep(task: { runbook: Array<{ stepId: string }> }, stepId: string) {
  return task.runbook.some((step) => step.stepId === stepId);
}

function uniqueValues(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function summarizeMaterialVisualSystem(candidate: ProductMaterialImageCandidate): MaterialVisualSystemSummary {
  return {
    productType: candidate.materialVisualSystem.productType,
    productTypeLabel: candidate.materialVisualSystem.productTypeLabel,
    visualSystemId: candidate.materialVisualSystem.visualSystemId,
    shotLanguage: candidate.materialVisualSystem.shotLanguage,
    compositionCue: candidate.materialVisualSystem.compositionCue,
    paletteCue: candidate.materialVisualSystem.paletteCue,
    sourceImagePolicy: candidate.materialVisualSystem.sourceImagePolicy,
    outputObjectFocus: candidate.materialVisualSystem.outputObjectFocus,
    negativePromptRules: candidate.materialVisualSystem.negativePromptRules,
  };
}

function buildCreativeRoutingReport(
  project: FirstSliceProject,
  analysis: ReturnType<typeof buildProductCreativeAiAnalysis>,
  materialPlan: ReturnType<typeof buildProductMaterialGenerationPlan>,
  avatarExplainerVideo: AvatarExplainerVideo,
  distributionTask: ReturnType<typeof buildBrowserAssistedDistributionTask>,
  materialCounts: {
    generatedCount: number;
    readyToGenerateCount: number;
    needsSourceImageCount: number;
  },
): LaunchDistributionCompilationPlan["creativeRoutingReport"] {
  const routingSource = project.creativeRouteOverride?.source ?? "rule_fallback";
  const materialBindings = avatarExplainerVideo.renderPackage.materialImageBindings;
  const sceneAssemblyPlan = avatarExplainerVideo.renderPackage.sceneAssemblyPlan;
  const submittedFirstRunbook = distributionTask.tasks.every(
    (task) => hasRunbookStep(task, "record_submitted") && hasRunbookStep(task, "write_acknowledgement"),
  );
  const videoTasks = distributionTask.tasks.filter((task) => task.mediaReadinessGate.mediaKind === "video");

  return {
    reportVersion: 1,
    reportKind: "product_type_material_video_routing",
    routingSource,
    productType: analysis.route.productType,
    productTypeLabel: analysis.route.productTypeLabel,
    confidence: analysis.route.confidence,
    diagnosisSignals: analysis.route.diagnosisSignals,
    sourceDigest: analysis.sourceDigest,
    materialRouting: {
      requestedCount: materialPlan.candidates.length,
      generatedCount: materialCounts.generatedCount,
      readyToGenerateCount: materialCounts.readyToGenerateCount,
      needsSourceImageCount: materialCounts.needsSourceImageCount,
      generatorPreference: materialPlan.generatorPreference,
      recipeCoverage: materialPlan.candidates.map((candidate) => ({
        recipeId: candidate.recipeId,
        label: candidate.label,
        targetPlatform: candidate.targetPlatform,
        outputObject: candidate.outputObject,
        targetAspectRatio: candidate.targetAspectRatio,
        generationMode: candidate.generationMode,
        referenceImageCount: candidate.referenceImages.length,
        sourceImageUse: candidate.sourceImageUse,
        videoShotType: candidate.videoShotSpec.shotType,
        editCue: candidate.videoShotSpec.editCue,
        materialVisualSystem: summarizeMaterialVisualSystem(candidate),
        routingGuidance: {
          templateFamily: candidate.routingGuidance.templateFamily,
          templateSlotId: candidate.routingGuidance.templateSlotId,
          templateSlotLabel: candidate.routingGuidance.templateSlotLabel,
          templateMoment: candidate.routingGuidance.templateMoment,
          platformFit: candidate.routingGuidance.platformFit,
          distributionUse: candidate.routingGuidance.distributionUse,
        },
      })),
    },
    videoRouting: {
      templateId: avatarExplainerVideo.renderPackage.videoTemplate.id,
      label: avatarExplainerVideo.renderPackage.videoTemplate.label,
      templateFamily: avatarExplainerVideo.renderPackage.videoTemplate.templateFamily,
      firstThreeSeconds: avatarExplainerVideo.renderPackage.videoTemplate.firstThreeSeconds,
      whyItFits: avatarExplainerVideo.renderPackage.videoTemplate.whyItFits,
      materialSlotCoverage: avatarExplainerVideo.renderPackage.videoTemplate.materialSlots.map((slot) => {
        const matchedRecipes = materialPlan.candidates
          .filter((candidate) => candidate.outputObject === slot.recipeOutputObject)
          .map((candidate) => candidate.recipeId);
        const matchedBindings = materialBindings.filter(
          (binding) =>
            binding.templateSlotId === slot.id ||
            binding.outputObject === slot.recipeOutputObject ||
            binding.role === slot.materialRole,
        );

        return {
          slotId: slot.id,
          label: slot.label,
          materialRole: slot.materialRole,
          recipeOutputObject: slot.recipeOutputObject,
          matchedRecipeIds: matchedRecipes,
          bindingSourceTypes: uniqueValues(matchedBindings.map((binding) => binding.sourceType)),
          motionUse: slot.motionUse,
        };
      }),
      sceneAssemblyCoverage: {
        sceneCount: avatarExplainerVideo.scenes.length,
        assemblyCount: sceneAssemblyPlan.length,
        templateMoments: uniqueValues(sceneAssemblyPlan.map((step) => step.templateMoment)),
        materialRoles: uniqueValues(sceneAssemblyPlan.map((step) => step.materialRole)),
        sourceTypes: uniqueValues(sceneAssemblyPlan.map((step) => step.sourceType)),
        shotTypes: uniqueValues(sceneAssemblyPlan.map((step) => step.shotType)),
      },
    },
    distributionRouting: {
      taskCount: distributionTask.tasks.length,
      channels: uniqueValues(distributionTask.tasks.map((task) => task.channel)),
      readyHandoffTaskCount: distributionTask.tasks.filter((task) => task.mediaReadinessGate.readyForPlatformHandoff)
        .length,
      videoTaskReady: videoTasks.length > 0 && videoTasks.some((task) => task.mediaReadinessGate.readyForPlatformHandoff),
      videoMaterialReady:
        videoTasks.length > 0 &&
        videoTasks.every((task) => task.mediaReadinessGate.materialReadyForTemplateRendering),
      fallbackMaterialCount: videoTasks.reduce(
        (total, task) => total + (task.mediaReadinessGate.materialGenerationReadiness?.fallbackMaterialCount ?? 0),
        0,
      ),
      submittedFirstRunbook,
    },
    nextRoutingDecision:
      materialCounts.needsSourceImageCount > 0
        ? "先补齐对应产品类型需要的商品图/截图，再生成素材图。"
        : materialCounts.readyToGenerateCount > 0
          ? "按当前产品类型批量生成缺失素材图，再复核视频模板效果。"
        : "素材图和视频模板已连上，可进入成片渲染与分发预检。",
  };
}

function getBlueprintReadinessLevel(
  materialCounts: {
    readyToGenerateCount: number;
    needsSourceImageCount: number;
  },
  distributionTask: ReturnType<typeof buildBrowserAssistedDistributionTask>,
): LaunchDistributionCompilationPlan["productionBlueprint"]["readinessLevel"] {
  if (materialCounts.needsSourceImageCount > 0) {
    return "blocked_for_sources";
  }

  if (materialCounts.readyToGenerateCount > 0) {
    return "needs_materials";
  }

  if (distributionTask.productionPipeline.nextAction === "start_distribution") {
    return "ready_to_distribute";
  }

  return "ready_to_render";
}

function buildBlueprintNextStep(
  readinessLevel: LaunchDistributionCompilationPlan["productionBlueprint"]["readinessLevel"],
  distributionTask: ReturnType<typeof buildBrowserAssistedDistributionTask>,
) {
  if (readinessLevel === "blocked_for_sources") {
    return "先补充可作为参考的产品图、截图或实拍图，再生成对应类型的素材图。";
  }

  if (readinessLevel === "needs_materials") {
    return "按当前产品类型批量生成缺失素材图，让每张图都绑定到视频模板的对应镜头。";
  }

  if (readinessLevel === "ready_to_render") {
    return "素材图已经可以进入模板成片，下一步生成 MP4 并写入渲染 manifest。";
  }

  return distributionTask.productionPipeline.explanation;
}

type ProductionBlueprintMaterialImageJob =
  LaunchDistributionCompilationPlan["productionBlueprint"]["materialImageJobs"][number];

function buildMaterialProductionQueue(
  materialImageJobs: ProductionBlueprintMaterialImageJob[],
): LaunchDistributionCompilationPlan["productionBlueprint"]["materialProductionQueue"] {
  const queuedJobs = materialImageJobs.filter((job) => job.status !== "generated");
  const generatedJobs = materialImageJobs.filter((job) => job.status === "generated");
  const needsSourceJobs = queuedJobs.filter((job) => job.recoveryReason === "needs_source_image");
  const firstActionableJob = queuedJobs.find((job) => job.recoveryReason !== "needs_source_image") ?? queuedJobs[0];
  const nextActionLabel =
    needsSourceJobs.length > 0
      ? "先补齐这些镜头需要的真实产品图或截图。"
      : queuedJobs.length > 0
        ? "按队列生成缺失素材，并自动回填到对应视频镜头。"
        : "素材队列已完成，可进入视频渲染。";

  return {
    queueKind: "blueprint_material_generation_queue",
    totalJobCount: materialImageJobs.length,
    queuedJobCount: queuedJobs.length,
    generatedJobCount: generatedJobs.length,
    needsSourceImageCount: needsSourceJobs.length,
    queuedRecipeIds: queuedJobs.map((job) => job.recipeId),
    generatedRecipeIds: generatedJobs.map((job) => job.recipeId),
    needsSourceRecipeIds: needsSourceJobs.map((job) => job.recipeId),
    nextRecipeId: firstActionableJob?.recipeId ?? null,
    nextActionLabel,
    jobs: materialImageJobs.map((job) => ({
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

function buildProductionBlueprint(
  project: FirstSliceProject,
  analysis: ReturnType<typeof buildProductCreativeAiAnalysis>,
  materialPlan: ReturnType<typeof buildProductMaterialGenerationPlan>,
  avatarExplainerVideo: AvatarExplainerVideo,
  distributionTask: ReturnType<typeof buildBrowserAssistedDistributionTask>,
  materialCounts: {
    readyToGenerateCount: number;
    needsSourceImageCount: number;
  },
): LaunchDistributionCompilationPlan["productionBlueprint"] {
  const readinessLevel = getBlueprintReadinessLevel(materialCounts, distributionTask);
  const videoTemplate = avatarExplainerVideo.renderPackage.videoTemplate;
  const materialImageJobs: ProductionBlueprintMaterialImageJob[] = materialPlan.candidates.map((candidate) => ({
    recipeId: candidate.recipeId,
    label: candidate.label,
    outputObject: candidate.outputObject,
    targetPlatform: candidate.targetPlatform,
    targetAspectRatio: candidate.targetAspectRatio,
    status: candidate.status,
    generationMode: candidate.generationMode,
    strategyId: candidate.creativeStrategy.strategyId,
    referenceImageCount: candidate.referenceImages.length,
    sourceImageUse: candidate.sourceImageUse,
    expectedPublicPath: candidate.expectedPublicPath,
    recoveryReason: candidate.materialRecoveryReason,
    recoveryReasonLabel: candidate.materialRecoveryReasonLabel,
    videoSlotUse: {
      templateSlotId: candidate.videoShotSpec.templateSlot?.id ?? candidate.routingGuidance.templateSlotId,
      templateSlotLabel: candidate.videoShotSpec.templateSlot?.label ?? candidate.routingGuidance.templateSlotLabel,
      scenePurpose:
        candidate.videoShotSpec.templateSlot?.scenePurpose || candidate.routingGuidance.templateMoment,
      motionUse: candidate.videoShotSpec.templateSlot?.motionUse || candidate.videoShotSpec.editCue,
      distributionUse: candidate.routingGuidance.distributionUse,
    },
  }));

  return {
    blueprintVersion: 1,
    blueprintKind: "product_creative_production_blueprint",
    readinessLevel,
    productAnalysis: {
      productType: analysis.route.productType,
      productTypeLabel: analysis.route.productTypeLabel,
      confidence: analysis.route.confidence,
      routingSource: project.creativeRouteOverride?.source ?? "rule_fallback",
      materialStrategy: analysis.route.imageOptimizationStrategy,
      creativeStrategy: analysis.route.creativeStrategy,
      templateEvidenceProfile: analysis.route.douyinVideoTemplate.evidenceProfile,
      templateRankingAdaptation: analysis.route.douyinVideoTemplate.rankingAdaptation,
      selectedTemplateFamily: videoTemplate.templateFamily,
      firstThreeSeconds: videoTemplate.firstThreeSeconds,
      diagnosisSignals: analysis.route.diagnosisSignals,
    },
    materialImageJobs,
    materialProductionQueue: buildMaterialProductionQueue(materialImageJobs),
    videoAssembly: {
      templateId: videoTemplate.id,
      label: videoTemplate.label,
      templateFamily: videoTemplate.templateFamily,
      strategyId: avatarExplainerVideo.renderPackage.creativeStrategy.strategyId,
      visualHookPattern: avatarExplainerVideo.renderPackage.creativeStrategy.visualHookPattern,
      videoRhythmPattern: avatarExplainerVideo.renderPackage.creativeStrategy.videoRhythmPattern,
      templateEvidenceProfile: videoTemplate.evidenceProfile,
      templateRankingAdaptation: videoTemplate.rankingAdaptation,
      firstThreeSeconds: videoTemplate.firstThreeSeconds,
      motionGrammar: videoTemplate.motionGrammar,
      sceneCount: avatarExplainerVideo.scenes.length,
      durationSeconds: avatarExplainerVideo.durationSeconds,
      materialSlotCount: videoTemplate.materialSlots.length,
      sceneAssemblyCount: avatarExplainerVideo.renderPackage.sceneAssemblyPlan.length,
      previewPath: avatarExplainerVideo.renderPackage.previewPath,
    },
    distributionExecution: {
      nextAction: distributionTask.productionPipeline.nextAction,
      currentStepLabel: distributionTask.productionPipeline.currentStepLabel,
      primaryActionLabel: distributionTask.productionPipeline.primaryActionLabel,
      readyForDistribution: distributionTask.productionPipeline.readyForDistribution,
      channels: uniqueValues(distributionTask.tasks.map((task) => task.channel)),
      submittedFirstRunbook: distributionTask.tasks.every(
        (task) => hasRunbookStep(task, "record_submitted") && hasRunbookStep(task, "write_acknowledgement"),
      ),
      requiresHumanConfirmation: distributionTask.requiresHumanConfirmation,
      willClickExternalSubmit: false,
      storesCredentials: false,
    },
    userNextStep: buildBlueprintNextStep(readinessLevel, distributionTask),
  };
}

export function buildLaunchDistributionCompilationPlan(
  project: FirstSliceProject,
  truth: DerivedProductTruth,
  avatarExplainerVideo: AvatarExplainerVideo,
): LaunchDistributionCompilationPlan {
  const analysis = buildProductCreativeAiAnalysis(project, truth);
  const initialMaterialPlan = buildProductMaterialGenerationPlan(project, truth);
  const materialPlan = buildProductMaterialGenerationPlan(project, truth, {
    generatedPathsByRecipeId: getGeneratedMaterialPathMap(initialMaterialPlan),
    generatedAssetManifestsByRecipeId: getGeneratedMaterialManifestMap(initialMaterialPlan),
  });
  const distributionTask = buildBrowserAssistedDistributionTask(project, {
    avatarExplainerVideo,
  });
  const generatedCount = materialPlan.candidates.filter((candidate) => candidate.status === "generated").length;
  const readyToGenerateCount = materialPlan.candidates.filter((candidate) => candidate.status === "ready_to_generate").length;
  const needsSourceImageCount = materialPlan.candidates.filter((candidate) => candidate.status === "needs_source_image").length;
  const materialCounts = {
    generatedCount,
    readyToGenerateCount,
    needsSourceImageCount,
  };

  return {
    planVersion: 1,
    projectId: project.id,
    productName: project.name,
    productCreativeAnalysis: buildProductCreativeAnalysisTrace(analysis),
    productionBlueprint: buildProductionBlueprint(
      project,
      analysis,
      materialPlan,
      avatarExplainerVideo,
      distributionTask,
      materialCounts,
    ),
    creativeRoutingReport: buildCreativeRoutingReport(
      project,
      analysis,
      materialPlan,
      avatarExplainerVideo,
      distributionTask,
      materialCounts,
    ),
    productTypeDecision: {
      source: project.creativeRouteOverride?.source ?? "rule_fallback",
      productType: analysis.productTypeRecommendation.productType,
      label: analysis.productTypeRecommendation.label,
      confidence: analysis.productTypeRecommendation.confidence,
      reasoning: analysis.productTypeRecommendation.reasoning,
      sourceDigest: analysis.sourceDigest,
      productCreativeAnalysis: buildProductCreativeAnalysisTrace(analysis),
    },
    materialPipeline: {
      generatorPreference: materialPlan.generatorPreference,
      requestedCount: materialPlan.candidates.length,
      generatedCount,
      readyToGenerateCount,
      needsSourceImageCount,
      materialRecoveryPlan: materialPlan.materialRecoveryPlan,
      candidates: materialPlan.candidates.map((candidate) => ({
        recipeId: candidate.recipeId,
        label: candidate.label,
        targetPlatform: candidate.targetPlatform,
        outputObject: candidate.outputObject,
        targetAspectRatio: candidate.targetAspectRatio,
        status: candidate.status,
        generationMode: candidate.generationMode,
        expectedPublicPath: candidate.expectedPublicPath,
        generatedPublicPath: candidate.generatedPublicPath ?? null,
        referenceImageCount: candidate.referenceImages.length,
        sourceImageUse: candidate.sourceImageUse,
        videoShotType: candidate.videoShotSpec.shotType,
        editCue: candidate.videoShotSpec.editCue,
        materialVisualSystem: summarizeMaterialVisualSystem(candidate),
        routingGuidance: {
          productType: candidate.routingGuidance.productType,
          productTypeLabel: candidate.routingGuidance.productTypeLabel,
          templateFamily: candidate.routingGuidance.templateFamily,
          templateSlotId: candidate.routingGuidance.templateSlotId,
          templateSlotLabel: candidate.routingGuidance.templateSlotLabel,
          templateMoment: candidate.routingGuidance.templateMoment,
          platformFit: candidate.routingGuidance.platformFit,
          distributionUse: candidate.routingGuidance.distributionUse,
        },
      })),
      nextAction: buildMaterialNextAction(generatedCount, readyToGenerateCount, needsSourceImageCount),
    },
    videoPipeline: {
      templateId: avatarExplainerVideo.renderPackage.videoTemplate.id,
      label: avatarExplainerVideo.renderPackage.videoTemplate.label,
      templateFamily: avatarExplainerVideo.renderPackage.videoTemplate.templateFamily,
      templateFamilyEffect: extractTemplateFamilyEffect(avatarExplainerVideo.renderPackage.compositionHtml),
      firstThreeSeconds: avatarExplainerVideo.renderPackage.videoTemplate.firstThreeSeconds,
      previewPath: avatarExplainerVideo.renderPackage.previewPath,
      durationSeconds: avatarExplainerVideo.durationSeconds,
      sceneCount: avatarExplainerVideo.scenes.length,
      materialBindings: avatarExplainerVideo.renderPackage.materialImageBindings.map((binding) => ({
        role: binding.role,
        recipeId: binding.recipeId,
        sourceType: binding.sourceType,
        publicPath: binding.publicPath,
        videoShotType: binding.videoShotSpec?.shotType ?? "unavailable",
      })),
    },
    distributionPipeline: {
      mode: distributionTask.mode,
      requiresHumanConfirmation: distributionTask.requiresHumanConfirmation,
      storesCredentials: distributionTask.storesCredentials,
      taskCount: distributionTask.tasks.length,
      submittedFirstRunbook: distributionTask.tasks.every(
        (task) => hasRunbookStep(task, "record_submitted") && hasRunbookStep(task, "write_acknowledgement"),
      ),
      productionPipeline: {
        pipelineKind: distributionTask.productionPipeline.pipelineKind,
        nextAction: distributionTask.productionPipeline.nextAction,
        continueEndpoint: distributionTask.productionPipeline.continueEndpoint,
        currentStepLabel: distributionTask.productionPipeline.currentStepLabel,
        primaryActionLabel: distributionTask.productionPipeline.primaryActionLabel,
        explanation: distributionTask.productionPipeline.explanation,
        targetTaskId: distributionTask.productionPipeline.targetTaskId,
        readyForDistribution: distributionTask.productionPipeline.readyForDistribution,
        willClickExternalSubmit: distributionTask.productionPipeline.executionBoundary.willClickExternalSubmit,
        storesCredentials: distributionTask.productionPipeline.executionBoundary.storesCredentials,
      },
      tasks: distributionTask.tasks.map((task) => ({
        taskId: task.taskId,
        assetType: task.assetType,
        channel: task.channel,
        publishUrl: task.publishUrl,
        submittedEndpoint: task.submittedEndpoint,
        browserFillSessionEndpoint: task.browserFillSessionEndpoint,
        acknowledgementEndpoint: task.acknowledgementEndpoint,
        platformFillFields: Object.keys(task.platformFillPayload).filter((field) => {
          const value = task.platformFillPayload[field as keyof typeof task.platformFillPayload];

          return typeof value === "string" || Array.isArray(value);
        }),
        platformAutomationPlan: {
          readyForAutoFill: task.automationPlan.readyForAutoFill,
          blockedReason: task.automationPlan.blockedReason,
          platformAdapterId: task.automationPlan.platformAdapter.id,
          adapterLabel: task.automationPlan.platformAdapter.label,
          fillActionCount: task.automationPlan.fillActions.length,
          fieldStrategyCount: Object.keys(task.automationPlan.platformAdapter.fieldStrategies).length,
          confirmationRequired: task.automationPlan.confirmationBoundary.requiredBeforeExternalSubmit,
        },
        writebackReady: task.writebackActions.some((action) => action.isReady),
        mediaReadinessGate: {
          mediaKind: task.mediaReadinessGate.mediaKind,
          status: task.mediaReadinessGate.status,
          readyForPlatformHandoff: task.mediaReadinessGate.readyForPlatformHandoff,
          renderedAssetPath: task.mediaReadinessGate.renderedAssetPath,
          materialReadyForTemplateRendering: task.mediaReadinessGate.materialReadyForTemplateRendering,
          fallbackMaterialCount: task.mediaReadinessGate.materialGenerationReadiness?.fallbackMaterialCount ?? 0,
          manifestCoverageLabel: task.mediaReadinessGate.materialGenerationReadiness?.manifestCoverageLabel ?? null,
          materialGenerationAction: task.mediaReadinessGate.materialGenerationAction
            ? {
                actionId: task.mediaReadinessGate.materialGenerationAction.actionId,
                label: task.mediaReadinessGate.materialGenerationAction.label,
                materialImagesEndpoint: task.mediaReadinessGate.materialGenerationAction.materialImagesEndpoint,
                assetsPagePath: task.mediaReadinessGate.materialGenerationAction.assetsPagePath,
                pendingRecipeIds: task.mediaReadinessGate.materialGenerationAction.pendingRecipeIds,
                requiresCostConfirmation: task.mediaReadinessGate.materialGenerationAction.requiresCostConfirmation,
                staleAnalysisTraceCount: task.mediaReadinessGate.materialGenerationAction.staleAnalysisTraceCount,
                needsSourceImageCount: task.mediaReadinessGate.materialGenerationAction.needsSourceImageCount,
                recoveryReason: task.mediaReadinessGate.materialGenerationAction.recoveryReason,
                recoveryItems: task.mediaReadinessGate.materialGenerationAction.recoveryItems.map((item) => ({
                  recipeId: item.recipeId,
                  label: item.label,
                  reasonCode: item.reasonCode,
                  reasonLabel: item.reasonLabel,
                  actionLabel: item.actionLabel,
                })),
              }
            : null,
          videoRenderAction: task.mediaReadinessGate.videoRenderAction
            ? {
                actionId: task.mediaReadinessGate.videoRenderAction.actionId,
                label: task.mediaReadinessGate.videoRenderAction.label,
                renderEndpoint: task.mediaReadinessGate.videoRenderAction.renderEndpoint,
                previewPath: task.mediaReadinessGate.videoRenderAction.previewPath,
                requiresRenderConfirmation: task.mediaReadinessGate.videoRenderAction.requiresRenderConfirmation,
                expectedManifestKind: task.mediaReadinessGate.videoRenderAction.expectedManifestKind,
              }
            : null,
        },
      })),
    },
    nextSteps: [
      analysis.route.generationNextStep,
      materialPlan.candidates.some((candidate) => candidate.status !== "generated")
        ? "生成或确认缺失的类型化素材图。"
        : "复核视频预览并进入分发确认。",
      "分发执行仍先保存发布记录，再等待平台回执写回。",
    ],
  };
}
