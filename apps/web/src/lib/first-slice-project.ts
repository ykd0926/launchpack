import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  buildChinaLast30DaysPersonReport,
  buildCommentFocusRadar,
  buildHumanReadableSignalBrief,
  reviewAccountCandidate,
  type AccountReviewStatus,
  type SignalResearchRun,
} from "./personal-signal-research";

import { buildAvatarExplainerVideo } from "./avatar-explainer-video";
import { buildBrowserAssistedDistributionTask } from "./browser-assisted-distribution-task";
import { getChannelDraftAction } from "./channel-draft-action";
import {
  buildChinaCreativeAuthorizedExportSummary,
  type ChinaCreativeAnalysisResult,
  type ChinaCreativeCandidateCase,
} from "./china-creative-collector";
import type { ChinaCreativePlatform } from "./china-creative-intelligence";
import { deriveProductTruth } from "./derived-product-truth";
import { getFeedbackWritebackActions } from "./feedback-writeback-action";
import { buildLaunchDistributionCompilationPlan } from "./launch-distribution-compilation-plan";
import type { ProductCreativeType } from "./product-creative-router";

export type SourceType =
  | "website"
  | "readme"
  | "markdown"
  | "image"
  | "founder_note"
  | "competitor_page";

export type ClaimStatus = "draft" | "weak" | "reviewed" | "approved";
export type EvidenceType =
  | "feature"
  | "metric"
  | "testimonial"
  | "screenshot"
  | "comparison";
export type EvidenceStrength = "low" | "medium" | "high";
export type AssetType = "demo_post" | "free_asset_post" | "comparison_post" | "faq_page";
export type ReviewIssueType =
  | "missing_evidence"
  | "missing_field"
  | "claim_conflict"
  | "weak_cta"
  | "screenshot_gap"
  | "unsupported_comparison";
export type ReviewSeverity = "low" | "medium" | "high" | "blocker";
export type FeedbackEventType = "edited" | "exported" | "submitted" | "published" | "rejected";
export type ExportFormat = "markdown" | "json" | "copy_blocks";
export type ExportBundleState = "draft" | "final";
export type TruthModelStatus = "draft" | "reviewed" | "approved";
export type StageStatus = "Ready" | "Warning" | "Blocked";
export type ReviewIssueResolutionStatus = "open" | "resolved";
export type SourceImportTarget = "website" | "readme" | "comparison";
export type SourceImportMode = "url" | "file";

const productCreativeTypes: ProductCreativeType[] = [
  "skincare_beauty",
  "software_tool",
  "food_beverage",
  "fashion_lifestyle",
  "home_lifestyle",
  "knowledge_service",
  "generic_product",
];

export interface ProjectCreativeRouteOverride {
  productType: ProductCreativeType;
  source: "ai_confirmed" | "manual_override";
  reason: string;
  confirmedAt: string;
}

export interface SourceItem {
  id: string;
  sourceType: SourceType;
  title: string;
  summary: string;
  extractionStatus: "done";
  sourceUrl?: string;
  filePath?: string;
}

export interface StageSummary {
  id: string;
  label: string;
  status: StageStatus;
  note: string;
}

export interface AudienceProfile {
  id: string;
  name: string;
  jobToBeDone: string;
  painPoints: string[];
  objections: string[];
}

export interface Claim {
  id: string;
  statement: string;
  claimStatus: ClaimStatus;
  confidenceScore: number;
  audienceProfileId: string;
  sourceSummary: string;
  evidenceIds: string[];
}

export interface Evidence {
  id: string;
  evidenceType: EvidenceType;
  strength: EvidenceStrength;
  sourceItemId: string;
  quoteText: string;
}

export interface CompetitorAnchor {
  id: string;
  name: string;
  sourceUrl: string;
  note: string;
}

export interface AssetOutput {
  id: string;
  assetType: AssetType;
  targetChannel: string;
  title: string;
  body: string[];
  cta: string;
  reviewStatus: "pending" | "issue" | "approved";
  sourceClaimIds: string[];
}

export interface AssetAdjustment {
  assetId: string;
  reviewStatus: AssetOutput["reviewStatus"];
  title: string;
  body: string[];
  cta: string;
  note: string;
  updatedAt: string;
  issueReviewReceipts: AssetIssueReviewReceipt[];
}

export interface AssetIssueReviewReceipt {
  issueId: string;
  resolutionStatus: ReviewIssueResolutionStatus;
  confirmedAt: string;
}

export interface ReviewIssue {
  id: string;
  issueType: ReviewIssueType;
  severity: ReviewSeverity;
  relatedAssetType?: AssetType;
  relatedClaimId?: string;
  message: string;
  fixSuggestion: string;
  resolutionStatus: ReviewIssueResolutionStatus;
  resolutionNote?: string;
  resolvedAt?: string;
}

export interface ReviewIssueDecision {
  issueId: string;
  note: string;
  resolvedAt: string;
}

export interface FeedbackExecutionChecklist {
  materialChecked: boolean;
  linkChecked: boolean;
  formatChecked: boolean;
  scheduleChecked: boolean;
}

export type FeedbackChannelOutcomeStatus = "pending_review" | "approved" | "rejected" | "published";

export interface FeedbackChannelOutcome {
  status: FeedbackChannelOutcomeStatus;
  rejectionReason: string;
}

export interface FeedbackExternalAcknowledgement {
  receiptId: string;
  receiptLabel: string;
  acknowledgedAt: string;
}

export interface FeedbackPublishReceipt {
  channel: string;
  externalUrl: string;
  outcomeSummary: string;
  scheduledAt: string;
  submissionReferenceId?: string;
  externalAcknowledgement?: FeedbackExternalAcknowledgement | null;
  executionChecklist?: FeedbackExecutionChecklist | null;
  channelOutcome?: FeedbackChannelOutcome | null;
}

export interface FeedbackEvent {
  id: string;
  assetType: AssetType;
  eventType: FeedbackEventType;
  note: string;
  createdAt: string;
  publishReceipt?: FeedbackPublishReceipt | null;
}

export interface ReviewHandoffEchoSummarySnapshot {
  total: number;
  current: number;
  stale: number;
  missing: number;
}

export interface ReviewHandoffGroupSnapshot {
  issueCount: number;
  issuesWithImpactedAssets: number;
  attentionIssueCount: number;
  recommendationEchoes: ReviewHandoffEchoSummarySnapshot;
}

export interface ReviewHandoffIssueSnapshot {
  issueId: string;
  issueType: ReviewIssueType;
  severity: ReviewSeverity;
  resolutionStatus: ReviewIssueResolutionStatus;
  message: string;
  impactedAssetCount: number;
  recommendationEchoes: ReviewHandoffEchoSummarySnapshot;
  assetFollowUpTarget: {
    assetId: string;
    assetType: AssetType;
    href: string;
    ctaLabel: string;
    hint: string;
  } | null;
}

export interface ReviewHandoffSnapshot {
  open: ReviewHandoffGroupSnapshot;
  resolved: ReviewHandoffGroupSnapshot;
  outstandingRecommendationCount: number;
  attentionIssueCount: number;
  followUpIssues: ReviewHandoffIssueSnapshot[];
}

export interface ExportAction {
  id: string;
  format: ExportFormat;
  note: string;
  bundleState: ExportBundleState;
  blockingIssueCount: number;
  reviewHandoffSnapshot: ReviewHandoffSnapshot | null;
  createdAt: string;
}

export interface SourceImportDraft {
  target: SourceImportTarget;
  mode: SourceImportMode;
  sourceType?: SourceType;
  title: string;
  summary: string;
  url: string;
  filePath?: string;
  sourceLabel: string;
  createdAt: string;
}

export interface ChinaCreativeImportRecord {
  id: string;
  sourceType: "authorized_export";
  sourceLabel: string;
  importedAt: string;
  rowCount: number;
  platforms: ChinaCreativePlatform[];
  topSignals: string[];
  policySummary: string;
  candidateCases: ChinaCreativeCandidateCase[];
  analysisResults: ChinaCreativeAnalysisResult[];
}

export interface CreateFeedbackEventInput {
  assetType: AssetType;
  eventType: FeedbackEventType;
  note: string;
  publishReceipt?: FeedbackPublishReceipt | null;
}

export interface CreateExportActionInput {
  format: ExportFormat;
  note: string;
}

export interface UpdateAssetAdjustmentInput {
  assetId: string;
  reviewStatus: AssetOutput["reviewStatus"];
  title: string;
  body: string[];
  cta: string;
  note: string;
  reset: boolean;
  focusedIssueId?: string;
}

export interface UpdateReviewIssueDecisionInput {
  issueId: string;
  resolved: boolean;
  note: string;
}

export interface SaveSourceImportDraftInput {
  target: SourceImportTarget;
  mode: SourceImportMode;
  sourceType?: SourceType;
  title: string;
  summary: string;
  url: string;
  filePath?: string;
  sourceLabel: string;
}

export interface FirstSliceProject {
  id: string;
  name: string;
  tagline: string;
  fixedObject: string;
  primaryCta: string;
  channels: string[];
  truthModelStatus: TruthModelStatus;
  screenshotCandidates: string[];
  exportFormats: ExportFormat[];
  sources: SourceItem[];
  stages: StageSummary[];
  audienceProfiles: AudienceProfile[];
  claims: Claim[];
  evidences: Evidence[];
  competitorAnchors: CompetitorAnchor[];
  assetOutputs: AssetOutput[];
  assetAdjustments: AssetAdjustment[];
  outputs: AssetOutput[];
  reviewIssues: ReviewIssue[];
  reviewIssueDecisions: ReviewIssueDecision[];
  creativeRouteOverride: ProjectCreativeRouteOverride | null;
  sourceImportDrafts: SourceImportDraft[];
  creativeImports: ChinaCreativeImportRecord[];
  feedbackEvents: FeedbackEvent[];
  exportActions: ExportAction[];
  personalSignalResearchRuns: SignalResearchRun[];
}

export interface SaveChinaCreativeAuthorizedExportInput {
  rawExportText: string;
  sourceLabel: string;
}

export interface CreateProjectInput {
  name: string;
  tagline: string;
  primaryCta: string;
  channels: string[];
  audienceName: string;
  coreJob: string;
  painPoints: string[];
  objections: string[];
  websiteSummary: string;
  readmeSummary: string;
  founderNote: string;
  comparisonName: string;
  comparisonSummary: string;
  screenshotCandidate: string;
  manualClaims: string[];
}

export interface TruthModelClaimInput {
  id: string;
  statement: string;
  claimStatus: ClaimStatus;
  confidenceScore: number;
}

export interface UpdateTruthModelInput {
  primaryCta: string;
  truthModelStatus: TruthModelStatus;
  audienceName: string;
  jobToBeDone: string;
  painPoints: string[];
  objections: string[];
  screenshotCandidates: string[];
  comparisonName: string;
  comparisonNote: string;
  claims: TruthModelClaimInput[];
}

export interface UpdateProjectSourcesInput {
  websiteUrl: string;
  websiteSummary: string;
  readmeUrl: string;
  readmeSummary: string;
  founderNote: string;
  comparisonName: string;
  comparisonUrl: string;
  comparisonSummary: string;
  screenshotCandidates: string[];
}

const sourceItems: SourceItem[] = [
  {
    id: "source_website_1",
    sourceType: "website",
    title: "官网摘要",
    summary:
      "AI 冷启动分发资产编译器围绕 product materials → truth model → launch distribution pack 的链路，把产品材料转成可发布的多渠道素材版本。",
    extractionStatus: "done",
    sourceUrl: "https://example.com/ai-cold-start-distribution-compiler",
  },
  {
    id: "source_readme_1",
    sourceType: "readme",
    title: "说明文档摘要",
    summary:
      "系统聚焦于产品材料治理，不是通用 AI 写稿工具，核心输出包含真相模型、Demo 对比内容、免费资产和对比替代内容。",
    extractionStatus: "done",
  },
  {
    id: "source_image_1",
    sourceType: "image",
    title: "产品截图候选",
    summary: "欢迎页、真相模型页面、素材编译结果页、浏览器分发状态页可作为素材底图。",
    extractionStatus: "done",
    filePath: "fixtures/bugreplay-product-shots.png",
  },
  {
    id: "source_founder_1",
    sourceType: "founder_note",
    title: "创始人备注",
    summary:
      "我们要把用户材料从“口头描述”变成“可复现可发布”的结构化对象，避免团队在素材、证据与发布反馈之间反复拉扯。",
    extractionStatus: "done",
  },
  {
    id: "source_competitor_1",
    sourceType: "competitor_page",
    title: "手工发布流程对标",
    summary: "现有手工方式常见问题是材料分散、文案反复改写、渠道语气不一致、发布后难追溯结果。",
    extractionStatus: "done",
    sourceUrl: "https://example.com/manual-launch-pack",
  },
];

const assetOutputs: AssetOutput[] = [
  {
    id: "asset_demo_1",
    assetType: "demo_post",
    targetChannel: "抖音",
    title: "从散乱材料到可直接发布的首发资产包：BugReplay 样例。",
    body: [
      "很多团队仍用一堆截图、文档和口头描述串起发散流程。",
      "AI 冷启动分发资产编译器先抽取可验证的材料，再输出固定结构：demo、免费资产、对比帖。",
      "用同一份真相模型驱动 3 个以上渠道版本，减少“今天发一版、明天重写一版”的浪费。",
    ],
    cta: "先看演示",
    reviewStatus: "issue",
    sourceClaimIds: ["claim_1", "claim_2", "claim_3"],
  },
  {
    id: "asset_free_1",
    assetType: "free_asset_post",
    targetChannel: "小红书",
    title: "免费领取：先做这份首发材料清单。",
    body: [
      "你不需要先写会发文的人设文案，先把：官网卖点、README、反馈案例、截图素材全部统一。",
      "我们会输出可直接套用的起步包结构，包含开场钩子、核心结果和 CTA。",
      "把这份结构贴进你当前流程，就能快速启动第一轮发布。",
    ],
    cta: "立即体验",
    reviewStatus: "approved",
    sourceClaimIds: ["claim_1", "claim_2"],
  },
  {
    id: "asset_comparison_1",
    assetType: "comparison_post",
    targetChannel: "抖音",
    title: "手工发布 vs 资产编译器：哪里更容易出内容？",
    body: [
      "手工发布经常因为‘平台文案语气 + 素材证据 + 节奏节拍’不一致而拖慢效率。",
      "AI 编译器把真相模型、素材策略和发布闭环绑定在同一对象里，减少返工。",
      "对比内容只基于可验证输入展开，避免过度承诺和不一致表达。",
    ],
    cta: "查看对比",
    reviewStatus: "issue",
    sourceClaimIds: ["claim_1", "claim_2"],
  },
  {
    id: "asset_faq_1",
    assetType: "faq_page",
    targetChannel: "官网",
    title: "AI 冷启动分发资产编译器常见问题。",
    body: [
      "Q1. 它是写文案工具吗？不是，是把输入材料先转成可发布资产包。",
      "Q2. 能支持哪些输出？支持 demo、免费资产、对比帖和 FAQ 四类最小对象。",
      "Q3. 缺少证据怎么办？真相模型会标记弱 claim，阻止带着风险发包。",
    ],
    cta: "立即体验",
    reviewStatus: "issue",
    sourceClaimIds: ["claim_1", "claim_2", "claim_3"],
  },
];

export const firstSliceProject: FirstSliceProject = {
  id: "bugreplay",
  name: "AI 冷启动分发资产编译器（BugReplay）",
  tagline: "从产品材料到多渠道发布资产，一套链路一起产出。",
  fixedObject: "冷启动分发资产包",
  primaryCta: "开始试用",
  channels: ["抖音", "小红书"],
  truthModelStatus: "reviewed",
  screenshotCandidates: ["欢迎页截图", "真相模型页", "素材编译页", "发布记录页"],
  exportFormats: ["markdown", "json", "copy_blocks"],
  sources: sourceItems,
  stages: [
    {
      id: "ingest",
      label: "导入",
      status: "Ready",
      note: "5 条样例来源已写入，覆盖官网、文档、截图和竞品基准。",
    },
    {
      id: "truth-model",
      label: "真相模型",
      status: "Ready",
      note: "3 条主 claim 已同步 review 链路，支持继续补强证据。",
    },
    {
      id: "compile",
      label: "编译",
      status: "Ready",
      note: "已完成第一版输出对象（demo、免费资产、对比帖、FAQ）的固定编排。",
    },
    {
      id: "review",
      label: "审核",
      status: "Warning",
      note: "部分 claim 仍缺可追溯的持续发布回流样本，需继续补齐反馈。",
    },
    {
      id: "export",
      label: "导出",
      status: "Blocked",
      note: "高严重度 issue 未清空前，最终导出仍在拦截。",
    },
  ],
  audienceProfiles: [
    {
      id: "aud_1",
      name: "前端团队与产品冷启动团队",
      jobToBeDone: "更快拿到可发布且一致的首发素材",
      painPoints: [
        "材料分散，口述信息难复用",
        "渠道文案风格差异大，重复整理",
        "发布后难追踪内容效果与投放反馈",
      ],
      objections: ["导出的内容会不会太空", "能否保留真实证据", "能否把发布结果回填回项目？"],
    },
  ],
  claims: [
    {
      id: "claim_1",
      statement: "AI 冷启动分发资产编译器把原始材料整理为结构化真相模型",
      claimStatus: "reviewed",
      confidenceScore: 0.9,
      audienceProfileId: "aud_1",
      sourceSummary: "官网摘要 + 说明文档摘要",
      evidenceIds: ["ev_website_1", "ev_screenshot_1"],
    },
    {
      id: "claim_2",
      statement: "系统可输出可直接发布的 demo、免费资产与对比素材版本",
      claimStatus: "reviewed",
      confidenceScore: 0.85,
      audienceProfileId: "aud_1",
      sourceSummary: "产品文档 + 创始人说明",
      evidenceIds: ["ev_readme_1", "ev_founder_1"],
    },
    {
      id: "claim_3",
      statement: "内置 review 规则能提前阻断弱证据内容发布",
      claimStatus: "weak",
      confidenceScore: 0.52,
      audienceProfileId: "aud_1",
      sourceSummary: "创始人备注与模拟发布反馈",
      evidenceIds: ["ev_founder_1"],
    },
  ],
  evidences: [
    {
      id: "ev_website_1",
      evidenceType: "feature",
      strength: "high",
      sourceItemId: "source_website_1",
      quoteText:
        "官网说明强调 product materials → truth model → launch distribution pack 的固定链路，并且强调证据优先。",
    },
    {
      id: "ev_readme_1",
      evidenceType: "feature",
      strength: "high",
      sourceItemId: "source_readme_1",
      quoteText:
        "说明文档将“产品不是通用写作工具”作为边界，并保留了固定输出对象定义与审核门槛。",
    },
    {
      id: "ev_screenshot_1",
      evidenceType: "screenshot",
      strength: "medium",
      sourceItemId: "source_image_1",
      quoteText: "欢迎页、模型页、编译页三张截图用于展示结构化流程。",
    },
    {
      id: "ev_founder_1",
      evidenceType: "testimonial",
      strength: "low",
      sourceItemId: "source_founder_1",
      quoteText: "创始人说明：目标是让“材料治理、版本一致、发布反馈”变成同一条链。",
    },
    {
      id: "ev_comparison_1",
      evidenceType: "comparison",
      strength: "medium",
      sourceItemId: "source_competitor_1",
      quoteText: "手工流程对标说明：材料散乱会导致重复沟通、发稿风格不一致、跟踪链路中断。",
    },
  ],
  competitorAnchors: [
    {
      id: "comp_1",
      name: "手工发包流程",
      sourceUrl: "https://example.com/manual-launch-pack",
      note: "常见损耗：材料分散、文案反复修改、发布后追踪样本丢失。",
    },
  ],
  assetOutputs,
  assetAdjustments: [],
  outputs: assetOutputs,
  reviewIssues: [
    {
      id: "bugreplay__missing_evidence__demo_post__claim_3",
      issueType: "missing_evidence",
      severity: "high",
      relatedAssetType: "demo_post",
      relatedClaimId: "claim_3",
      message: "“内置 review 规则能提前阻断弱证据内容发布”缺少稳定发布回流样例。",
      fixSuggestion: "在补进已验证发布回流记录前，维持该 claim 为弱状态并增加发布结果证据。",
      resolutionStatus: "open",
    },
    {
      id: "bugreplay__screenshot_gap__demo_post__project",
      issueType: "screenshot_gap",
      severity: "medium",
      relatedAssetType: "demo_post",
      message: "涉及发布闭环和平台分发效果的描述必须回指可追溯的截图/事件记录。",
      fixSuggestion: "先把发布记录、回流状态作为基础证据后再提升 claim 强度。",
      resolutionStatus: "open",
    },
    {
      id: "bugreplay__unsupported_comparison__comparison_post__project",
      issueType: "unsupported_comparison",
      severity: "medium",
      relatedAssetType: "comparison_post",
      message: "对比类 claim 目前基准只覆盖手工发布流程，暂不建议扩展为行业级结论。",
      fixSuggestion: "在补充更多真实竞品样本前，不要把结论扩大到行业通用。",
      resolutionStatus: "open",
    },
  ],
  reviewIssueDecisions: [],
  sourceImportDrafts: [],
  creativeImports: [],
  feedbackEvents: [
    {
      id: "feedback_1",
      assetType: "free_asset_post",
      eventType: "edited",
      note: "将 FAQ 标题改成强调“不是通用写作工具”，并强化真实对象边界。",
      createdAt: "2026-06-02T09:20:00.000Z",
    },
    {
      id: "feedback_2",
      assetType: "free_asset_post",
      eventType: "exported",
      note: "导出首发预览内容，生成抖音脚本与小红书图文复制块。",
      createdAt: "2026-06-02T10:05:00.000Z",
    },
    {
      id: "feedback_3",
      assetType: "demo_post",
      eventType: "published",
      note: "删掉一句未支撑的内容承诺后，演示帖已完成一次可复用发布尝试。",
      createdAt: "2026-06-02T11:10:00.000Z",
    },
    {
      id: "feedback_4",
      assetType: "comparison_post",
      eventType: "rejected",
      note: "在补齐更多竞品对比 evidence 前，该对比帖先暂缓发布。",
      createdAt: "2026-06-02T11:40:00.000Z",
    },
  ],
  exportActions: [],
  personalSignalResearchRuns: [],
  creativeRouteOverride: {
    productType: "software_tool",
    source: "ai_confirmed",
    reason: "种子样例用于验证软件工具类产品编译路径，避免非电商路径误用。",
    confirmedAt: "2026-06-02T00:00:00.000Z",
  },
} as const;

function getProjectsFilePath() {
  const appLocalPath = path.join(process.cwd(), "data", "projects.json");

  if (existsSync(path.join(process.cwd(), "src"))) {
    return appLocalPath;
  }

  return path.join(process.cwd(), "apps", "web", "data", "projects.json");
}

function ensureProjectsFile() {
  const filePath = getProjectsFilePath();

  mkdirSync(path.dirname(filePath), { recursive: true });

  if (!existsSync(filePath)) {
    writeFileSync(filePath, "[]\n", "utf8");
  }

  return filePath;
}

function dedupeProjects(projects: FirstSliceProject[]) {
  return projects.filter(
    (project, index, currentProjects) =>
      currentProjects.findIndex((candidate) => candidate.id === project.id) === index,
  );
}

const bugReplayLegacyFixtureSignals =
  /\u9632\u6606|\u62d4\u819d|\u5e7d\u6d3b|\u62d2\u65bd|sunscreen|spf|uv|spf50/i;

function isBugReplaySunscreenLegacyFixture(project: FirstSliceProject) {
  if (project.id !== firstSliceProject.id) {
    return false;
  }

  const searchable = `${project.name} ${project.tagline} ${project.sources
    .map((source) => `${source.title} ${source.summary}`)
    .join(" ")}`;

  return bugReplayLegacyFixtureSignals.test(searchable);
}

function reconcileBugReplaySeedProject(project: FirstSliceProject) {
  if (project.id !== firstSliceProject.id) {
    return project;
  }

  if (!isBugReplaySunscreenLegacyFixture(project)) {
    if (project.creativeRouteOverride?.productType === "software_tool") {
      return project;
    }

    return {
      ...project,
      creativeRouteOverride: firstSliceProject.creativeRouteOverride,
    };
  }

  return {
    ...firstSliceProject,
    stages: project.stages,
    feedbackEvents: project.feedbackEvents,
    reviewIssueDecisions: project.reviewIssueDecisions,
    sourceImportDrafts: project.sourceImportDrafts,
    creativeImports: project.creativeImports,
    exportActions: project.exportActions,
    personalSignalResearchRuns: project.personalSignalResearchRuns ?? [],
    creativeRouteOverride: firstSliceProject.creativeRouteOverride,
  };
}

function ensureSeedProject(projects: FirstSliceProject[]) {
  const dedupedProjects = dedupeProjects(projects).map((project) =>
    synchronizeProject(reconcileBugReplaySeedProject(project)),
  );

  if (dedupedProjects.some((project) => project.id === firstSliceProject.id)) {
    return dedupedProjects;
  }

  return [synchronizeProject(firstSliceProject), ...dedupedProjects];
}

function writeProjects(projects: FirstSliceProject[]) {
  const filePath = ensureProjectsFile();
  const normalizedProjects = ensureSeedProject(projects);

  writeFileSync(filePath, `${JSON.stringify(normalizedProjects, null, 2)}\n`, "utf8");

  return normalizedProjects;
}

function readProjects(): FirstSliceProject[] {
  const filePath = ensureProjectsFile();

  try {
    const raw = readFileSync(filePath, "utf8").trim();
    const parsed = raw.length > 0 ? (JSON.parse(raw) as FirstSliceProject[]) : [];
    const normalizedProjects = ensureSeedProject(Array.isArray(parsed) ? parsed : []);

    if (JSON.stringify(normalizedProjects) !== JSON.stringify(Array.isArray(parsed) ? parsed : [])) {
      writeProjects(normalizedProjects);
    }

    return normalizedProjects;
  } catch {
    return writeProjects([firstSliceProject]);
  }
}

function slugifyProjectName(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized.length > 0 ? normalized : "project";
}

function normalizeList(items: string[], fallback: string[]) {
  const normalized = items.map((item) => item.trim()).filter(Boolean);

  return normalized.length > 0 ? normalized : fallback;
}

function buildProjectId(name: string, currentProjects: FirstSliceProject[]) {
  const baseId = slugifyProjectName(name);

  if (!currentProjects.some((project) => project.id === baseId)) {
    return baseId;
  }

  let counter = 2;

  while (currentProjects.some((project) => project.id === `${baseId}-${counter}`)) {
    counter += 1;
  }

  return `${baseId}-${counter}`;
}

function buildSourceId(projectId: string, suffix: string) {
  return `${projectId}_source_${suffix}`;
}

function buildEvidenceId(projectId: string, suffix: string) {
  return `${projectId}_evidence_${suffix}`;
}

function buildClaimId(projectId: string, index: number) {
  return `${projectId}_claim_${index + 1}`;
}

function buildIssueId(
  projectId: string,
  issueType: ReviewIssueType,
  relatedAssetType?: AssetType,
  relatedClaimId?: string,
) {
  return [projectId, issueType, relatedAssetType ?? "project", relatedClaimId ?? "project"].join(
    "__",
  );
}

function buildAssetId(projectId: string, suffix: string) {
  return `${projectId}_asset_${suffix}`;
}

function buildFeedbackId(projectId: string) {
  return `${projectId}_feedback_${Date.now()}`;
}

function buildExportActionId(projectId: string) {
  return `${projectId}_export_${Date.now()}`;
}

function buildCreativeImportId(projectId: string) {
  return `${projectId}_creative_import_${Date.now()}`;
}

function isSourceImportTarget(value: unknown): value is SourceImportTarget {
  return value === "website" || value === "readme" || value === "comparison";
}

function isSourceImportMode(value: unknown): value is SourceImportMode {
  return value === "url" || value === "file";
}

function isSourceType(value: unknown): value is SourceType {
  return (
    value === "website" ||
    value === "readme" ||
    value === "markdown" ||
    value === "image" ||
    value === "founder_note" ||
    value === "competitor_page"
  );
}

function isAssetReviewStatus(value: unknown): value is AssetOutput["reviewStatus"] {
  return value === "pending" || value === "issue" || value === "approved";
}

function isReviewIssueType(value: unknown): value is ReviewIssueType {
  return (
    value === "missing_evidence" ||
    value === "missing_field" ||
    value === "claim_conflict" ||
    value === "weak_cta" ||
    value === "screenshot_gap" ||
    value === "unsupported_comparison"
  );
}

function isReviewSeverity(value: unknown): value is ReviewSeverity {
  return value === "low" || value === "medium" || value === "high" || value === "blocker";
}

function isAssetType(value: unknown): value is AssetType {
  return (
    value === "demo_post" ||
    value === "free_asset_post" ||
    value === "comparison_post" ||
    value === "faq_page"
  );
}

function isFeedbackEventType(value: unknown): value is FeedbackEventType {
  return (
    value === "edited" ||
    value === "exported" ||
    value === "submitted" ||
    value === "published" ||
    value === "rejected"
  );
}

function isFeedbackChannelOutcomeStatus(value: unknown): value is FeedbackChannelOutcomeStatus {
  return (
    value === "pending_review" ||
    value === "approved" ||
    value === "rejected" ||
    value === "published"
  );
}

function isReviewIssueResolutionStatus(value: unknown): value is ReviewIssueResolutionStatus {
  return value === "open" || value === "resolved";
}

function clampConfidenceScore(value: number) {
  if (!Number.isFinite(value)) {
    return 0.5;
  }

  return Math.min(1, Math.max(0, value));
}

function normalizeEditableList(items: string[]) {
  return items.map((item) => item.trim()).filter(Boolean);
}

function normalizeFeedbackReceiptUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "";
    }

    return url.toString();
  } catch {
    return "";
  }
}

function normalizeFeedbackReceiptScheduledAt(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  const parsed = new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toISOString();
}

function normalizeFeedbackExecutionChecklist(checklist?: FeedbackExecutionChecklist | null) {
  if (!checklist) {
    return null;
  }

  return {
    materialChecked: checklist.materialChecked === true,
    linkChecked: checklist.linkChecked === true,
    formatChecked: checklist.formatChecked === true,
    scheduleChecked: checklist.scheduleChecked === true,
  };
}

function normalizeFeedbackChannelOutcome(outcome?: FeedbackChannelOutcome | null) {
  if (!outcome || !isFeedbackChannelOutcomeStatus(outcome.status)) {
    return null;
  }

  return {
    status: outcome.status,
    rejectionReason: outcome.status === "rejected" ? outcome.rejectionReason?.trim() || "" : "",
  };
}

function normalizeFeedbackExternalAcknowledgement(acknowledgement?: FeedbackExternalAcknowledgement | null) {
  if (!acknowledgement) {
    return null;
  }

  const receiptId = acknowledgement.receiptId?.trim() || "";
  const receiptLabel = acknowledgement.receiptLabel?.trim() || "";
  const acknowledgedAt = normalizeFeedbackReceiptScheduledAt(acknowledgement.acknowledgedAt || "");

  if (!receiptId && !receiptLabel && !acknowledgedAt) {
    return null;
  }

  return {
    receiptId,
    receiptLabel,
    acknowledgedAt,
  };
}

function normalizeFeedbackPublishReceipt(receipt?: FeedbackPublishReceipt | null) {
  if (!receipt) {
    return null;
  }

  const channel = receipt.channel?.trim() || "";
  const externalUrl = normalizeFeedbackReceiptUrl(receipt.externalUrl || "");
  const outcomeSummary = receipt.outcomeSummary?.trim() || "";
  const scheduledAt = normalizeFeedbackReceiptScheduledAt(receipt.scheduledAt || "");
  const submissionReferenceId = receipt.submissionReferenceId?.trim() || "";
  const externalAcknowledgement = normalizeFeedbackExternalAcknowledgement(receipt.externalAcknowledgement);
  const executionChecklist = normalizeFeedbackExecutionChecklist(receipt.executionChecklist);
  const channelOutcome = normalizeFeedbackChannelOutcome(receipt.channelOutcome);

  if (
    !channel &&
    !externalUrl &&
    !outcomeSummary &&
    !scheduledAt &&
    !submissionReferenceId &&
    !externalAcknowledgement &&
    !executionChecklist &&
    !channelOutcome
  ) {
    return null;
  }

  return {
    channel,
    externalUrl,
    outcomeSummary,
    scheduledAt,
    submissionReferenceId,
    externalAcknowledgement,
    executionChecklist,
    channelOutcome,
  };
}

function normalizeFeedbackEvents(events?: FeedbackEvent[]) {
  return (events ?? [])
    .filter((event) => isAssetType(event?.assetType) && isFeedbackEventType(event?.eventType))
    .map((event) => ({
      id: event.id?.trim() || buildFeedbackId("project"),
      assetType: event.assetType,
      eventType: event.eventType,
      note: event.note?.trim() || `记录了一条${formatAssetType(event.assetType)}的${formatFeedbackEventType(event.eventType)}反馈。`,
      createdAt:
        typeof event.createdAt === "string" && event.createdAt.trim().length > 0
          ? event.createdAt
          : "1970-01-01T00:00:00.000Z",
      publishReceipt: normalizeFeedbackPublishReceipt(event.publishReceipt),
    }));
}

function normalizeAttemptNextAction(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function fallbackCommentAttemptNextAction(status: unknown, commentCount: number) {
  if (status === "sampled" && commentCount > 0) {
    return "继续使用已采样的公开评论；如需提高覆盖率，补充更多公开视频、公开主题或公开文章 URL。";
  }

  if (status === "blocked") {
    return "不要采集该来源；改用公开报道、公开视频、公开主题或用户提供的公开链接。";
  }

  if (status === "failed") {
    return "稍后重试，或补充同一对象的其他公开 URL 与可见评论样本。";
  }

  return "补充该对象的公开评论样本、公开主题或公开视频 URL 后重试。";
}

function fallbackTrajectoryAttemptNextAction(status: unknown, itemCount: number) {
  if (status === "sampled" && itemCount > 0) {
    return "继续用这些公开轨迹进入证据和评论采样；补充更多公开主页、公开视频或公开文章可提高覆盖。";
  }

  if (status === "blocked") {
    return "不要采集该来源；改用公开报道、公开视频、公开主题或用户提供的公开链接。";
  }

  if (status === "failed") {
    return "稍后重试，或换用同一对象的其他公开 URL。";
  }

  return "补充该对象的公开主页、公开视频、公开文章或公开主题链接后重试。";
}

function normalizeSourceImportDrafts(drafts?: SourceImportDraft[]) {
  const draftsByTarget = new Map<SourceImportTarget, SourceImportDraft>();

  for (const draft of drafts ?? []) {
    if (!isSourceImportTarget(draft?.target) || !isSourceImportMode(draft?.mode)) {
      continue;
    }

    const summary = draft.summary?.trim() || "";

    if (!summary) {
      continue;
    }

    draftsByTarget.set(draft.target, {
      target: draft.target,
      mode: draft.mode,
      sourceType: isSourceType(draft.sourceType) ? draft.sourceType : undefined,
      title: draft.title?.trim() || "",
      summary,
      url: draft.url?.trim() || "",
      filePath: draft.filePath?.trim() || undefined,
      sourceLabel: draft.sourceLabel?.trim() || draft.url?.trim() || draft.title?.trim() || draft.target,
      createdAt: typeof draft.createdAt === "string" && draft.createdAt.trim().length > 0 ? draft.createdAt : "1970-01-01T00:00:00.000Z",
    });
  }

  return Array.from(draftsByTarget.values());
}

function normalizeChinaCreativeImportRecords(imports?: ChinaCreativeImportRecord[]) {
  return (imports ?? [])
    .filter((record) => record?.sourceType === "authorized_export" && record.rowCount > 0)
    .slice(0, 6)
    .map((record, index) => ({
      id: record.id?.trim() || `creative_import_${index + 1}`,
      sourceType: "authorized_export" as const,
      sourceLabel: record.sourceLabel?.trim() || "授权导出案例表",
      importedAt:
        typeof record.importedAt === "string" && record.importedAt.trim().length > 0
          ? record.importedAt
          : "1970-01-01T00:00:00.000Z",
      rowCount: Math.max(0, Number(record.rowCount) || 0),
      platforms: Array.from(new Set((record.platforms ?? []).filter(Boolean))).slice(0, 5),
      topSignals: normalizeEditableList(record.topSignals ?? []).slice(0, 12),
      policySummary:
        record.policySummary?.trim() ||
        "仅解析用户有权导出的案例元数据；不会登录平台；不会下载原视频。",
      candidateCases: (record.candidateCases ?? []).slice(0, 20),
      analysisResults: (record.analysisResults ?? []).slice(0, 20),
    }));
}

function isSourceImportDraftApplied(draft: SourceImportDraft, input: UpdateProjectSourcesInput) {
  if (draft.sourceType === "image" && draft.filePath) {
    const screenshotCandidates = normalizeEditableList(input.screenshotCandidates);

    return screenshotCandidates.includes(draft.filePath) || screenshotCandidates.includes(draft.url);
  }

  if (draft.target === "website") {
    return (
      input.websiteSummary.trim() === draft.summary &&
      (!draft.url || input.websiteUrl.trim() === draft.url)
    );
  }

  if (draft.target === "readme") {
    return (
      input.readmeSummary.trim() === draft.summary &&
      (!draft.url || input.readmeUrl.trim() === draft.url)
    );
  }

  return (
    input.comparisonSummary.trim() === draft.summary &&
    (!draft.url || input.comparisonUrl.trim() === draft.url) &&
    (!draft.title || input.comparisonName.trim() === draft.title)
  );
}

function findAppliedImageDraft(project: FirstSliceProject, input: UpdateProjectSourcesInput) {
  return project.sourceImportDrafts.find(
    (draft): draft is SourceImportDraft & { sourceType: "image"; filePath: string } =>
      draft.sourceType === "image" && Boolean(draft.filePath) && isSourceImportDraftApplied(draft, input),
  );
}

function normalizeProjectSourceItems(project: FirstSliceProject, input: UpdateProjectSourcesInput) {
  const nextScreenshotCandidates = normalizeEditableList(input.screenshotCandidates);
  const imageSummary = nextScreenshotCandidates[0] || `${project.name} 主截图候选`;
  const imageDraft = findAppliedImageDraft(project, input);
  const comparisonName = input.comparisonName.trim() || project.competitorAnchors[0]?.name || "现有手工流程";
  const websiteSource = project.sources.find((source) => source.sourceType === "website");
  const readmeSource = project.sources.find((source) => source.sourceType === "readme");
  const comparisonSource = project.sources.find((source) => source.sourceType === "competitor_page");
  const websiteUrl = input.websiteUrl.trim() || websiteSource?.sourceUrl;
  const readmeUrl = input.readmeUrl.trim() || readmeSource?.sourceUrl;
  const comparisonUrl = input.comparisonUrl.trim() || comparisonSource?.sourceUrl;

  return project.sources.map((source) => {
    if (source.sourceType === "website") {
      return {
        ...source,
        sourceUrl: websiteUrl,
        summary: input.websiteSummary.trim(),
      };
    }

    if (source.sourceType === "readme") {
      return {
        ...source,
        sourceUrl: readmeUrl,
        summary: input.readmeSummary.trim(),
      };
    }

    if (source.sourceType === "founder_note") {
      return {
        ...source,
        summary: input.founderNote.trim(),
      };
    }

    if (source.sourceType === "image") {
      if (imageDraft) {
        return {
          ...source,
          sourceType: imageDraft.sourceType,
          title: imageDraft.title || `${project.name} 截图候选`,
          summary: imageSummary,
          sourceUrl: imageDraft.url || source.sourceUrl,
          filePath: imageDraft.filePath,
        };
      }

      return {
        ...source,
        title: `${project.name} 截图候选`,
        summary: imageSummary,
      };
    }

    if (source.sourceType === "competitor_page") {
      return {
        ...source,
        title: `${comparisonName} 对比备注`,
        sourceUrl: comparisonUrl,
        summary: input.comparisonSummary.trim(),
      };
    }

    return source;
  });
}

function stripTrailingSentencePunctuation(value: string) {
  return value.trim().replace(/[。！？.!?]+$/u, "");
}

function isExportFormat(value: unknown): value is ExportFormat {
  return value === "markdown" || value === "json" || value === "copy_blocks";
}

function isExportBundleState(value: unknown): value is ExportBundleState {
  return value === "draft" || value === "final";
}

function isProductCreativeType(value: unknown): value is ProductCreativeType {
  return typeof value === "string" && productCreativeTypes.includes(value as ProductCreativeType);
}

function normalizeProjectCreativeRouteOverride(
  override?: ProjectCreativeRouteOverride | null,
): ProjectCreativeRouteOverride | null {
  if (!override || !isProductCreativeType(override.productType)) {
    return null;
  }

  return {
    productType: override.productType,
    source: override.source === "manual_override" ? "manual_override" : "ai_confirmed",
    reason: override.reason?.trim() || "已确认 AI 产品类型分析。",
    confirmedAt: override.confirmedAt?.trim() || new Date().toISOString(),
  };
}

function normalizeIssueReviewReceipts(receipts?: AssetIssueReviewReceipt[]) {
  const receiptMap = new Map<string, AssetIssueReviewReceipt>();

  for (const receipt of receipts ?? []) {
    if (
      typeof receipt?.issueId !== "string" ||
      receipt.issueId.trim().length === 0 ||
      !isReviewIssueResolutionStatus(receipt.resolutionStatus)
    ) {
      continue;
    }

    receiptMap.set(receipt.issueId.trim(), {
      issueId: receipt.issueId.trim(),
      resolutionStatus: receipt.resolutionStatus,
      confirmedAt: receipt.confirmedAt || new Date().toISOString(),
    });
  }

  return Array.from(receiptMap.values());
}

function normalizeAssetAdjustments(adjustments?: AssetAdjustment[]) {
  return (adjustments ?? [])
    .filter(
      (adjustment) =>
        typeof adjustment?.assetId === "string" &&
        adjustment.assetId.trim().length > 0 &&
        isAssetReviewStatus(adjustment.reviewStatus),
    )
    .map((adjustment) => ({
      assetId: adjustment.assetId.trim(),
      reviewStatus: adjustment.reviewStatus,
      title: adjustment.title?.trim() || "",
      body: normalizeEditableList(adjustment.body ?? []),
      cta: adjustment.cta?.trim() || "",
      note: adjustment.note?.trim() || "已在编译页调整该资产。",
      updatedAt: adjustment.updatedAt || new Date().toISOString(),
      issueReviewReceipts: normalizeIssueReviewReceipts(adjustment.issueReviewReceipts),
    }));
}

function normalizeExportActions(actions?: ExportAction[]) {
  function normalizeRecommendationEchoes(
    echoes?: ReviewHandoffEchoSummarySnapshot,
  ): ReviewHandoffEchoSummarySnapshot {
    return {
      total: Number.isFinite(echoes?.total) ? Math.max(0, echoes?.total ?? 0) : 0,
      current: Number.isFinite(echoes?.current) ? Math.max(0, echoes?.current ?? 0) : 0,
      stale: Number.isFinite(echoes?.stale) ? Math.max(0, echoes?.stale ?? 0) : 0,
      missing: Number.isFinite(echoes?.missing) ? Math.max(0, echoes?.missing ?? 0) : 0,
    };
  }

  function normalizeReviewHandoffGroup(
    group?: ReviewHandoffGroupSnapshot,
  ): ReviewHandoffGroupSnapshot {
    return {
      issueCount: Number.isFinite(group?.issueCount) ? Math.max(0, group?.issueCount ?? 0) : 0,
      issuesWithImpactedAssets: Number.isFinite(group?.issuesWithImpactedAssets)
        ? Math.max(0, group?.issuesWithImpactedAssets ?? 0)
        : 0,
      attentionIssueCount: Number.isFinite(group?.attentionIssueCount)
        ? Math.max(0, group?.attentionIssueCount ?? 0)
        : 0,
      recommendationEchoes: normalizeRecommendationEchoes(group?.recommendationEchoes),
    };
  }

  function normalizeReviewHandoffSnapshot(
    snapshot?: ReviewHandoffSnapshot | null,
  ): ReviewHandoffSnapshot | null {
    if (!snapshot) {
      return null;
    }

    return {
      open: normalizeReviewHandoffGroup(snapshot.open),
      resolved: normalizeReviewHandoffGroup(snapshot.resolved),
      outstandingRecommendationCount: Number.isFinite(snapshot.outstandingRecommendationCount)
        ? Math.max(0, snapshot.outstandingRecommendationCount)
        : 0,
      attentionIssueCount: Number.isFinite(snapshot.attentionIssueCount)
        ? Math.max(0, snapshot.attentionIssueCount)
        : 0,
      followUpIssues: (snapshot.followUpIssues ?? [])
        .filter(
          (issue) =>
            typeof issue?.issueId === "string" &&
            issue.issueId.trim().length > 0 &&
            isReviewIssueType(issue.issueType) &&
            isReviewSeverity(issue.severity) &&
            isReviewIssueResolutionStatus(issue.resolutionStatus),
        )
        .map((issue) => ({
          issueId: issue.issueId.trim(),
          issueType: issue.issueType,
          severity: issue.severity,
          resolutionStatus: issue.resolutionStatus,
          message: issue.message?.trim() || "导出时记录了一条需要继续补闭环的审核问题。",
          impactedAssetCount: Number.isFinite(issue.impactedAssetCount)
            ? Math.max(0, issue.impactedAssetCount)
            : 0,
          recommendationEchoes: normalizeRecommendationEchoes(issue.recommendationEchoes),
          assetFollowUpTarget:
            issue.assetFollowUpTarget &&
            typeof issue.assetFollowUpTarget.assetId === "string" &&
            issue.assetFollowUpTarget.assetId.trim().length > 0 &&
            isAssetType(issue.assetFollowUpTarget.assetType) &&
            typeof issue.assetFollowUpTarget.href === "string" &&
            issue.assetFollowUpTarget.href.trim().length > 0
              ? {
                  assetId: issue.assetFollowUpTarget.assetId.trim(),
                  assetType: issue.assetFollowUpTarget.assetType,
                  href: issue.assetFollowUpTarget.href.trim(),
                  ctaLabel:
                    issue.assetFollowUpTarget.ctaLabel?.trim() ||
                    `去${formatAssetType(issue.assetFollowUpTarget.assetType)}继续处理`,
                  hint: issue.assetFollowUpTarget.hint?.trim() || "当前这张资产还需要继续补闭环。",
                }
              : null,
        })),
    };
  }

  return (actions ?? [])
    .filter(
      (action) =>
        typeof action?.id === "string" &&
        action.id.trim().length > 0 &&
        isExportFormat(action.format) &&
        isExportBundleState(action.bundleState),
    )
    .map((action) => ({
      id: action.id.trim(),
      format: action.format,
      note:
        action.note?.trim() ||
        `导出了${formatExportFormat(action.format)}${
          action.bundleState === "final" ? "最终包" : "草稿包"
        }。`,
      bundleState: action.bundleState,
      blockingIssueCount: Number.isFinite(action.blockingIssueCount)
        ? Math.max(0, action.blockingIssueCount)
        : 0,
      reviewHandoffSnapshot: normalizeReviewHandoffSnapshot(action.reviewHandoffSnapshot),
      createdAt: action.createdAt || new Date().toISOString(),
    }));
}

function normalizeReviewIssueDecisions(decisions?: ReviewIssueDecision[]) {
  return (decisions ?? [])
    .filter((decision) => typeof decision?.issueId === "string" && decision.issueId.trim().length > 0)
    .map((decision) => ({
      issueId: decision.issueId.trim(),
      note: decision.note?.trim() || "已在审核页标记为已处理。",
      resolvedAt: decision.resolvedAt || new Date().toISOString(),
    }));
}

function applyReviewIssueDecisions(
  reviewIssues: ReviewIssue[],
  decisions: ReviewIssueDecision[],
) {
  const decisionMap = new Map(decisions.map((decision) => [decision.issueId, decision]));

  return reviewIssues.map((issue) => {
    const decision = decisionMap.get(issue.id);

    if (!decision) {
      return {
        ...issue,
        resolutionStatus: "open" as const,
        resolutionNote: undefined,
        resolvedAt: undefined,
      };
    }

    return {
      ...issue,
      resolutionStatus: "resolved" as const,
      resolutionNote: decision.note,
      resolvedAt: decision.resolvedAt,
    };
  });
}

function applyAssetAdjustments(assetOutputs: AssetOutput[], adjustments: AssetAdjustment[]) {
  const adjustmentMap = new Map(adjustments.map((adjustment) => [adjustment.assetId, adjustment]));

  return assetOutputs.map((asset) => {
    const adjustment = adjustmentMap.get(asset.id);

    if (!adjustment) {
      return asset;
    }

    return {
      ...asset,
      title: adjustment.title || asset.title,
      body: adjustment.body.length > 0 ? adjustment.body : asset.body,
      cta: adjustment.cta || asset.cta,
      reviewStatus: adjustment.reviewStatus,
    };
  });
}

function getOpenReviewIssuesFromList(reviewIssues: ReviewIssue[]) {
  return reviewIssues.filter((issue) => issue.resolutionStatus !== "resolved");
}

export function formatClaimStatus(status: ClaimStatus) {
  return {
    draft: "草稿",
    weak: "较弱",
    reviewed: "已复核",
    approved: "已批准",
  }[status];
}

export function formatTruthModelStatus(status: TruthModelStatus) {
  return {
    draft: "草稿",
    reviewed: "已复核",
    approved: "已批准",
  }[status];
}

export function formatStageStatus(status: StageStatus) {
  return {
    Ready: "已就绪",
    Warning: "待处理",
    Blocked: "已阻塞",
  }[status];
}

export function formatAssetType(assetType: AssetType) {
  return {
    demo_post: "演示帖",
    free_asset_post: "免费资产帖",
    comparison_post: "对比帖",
    faq_page: "常见问题页",
  }[assetType];
}

export function formatReviewSeverity(severity: ReviewSeverity) {
  return {
    low: "低",
    medium: "中",
    high: "高",
    blocker: "阻断",
  }[severity];
}

export function formatReviewIssueType(issueType: ReviewIssueType) {
  return {
    missing_evidence: "证据不足",
    missing_field: "字段缺失",
    claim_conflict: "claim 冲突",
    weak_cta: "CTA 偏弱",
    screenshot_gap: "截图缺口",
    unsupported_comparison: "对比超范围",
  }[issueType];
}

export function formatReviewIssueResolutionStatus(status: ReviewIssueResolutionStatus) {
  return {
    open: "待处理",
    resolved: "已处理",
  }[status];
}

export function formatReviewStatus(status: AssetOutput["reviewStatus"]) {
  return {
    pending: "待处理",
    issue: "需修正",
    approved: "已通过",
  }[status];
}

export function formatFeedbackEventType(eventType: FeedbackEventType) {
  return {
    edited: "已编辑",
    exported: "已导出",
    submitted: "已提交渠道",
    published: "已发布",
    rejected: "已驳回",
  }[eventType];
}

export function formatFeedbackChannelOutcomeStatus(status: FeedbackChannelOutcomeStatus) {
  return {
    pending_review: "审核中",
    approved: "审核通过",
    rejected: "审核拒绝",
    published: "已发布",
  }[status];
}

export function formatFeedbackExternalAcknowledgement(
  acknowledgement?: FeedbackExternalAcknowledgement | null,
) {
  if (!acknowledgement) {
    return "";
  }

  return [
    acknowledgement.receiptLabel,
    acknowledgement.receiptId,
    acknowledgement.acknowledgedAt ? `确认于 ${acknowledgement.acknowledgedAt}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export function formatExportFormat(format: ExportFormat) {
  return {
    markdown: "Markdown",
    json: "JSON",
    copy_blocks: "复制块",
  }[format];
}

export function formatExportBundleState(state: ExportBundleState) {
  return {
    draft: "草稿包",
    final: "最终包",
  }[state];
}

function buildReviewIssuesForProject(project: FirstSliceProject) {
  const issues: ReviewIssue[] = [];
  const primaryAudience = project.audienceProfiles[0];
  const comparisonAnchor = project.competitorAnchors[0];
  const activeClaims = project.claims.filter((claim) => claim.statement.trim().length > 0);

  if (!primaryAudience?.name.trim() || !primaryAudience.jobToBeDone.trim() || activeClaims.length === 0) {
    issues.push({
      id: buildIssueId(project.id, "missing_field"),
      issueType: "missing_field",
      severity: "high",
      message: "受众、核心任务和至少一条非空 claim 不能为空。",
      fixSuggestion: "先补齐真相模型里的关键字段，再进入最终导出。",
      resolutionStatus: "open",
    });
  }

  project.claims.forEach((claim) => {
    if (!claim.statement.trim()) {
      issues.push({
        id: buildIssueId(project.id, "missing_field", undefined, claim.id),
        issueType: "missing_field",
        severity: "medium",
        relatedClaimId: claim.id,
        message: `Claim 槽位 ${claim.id} 还是空的。`,
        fixSuggestion: "写入一条明确的 claim，或者把这个空槽位从真相模型里删掉。",
        resolutionStatus: "open",
      });
      return;
    }

    if (claim.claimStatus === "weak" || claim.evidenceIds.length === 0) {
      issues.push({
        id: buildIssueId(project.id, "missing_evidence", "demo_post", claim.id),
        issueType: "missing_evidence",
        severity: "high",
        relatedAssetType: "demo_post",
        relatedClaimId: claim.id,
        message: `Claim“${claim.statement}” 仍缺少强证据。`,
        fixSuggestion: "在抬高这条 claim 前，先补充指标、截图佐证或客户验证证据。",
        resolutionStatus: "open",
      });
    }
  });

  if (project.screenshotCandidates.length === 0) {
    issues.push({
      id: buildIssueId(project.id, "screenshot_gap", "demo_post"),
      issueType: "screenshot_gap",
      severity: "medium",
      relatedAssetType: "demo_post",
      message: "没有截图候选时，演示帖里的 UI 描述不够稳。",
      fixSuggestion: "先补进至少一张截图候选，再定稿演示帖。",
      resolutionStatus: "open",
    });
  }

  if (!comparisonAnchor?.name.trim() && !comparisonAnchor?.note.trim()) {
    issues.push({
      id: buildIssueId(project.id, "unsupported_comparison", "comparison_post"),
      issueType: "unsupported_comparison",
      severity: "medium",
      relatedAssetType: "comparison_post",
      message: "对比输出目前还没有外部锚点。",
      fixSuggestion: "补一个对比锚点，或者先把对比资产留在草稿态。",
      resolutionStatus: "open",
    });
  }

  if (!project.primaryCta.trim()) {
    issues.push({
      id: buildIssueId(project.id, "weak_cta", "free_asset_post"),
      issueType: "weak_cta",
      severity: "high",
      relatedAssetType: "free_asset_post",
      message: "主 CTA 为空。",
      fixSuggestion: "导出前先设置一个明确的主 CTA。",
      resolutionStatus: "open",
    });
  }

  return issues;
}

function buildAssetOutputsForProject(project: FirstSliceProject, reviewIssues: ReviewIssue[]) {
  const primaryAudience = project.audienceProfiles[0];
  const comparisonAnchor = project.competitorAnchors[0];
  const activeClaims = project.claims.filter((claim) => claim.statement.trim().length > 0);
  const leadClaims = activeClaims.slice(0, Math.max(1, Math.min(2, activeClaims.length)));
  const weakestClaim = activeClaims.find((claim) => claim.claimStatus === "weak");
  const comparisonName = comparisonAnchor?.name.trim() || "当前手工流程";
  const comparisonNote =
    comparisonAnchor?.note.trim() || `${comparisonName} 仍然依赖零散材料和人工整理。`;
  const audienceName = primaryAudience?.name.trim() || "冷启动运营团队";
  const jobToBeDone = primaryAudience?.jobToBeDone.trim() || project.tagline;
  const websiteSummary = project.sources.find((source) => source.sourceType === "website")?.summary || project.tagline;
  const readmeSummary = project.sources.find((source) => source.sourceType === "readme")?.summary || project.tagline;
  const websiteSummaryInline = stripTrailingSentencePunctuation(websiteSummary);
  const readmeSummaryInline = stripTrailingSentencePunctuation(readmeSummary);
  const comparisonNoteInline = stripTrailingSentencePunctuation(comparisonNote);

  const hasIssue = (assetType: AssetType) =>
    reviewIssues.some((issue) => issue.relatedAssetType === assetType || !issue.relatedAssetType);

  const assetOutputs: AssetOutput[] = [
    {
      id: buildAssetId(project.id, "demo"),
      assetType: "demo_post",
      targetChannel: project.channels[0] ?? "抖音",
      title: `${project.name}: ${activeClaims[0]?.statement || project.tagline}`,
      body: [
        `在使用 ${project.name} 之前，团队仍然依赖 ${comparisonName} 这类零散输入。`,
        `${project.name} 帮助 ${audienceName}${jobToBeDone}。`,
        `当前这份真相模型的主证据起点来自：${websiteSummaryInline}。`,
      ],
      cta: project.primaryCta || "先定义 CTA",
      reviewStatus: hasIssue("demo_post") ? "issue" : "approved",
      sourceClaimIds: leadClaims.map((claim) => claim.id),
    },
    {
      id: buildAssetId(project.id, "free"),
      assetType: "free_asset_post",
      targetChannel: project.channels[1] ?? project.channels[0] ?? "小红书",
      title: `给 ${audienceName} 的免费首发资产起步包`,
      body: [
        `先用这份起步包整理 ${project.name} 的核心材料，再去写渠道原生的首发文案。`,
        `它会先收好像“${readmeSummaryInline}”这样的关键输入。`,
        `下一步就是在 ${project.name} 里编译完整的冷启动分发资产包。`,
      ],
      cta: project.primaryCta || "先定义 CTA",
      reviewStatus: hasIssue("free_asset_post") ? "issue" : "approved",
      sourceClaimIds: leadClaims.map((claim) => claim.id),
    },
    {
      id: buildAssetId(project.id, "comparison"),
      assetType: "comparison_post",
      targetChannel: project.channels[0] ?? "抖音",
      title: `${project.name} 对比 ${comparisonName}：手工准备首发材料会卡在哪里`,
      body: [
        `${comparisonName} 仍然依赖零散材料和人工重写。`,
        `${project.name} 把首发真相层、输出对象和审核闸门放进同一份包里。`,
        `当前草稿必须严格落在这个对比范围内：${comparisonNoteInline}。`,
      ],
      cta: project.primaryCta || "先定义 CTA",
      reviewStatus: hasIssue("comparison_post") ? "issue" : "approved",
      sourceClaimIds: leadClaims.map((claim) => claim.id),
    },
    {
      id: buildAssetId(project.id, "faq"),
      assetType: "faq_page",
      targetChannel: "官网",
      title: `${project.name} 常见问题`,
      body: [
        `Q1. ${project.name} 适合谁？${audienceName}。`,
        `Q2. 它主要帮你完成什么任务？${jobToBeDone}。`,
        `Q3. 现在还有什么需要更强证据？${weakestClaim?.statement || "证据覆盖范围仍在复核中。"}`,
      ],
      cta: project.primaryCta || "先定义 CTA",
      reviewStatus: hasIssue("faq_page") ? "issue" : "approved",
      sourceClaimIds: activeClaims.map((claim) => claim.id),
    },
  ];

  return assetOutputs;
}

function normalizePersonalSignalResearchRuns(runs: SignalResearchRun[] | undefined) {
  if (!Array.isArray(runs)) {
    return [];
  }

  function normalizeCoverageBucket(
    bucket: Partial<SignalResearchRun["publicSignalCoverage"]["trajectory"]> | undefined,
  ) {
    return {
      requestedSources: typeof bucket?.requestedSources === "number" ? bucket.requestedSources : 0,
      attemptedSources: typeof bucket?.attemptedSources === "number" ? bucket.attemptedSources : 0,
      sampledSources: typeof bucket?.sampledSources === "number" ? bucket.sampledSources : 0,
      manualReviewSources: typeof bucket?.manualReviewSources === "number" ? bucket.manualReviewSources : 0,
      blockedSources: typeof bucket?.blockedSources === "number" ? bucket.blockedSources : 0,
      failedSources: typeof bucket?.failedSources === "number" ? bucket.failedSources : 0,
      sampledItems: typeof bucket?.sampledItems === "number" ? bucket.sampledItems : 0,
      totalAvailableItems: typeof bucket?.totalAvailableItems === "number" ? bucket.totalAvailableItems : 0,
      coverageRatio: typeof bucket?.coverageRatio === "number" ? bucket.coverageRatio : 0,
    };
  }

  function normalizePersonTrajectoryGraph(
    graph: Partial<SignalResearchRun["personTrajectoryGraph"]> | undefined,
  ): SignalResearchRun["personTrajectoryGraph"] {
    const metrics = graph?.metrics;

    return {
      completionStatus: ["complete", "partial", "needs_review", "blocked", "empty"].includes(
        graph?.completionStatus ?? "",
      )
        ? graph?.completionStatus ?? "empty"
        : "empty",
      subjectAliases: Array.isArray(graph?.subjectAliases) ? graph.subjectAliases : [],
      rankedCandidates: Array.isArray(graph?.rankedCandidates) ? graph.rankedCandidates : [],
      followUpQueries: Array.isArray(graph?.followUpQueries) ? graph.followUpQueries : [],
      nodes: Array.isArray(graph?.nodes) ? graph.nodes : [],
      edges: Array.isArray(graph?.edges) ? graph.edges : [],
      metrics: {
        totalCandidates: typeof metrics?.totalCandidates === "number" ? metrics.totalCandidates : 0,
        autoCompletedItems: typeof metrics?.autoCompletedItems === "number" ? metrics.autoCompletedItems : 0,
        needsReviewItems: typeof metrics?.needsReviewItems === "number" ? metrics.needsReviewItems : 0,
        platformCoverage: Array.isArray(metrics?.platformCoverage) ? metrics.platformCoverage : [],
        contentItemCount: typeof metrics?.contentItemCount === "number" ? metrics.contentItemCount : 0,
        commentSignalCount: typeof metrics?.commentSignalCount === "number" ? metrics.commentSignalCount : 0,
      },
      openGaps: Array.isArray(graph?.openGaps) ? graph.openGaps : [],
      safetyNotes: Array.isArray(graph?.safetyNotes) ? graph.safetyNotes : [],
    };
  }

  return runs
    .filter((run) => typeof run.id === "string" && typeof run.projectId === "string")
    .map((run) => {
      const publicCommentAutoFetch = run.publicCommentAutoFetch ?? {
        attemptedAt: "",
        attempts: [],
        publicComments: [],
        totalComments: 0,
        totalAvailableComments: 0,
        coverageRatio: 0,
        skippedSources: [],
        errors: [],
      };
      const publicTrajectoryFetch = run.publicTrajectoryFetch ?? {
        attemptedAt: "",
        attempts: [],
        items: [],
        totalItems: 0,
        totalAvailableItems: 0,
        coverageRatio: 0,
        skippedSources: [],
        errors: [],
      };
      const opportunityMap = run.opportunityMap ?? {
        topNeeds: [],
        repeatedPainPatterns: [],
        mentionedTools: [],
        activeTopics: [],
        recentTimingSignals: [],
        contentAngles: [],
        evidenceCoverage: [],
        evidenceBackedConclusions: [],
        commercialOpportunityHypotheses: [],
        openQuestions: [],
      };
      const publicCommentEvidences = Array.isArray(run.publicCommentEvidences)
        ? run.publicCommentEvidences.map((comment) => ({
            ...comment,
            likeCount: typeof comment.likeCount === "number" ? comment.likeCount : 0,
            subCommentCount: typeof comment.subCommentCount === "number" ? comment.subCommentCount : 0,
          }))
        : [];
      const existingCommentFocusRadar = (run as { commentFocusRadar?: SignalResearchRun["commentFocusRadar"] })
        .commentFocusRadar;
      const rebuiltCommentFocusRadar = buildCommentFocusRadar(publicCommentEvidences);
      const commentFocusRadar = existingCommentFocusRadar ?? rebuiltCommentFocusRadar;
      const opportunityValidationTaskPackage = Array.isArray(
        commentFocusRadar.opportunityValidationTaskPackage?.tasks,
      )
        ? commentFocusRadar.opportunityValidationTaskPackage
        : rebuiltCommentFocusRadar.opportunityValidationTaskPackage;
      const existingCoverage = (run as { publicSignalCoverage?: SignalResearchRun["publicSignalCoverage"] })
        .publicSignalCoverage;
      const publicSignalCoverage = existingCoverage ?? {
        status:
          (publicTrajectoryFetch.totalItems ?? 0) > 0 || (publicCommentAutoFetch.totalComments ?? 0) > 0
            ? "partial"
            : "empty",
        trajectory: {
          requestedSources: publicTrajectoryFetch.attempts?.length ?? 0,
          attemptedSources: publicTrajectoryFetch.attempts?.length ?? 0,
          sampledSources:
            publicTrajectoryFetch.attempts?.filter((attempt) => attempt.status === "sampled").length ?? 0,
          manualReviewSources:
            publicTrajectoryFetch.attempts?.filter((attempt) => attempt.status === "manual_review_required").length ?? 0,
          blockedSources:
            publicTrajectoryFetch.attempts?.filter((attempt) => attempt.status === "blocked").length ?? 0,
          failedSources:
            publicTrajectoryFetch.attempts?.filter((attempt) => attempt.status === "failed").length ?? 0,
          sampledItems: publicTrajectoryFetch.totalItems ?? 0,
          totalAvailableItems: publicTrajectoryFetch.totalAvailableItems ?? 0,
          coverageRatio: publicTrajectoryFetch.coverageRatio ?? 0,
        },
        comments: {
          requestedSources: publicCommentAutoFetch.attempts?.length ?? 0,
          attemptedSources: publicCommentAutoFetch.attempts?.length ?? 0,
          sampledSources:
            publicCommentAutoFetch.attempts?.filter((attempt) => attempt.status === "sampled").length ?? 0,
          manualReviewSources:
            publicCommentAutoFetch.attempts?.filter((attempt) => attempt.status === "manual_review_required").length ?? 0,
          blockedSources:
            publicCommentAutoFetch.attempts?.filter((attempt) => attempt.status === "blocked").length ?? 0,
          failedSources:
            publicCommentAutoFetch.attempts?.filter((attempt) => attempt.status === "failed").length ?? 0,
          sampledItems: publicCommentAutoFetch.totalComments ?? 0,
          totalAvailableItems: publicCommentAutoFetch.totalAvailableComments ?? 0,
          coverageRatio: publicCommentAutoFetch.coverageRatio ?? 0,
        },
        automaticSourceUrls: [],
        manualReviewSourceUrls: [],
        blockedSourceUrls: [],
        recommendedNextActions: ["继续补充公开主页、公开视频或公开文章 URL，提高自动穿透覆盖。"],
        notes: ["旧 run 已补齐覆盖摘要；只代表公开可读来源。"],
      };
      const safetyReport = run.safetyReport ?? {
        entries: [],
        blockedSources: [],
        manualReviewSources: [],
        notes: [],
      };
      const chinaLast30Days = run.chinaLast30Days ?? buildChinaLast30DaysPersonReport({
        target: run.target,
        publicSearchDiscovery: run.publicSearchDiscovery,
        publicTrajectoryFetch,
        publicCommentAutoFetch,
        evidences: Array.isArray(run.evidences) ? run.evidences : [],
        publicCommentEvidences: Array.isArray(run.publicCommentEvidences) ? run.publicCommentEvidences : [],
        needSignals: Array.isArray(run.needSignals) ? run.needSignals : [],
        commentDemandSignals: Array.isArray(run.commentDemandSignals) ? run.commentDemandSignals : [],
        opportunityMap,
        safetyReport,
      });
      const normalizedCommentFocusRadar: SignalResearchRun["commentFocusRadar"] = {
        ...commentFocusRadar,
        generatedAt: typeof commentFocusRadar.generatedAt === "string" ? commentFocusRadar.generatedAt : "",
        totalComments: typeof commentFocusRadar.totalComments === "number" ? commentFocusRadar.totalComments : 0,
        scoredComments: typeof commentFocusRadar.scoredComments === "number" ? commentFocusRadar.scoredComments : 0,
        topThemes: Array.isArray(commentFocusRadar.topThemes) ? commentFocusRadar.topThemes : [],
        topComments: Array.isArray(commentFocusRadar.topComments) ? commentFocusRadar.topComments : [],
        opportunityPriorities: Array.isArray(commentFocusRadar.opportunityPriorities)
          ? commentFocusRadar.opportunityPriorities
          : [],
        opportunityValidationTaskPackage: {
          ...opportunityValidationTaskPackage,
          generatedAt:
            typeof opportunityValidationTaskPackage.generatedAt === "string"
              ? opportunityValidationTaskPackage.generatedAt
              : "",
          tasks: Array.isArray(opportunityValidationTaskPackage.tasks)
            ? opportunityValidationTaskPackage.tasks
            : [],
          notes: Array.isArray(opportunityValidationTaskPackage.notes)
            ? opportunityValidationTaskPackage.notes
            : [],
        },
        notes: Array.isArray(commentFocusRadar.notes) ? commentFocusRadar.notes : [],
      };
      const existingHumanReadableBrief = (run as {
        humanReadableBrief?: SignalResearchRun["humanReadableBrief"];
      }).humanReadableBrief;
      const humanReadableBrief =
        typeof existingHumanReadableBrief?.decisionLabel === "string" &&
        typeof existingHumanReadableBrief.evidenceQualityLabel === "string"
          ? existingHumanReadableBrief
          : buildHumanReadableSignalBrief({
              target: run.target,
              accountCandidates: Array.isArray(run.accountCandidates) ? run.accountCandidates : [],
              evidences: Array.isArray(run.evidences) ? run.evidences : [],
              needSignals: Array.isArray(run.needSignals) ? run.needSignals : [],
              commentDemandSignals: Array.isArray(run.commentDemandSignals) ? run.commentDemandSignals : [],
              commentFocusRadar: normalizedCommentFocusRadar,
              opportunityMap,
              safetyReport,
              publicSignalCoverage,
              publicTrajectoryFetch,
              publicCommentAutoFetch,
              chinaLast30Days,
            });

      return {
        ...run,
        accountCandidates: Array.isArray(run.accountCandidates) ? run.accountCandidates : [],
        evidences: Array.isArray(run.evidences) ? run.evidences : [],
        publicCommentEvidences,
        commentFocusRadar: normalizedCommentFocusRadar,
        publicCommentAutoFetch: {
          ...publicCommentAutoFetch,
          attemptedAt:
            typeof publicCommentAutoFetch.attemptedAt === "string" ? publicCommentAutoFetch.attemptedAt : "",
          attempts: Array.isArray(publicCommentAutoFetch.attempts)
            ? publicCommentAutoFetch.attempts.map((attempt) => {
                const commentCount = typeof attempt.commentCount === "number" ? attempt.commentCount : 0;
                const totalAvailableComments =
                  typeof attempt.totalAvailableComments === "number"
                    ? attempt.totalAvailableComments
                    : commentCount;

                return {
                  ...attempt,
                  commentCount,
                  attemptedPages:
                    typeof attempt.attemptedPages === "number" ? attempt.attemptedPages : 0,
                  sampledPages:
                    typeof attempt.sampledPages === "number"
                      ? attempt.sampledPages
                      : commentCount > 0
                        ? 1
                        : 0,
                  totalAvailableComments,
                  coverageRatio:
                    typeof attempt.coverageRatio === "number"
                      ? attempt.coverageRatio
                      : totalAvailableComments > 0
                        ? Math.min(1, commentCount / totalAvailableComments)
                        : commentCount > 0
                          ? 1
                          : 0,
                  recommendedNextAction:
                    normalizeAttemptNextAction(
                      (attempt as { recommendedNextAction?: unknown }).recommendedNextAction,
                    ) || fallbackCommentAttemptNextAction(attempt.status, commentCount),
                };
              })
            : [],
          publicComments: Array.isArray(publicCommentAutoFetch.publicComments)
            ? publicCommentAutoFetch.publicComments
            : [],
          totalComments:
            typeof publicCommentAutoFetch.totalComments === "number"
              ? publicCommentAutoFetch.totalComments
              : Array.isArray(publicCommentAutoFetch.publicComments)
                ? publicCommentAutoFetch.publicComments.length
                : 0,
          totalAvailableComments:
            typeof publicCommentAutoFetch.totalAvailableComments === "number"
              ? publicCommentAutoFetch.totalAvailableComments
              : Array.isArray(publicCommentAutoFetch.publicComments)
                ? publicCommentAutoFetch.publicComments.length
                : 0,
          coverageRatio:
            typeof publicCommentAutoFetch.coverageRatio === "number" ? publicCommentAutoFetch.coverageRatio : 0,
          skippedSources: Array.isArray(publicCommentAutoFetch.skippedSources)
            ? publicCommentAutoFetch.skippedSources
            : [],
          errors: Array.isArray(publicCommentAutoFetch.errors) ? publicCommentAutoFetch.errors : [],
        },
        publicTrajectoryFetch: {
          ...publicTrajectoryFetch,
          attemptedAt:
            typeof publicTrajectoryFetch.attemptedAt === "string" ? publicTrajectoryFetch.attemptedAt : "",
          attempts: Array.isArray(publicTrajectoryFetch.attempts)
            ? publicTrajectoryFetch.attempts.map((attempt) => {
                const itemCount = typeof attempt.itemCount === "number" ? attempt.itemCount : 0;
                const totalAvailableItems =
                  typeof attempt.totalAvailableItems === "number" ? attempt.totalAvailableItems : itemCount;

                return {
                  ...attempt,
                  itemCount,
                  attemptedPages:
                    typeof attempt.attemptedPages === "number" ? attempt.attemptedPages : 0,
                  sampledPages:
                    typeof attempt.sampledPages === "number"
                      ? attempt.sampledPages
                      : itemCount > 0
                        ? 1
                        : 0,
                  totalAvailableItems,
                  coverageRatio:
                    typeof attempt.coverageRatio === "number"
                      ? attempt.coverageRatio
                      : totalAvailableItems > 0
                        ? Math.min(1, itemCount / totalAvailableItems)
                        : itemCount > 0
                          ? 1
                          : 0,
                  recommendedNextAction:
                    normalizeAttemptNextAction(
                      (attempt as { recommendedNextAction?: unknown }).recommendedNextAction,
                    ) || fallbackTrajectoryAttemptNextAction(attempt.status, itemCount),
                };
              })
            : [],
          items: Array.isArray(publicTrajectoryFetch.items) ? publicTrajectoryFetch.items : [],
          totalItems:
            typeof publicTrajectoryFetch.totalItems === "number" ? publicTrajectoryFetch.totalItems : 0,
          totalAvailableItems:
            typeof publicTrajectoryFetch.totalAvailableItems === "number"
              ? publicTrajectoryFetch.totalAvailableItems
              : 0,
          coverageRatio:
            typeof publicTrajectoryFetch.coverageRatio === "number" ? publicTrajectoryFetch.coverageRatio : 0,
          skippedSources: Array.isArray(publicTrajectoryFetch.skippedSources)
            ? publicTrajectoryFetch.skippedSources
            : [],
          errors: Array.isArray(publicTrajectoryFetch.errors) ? publicTrajectoryFetch.errors : [],
        },
        publicSignalCoverage: {
          ...publicSignalCoverage,
          status: ["complete", "partial", "needs_review", "blocked", "empty"].includes(publicSignalCoverage.status)
            ? publicSignalCoverage.status
            : "empty",
          trajectory: normalizeCoverageBucket(publicSignalCoverage.trajectory),
          comments: normalizeCoverageBucket(publicSignalCoverage.comments),
          automaticSourceUrls: Array.isArray(publicSignalCoverage.automaticSourceUrls)
            ? publicSignalCoverage.automaticSourceUrls
            : [],
          manualReviewSourceUrls: Array.isArray(publicSignalCoverage.manualReviewSourceUrls)
            ? publicSignalCoverage.manualReviewSourceUrls
            : [],
          blockedSourceUrls: Array.isArray(publicSignalCoverage.blockedSourceUrls)
            ? publicSignalCoverage.blockedSourceUrls
            : [],
          recommendedNextActions: Array.isArray(publicSignalCoverage.recommendedNextActions)
            ? publicSignalCoverage.recommendedNextActions
            : [],
          notes: Array.isArray(publicSignalCoverage.notes) ? publicSignalCoverage.notes : [],
        },
        personTrajectoryGraph: normalizePersonTrajectoryGraph(
          (run as { personTrajectoryGraph?: SignalResearchRun["personTrajectoryGraph"] }).personTrajectoryGraph,
        ),
        discoveredSources: Array.isArray(run.discoveredSources) ? run.discoveredSources : [],
        publicSearchDiscovery: run.publicSearchDiscovery,
        searchTasks: Array.isArray(run.searchTasks) ? run.searchTasks : [],
        commentCollectionTasks: Array.isArray(run.commentCollectionTasks) ? run.commentCollectionTasks : [],
        needSignals: Array.isArray(run.needSignals) ? run.needSignals : [],
        commentDemandSignals: Array.isArray(run.commentDemandSignals) ? run.commentDemandSignals : [],
        opportunityMap: {
          ...opportunityMap,
          topNeeds: Array.isArray(opportunityMap.topNeeds) ? opportunityMap.topNeeds : [],
          repeatedPainPatterns: Array.isArray(opportunityMap.repeatedPainPatterns)
            ? opportunityMap.repeatedPainPatterns
            : [],
          mentionedTools: Array.isArray(opportunityMap.mentionedTools) ? opportunityMap.mentionedTools : [],
          activeTopics: Array.isArray(opportunityMap.activeTopics) ? opportunityMap.activeTopics : [],
          recentTimingSignals: Array.isArray(opportunityMap.recentTimingSignals)
            ? opportunityMap.recentTimingSignals
            : [],
          contentAngles: Array.isArray(opportunityMap.contentAngles) ? opportunityMap.contentAngles : [],
          evidenceCoverage: Array.isArray(opportunityMap.evidenceCoverage) ? opportunityMap.evidenceCoverage : [],
          evidenceBackedConclusions: Array.isArray(opportunityMap.evidenceBackedConclusions)
            ? opportunityMap.evidenceBackedConclusions
            : [],
          commercialOpportunityHypotheses: Array.isArray(opportunityMap.commercialOpportunityHypotheses)
            ? opportunityMap.commercialOpportunityHypotheses
            : [],
          openQuestions: Array.isArray(opportunityMap.openQuestions) ? opportunityMap.openQuestions : [],
        },
        chinaLast30Days,
        safetyReport,
        humanReadableBrief,
      };
    })
    .slice(0, 12);
}

function synchronizeProject(project: FirstSliceProject): FirstSliceProject {
  const existingAudience = project.audienceProfiles[0];
  const existingComparisonAnchor = project.competitorAnchors[0];
  const normalizedAudienceProfiles: AudienceProfile[] = [
    {
      id: existingAudience?.id || `${project.id}_aud_1`,
      name: existingAudience?.name.trim() || "",
      jobToBeDone: existingAudience?.jobToBeDone.trim() || "",
      painPoints: normalizeEditableList(existingAudience?.painPoints || []),
      objections: normalizeEditableList(existingAudience?.objections || []),
    },
  ];

  const normalizedComparisonAnchors: CompetitorAnchor[] = [
    {
      id: existingComparisonAnchor?.id || `${project.id}_comp_1`,
      name: existingComparisonAnchor?.name.trim() || "",
      sourceUrl: existingComparisonAnchor?.sourceUrl || "manual-input",
      note: existingComparisonAnchor?.note.trim() || "",
    },
  ];

  const normalizedClaims = project.claims.slice(0, 3).map((claim, index) => ({
    id: claim.id || buildClaimId(project.id, index),
    statement: claim.statement.trim(),
    claimStatus: claim.claimStatus,
    confidenceScore: clampConfidenceScore(claim.confidenceScore),
    audienceProfileId: normalizedAudienceProfiles[0].id,
    sourceSummary: claim.sourceSummary.trim(),
    evidenceIds: claim.evidenceIds,
  }));

  const normalizedProject: FirstSliceProject = {
    ...project,
    primaryCta: project.primaryCta.trim(),
    channels: normalizeList(project.channels, ["抖音", "小红书"]),
    truthModelStatus: project.truthModelStatus,
    screenshotCandidates: normalizeEditableList(project.screenshotCandidates),
    audienceProfiles: normalizedAudienceProfiles,
    competitorAnchors: normalizedComparisonAnchors,
    claims: normalizedClaims,
    assetAdjustments: normalizeAssetAdjustments(project.assetAdjustments),
    reviewIssueDecisions: normalizeReviewIssueDecisions(project.reviewIssueDecisions),
    creativeRouteOverride: normalizeProjectCreativeRouteOverride(project.creativeRouteOverride),
    feedbackEvents: normalizeFeedbackEvents(project.feedbackEvents),
    sourceImportDrafts: normalizeSourceImportDrafts(project.sourceImportDrafts),
    creativeImports: normalizeChinaCreativeImportRecords(project.creativeImports),
    exportActions: normalizeExportActions(project.exportActions),
    personalSignalResearchRuns: normalizePersonalSignalResearchRuns(project.personalSignalResearchRuns),
  };

  const rawReviewIssues = buildReviewIssuesForProject(normalizedProject);
  const activeReviewIssueDecisions = normalizedProject.reviewIssueDecisions.filter((decision) =>
    rawReviewIssues.some((issue) => issue.id === decision.issueId),
  );
  const reviewIssues = applyReviewIssueDecisions(rawReviewIssues, activeReviewIssueDecisions);
  const openReviewIssues = getOpenReviewIssuesFromList(reviewIssues);
  const rawAssetOutputs = buildAssetOutputsForProject(normalizedProject, openReviewIssues);
  const activeAssetAdjustments = normalizedProject.assetAdjustments.filter((adjustment) =>
    rawAssetOutputs.some((asset) => asset.id === adjustment.assetId),
  );
  const assetOutputs = applyAssetAdjustments(rawAssetOutputs, activeAssetAdjustments);

  return {
    ...normalizedProject,
    stages: buildStageSummaries(openReviewIssues, normalizedProject.truthModelStatus),
    assetOutputs,
    assetAdjustments: activeAssetAdjustments,
    outputs: assetOutputs,
    reviewIssues,
    reviewIssueDecisions: activeReviewIssueDecisions,
    sourceImportDrafts: normalizedProject.sourceImportDrafts,
    exportActions: normalizedProject.exportActions,
    personalSignalResearchRuns: normalizedProject.personalSignalResearchRuns,
  };
}

function buildStageSummaries(reviewIssues: ReviewIssue[], truthModelStatus: TruthModelStatus): StageSummary[] {
  const blockingIssues = reviewIssues.filter(
    (issue) => issue.severity === "high" || issue.severity === "blocker",
  );

  return [
    {
      id: "ingest",
      label: "Ingest",
      status: "Ready",
      note: "来源材料已经入库，可以继续编写真相模型。",
    },
    {
      id: "truth-model",
      label: "真相模型",
      status: truthModelStatus === "approved" || truthModelStatus === "reviewed" ? "Ready" : "Warning",
      note:
        truthModelStatus === "draft"
          ? "真相模型仍在草稿态，还需要人工确认。"
          : "真相模型已经过了最小确认门槛。",
    },
    {
      id: "compile",
      label: "编译",
      status: "Ready",
      note: "核心资产包输出已经从当前真相模型编译完成。",
    },
    {
      id: "review",
      label: "审核",
      status: reviewIssues.length > 0 ? "Warning" : "Ready",
      note:
        reviewIssues.length > 0
          ? `还有 ${reviewIssues.length} 条 review 问题需要处理。`
          : "当前没有待处理的 review 问题。",
    },
    {
      id: "export",
      label: "导出",
      status:
        truthModelStatus === "draft" || blockingIssues.length > 0 ? "Blocked" : "Ready",
      note:
        truthModelStatus === "draft" || blockingIssues.length > 0
          ? "草稿态或高严重度问题未清空前，最终导出仍然被拦截。"
          : "已经满足最终导出条件。",
    },
  ];
}

function buildProjectFromInput(
  input: CreateProjectInput,
  currentProjects: FirstSliceProject[],
): FirstSliceProject {
  const name = input.name.trim();
  const tagline = input.tagline.trim();
  const primaryCta = input.primaryCta.trim();
  const projectId = buildProjectId(name, currentProjects);
  const channels = normalizeList(input.channels, ["抖音", "小红书"]);
  const audienceName = input.audienceName.trim() || "首发与冷启动团队";
  const coreJob = input.coreJob.trim() || "更快拿到可发布的首发资产包";
  const painPoints = normalizeList(input.painPoints, ["原始材料分散", "多渠道说法不一致"]);
  const objections = normalizeList(input.objections, ["证据是否足够", "CTA 是否明确"]);
  const manualClaims = normalizeList(input.manualClaims, [tagline]).slice(0, 3);
  const websiteSummary = input.websiteSummary.trim() || tagline;
  const readmeSummary = input.readmeSummary.trim() || `${name} 的 README 摘要`;
  const founderNote = input.founderNote.trim() || `${name} 会把产品材料整理成可审核的首发资产。`;
  const comparisonName = input.comparisonName.trim() || "现有手工流程";
  const comparisonSummary = input.comparisonSummary.trim() || `${comparisonName} 仍然依赖零散材料和人工整理。`;
  const screenshotCandidate = input.screenshotCandidate.trim() || `${name} 主截图候选`;

  const sourceItems: SourceItem[] = [
    {
      id: buildSourceId(projectId, "website"),
      sourceType: "website",
      title: `${name} 官网摘要`,
      summary: websiteSummary,
      extractionStatus: "done",
    },
    {
      id: buildSourceId(projectId, "readme"),
      sourceType: "readme",
      title: `${name} README 摘要`,
      summary: readmeSummary,
      extractionStatus: "done",
    },
    {
      id: buildSourceId(projectId, "image"),
      sourceType: "image",
      title: `${name} 截图候选`,
      summary: screenshotCandidate,
      extractionStatus: "done",
    },
    {
      id: buildSourceId(projectId, "founder"),
      sourceType: "founder_note",
      title: `${name} 创始人备注`,
      summary: founderNote,
      extractionStatus: "done",
    },
    {
      id: buildSourceId(projectId, "comparison"),
      sourceType: "competitor_page",
      title: `${comparisonName} 对比备注`,
      summary: comparisonSummary,
      extractionStatus: "done",
    },
  ];

  const evidences: Evidence[] = [
    {
      id: buildEvidenceId(projectId, "website"),
      evidenceType: "feature",
      strength: "high",
      sourceItemId: sourceItems[0].id,
      quoteText: websiteSummary,
    },
    {
      id: buildEvidenceId(projectId, "readme"),
      evidenceType: "feature",
      strength: "high",
      sourceItemId: sourceItems[1].id,
      quoteText: readmeSummary,
    },
    {
      id: buildEvidenceId(projectId, "screenshot"),
      evidenceType: "screenshot",
      strength: "medium",
      sourceItemId: sourceItems[2].id,
      quoteText: screenshotCandidate,
    },
    {
      id: buildEvidenceId(projectId, "founder"),
      evidenceType: "testimonial",
      strength: "low",
      sourceItemId: sourceItems[3].id,
      quoteText: founderNote,
    },
    {
      id: buildEvidenceId(projectId, "comparison"),
      evidenceType: "comparison",
      strength: "medium",
      sourceItemId: sourceItems[4].id,
      quoteText: comparisonSummary,
    },
  ];

  const claims: Claim[] = manualClaims.map((statement, index) => {
    const evidenceIds =
      index === 0
        ? [evidences[0].id, evidences[1].id]
        : index === 1
          ? [evidences[1].id, evidences[3].id]
          : [evidences[3].id];

    const claimStatus: ClaimStatus = index === 2 ? "weak" : "draft";
    const confidenceScore = index === 2 ? 0.45 : index === 1 ? 0.72 : 0.82;

    return {
      id: buildClaimId(projectId, index),
      statement,
      claimStatus,
      confidenceScore,
      audienceProfileId: `${projectId}_aud_1`,
      sourceSummary:
        index === 0
          ? "官网摘要 + README 摘要"
          : index === 1
            ? "README 摘要 + 创始人备注"
            : "仅创始人备注",
      evidenceIds,
    };
  });

  const audienceProfiles: AudienceProfile[] = [
    {
      id: `${projectId}_aud_1`,
      name: audienceName,
      jobToBeDone: coreJob,
      painPoints,
      objections,
    },
  ];

  return synchronizeProject({
    id: projectId,
    name,
    tagline,
    fixedObject: "冷启动分发资产包",
    primaryCta,
    channels,
    truthModelStatus: "draft",
    screenshotCandidates: [screenshotCandidate],
    exportFormats: ["markdown", "json", "copy_blocks"],
    sources: sourceItems,
    stages: [],
    audienceProfiles,
    claims,
    evidences,
    competitorAnchors: [
      {
        id: `${projectId}_comp_1`,
        name: comparisonName,
        sourceUrl: "manual-input",
        note: comparisonSummary,
      },
    ],
    assetOutputs: [],
    assetAdjustments: [],
    outputs: [],
    reviewIssues: [],
    reviewIssueDecisions: [],
    creativeRouteOverride: null,
    sourceImportDrafts: [],
    creativeImports: [],
    feedbackEvents: [],
    exportActions: [],
    personalSignalResearchRuns: [],
  });
}

export function saveProjectSourceImportDraft(projectId: string, input: SaveSourceImportDraftInput) {
  return saveProjectSourceImportDrafts(projectId, [input]);
}

export function saveProjectSourceImportDrafts(projectId: string, inputs: SaveSourceImportDraftInput[]) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const normalizedInputs = inputs
    .map((input) => ({
      target: input.target,
      mode: input.mode,
      sourceType: isSourceType(input.sourceType) ? input.sourceType : undefined,
      title: input.title.trim(),
      summary: input.summary.trim(),
      url: input.url.trim(),
      filePath: input.filePath?.trim() || undefined,
      sourceLabel: input.sourceLabel.trim() || input.url.trim() || input.title.trim() || input.target,
    }));

  if (normalizedInputs.length === 0) {
    return currentProject;
  }

  const nextProject = synchronizeProject({
    ...currentProject,
    sourceImportDrafts: [
      ...currentProject.sourceImportDrafts.filter(
        (draft) => !normalizedInputs.some((input) => input.target === draft.target),
      ),
      ...normalizedInputs.map((input) => ({
        target: input.target,
        mode: input.mode,
        sourceType: input.sourceType,
        title: input.title,
        summary: input.summary,
        url: input.url,
        filePath: input.filePath,
        sourceLabel: input.sourceLabel,
        createdAt: new Date().toISOString(),
      })),
    ],
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function removeProjectSourceImportDraft(projectId: string, target: SourceImportTarget) {
  return removeProjectSourceImportDrafts(projectId, [target]);
}

export function removeProjectSourceImportDrafts(projectId: string, targets: SourceImportTarget[]) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  if (targets.length === 0) {
    return currentProject;
  }

  const nextProject = synchronizeProject({
    ...currentProject,
    sourceImportDrafts: currentProject.sourceImportDrafts.filter(
      (draft) => !targets.includes(draft.target),
    ),
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function saveChinaCreativeAuthorizedExport(
  projectId: string,
  input: SaveChinaCreativeAuthorizedExportInput,
) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const rawExportText = input.rawExportText.trim();

  if (!rawExportText) {
    return currentProject;
  }

  const derivedTruth = deriveProductTruth(currentProject);
  const summary = buildChinaCreativeAuthorizedExportSummary(rawExportText, derivedTruth.productCategory);

  if (summary.rowCount === 0) {
    return currentProject;
  }

  const creativeImportSignals = summary.topSignals;
  const nextImport: ChinaCreativeImportRecord = {
    id: buildCreativeImportId(projectId),
    sourceType: "authorized_export",
    sourceLabel: input.sourceLabel.trim() || "授权导出案例表",
    importedAt: new Date().toISOString(),
    rowCount: summary.rowCount,
    platforms: summary.platforms,
    topSignals: creativeImportSignals,
    policySummary: `${summary.policySummary}；不保存用户粘贴的原始表格文本`,
    candidateCases: summary.candidateCases,
    analysisResults: summary.analysisResults,
  };

  const nextProject = synchronizeProject({
    ...currentProject,
    creativeImports: [nextImport, ...(currentProject.creativeImports ?? [])].slice(0, 6),
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function listProjects() {
  return readProjects();
}

export function createProject(input: CreateProjectInput) {
  const currentProjects = readProjects();
  const nextProject = buildProjectFromInput(input, currentProjects);

  writeProjects([...currentProjects, nextProject]);

  return nextProject;
}

export function createFeedbackEvent(projectId: string, input: CreateFeedbackEventInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const note = input.note.trim() || `记录了一条${formatAssetType(input.assetType)}的${formatFeedbackEventType(input.eventType)}反馈。`;
  const publishReceipt = normalizeFeedbackPublishReceipt(input.publishReceipt);

  const nextProject: FirstSliceProject = {
    ...currentProject,
    feedbackEvents: [
      ...currentProject.feedbackEvents,
      {
        id: buildFeedbackId(projectId),
        assetType: input.assetType,
        eventType: input.eventType,
        note,
        createdAt: new Date().toISOString(),
        publishReceipt,
      },
    ],
  };

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function createExportAction(projectId: string, input: CreateExportActionInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const exportGate = buildExportGate(currentProject);
  const reviewHandoffSnapshot = buildReviewHandoffSummary(currentProject);
  const bundleState: ExportBundleState = exportGate.finalEligible ? "final" : "draft";
  const note =
    input.note.trim() || `导出了${formatExportFormat(input.format)}${formatExportBundleState(bundleState)}。`;

  const nextProject = synchronizeProject({
    ...currentProject,
    exportActions: [
      ...currentProject.exportActions,
      {
        id: buildExportActionId(projectId),
        format: input.format,
        note,
        bundleState,
        blockingIssueCount: exportGate.blockingIssueCount,
        reviewHandoffSnapshot,
        createdAt: new Date().toISOString(),
      },
    ],
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updateAssetAdjustment(projectId: string, input: UpdateAssetAdjustmentInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const assetExists = currentProject.assetOutputs.some((asset) => asset.id === input.assetId);

  if (!assetExists) {
    return null;
  }

  const existingAdjustment = currentProject.assetAdjustments.find(
    (adjustment) => adjustment.assetId === input.assetId,
  );
  const focusedIssue = input.focusedIssueId
    ? currentProject.reviewIssues.find((issue) => issue.id === input.focusedIssueId)
    : null;
  const nextIssueReviewReceipts = focusedIssue
    ? normalizeIssueReviewReceipts([
        ...(existingAdjustment?.issueReviewReceipts ?? []).filter((receipt) => receipt.issueId !== focusedIssue.id),
        {
          issueId: focusedIssue.id,
          resolutionStatus: focusedIssue.resolutionStatus,
          confirmedAt: new Date().toISOString(),
        },
      ])
    : normalizeIssueReviewReceipts(existingAdjustment?.issueReviewReceipts);

  const nextAssetAdjustments = input.reset
    ? currentProject.assetAdjustments.filter((adjustment) => adjustment.assetId !== input.assetId)
    : [
        ...currentProject.assetAdjustments.filter((adjustment) => adjustment.assetId !== input.assetId),
        {
          assetId: input.assetId,
          reviewStatus: input.reviewStatus,
          title: input.title.trim(),
          body: normalizeEditableList(input.body),
          cta: input.cta.trim(),
          note: input.note.trim() || "已在编译页调整该资产。",
          updatedAt: new Date().toISOString(),
          issueReviewReceipts: nextIssueReviewReceipts,
        },
      ];

  const nextProject = synchronizeProject({
    ...currentProject,
    assetAdjustments: nextAssetAdjustments,
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updateReviewIssueDecision(projectId: string, input: UpdateReviewIssueDecisionInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const issueExists = currentProject.reviewIssues.some((issue) => issue.id === input.issueId);

  if (!issueExists) {
    return null;
  }

  const nextReviewIssueDecisions = input.resolved
    ? [
        ...currentProject.reviewIssueDecisions.filter((decision) => decision.issueId !== input.issueId),
        {
          issueId: input.issueId,
          note: input.note.trim() || "已在审核页标记为已处理。",
          resolvedAt: new Date().toISOString(),
        },
      ]
    : currentProject.reviewIssueDecisions.filter((decision) => decision.issueId !== input.issueId);

  const nextProject = synchronizeProject({
    ...currentProject,
    reviewIssueDecisions: nextReviewIssueDecisions,
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updateProjectCreativeRouteOverride(
  projectId: string,
  input: {
    productType?: ProductCreativeType;
    source?: ProjectCreativeRouteOverride["source"];
    reason?: string;
    reset?: boolean;
  },
) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  if (input.reset) {
    const nextProject = synchronizeProject({
      ...currentProject,
      creativeRouteOverride: null,
    });

    writeProjects(
      currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
    );

    return nextProject;
  }

  if (!isProductCreativeType(input.productType)) {
    return null;
  }

  const nextProject = synchronizeProject({
    ...currentProject,
    creativeRouteOverride: {
      productType: input.productType,
      source: input.source === "manual_override" ? "manual_override" : "ai_confirmed",
      reason: input.reason?.trim() || "已确认 AI 产品类型分析。",
      confirmedAt: new Date().toISOString(),
    },
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updateProjectTruthModel(projectId: string, input: UpdateTruthModelInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const currentAudience = currentProject.audienceProfiles[0];
  const currentComparisonAnchor = currentProject.competitorAnchors[0];
  const nextClaims = currentProject.claims.map((claim, index) => {
    const incomingClaim = input.claims[index];

    return {
      ...claim,
      statement: incomingClaim?.statement ?? claim.statement,
      claimStatus: incomingClaim?.claimStatus ?? claim.claimStatus,
      confidenceScore:
        incomingClaim?.confidenceScore !== undefined
          ? clampConfidenceScore(incomingClaim.confidenceScore)
          : claim.confidenceScore,
    };
  });

  const nextProject = synchronizeProject({
    ...currentProject,
    primaryCta: input.primaryCta,
    truthModelStatus: input.truthModelStatus,
    audienceProfiles: [
      {
        id: currentAudience?.id || `${projectId}_aud_1`,
        name: input.audienceName,
        jobToBeDone: input.jobToBeDone,
        painPoints: normalizeEditableList(input.painPoints),
        objections: normalizeEditableList(input.objections),
      },
    ],
    screenshotCandidates: normalizeEditableList(input.screenshotCandidates),
    competitorAnchors: [
      {
        id: currentComparisonAnchor?.id || `${projectId}_comp_1`,
        name: input.comparisonName,
        sourceUrl: currentComparisonAnchor?.sourceUrl || "manual-input",
        note: input.comparisonNote,
      },
    ],
    claims: nextClaims,
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updateProjectSources(projectId: string, input: UpdateProjectSourcesInput) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const nextSources = normalizeProjectSourceItems(currentProject, input);
  const nextScreenshotCandidates = normalizeEditableList(input.screenshotCandidates);
  const nextComparisonName = input.comparisonName.trim() || currentProject.competitorAnchors[0]?.name || "现有手工流程";
  const nextComparisonUrl = input.comparisonUrl.trim() || currentProject.competitorAnchors[0]?.sourceUrl || "manual-input";
  const nextComparisonSummary = input.comparisonSummary.trim();

  const nextProject = synchronizeProject({
    ...currentProject,
    sources: nextSources,
    screenshotCandidates: nextScreenshotCandidates,
    competitorAnchors: [
      {
        id: currentProject.competitorAnchors[0]?.id || `${projectId}_comp_1`,
        name: nextComparisonName,
        sourceUrl: nextComparisonUrl,
        note: nextComparisonSummary,
      },
    ],
    evidences: currentProject.evidences.map((evidence) => {
      const source = nextSources.find((item) => item.id === evidence.sourceItemId);

      return source
        ? {
            ...evidence,
            quoteText: source.summary,
          }
        : evidence;
    }),
    sourceImportDrafts: currentProject.sourceImportDrafts.filter(
      (draft) => !isSourceImportDraftApplied(draft, input),
    ),
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function savePersonalSignalResearchRun(projectId: string, run: SignalResearchRun) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const nextProject = synchronizeProject({
    ...currentProject,
    personalSignalResearchRuns: [
      run,
      ...currentProject.personalSignalResearchRuns.filter((existingRun) => existingRun.id !== run.id),
    ].slice(0, 12),
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return nextProject;
}

export function updatePersonalSignalAccountReview(
  projectId: string,
  input: {
    runId: string;
    accountCandidateId: string;
    reviewStatus: AccountReviewStatus;
  },
) {
  const currentProjects = readProjects();
  const currentProject = currentProjects.find((project) => project.id === projectId);

  if (!currentProject) {
    return null;
  }

  const currentRun = currentProject.personalSignalResearchRuns.find((run) => run.id === input.runId);

  if (!currentRun) {
    return null;
  }

  const nextRun = reviewAccountCandidate(
    currentRun,
    input.accountCandidateId,
    input.reviewStatus,
  );
  const nextProject = synchronizeProject({
    ...currentProject,
    personalSignalResearchRuns: currentProject.personalSignalResearchRuns.map((run) =>
      run.id === input.runId ? nextRun : run,
    ),
  });

  writeProjects(
    currentProjects.map((project) => (project.id === projectId ? nextProject : project)),
  );

  return {
    project: nextProject,
    run: nextRun,
  };
}

export function getProject(projectId: string) {
  const projects = readProjects();
  const directProject = projects.find((project) => project.id === projectId);

  if (directProject) {
    return directProject;
  }

  if (projectId === "ai") {
    const dogfoodProject = projects.find((project) => project.id === firstSliceProject.id);

    return dogfoodProject
      ? synchronizeProject({
          ...dogfoodProject,
          id: "ai",
          name: "AI 冷启动分发资产编译器",
        })
      : null;
  }

  return null;
}

const adjustmentRecommendationBlockPattern = /【审核建议处置(?:\|issue=([^】]+))?】([\s\S]*?)【\/审核建议处置】/;
const adjustmentRecommendationBlockStripPattern = /【审核建议处置(?:\|issue=[^】]+)?】[\s\S]*?【\/审核建议处置】\s*/g;

function getAdjustmentRecommendationSummary(note: string, issueId?: string) {
  const match = note.match(adjustmentRecommendationBlockPattern);
  const manualNote = note.replace(adjustmentRecommendationBlockStripPattern, "").trim();

  if (!match) {
    return {
      recommendationLines: [] as string[],
      manualNote,
      recommendationStatusLabel: null as string | null,
    };
  }

  const blockIssueId = match[1] ?? null;

  if (blockIssueId && issueId && blockIssueId !== issueId) {
    return {
      recommendationLines: [] as string[],
      manualNote,
      recommendationStatusLabel: null as string | null,
    };
  }

  const recommendationLines = match[2]
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter(
      (line) => !line.startsWith("关联审核问题：") && !line.startsWith("关联已处理审核问题："),
    );
  const recommendationStatusLabel =
    recommendationLines.find((line) => line.startsWith("审核建议："))?.match(/“([^”]+)”/)?.[1] ?? null;

  return {
    recommendationLines,
    manualNote,
    recommendationStatusLabel,
  };
}

function buildReviewHandoffSummary(project: FirstSliceProject) {
  const adjustmentMap = new Map(project.assetAdjustments.map((adjustment) => [adjustment.assetId, adjustment]));
  const severityOrder = {
    blocker: 0,
    high: 1,
    medium: 2,
    low: 3,
  } as const;

  const issueProgress = project.reviewIssues.map((issue) => {
    const impactedAssets = project.assetOutputs.filter(
      (asset) =>
        issue.relatedAssetType === asset.assetType ||
        (issue.relatedClaimId ? asset.sourceClaimIds.includes(issue.relatedClaimId) : false),
    );
    const adjustedImpactedAssets = impactedAssets.flatMap((asset) => {
      const adjustment = adjustmentMap.get(asset.id);

      if (!adjustment) {
        return [];
      }

      const issueReceipt = adjustment.issueReviewReceipts.find((receipt) => receipt.issueId === issue.id) ?? null;
      const recommendationSummary = getAdjustmentRecommendationSummary(adjustment.note, issue.id);

      return [
        {
          asset,
          issueReceipt,
          isCurrentReceipt: issueReceipt?.resolutionStatus === issue.resolutionStatus,
          recommendationSummary,
        },
      ];
    });
    const recommendationEchoes = adjustedImpactedAssets.reduce(
      (summary, entry) => {
        if (entry.recommendationSummary.recommendationLines.length === 0) {
          return summary;
        }

        summary.total += 1;

        if (!entry.issueReceipt) {
          summary.missing += 1;
          return summary;
        }

        if (entry.isCurrentReceipt) {
          summary.current += 1;
          return summary;
        }

        summary.stale += 1;
        return summary;
      },
      { total: 0, current: 0, stale: 0, missing: 0 },
    );
    const assetFollowUpTarget = adjustedImpactedAssets
      .filter(
        (entry) =>
          entry.recommendationSummary.recommendationLines.length > 0 &&
          (!entry.issueReceipt || !entry.isCurrentReceipt),
      )
      .map((entry) => ({
        assetId: entry.asset.id,
        assetType: entry.asset.assetType,
        href: `/projects/${project.id}/assets?focusAsset=${entry.asset.id}&focusIssue=${issue.id}#${entry.asset.id}`,
        ctaLabel:
          issue.resolutionStatus === "resolved"
            ? `去${formatAssetType(entry.asset.assetType)}补确认`
            : `去${formatAssetType(entry.asset.assetType)}补回看`,
        hint: !entry.issueReceipt
          ? issue.resolutionStatus === "resolved"
            ? "这张资产还没有当前已处理状态确认。"
            : "这张资产还没有当前状态回看。"
          : issue.resolutionStatus === "resolved"
            ? "这张资产的确认仍停留在旧状态，需要补一次当前确认。"
            : "这张资产的回看仍停留在旧状态，需要重新确认当前状态。",
      }))[0] ?? null;

    return {
      issue,
      impactedAssetCount: impactedAssets.length,
      recommendationEchoes,
      assetFollowUpTarget,
    };
  });

  const summarizeIssueGroup = (resolutionStatus: ReviewIssueResolutionStatus) => {
    const entries = issueProgress.filter(({ issue }) => issue.resolutionStatus === resolutionStatus);
    const recommendationEchoes = entries.reduce(
      (summary, entry) => ({
        total: summary.total + entry.recommendationEchoes.total,
        current: summary.current + entry.recommendationEchoes.current,
        stale: summary.stale + entry.recommendationEchoes.stale,
        missing: summary.missing + entry.recommendationEchoes.missing,
      }),
      { total: 0, current: 0, stale: 0, missing: 0 },
    );
    const issuesWithImpactedAssets = entries.filter(({ impactedAssetCount }) => impactedAssetCount > 0).length;
    const attentionIssueCount = entries.filter(
      ({ recommendationEchoes }) => recommendationEchoes.stale > 0 || recommendationEchoes.missing > 0,
    ).length;

    return {
      issueCount: entries.length,
      issuesWithImpactedAssets,
      attentionIssueCount,
      recommendationEchoes,
    };
  };

  const open = summarizeIssueGroup("open");
  const resolved = summarizeIssueGroup("resolved");
  const followUpIssues = issueProgress
    .filter(
      ({ recommendationEchoes }) =>
        recommendationEchoes.total > 0 &&
        (recommendationEchoes.stale > 0 || recommendationEchoes.missing > 0),
    )
    .sort((left, right) => {
      if (left.issue.resolutionStatus !== right.issue.resolutionStatus) {
        return left.issue.resolutionStatus === "open" ? -1 : 1;
      }

      if (left.issue.severity !== right.issue.severity) {
        return severityOrder[left.issue.severity] - severityOrder[right.issue.severity];
      }

      if (left.recommendationEchoes.missing !== right.recommendationEchoes.missing) {
        return right.recommendationEchoes.missing - left.recommendationEchoes.missing;
      }

      if (left.recommendationEchoes.stale !== right.recommendationEchoes.stale) {
        return right.recommendationEchoes.stale - left.recommendationEchoes.stale;
      }

      return right.impactedAssetCount - left.impactedAssetCount;
    })
    .map(({ issue, impactedAssetCount, recommendationEchoes, assetFollowUpTarget }) => ({
      issueId: issue.id,
      issueType: issue.issueType,
      severity: issue.severity,
      resolutionStatus: issue.resolutionStatus,
      message: issue.message,
      impactedAssetCount,
      recommendationEchoes,
      assetFollowUpTarget,
    }));

  return {
    open,
    resolved,
    outstandingRecommendationCount:
      open.recommendationEchoes.stale +
      open.recommendationEchoes.missing +
      resolved.recommendationEchoes.stale +
      resolved.recommendationEchoes.missing,
    attentionIssueCount: followUpIssues.length,
    followUpIssues,
  };
}

export function getBlockingIssues(project: FirstSliceProject) {
  return project.reviewIssues.filter(
    (issue) =>
      issue.resolutionStatus !== "resolved" &&
      (issue.severity === "high" || issue.severity === "blocker"),
  );
}

function buildExportGate(project: FirstSliceProject) {
  const blockingIssues = getBlockingIssues(project);

  return {
    finalEligible:
      blockingIssues.length === 0 &&
      (project.truthModelStatus === "reviewed" || project.truthModelStatus === "approved"),
    blockingIssueCount: blockingIssues.length,
    allowedFormats: project.exportFormats,
    reason:
      blockingIssues.length > 0
        ? "高严重度 review 问题未处理完之前，最终导出仍然被拦截。"
        : "已经满足最终导出条件。",
  };
}

function buildCompiledObjects(project: FirstSliceProject) {
  const derivedTruth = deriveProductTruth(project);
  const avatarExplainerVideo = buildAvatarExplainerVideo(project, derivedTruth);
  const launchCompilationPlan = buildLaunchDistributionCompilationPlan(project, derivedTruth, avatarExplainerVideo);

  return {
    derivedTruth,
    avatarExplainerVideo,
    launchCompilationPlan,
  };
}

function buildExportBundle(project: FirstSliceProject) {
  const latestSubmittedEventIdByAssetType = [...project.feedbackEvents]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .reduce((eventMap, event) => {
      if (event.eventType === "submitted" && !eventMap.has(event.assetType)) {
        eventMap.set(event.assetType, event.id);
      }

      return eventMap;
    }, new Map<AssetType, string>());
  const compiledObjects = buildCompiledObjects(project);

  const assetOutputs = project.assetOutputs.map((asset) => ({
    ...asset,
    draftAction: getChannelDraftAction(asset),
    writebackActions: getFeedbackWritebackActions(
      project.id,
      asset.assetType,
      latestSubmittedEventIdByAssetType.get(asset.assetType) ?? null,
      `/projects/${project.id}/export`,
    ),
  }));

  return {
    generatedAt: new Date().toISOString(),
    project: {
      id: project.id,
      name: project.name,
      tagline: project.tagline,
      fixedObject: project.fixedObject,
      primaryCta: project.primaryCta,
      channels: project.channels,
      truthModelStatus: project.truthModelStatus,
    },
    compiledObjects: compiledObjects,
    sources: project.sources,
    creativeImports: project.creativeImports,
    truthModel: {
      audienceProfiles: project.audienceProfiles,
      claims: project.claims,
      evidences: project.evidences,
      competitorAnchors: project.competitorAnchors,
      screenshotCandidates: project.screenshotCandidates,
    },
    assetOutputs,
    assetAdjustments: project.assetAdjustments,
    reviewIssues: project.reviewIssues,
    feedbackEvents: project.feedbackEvents,
    exportActions: project.exportActions,
    distributionAssistant: buildBrowserAssistedDistributionTask(project, {
      avatarExplainerVideo: compiledObjects.avatarExplainerVideo,
    }),
    reviewHandoff: buildReviewHandoffSummary(project),
    exportGate: buildExportGate(project),
  };
}

function buildMarkdownExport(project: FirstSliceProject) {
  const bundle = buildExportBundle(project);
  const feedbackEventsById = new Map(bundle.feedbackEvents.map((event) => [event.id, event]));

  const channelLines = bundle.project.channels.length > 0 ? bundle.project.channels.join(" / ") : "未设置";
  const claimsSection =
    bundle.truthModel.claims.length > 0
      ? bundle.truthModel.claims
          .map(
            (claim, index) =>
              `${index + 1}. [${formatClaimStatus(claim.claimStatus)} | ${Math.round(
                claim.confidenceScore * 100,
              )}%] ${claim.statement}`,
          )
          .join("\n")
      : "1. 暂无 claim";
  const assetSection =
    bundle.assetOutputs.length > 0
      ? bundle.assetOutputs
          .map((asset) =>
            [
              `## ${formatAssetType(asset.assetType)}｜${asset.targetChannel}`,
              `### ${asset.title}`,
              "",
              ...asset.body,
              "",
              `CTA：${asset.cta}`,
              `草稿动作：${asset.draftAction.openLabel}`,
              asset.draftAction.openUrl ? `草稿直达：${asset.draftAction.openUrl}` : "草稿直达：当前仅支持复制后手动粘贴",
              "草稿文案：",
              "```text",
              asset.draftAction.draftText,
              "```",
              "结果回写：",
              ...asset.writebackActions.map((action) =>
                `- ${action.label}：${action.href || action.description}`,
              ),
              `来源 Claim：${asset.sourceClaimIds.join(", ") || "无"}`,
            ].join("\n"),
          )
          .join("\n\n")
      : "## 暂无资产输出";
  const reviewSection =
    bundle.reviewIssues.length > 0
      ? bundle.reviewIssues
          .map(
            (issue) =>
              `- [${formatReviewSeverity(issue.severity)} / ${formatReviewIssueResolutionStatus(
                issue.resolutionStatus,
              )}] ${issue.message}`,
          )
          .join("\n")
      : "- 当前没有 review 问题";
  const feedbackSection =
    bundle.feedbackEvents.length > 0
      ? bundle.feedbackEvents
          .map(
            (event) => {
              const executionChecklist = event.publishReceipt?.executionChecklist;
              const checklistCount = executionChecklist
                ? [
                    executionChecklist.materialChecked,
                    executionChecklist.linkChecked,
                    executionChecklist.formatChecked,
                    executionChecklist.scheduleChecked,
                  ].filter(Boolean).length
                : 0;
              const receiptFragments = [
                event.publishReceipt?.channel ? `渠道 ${event.publishReceipt.channel}` : "",
                event.publishReceipt?.scheduledAt ? `计划 ${event.publishReceipt.scheduledAt}` : "",
                event.publishReceipt?.externalUrl ? `链接 ${event.publishReceipt.externalUrl}` : "",
                event.publishReceipt?.externalAcknowledgement
                  ? `外部确认 ${formatFeedbackExternalAcknowledgement(event.publishReceipt.externalAcknowledgement)}`
                  : "",
                event.publishReceipt?.submissionReferenceId
                  ? (() => {
                      const referencedEvent = feedbackEventsById.get(event.publishReceipt.submissionReferenceId);
                      return referencedEvent
                        ? `对应提交 ${referencedEvent.createdAt}`
                        : `对应提交 ${event.publishReceipt.submissionReferenceId}`;
                    })()
                  : "",
                event.publishReceipt?.channelOutcome
                  ? `结果 ${formatFeedbackChannelOutcomeStatus(event.publishReceipt.channelOutcome.status)}`
                  : "",
                event.publishReceipt?.channelOutcome?.rejectionReason
                  ? `拒因 ${event.publishReceipt.channelOutcome.rejectionReason}`
                  : "",
                executionChecklist ? `检查 ${checklistCount}/4` : "",
              ].filter(Boolean);

              return `- ${event.createdAt}｜${formatAssetType(event.assetType)}｜${formatFeedbackEventType(
                event.eventType,
              )}${receiptFragments.length > 0 ? `｜${receiptFragments.join("｜")}` : ""}｜${event.note}`;
            },
          )
          .join("\n")
      : "- 暂无反馈事件";
  const exportHistorySection =
    bundle.exportActions.length > 0
      ? bundle.exportActions
          .map(
            (action) =>
              `- ${action.createdAt}｜${formatExportFormat(action.format)}｜${formatExportBundleState(
                action.bundleState,
              )}｜${action.note}`,
          )
          .join("\n")
      : "- 暂无导出记录";

  return [
    `# ${bundle.project.name}`,
    "",
    bundle.project.tagline,
    "",
    "## 项目摘要",
    `- 固定对象：${bundle.project.fixedObject}`,
    `- 主 CTA：${bundle.project.primaryCta}`,
    `- 渠道：${channelLines}`,
    `- 真相模型状态：${formatTruthModelStatus(bundle.project.truthModelStatus)}`,
    `- 导出状态：${bundle.exportGate.finalEligible ? "可以导出最终版本" : "当前仅可导出草稿包"}`,
    `- 导出原因：${bundle.exportGate.reason}`,
    "",
    "## Claims",
    claimsSection,
    "",
    "## 资产输出",
    assetSection,
    "",
    "## Review",
    reviewSection,
    "",
    "## Feedback",
    feedbackSection,
    "",
    "## Export History",
    exportHistorySection,
  ].join("\n");
}

function buildCopyBlocksExport(project: FirstSliceProject) {
  const bundle = buildExportBundle(project);

  return bundle.assetOutputs
    .map((asset) =>
      [
        `=== ${formatAssetType(asset.assetType)} ===`,
        `标题：${asset.title}`,
        `渠道：${asset.targetChannel}`,
        `草稿动作：${asset.draftAction.openLabel}`,
        `草稿直达：${asset.draftAction.openUrl || "当前仅支持复制后手动粘贴"}`,
        "正文：",
        ...asset.body,
        `CTA：${asset.cta}`,
        "渠道草稿：",
        asset.draftAction.draftText,
        "结果回写：",
        ...asset.writebackActions.map((action) => `${action.label}：${action.href || action.description}`),
        "外部确认：随提交回执写入，不需要额外执行表。",
        `来源 Claim：${asset.sourceClaimIds.join(", ") || "无"}`,
        "",
      ].join("\n"),
    )
    .join("\n");
}

function buildExportArtifact(project: FirstSliceProject, format: ExportFormat) {
  if (format === "markdown") {
    return {
      fileName: `${project.id}-launch-pack.md`,
      mimeType: "text/markdown",
      content: buildMarkdownExport(project),
    };
  }

  if (format === "copy_blocks") {
    return {
      fileName: `${project.id}-copy-blocks.txt`,
      mimeType: "text/plain",
      content: buildCopyBlocksExport(project),
    };
  }

  return {
    fileName: `${project.id}-launch-pack.json`,
    mimeType: "application/json",
    content: JSON.stringify(buildExportBundle(project), null, 2),
  };
}

export function getExportArtifact(projectId: string, format: ExportFormat) {
  const project = getProject(projectId);

  if (!project) {
    return null;
  }

  return buildExportArtifact(project, format);
}

export function getExportBundle(projectId: string) {
  const project = getProject(projectId);

  if (!project) {
    return null;
  }

  return buildExportBundle(project);
}
