import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import type { AvatarExplainerVideo } from "./avatar-explainer-video";
import { getChannelDraftAction, type ChannelDraftAssetInput } from "./channel-draft-action";
import { deriveProductTruth, type DerivedProductTruth } from "./derived-product-truth";
import { getFeedbackWritebackActions, type FeedbackWritebackAction } from "./feedback-writeback-action";
import type {
  AssetOutput,
  AssetType,
  FeedbackEvent,
  FeedbackPublishReceipt,
  FirstSliceProject,
} from "./first-slice-project";
import {
  buildDouyinViralScript,
  buildPlatformViralTags,
  buildSourceBackedClaimGuard,
  buildXiaohongshuViralCopy,
  normalizeSoftwareCustomerFacingLine,
  sanitizeUnsupportedClaim,
} from "./platform-viral-copy";
import { resolvePlatformBrowserFillAdapter, type PlatformBrowserFieldStrategy, type PlatformBrowserFillAdapter } from "./platform-browser-fill-adapter";
import {
  buildVideoRenderArtifactFingerprint,
  isVideoRenderArtifactManifestCompatible,
  type VideoRenderArtifactManifest,
} from "./video-render-artifact-manifest";

type BrowserAssistedMaterialGenerationReadiness =
  AvatarExplainerVideo["renderPackage"]["materialGenerationReadiness"];
type BrowserAssistedMaterialRecoveryPlan = AvatarExplainerVideo["renderPackage"]["materialRecoveryPlan"];

export interface BrowserAssistedMaterialGenerationAction {
  actionId: "generate_video_ready_materials";
  label: string;
  materialImagesEndpoint: string;
  assetsPagePath: string;
  method: "POST";
  payloadTemplate: {
    confirmCost: true;
    batch: true;
  };
  pendingRecipeIds: string[];
  fallbackMaterialCount: number;
  staleAnalysisTraceCount: number;
  needsSourceImageCount: number;
  recoveryReason: string;
  recoveryPlan: BrowserAssistedMaterialRecoveryPlan;
  recoveryItems: BrowserAssistedMaterialRecoveryPlan["recoveryItems"];
  requiresCostConfirmation: true;
}

export interface BrowserAssistedVideoRenderAction {
  actionId: "render_video_for_platform_handoff";
  label: string;
  renderEndpoint: string;
  previewPath: string;
  method: "POST";
  payloadTemplate: {
    confirmRender: true;
  };
  requiresRenderConfirmation: true;
  expectedManifestKind: "video_render_artifact_manifest";
}

export interface BrowserAssistedDistributionRunbookStep {
  stepId: "record_submitted" | "open_publish_page" | "fill_platform_material" | "confirm_on_platform" | "write_acknowledgement";
  label: string;
  actionType: "api_post" | "open_url" | "copy_or_upload" | "human_confirm";
  endpoint?: string;
  url?: string | null;
  payloadTemplate?: unknown;
  requiresHumanConfirmation: boolean;
}

export interface BrowserAssistedMediaReadinessGate {
  mediaKind: "graphic" | "video";
  status: "ready" | "material_generation_required" | "render_required" | "rendered" | "scene_assembly_incomplete";
  readyForPlatformHandoff: boolean;
  requirementLabel: string;
  previewPath: string | null;
  packageEndpoint: string | null;
  renderEndpoint: string | null;
  renderedAssetPath: string | null;
  sceneAssemblyCount: number;
  sceneCount: number;
  materialBindingCount: number;
  materialReadyForTemplateRendering: boolean;
  materialGenerationReadiness: BrowserAssistedMaterialGenerationReadiness | null;
  materialGenerationAction: BrowserAssistedMaterialGenerationAction | null;
  videoRenderAction: BrowserAssistedVideoRenderAction | null;
}

export interface BrowserAssistedPlatformFillPayload {
  titleText: string;
  bodyText: string;
  ctaText: string;
  topicTags: string[];
  mediaChecklist: string[];
  fieldMapping: {
    title: string;
    body: string;
    topics: string;
    media: string;
  };
}

export interface BrowserAssistedPlatformAutomationPlan {
  planVersion: 1;
  executorMode: "semi_automated_browser_handoff";
  channel: string;
  publishUrl: string | null;
  platformAdapter: PlatformBrowserFillAdapter;
  readyForAutoFill: boolean;
  blockedReason: string | null;
  fillActions: Array<{
    actionId: string;
    targetField: "title" | "body" | "topics" | "media";
    platformFieldLabel: string;
    actionType: "paste_text" | "upload_media";
    value: string;
    fieldStrategy: PlatformBrowserFieldStrategy;
    source: "platformFillPayload" | "mediaReadinessGate";
    requiresHumanReview: false;
  }>;
  confirmationBoundary: {
    requiredBeforeExternalSubmit: true;
    acknowledgementEndpoint: string;
    storesCredentials: false;
    humanInstruction: string;
    submitButtonHints: string[];
  };
}

export interface BrowserAssistedProductionPipeline {
  pipelineKind: "product_materials_to_distribution";
  nextAction: "generate_materials" | "render_video" | "start_distribution" | "fix_scene_assembly";
  continueEndpoint: string;
  method: "POST";
  payloadTemplate: {
    confirmContinue: true;
    stopBeforeExternalSubmit: true;
  };
  currentStepLabel: string;
  primaryActionLabel: string;
  explanation: string;
  targetTaskId: string | null;
  readyForDistribution: boolean;
  materialGenerationAction: BrowserAssistedMaterialGenerationAction | null;
  videoRenderAction: BrowserAssistedVideoRenderAction | null;
  executionBoundary: {
    willGenerateMaterials: boolean;
    willRenderVideo: boolean;
    willRecordSubmittedBeforeExternalHandoff: boolean;
    willClickExternalSubmit: false;
    storesCredentials: false;
  };
}

export interface BrowserAssistedDistributionTaskItem {
  taskId: string;
  assetType: AssetType;
  channel: string;
  publishUrl: string | null;
  openLabel: string;
  draftText: string;
  mediaReadinessGate: BrowserAssistedMediaReadinessGate;
  executeEndpoint: string;
  browserFillSessionEndpoint: string;
  platformFillPayload: BrowserAssistedPlatformFillPayload;
  automationPlan: BrowserAssistedPlatformAutomationPlan;
  submittedEndpoint: string;
  submittedPayloadTemplate: {
    assetType: AssetType;
    eventType: "submitted";
    note: string;
    publishReceipt: FeedbackPublishReceipt;
  };
  browserSteps: string[];
  runbook: BrowserAssistedDistributionRunbookStep[];
  acknowledgementEndpoint: string;
  acknowledgementPayloadTemplate: {
    assetType: AssetType;
    channel: string;
    receiptText: string;
    submissionReferenceId: string;
  };
  acknowledgementExamples: string[];
  writebackActions: FeedbackWritebackAction[];
}

export interface BrowserAssistedDistributionTask {
  taskVersion: 1;
  mode: "assisted_browser_publish";
  projectId: string;
  projectName: string;
  generatedAt: string;
  requiresHumanConfirmation: true;
  storesCredentials: false;
  safetyNotes: string[];
  productionPipeline: BrowserAssistedProductionPipeline;
  tasks: BrowserAssistedDistributionTaskItem[];
}

interface BrowserAssistedDistributionTaskOptions {
  avatarExplainerVideo?: AvatarExplainerVideo;
}

function isSubmittedHandoffEvent(event: FeedbackEvent) {
  return (
    event.eventType === "submitted" &&
    !event.publishReceipt?.externalAcknowledgement &&
    !event.publishReceipt?.submissionReferenceId
  );
}

function getLatestSubmittedEventIdByAssetType(events: FeedbackEvent[]) {
  return [...events]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .reduce((eventMap, event) => {
      if (isSubmittedHandoffEvent(event) && !eventMap.has(event.assetType)) {
        eventMap.set(event.assetType, event.id);
      }

      return eventMap;
    }, new Map<AssetType, string>());
}

function buildAcknowledgementExamples(channel: string) {
  const normalizedChannel = channel.trim().toLowerCase();

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return ["抖音提交成功，审核编号 DY-20260609-1024，当前审核中。"];
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    return ["小红书笔记已提交审核，回执编号 XHS-20260609-1024。"];
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return ["视频号作品已提交，作品编号 WXSPH-20260609-1024，等待审核。"];
  }

  return [`${channel || "平台"}提交成功，审核编号 PLATFORM-20260609-1024。`];
}

function extractTopicTags(value: string) {
  return Array.from(new Set(value.match(/#[^\s#]+/g) ?? []));
}

function toSafeAssetName(value: string) {
  return value.trim().replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/-+/g, "-");
}

function isVideoDistributionAsset(asset: AssetOutput) {
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  return (
    asset.assetType === "demo_post" &&
    (normalizedChannel === "抖音" ||
      normalizedChannel === "douyin" ||
      normalizedChannel === "视频号" ||
      normalizedChannel === "wechat_channels" ||
      normalizedChannel === "快手" ||
      normalizedChannel === "kuaishou")
  );
}

function readVideoRenderArtifactManifest(filePath: string) {
  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as VideoRenderArtifactManifest;
  } catch {
    return null;
  }
}

function findLatestCompatibleRenderedVideoAssetPath(projectId: string, video: AvatarExplainerVideo) {
  const safeProjectId = toSafeAssetName(projectId);
  const renderRoot = path.join(process.cwd(), "public", "generated", "video-renders", safeProjectId);
  const expected = {
    projectId,
    renderFingerprint: buildVideoRenderArtifactFingerprint(projectId, video),
  };

  if (!existsSync(renderRoot)) {
    return null;
  }

  const renderedFiles = readdirSync(renderRoot)
    .filter((fileName) => fileName.toLowerCase().endsWith(".mp4"))
    .map((fileName) => {
      const filePath = path.join(renderRoot, fileName);

      return {
        fileName,
        modifiedAt: statSync(filePath).mtimeMs,
      };
    })
    .sort((left, right) => right.modifiedAt - left.modifiedAt);

  for (const renderedFile of renderedFiles) {
    const manifestFileName = renderedFile.fileName.replace(/\.mp4$/i, ".manifest.json");
    const manifestPath = path.join(renderRoot, manifestFileName);
    const manifest = readVideoRenderArtifactManifest(manifestPath);

    if (isVideoRenderArtifactManifestCompatible(manifest, expected)) {
      return `/generated/video-renders/${safeProjectId}/${renderedFile.fileName}`;
    }
  }

  return null;
}

function buildMaterialGenerationAction(
  projectId: string,
  video?: AvatarExplainerVideo,
): BrowserAssistedMaterialGenerationAction | null {
  const materialGenerationReadiness = video?.renderPackage.materialGenerationReadiness ?? null;
  const materialRecoveryPlan = video?.renderPackage.materialRecoveryPlan ?? null;

  if (!materialGenerationReadiness || materialGenerationReadiness.readyForTemplateRendering) {
    return null;
  }

  if (!materialRecoveryPlan) {
    return null;
  }

  const pendingRecipeIds = materialRecoveryPlan.pendingRecipeIds;
  const recoveryReason =
    materialRecoveryPlan.staleAnalysisTraceCount > 0
      ? "已有素材图缺少或不匹配当前产品分析 trace，需要重新生成。"
      : materialRecoveryPlan.nextAction;

  return {
    actionId: "generate_video_ready_materials",
    label: "生成缺失素材图",
    materialImagesEndpoint: `/api/projects/${projectId}/material-images`,
    assetsPagePath: `/projects/${projectId}/assets`,
    method: "POST",
    payloadTemplate: {
      confirmCost: true,
      batch: true,
    },
    pendingRecipeIds,
    fallbackMaterialCount: materialGenerationReadiness.fallbackMaterialCount,
    staleAnalysisTraceCount: materialRecoveryPlan.staleAnalysisTraceCount,
    needsSourceImageCount: materialRecoveryPlan.needsSourceImageCount,
    recoveryReason,
    recoveryPlan: materialRecoveryPlan,
    recoveryItems: materialRecoveryPlan.recoveryItems,
    requiresCostConfirmation: true,
  };
}

function buildVideoRenderAction(projectId: string, video: AvatarExplainerVideo): BrowserAssistedVideoRenderAction {
  return {
    actionId: "render_video_for_platform_handoff",
    label: "生成 MP4 成片",
    renderEndpoint: `/api/projects/${projectId}/video-render`,
    previewPath: video.renderPackage.previewPath,
    method: "POST",
    payloadTemplate: {
      confirmRender: true,
    },
    requiresRenderConfirmation: true,
    expectedManifestKind: "video_render_artifact_manifest",
  };
}

function buildMediaReadinessGate(
  projectId: string,
  asset: AssetOutput,
  video?: AvatarExplainerVideo,
): BrowserAssistedMediaReadinessGate {
  if (!isVideoDistributionAsset(asset)) {
    return {
      mediaKind: "graphic",
      status: "ready",
      readyForPlatformHandoff: true,
      requirementLabel: "图文素材可直接带入平台发布页",
      previewPath: null,
      packageEndpoint: null,
      renderEndpoint: null,
      renderedAssetPath: null,
      sceneAssemblyCount: 0,
      sceneCount: 0,
      materialBindingCount: 0,
      materialReadyForTemplateRendering: true,
      materialGenerationReadiness: null,
      materialGenerationAction: null,
      videoRenderAction: null,
    };
  }

  const sceneAssemblyCount = video?.renderPackage.sceneAssemblyPlan.length ?? 0;
  const sceneCount = video?.scenes.length ?? 0;
  const materialBindingCount = video?.renderPackage.materialImageBindings.length ?? 0;
  const materialGenerationReadiness = video?.renderPackage.materialGenerationReadiness ?? null;
  const materialReadyForTemplateRendering = materialGenerationReadiness?.readyForTemplateRendering ?? false;
  const materialGenerationAction = buildMaterialGenerationAction(projectId, video);
  const videoRenderAction = video ? buildVideoRenderAction(projectId, video) : null;
  const renderedAssetPath = video ? findLatestCompatibleRenderedVideoAssetPath(projectId, video) : null;
  const sceneAssemblyComplete =
    !!video &&
    video.renderPackage.sceneAssemblyPlan.length === video.scenes.length &&
    video.renderPackage.compositionHtml.includes("sf-scene-proof");

  if (!sceneAssemblyComplete) {
    return {
      mediaKind: "video",
      status: "scene_assembly_incomplete",
      readyForPlatformHandoff: false,
      requirementLabel: "视频分镜装配未完成，先回到视频预览检查画面",
      previewPath: video?.renderPackage.previewPath ?? `/projects/${projectId}/video-preview`,
      packageEndpoint: `/api/projects/${projectId}/video-package`,
      renderEndpoint: `/api/projects/${projectId}/video-render`,
      renderedAssetPath: null,
      sceneAssemblyCount,
      sceneCount,
      materialBindingCount,
      materialReadyForTemplateRendering,
      materialGenerationReadiness,
      materialGenerationAction,
      videoRenderAction: null,
    };
  }

  if (!materialReadyForTemplateRendering) {
    return {
      mediaKind: "video",
      status: "material_generation_required",
      readyForPlatformHandoff: false,
      requirementLabel:
        materialGenerationReadiness?.nextAction ??
        "先生成或上传关键产品图，确保视频不再使用 demo fallback 素材，再重新生成 MP4 成片",
      previewPath: video.renderPackage.previewPath,
      packageEndpoint: `/api/projects/${projectId}/video-package`,
      renderEndpoint: `/api/projects/${projectId}/video-render`,
      renderedAssetPath: null,
      sceneAssemblyCount,
      sceneCount,
      materialBindingCount,
      materialReadyForTemplateRendering,
      materialGenerationReadiness,
      materialGenerationAction,
      videoRenderAction: null,
    };
  }

  if (!renderedAssetPath) {
    return {
      mediaKind: "video",
      status: "render_required",
      readyForPlatformHandoff: false,
      requirementLabel: "视频分镜已完成，仍需先生成 MP4 成片再上传平台",
      previewPath: video.renderPackage.previewPath,
      packageEndpoint: `/api/projects/${projectId}/video-package`,
      renderEndpoint: `/api/projects/${projectId}/video-render`,
      renderedAssetPath: null,
      sceneAssemblyCount,
      sceneCount,
      materialBindingCount,
      materialReadyForTemplateRendering,
      materialGenerationReadiness,
      materialGenerationAction,
      videoRenderAction,
    };
  }

  return {
    mediaKind: "video",
    status: "rendered",
    readyForPlatformHandoff: true,
    requirementLabel: "MP4 成片已生成，可进入平台发布页",
    previewPath: video.renderPackage.previewPath,
    packageEndpoint: `/api/projects/${projectId}/video-package`,
    renderEndpoint: `/api/projects/${projectId}/video-render`,
    renderedAssetPath,
    sceneAssemblyCount,
    sceneCount,
    materialBindingCount,
    materialReadyForTemplateRendering,
    materialGenerationReadiness,
    materialGenerationAction,
    videoRenderAction: null,
  };
}

function buildMediaChecklist(
  asset: Pick<AssetOutput, "targetChannel">,
  mediaReadinessGate: BrowserAssistedMediaReadinessGate,
) {
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  if (mediaReadinessGate.mediaKind === "video") {
    if (!mediaReadinessGate.materialReadyForTemplateRendering) {
      return [
        "先生成或上传关键产品图，再重新生成 MP4 成片",
        mediaReadinessGate.materialGenerationReadiness?.manifestCoverageLabel ?? "确认素材图不再使用 demo fallback",
        "复核画面是否匹配产品类型和爆款模板",
      ];
    }

    return [
      mediaReadinessGate.renderedAssetPath
        ? `上传 MP4 成片：${mediaReadinessGate.renderedAssetPath}`
        : "先在视频预览页生成 MP4 成片",
      "核对封面首帧",
      "确认口播字幕清晰",
    ];
  }

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return ["上传竖屏短视频成片", "核对封面首帧", "确认口播字幕清晰"];
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    return ["上传封面图", "上传正文配图或产品图", "核对图片顺序"];
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return ["上传视频号成片", "核对封面", "确认标题摘要"];
  }

  return ["上传当前素材包中的图片或视频", "核对标题和正文"];
}

function buildFieldMapping(asset: Pick<AssetOutput, "targetChannel">) {
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return {
      title: "作品标题",
      body: "作品描述",
      topics: "话题标签",
      media: "视频上传",
    };
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    return {
      title: "笔记标题",
      body: "笔记正文",
      topics: "话题",
      media: "图片/视频上传",
    };
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return {
      title: "视频标题",
      body: "视频描述",
      topics: "话题标签",
      media: "视频上传",
    };
  }

  return {
    title: "标题",
    body: "正文",
    topics: "标签",
    media: "媒体上传",
  };
}

function sanitizeFallbackDistributionText(value: string) {
  return value
    .replaceAll("真相模型", "产品信息")
    .replaceAll("冷启动分发资产包", "完整内容")
    .replaceAll("平台素材包", "可发布内容")
    .replaceAll("素材包", "内容")
    .replaceAll("起步包", "入门参考")
    .replaceAll("团队", "大家")
    .replaceAll("渠道原生的首发文案", "更像日常分享的内容")
    .replaceAll("关键输入", "关键信息")
    .replaceAll("首发真相层、输出对象和审核闸门", "真实体验、使用场景和注意事项")
    .replaceAll("当前草稿必须严格落在这个对比范围内：", "这次主要对比：")
    .trim();
}

function buildCustomerFacingDistributionDraftAsset(
  project: FirstSliceProject,
  asset: AssetOutput,
  derivedTruth: DerivedProductTruth,
): ChannelDraftAssetInput {
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    const douyinScript = buildDouyinViralScript(project.name, derivedTruth, asset);
    const tags = buildPlatformViralTags(derivedTruth);
    const sourceBackedClaimGuard = buildSourceBackedClaimGuard(derivedTruth);
    const isSoftwareTool = derivedTruth.productCategory === "软件工具";
    const rawProofLine =
      derivedTruth.proofPoints.find((line) => line !== derivedTruth.heroBenefit) ??
      derivedTruth.supportingBenefits[0] ??
      derivedTruth.heroBenefit;
    const proofLine = isSoftwareTool
      ? normalizeSoftwareCustomerFacingLine(
          rawProofLine,
          "它会把产品资料整理成小红书图文、抖音短视频和发布清单。",
        )
      : rawProofLine;
    const dailyUseLine =
      isSoftwareTool
        ? "我更想先看它能不能把图文、短视频和发布清单一次串起来。"
        : derivedTruth.productCategory === "护肤品"
        ? sanitizeUnsupportedClaim(
            "我最怕防晒厚、黏、泛白，这支先看上脸后的清爽感。",
            "我最怕上脸有负担，这支先看真实使用后的清爽感。",
            sourceBackedClaimGuard,
          )
        : "我更想先看它在真实场景里，能不能真的省一步。";

    return {
      title: douyinScript.headline,
      body: [
        douyinScript.hookLine,
        douyinScript.subtitle,
        dailyUseLine,
        `能打动我的点是：${proofLine}`,
        tags.slice(0, 4).join(" "),
      ],
      cta: douyinScript.cta,
      targetChannel: asset.targetChannel,
    };
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    const xiaohongshuCopy = buildXiaohongshuViralCopy(project.name, derivedTruth, asset);

    return {
      title: xiaohongshuCopy.title,
      body: [
        xiaohongshuCopy.openingLine,
        ...xiaohongshuCopy.body,
        xiaohongshuCopy.tags.join(" "),
      ],
      cta: xiaohongshuCopy.cta,
      targetChannel: asset.targetChannel,
    };
  }

  return {
    title: sanitizeFallbackDistributionText(asset.title),
    body: asset.body.map(sanitizeFallbackDistributionText).filter(Boolean),
    cta: sanitizeFallbackDistributionText(asset.cta),
    targetChannel: asset.targetChannel,
  };
}

function buildPlatformFillPayload(
  asset: ChannelDraftAssetInput,
  draftText: string,
  mediaReadinessGate: BrowserAssistedMediaReadinessGate,
): BrowserAssistedPlatformFillPayload {
  const bodyText = [...asset.body, asset.cta].filter(Boolean).join("\n\n");
  const topicTags = extractTopicTags(draftText);

  return {
    titleText: asset.title,
    bodyText,
    ctaText: asset.cta,
    topicTags,
    mediaChecklist: buildMediaChecklist(asset, mediaReadinessGate),
    fieldMapping: buildFieldMapping(asset),
  };
}

function buildPlatformAutomationPlan(
  asset: AssetOutput,
  publishUrl: string | null,
  platformFillPayload: BrowserAssistedPlatformFillPayload,
  mediaReadinessGate: BrowserAssistedMediaReadinessGate,
  acknowledgementEndpoint: string,
): BrowserAssistedPlatformAutomationPlan {
  const platformAdapter = resolvePlatformBrowserFillAdapter(asset.targetChannel);
  const topicValue = platformFillPayload.topicTags.join(" ");
  const mediaValue = mediaReadinessGate.renderedAssetPath ?? platformFillPayload.mediaChecklist.join(" / ");

  return {
    planVersion: 1,
    executorMode: "semi_automated_browser_handoff",
    channel: asset.targetChannel,
    publishUrl,
    platformAdapter,
    readyForAutoFill: mediaReadinessGate.readyForPlatformHandoff,
    blockedReason: mediaReadinessGate.readyForPlatformHandoff ? null : mediaReadinessGate.requirementLabel,
    fillActions: [
      {
        actionId: "fill-title",
        targetField: "title",
        platformFieldLabel: platformAdapter.fieldStrategies.title.platformFieldLabel,
        actionType: "paste_text",
        value: platformFillPayload.titleText,
        fieldStrategy: platformAdapter.fieldStrategies.title,
        source: "platformFillPayload",
        requiresHumanReview: false,
      },
      {
        actionId: "fill-body",
        targetField: "body",
        platformFieldLabel: platformAdapter.fieldStrategies.body.platformFieldLabel,
        actionType: "paste_text",
        value: platformFillPayload.bodyText,
        fieldStrategy: platformAdapter.fieldStrategies.body,
        source: "platformFillPayload",
        requiresHumanReview: false,
      },
      {
        actionId: "fill-topics",
        targetField: "topics",
        platformFieldLabel: platformAdapter.fieldStrategies.topics.platformFieldLabel,
        actionType: "paste_text",
        value: topicValue,
        fieldStrategy: platformAdapter.fieldStrategies.topics,
        source: "platformFillPayload",
        requiresHumanReview: false,
      },
      {
        actionId: "upload-media",
        targetField: "media",
        platformFieldLabel: platformAdapter.fieldStrategies.media.platformFieldLabel,
        actionType: "upload_media",
        value: mediaValue,
        fieldStrategy: platformAdapter.fieldStrategies.media,
        source: "mediaReadinessGate",
        requiresHumanReview: false,
      },
    ],
    confirmationBoundary: {
      requiredBeforeExternalSubmit: platformAdapter.submitBoundary.requiresHumanSubmit,
      acknowledgementEndpoint,
      storesCredentials: platformAdapter.submitBoundary.storesCredentials,
      humanInstruction: platformAdapter.submitBoundary.acknowledgementHint,
      submitButtonHints: platformAdapter.submitBoundary.submitButtonHints,
    },
  };
}

function buildBrowserSteps(
  asset: AssetOutput,
  publishUrl: string | null,
  mediaReadinessGate: BrowserAssistedMediaReadinessGate,
) {
  const readinessSteps =
    mediaReadinessGate.readyForPlatformHandoff || mediaReadinessGate.mediaKind === "graphic"
      ? []
      : [mediaReadinessGate.requirementLabel];

  return [
    ...readinessSteps,
    "先保存一条发布记录，作为后续平台回执的对应对象",
    publishUrl ? `打开发布页：${publishUrl}` : "打开目标平台发布页",
    "粘贴或上传本素材包中对应的标题、正文、图片或视频成片",
    `确认渠道为：${asset.targetChannel}`,
    "由用户在平台侧确认发布或提交审核",
    "复制平台返回的提交成功、审核编号或草稿确认文本",
    "把平台提交确认保存回当前素材包",
  ];
}

function buildSubmittedPayloadTemplate(asset: AssetOutput, publishUrl: string | null) {
  const note = `已将素材提交到 ${asset.targetChannel} 发布页，等待平台审核或发布结果。`;

  return {
    assetType: asset.assetType,
    eventType: "submitted" as const,
    note,
    publishReceipt: {
      channel: asset.targetChannel,
      externalUrl: publishUrl ?? "",
      outcomeSummary: note,
      scheduledAt: "",
      submissionReferenceId: "",
      externalAcknowledgement: null,
      channelOutcome: {
        status: "pending_review" as const,
        rejectionReason: "",
      },
      executionChecklist: {
        materialChecked: true,
        linkChecked: true,
        formatChecked: true,
        scheduleChecked: false,
      },
    },
  };
}

function buildRunbook(
  asset: AssetOutput,
  publishUrl: string | null,
  submittedEndpoint: string,
  submittedPayloadTemplate: BrowserAssistedDistributionTaskItem["submittedPayloadTemplate"],
  acknowledgementEndpoint: string,
  acknowledgementPayloadTemplate: BrowserAssistedDistributionTaskItem["acknowledgementPayloadTemplate"],
  platformFillPayload: BrowserAssistedPlatformFillPayload,
): BrowserAssistedDistributionRunbookStep[] {
  return [
    {
      stepId: "record_submitted",
      label: "保存发布记录",
      actionType: "api_post",
      endpoint: submittedEndpoint,
      payloadTemplate: submittedPayloadTemplate,
      requiresHumanConfirmation: false,
    },
    {
      stepId: "open_publish_page",
      label: `打开${asset.targetChannel}发布页`,
      actionType: "open_url",
      url: publishUrl,
      requiresHumanConfirmation: false,
    },
    {
      stepId: "fill_platform_material",
      label: "填入素材文案和媒体文件",
      actionType: "copy_or_upload",
      payloadTemplate: platformFillPayload,
      requiresHumanConfirmation: false,
    },
    {
      stepId: "confirm_on_platform",
      label: "用户在平台侧确认提交",
      actionType: "human_confirm",
      requiresHumanConfirmation: true,
    },
    {
      stepId: "write_acknowledgement",
      label: "写回平台提交确认",
      actionType: "api_post",
      endpoint: acknowledgementEndpoint,
      payloadTemplate: acknowledgementPayloadTemplate,
      requiresHumanConfirmation: false,
    },
  ];
}

function buildProductionPipeline(projectId: string, tasks: BrowserAssistedDistributionTaskItem[]): BrowserAssistedProductionPipeline {
  const videoTask = tasks.find((task) => task.mediaReadinessGate.mediaKind === "video") ?? null;
  const readyTask = tasks.find((task) => task.mediaReadinessGate.readyForPlatformHandoff) ?? null;
  const baseAction = {
    continueEndpoint: `/api/projects/${projectId}/production-pipeline/continue`,
    method: "POST" as const,
    payloadTemplate: {
      confirmContinue: true as const,
      stopBeforeExternalSubmit: true as const,
    },
  };

  if (videoTask?.mediaReadinessGate.status === "scene_assembly_incomplete") {
    return {
      pipelineKind: "product_materials_to_distribution",
      nextAction: "fix_scene_assembly",
      ...baseAction,
      currentStepLabel: "视频分镜待复核",
      primaryActionLabel: "去预览视频",
      explanation: "视频分镜还没有完整装配，先回到视频预览页确认画面结构，再继续生成素材和成片。",
      targetTaskId: videoTask.taskId,
      readyForDistribution: false,
      materialGenerationAction: null,
      videoRenderAction: null,
      executionBoundary: {
        willGenerateMaterials: false,
        willRenderVideo: false,
        willRecordSubmittedBeforeExternalHandoff: false,
        willClickExternalSubmit: false,
        storesCredentials: false,
      },
    };
  }

  if (videoTask?.mediaReadinessGate.materialGenerationAction) {
    return {
      pipelineKind: "product_materials_to_distribution",
      nextAction: "generate_materials",
      ...baseAction,
      currentStepLabel: "素材图待补齐",
      primaryActionLabel: "继续生成可分发视频",
      explanation: "先按当前产品类型生成缺失素材图；素材齐后再进入 MP4 成片渲染和平台分发确认。",
      targetTaskId: videoTask.taskId,
      readyForDistribution: false,
      materialGenerationAction: videoTask.mediaReadinessGate.materialGenerationAction,
      videoRenderAction: null,
      executionBoundary: {
        willGenerateMaterials: true,
        willRenderVideo: true,
        willRecordSubmittedBeforeExternalHandoff: false,
        willClickExternalSubmit: false,
        storesCredentials: false,
      },
    };
  }

  if (videoTask?.mediaReadinessGate.videoRenderAction) {
    return {
      pipelineKind: "product_materials_to_distribution",
      nextAction: "render_video",
      ...baseAction,
      currentStepLabel: "MP4 成片待生成",
      primaryActionLabel: "生成 MP4 成片",
      explanation: "素材图已经齐，可以渲染带 manifest 的 MP4 成片，然后再进入平台分发确认。",
      targetTaskId: videoTask.taskId,
      readyForDistribution: false,
      materialGenerationAction: null,
      videoRenderAction: videoTask.mediaReadinessGate.videoRenderAction,
      executionBoundary: {
        willGenerateMaterials: false,
        willRenderVideo: true,
        willRecordSubmittedBeforeExternalHandoff: false,
        willClickExternalSubmit: false,
        storesCredentials: false,
      },
    };
  }

  return {
    pipelineKind: "product_materials_to_distribution",
    nextAction: "start_distribution",
    ...baseAction,
    currentStepLabel: readyTask ? "可进入平台分发" : "等待可分发素材",
    primaryActionLabel: readyTask ? "开始辅助发布" : "查看分发任务",
    explanation: readyTask
      ? "平台素材和成片已经准备好，可以先保存发布记录，再打开平台发布页；外部提交仍需要用户或授权执行器确认。"
      : "还没有可分发任务，请先确认产品资料、素材图和视频预览是否完整。",
    targetTaskId: readyTask?.taskId ?? null,
    readyForDistribution: Boolean(readyTask),
    materialGenerationAction: null,
    videoRenderAction: null,
    executionBoundary: {
      willGenerateMaterials: false,
      willRenderVideo: false,
      willRecordSubmittedBeforeExternalHandoff: Boolean(readyTask),
      willClickExternalSubmit: false,
      storesCredentials: false,
    },
  };
}

export function buildBrowserAssistedDistributionTask(
  project: FirstSliceProject,
  options: BrowserAssistedDistributionTaskOptions = {},
): BrowserAssistedDistributionTask {
  const latestSubmittedEventIdByAssetType = getLatestSubmittedEventIdByAssetType(project.feedbackEvents);
  const derivedTruth = deriveProductTruth(project);
  const tasks = project.assetOutputs.map<BrowserAssistedDistributionTaskItem>((asset) => {
    const distributionAsset = buildCustomerFacingDistributionDraftAsset(project, asset, derivedTruth);
    const draftAction = getChannelDraftAction(distributionAsset);
    const mediaReadinessGate = buildMediaReadinessGate(project.id, asset, options.avatarExplainerVideo);
    const platformFillPayload = buildPlatformFillPayload(distributionAsset, draftAction.draftText, mediaReadinessGate);
    const submittedEndpoint = `/api/projects/${project.id}/feedback`;
    const executeEndpoint = `/api/projects/${project.id}/distribution-assistant/execute`;
    const browserFillSessionEndpoint = `/api/projects/${project.id}/distribution-assistant/browser-fill-session`;
    const acknowledgementEndpoint = `/api/projects/${project.id}/feedback/acknowledgement`;
    const automationPlan = buildPlatformAutomationPlan(
      asset,
      draftAction.openUrl,
      platformFillPayload,
      mediaReadinessGate,
      acknowledgementEndpoint,
    );
    const submittedPayloadTemplate = buildSubmittedPayloadTemplate(asset, draftAction.openUrl);
    const acknowledgementPayloadTemplate = {
      assetType: asset.assetType,
      channel: asset.targetChannel,
      receiptText: "<paste platform confirmation text here>",
      submissionReferenceId:
        latestSubmittedEventIdByAssetType.get(asset.assetType) ?? "<submitted event id from record_submitted>",
    };

    return {
      taskId: `${project.id}:${asset.assetType}:${asset.targetChannel}`,
      assetType: asset.assetType,
      channel: asset.targetChannel,
      publishUrl: draftAction.openUrl,
      openLabel: draftAction.openLabel,
      draftText: draftAction.draftText,
      mediaReadinessGate,
      executeEndpoint,
      browserFillSessionEndpoint,
      platformFillPayload,
      automationPlan,
      submittedEndpoint,
      submittedPayloadTemplate,
      browserSteps: buildBrowserSteps(asset, draftAction.openUrl, mediaReadinessGate),
      runbook: buildRunbook(
        asset,
        draftAction.openUrl,
        submittedEndpoint,
        submittedPayloadTemplate,
        acknowledgementEndpoint,
        acknowledgementPayloadTemplate,
        platformFillPayload,
      ),
      acknowledgementEndpoint,
      acknowledgementPayloadTemplate,
      acknowledgementExamples: buildAcknowledgementExamples(asset.targetChannel),
      writebackActions: getFeedbackWritebackActions(
        project.id,
        asset.assetType,
        latestSubmittedEventIdByAssetType.get(asset.assetType) ?? null,
        `/projects/${project.id}/export`,
      ),
    };
  });

  return {
    taskVersion: 1,
    mode: "assisted_browser_publish",
    projectId: project.id,
    projectName: project.name,
    generatedAt: new Date().toISOString(),
    requiresHumanConfirmation: true,
    storesCredentials: false,
    safetyNotes: [
      "任务包只包含素材、发布入口和回写地址，不保存平台账号、密码或登录态。",
      "平台侧最终提交必须由用户或已授权的浏览器执行器确认。",
      "提交确认继续通过现有反馈事件和平台回执字段写回项目。",
    ],
    productionPipeline: buildProductionPipeline(project.id, tasks),
    tasks,
  };
}
