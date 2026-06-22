export type PlatformSafetyTier =
  | "public_read"
  | "user_authorized_read"
  | "manual_review_only"
  | "blocked";

export type SignalPlatform =
  | "seed_url"
  | "github"
  | "v2ex"
  | "xiaohongshu"
  | "douyin"
  | "wechat"
  | "weibo"
  | "zhihu"
  | "bilibili"
  | "agent_reach_optional";

export type AccountConfidence = "high" | "medium" | "low";
export type AccountReviewStatus = "confirmed" | "needs_review" | "rejected";

export type NeedSignalType =
  | "pain_signal"
  | "intent_signal"
  | "competitor_signal"
  | "content_interest"
  | "timing_signal"
  | "adoption_signal"
  | "objection_signal";

export interface TargetPerson {
  displayName: string;
  knownAliases: string[];
  roleLabels: string[];
  companyNames: string[];
  seedAccounts: SeedAccountInput[];
  seedUrls: string[];
  researchObjective: string;
}

export interface SeedAccountInput {
  platform: SignalPlatform | string;
  handle: string;
  url?: string;
  note?: string;
}

export interface AccountCandidate {
  id: string;
  platform: SignalPlatform;
  handle: string;
  url: string;
  confidence: AccountConfidence;
  reviewStatus: AccountReviewStatus;
  matchReasons: string[];
  sourceIds: string[];
}

export interface SourceEvidence {
  id: string;
  platform: SignalPlatform;
  sourceUrl: string;
  title: string;
  capturedText: string;
  collectionMode: PlatformSafetyTier;
  accountCandidateId?: string;
  userSupplied: boolean;
  canFeedSignals: boolean;
}

export interface ReviewSearchTask {
  id: string;
  platform: SignalPlatform;
  query: string;
  searchUrl: string;
  suggestedInputs: string[];
  instructions: string;
}

export interface PublicSearchResult {
  title: string;
  url: string;
  snippet: string;
  sourceQuery?: string;
}

export interface PublicPlatformSourceSeed {
  id: string;
  platform: SignalPlatform;
  title: string;
  url: string;
  query: string;
  canFeedTrajectory: boolean;
  reviewOnly: boolean;
  recommendedUse: string;
}

export interface DiscoveredPublicSource {
  id: string;
  platform: SignalPlatform;
  title: string;
  url: string;
  snippet: string;
  sourceQuery: string;
  confidence: AccountConfidence;
  matchReasons: string[];
}

export interface PublicSearchDiscovery {
  queries: string[];
  sourceSeeds: PublicPlatformSourceSeed[];
  discoveredSources: DiscoveredPublicSource[];
  searchedAt: string;
  errors: string[];
}

export interface PublicSearchProvider {
  search: (query: string) => Promise<PublicSearchResult[]>;
}

export interface PublicCommentInput {
  platform: SignalPlatform | string;
  sourceUrl: string;
  text: string;
  contextTitle?: string;
  commentId?: string;
  likeCount?: number;
  subCommentCount?: number;
  publishedAt?: string;
  sourceCommentCount?: number;
}

export interface MediaCrawlerImportParseResult {
  publicComments: PublicCommentInput[];
  skippedRows: number;
  errors: string[];
}

export interface MediaCrawlerPlatformImportPlan {
  platform: "xiaohongshu" | "douyin" | "bilibili";
  mediaCrawlerPlatform: "xhs" | "dy" | "bili";
  label: string;
  query: string;
  searchCommand: string;
  detailCommand: string;
  configHints: string[];
  importTemplate: string;
}

export type MediaCrawlerLocalTaskType = "search" | "detail" | "creator";

export interface MediaCrawlerLocalTask {
  platform: "xiaohongshu" | "douyin" | "bilibili";
  mediaCrawlerPlatform: "xhs" | "dy" | "bili";
  taskType: MediaCrawlerLocalTaskType;
  label: string;
  query: string;
  command: string;
  arguments: string[];
  collectionMode: "user_authorized_read";
  requiresUserAuthorization: boolean;
  maxCommentsPerItem: number;
  maxItemsPerTask: number;
  expectedOutputGlobs: string[];
  pasteBackFields: string[];
  reviewGate: string;
}

export interface MediaCrawlerLocalTaskPackage {
  mode: "local_user_authorized_crawl_task";
  subjectQuery: string;
  setupCommands: string[];
  tasks: MediaCrawlerLocalTask[];
  operatorChecklist: string[];
  windowsUtf8Notes: string[];
  safety: {
    noCredentialStorage: boolean;
    allowedDataFields: string[];
    blockedDataFields: string[];
    blockedActions: string[];
  };
}

export interface MediaCrawlerImportGuide {
  mode: "user_authorized_import";
  subjectQuery: string;
  setupCommands: string[];
  configChecklist: string[];
  platformPlans: MediaCrawlerPlatformImportPlan[];
  localTaskPackage: MediaCrawlerLocalTaskPackage;
  pasteBackTemplate: string;
  safetyNotes: string[];
}

export interface PublicCommentEvidence {
  id: string;
  platform: SignalPlatform;
  sourceUrl: string;
  contextTitle: string;
  excerpt: string;
  collectionMode: PlatformSafetyTier;
  signalTypes: NeedSignalType[];
  sourceEvidenceId: string;
  canFeedSignals: boolean;
  commentId?: string;
  likeCount: number;
  subCommentCount: number;
  publishedAt?: string;
}

export interface CommentFocusItem {
  id: string;
  commentEvidenceId: string;
  platform: SignalPlatform;
  sourceUrl: string;
  excerpt: string;
  priorityScore: number;
  likeCount: number;
  subCommentCount: number;
  signalTypes: NeedSignalType[];
  themeIds: string[];
  reasons: string[];
}

export interface CommentFocusTheme {
  id: string;
  themeId: string;
  label: string;
  summary: string;
  commentCount: number;
  totalLikeCount: number;
  priorityScore: number;
  commercialRelevance: "high" | "medium" | "low";
  signalTypes: NeedSignalType[];
  representativeCommentEvidenceIds: string[];
  evidenceIds: string[];
  suggestedAction: string;
  openQuestions: string[];
}

export interface CommentOpportunityPriority {
  id: string;
  themeId: string;
  title: string;
  stage: "validate_now" | "watch_next" | "park";
  opportunityScore: number;
  commercialRelevance: "high" | "medium" | "low";
  evidenceIds: string[];
  representativeCommentEvidenceIds: string[];
  whyNow: string;
  nextValidationSteps: string[];
  expectedPayoff: string;
  riskNotes: string[];
}

export interface CommentOpportunityPlatformCollectionPlan {
  platform: SignalPlatform;
  collectionMode: PlatformSafetyTier;
  taskType: "public_comment_sample" | "public_search_review" | "manual_source_review";
  query: string;
  instructions: string;
}

export interface CommentOpportunityValidationTask {
  id: string;
  sourceOpportunityId: string;
  themeId: string;
  title: string;
  stage: CommentOpportunityPriority["stage"];
  opportunityScore: number;
  platformCollectionPlan: CommentOpportunityPlatformCollectionPlan[];
  recommendedKeywords: string[];
  validationQuestions: string[];
  sellableAssetHypotheses: string[];
  evidenceGaps: string[];
  evidenceIds: string[];
  safetyNotes: string[];
}

export interface CommentOpportunityValidationTaskPackage {
  generatedAt: string;
  tasks: CommentOpportunityValidationTask[];
  notes: string[];
}

export interface CommentFocusRadar {
  generatedAt: string;
  totalComments: number;
  scoredComments: number;
  topThemes: CommentFocusTheme[];
  topComments: CommentFocusItem[];
  opportunityPriorities: CommentOpportunityPriority[];
  opportunityValidationTaskPackage: CommentOpportunityValidationTaskPackage;
  notes: string[];
}

export interface CommentDemandSignal {
  id: string;
  signalType: NeedSignalType;
  summary: string;
  confidence: AccountConfidence;
  commentEvidenceIds: string[];
  evidenceIds: string[];
  suggestedUse: string;
}

export interface CommentCollectionTask {
  id: string;
  platform: SignalPlatform;
  targetUrl: string;
  contextTitle: string;
  collectionMode: PlatformSafetyTier;
  openUrl: string;
  samplingGoal: string;
  pasteBackFormat: string;
  instructions: string;
  safetyNotes: string[];
}

export type PublicCommentAutoFetchStatus =
  | "sampled"
  | "manual_review_required"
  | "blocked"
  | "failed";

export interface PublicCommentAutoFetchAttempt {
  platform: SignalPlatform;
  sourceUrl: string;
  status: PublicCommentAutoFetchStatus;
  collectionMode: PlatformSafetyTier;
  commentCount: number;
  attemptedPages: number;
  sampledPages: number;
  totalAvailableComments?: number;
  coverageRatio: number;
  reason: string;
  recommendedNextAction: string;
}

export interface PublicCommentAutoFetchReport {
  attemptedAt: string;
  attempts: PublicCommentAutoFetchAttempt[];
  publicComments: PublicCommentInput[];
  totalComments: number;
  totalAvailableComments: number;
  coverageRatio: number;
  skippedSources: string[];
  errors: string[];
}

export type PublicTrajectoryItemType =
  | "video"
  | "article"
  | "post"
  | "reply"
  | "repository"
  | "profile_update";

export type PublicTrajectoryFetchStatus =
  | "sampled"
  | "manual_review_required"
  | "blocked"
  | "failed";

export interface PublicTrajectoryItem {
  id: string;
  platform: SignalPlatform;
  itemType: PublicTrajectoryItemType;
  sourceUrl: string;
  title: string;
  summary: string;
  publishedAt?: string;
  parentSourceUrl: string;
  canFeedCommentSampling: boolean;
}

export interface PublicTrajectorySnapshotInput {
  platform: SignalPlatform | string;
  sourceUrl: string;
  capturedText: string;
  capturedAt?: string;
  captureMode?: "visible_browser_snapshot" | "manual_public_url_list";
  note?: string;
}

export interface PublicTrajectoryFetchAttempt {
  platform: SignalPlatform;
  sourceUrl: string;
  status: PublicTrajectoryFetchStatus;
  collectionMode: PlatformSafetyTier;
  itemCount: number;
  attemptedPages: number;
  sampledPages: number;
  totalAvailableItems?: number;
  coverageRatio: number;
  reason: string;
  recommendedNextAction: string;
}

export interface PublicTrajectoryFetchReport {
  attemptedAt: string;
  attempts: PublicTrajectoryFetchAttempt[];
  items: PublicTrajectoryItem[];
  totalItems: number;
  totalAvailableItems: number;
  coverageRatio: number;
  skippedSources: string[];
  errors: string[];
}

export type PublicSignalCoverageStatus =
  | "complete"
  | "partial"
  | "needs_review"
  | "blocked"
  | "empty";

export interface PublicSignalCoverageBucket {
  requestedSources: number;
  attemptedSources: number;
  sampledSources: number;
  manualReviewSources: number;
  blockedSources: number;
  failedSources: number;
  sampledItems: number;
  totalAvailableItems: number;
  coverageRatio: number;
}

export interface PublicSignalCoverageReport {
  status: PublicSignalCoverageStatus;
  trajectory: PublicSignalCoverageBucket;
  comments: PublicSignalCoverageBucket;
  automaticSourceUrls: string[];
  manualReviewSourceUrls: string[];
  blockedSourceUrls: string[];
  recommendedNextActions: string[];
  notes: string[];
}

export type PersonTrajectoryCandidateType =
  | "account"
  | "platform_search"
  | "public_source"
  | "content_item"
  | "comment_thread";

export type PersonTrajectoryCandidateStatus =
  | "auto_confirmed"
  | "needs_review"
  | "rejected"
  | "blocked";

export interface PersonTrajectoryCandidate {
  id: string;
  candidateType: PersonTrajectoryCandidateType;
  platform: SignalPlatform;
  label: string;
  url: string;
  confidence: AccountConfidence;
  status: PersonTrajectoryCandidateStatus;
  rank: number;
  matchedAliases: string[];
  evidenceIds: string[];
  reasons: string[];
}

export type PersonTrajectoryNodeType =
  | "target"
  | "alias"
  | "platform"
  | "account_candidate"
  | "public_source"
  | "trajectory_item"
  | "comment_signal";

export interface PersonTrajectoryNode {
  id: string;
  nodeType: PersonTrajectoryNodeType;
  label: string;
  platform?: SignalPlatform;
  url?: string;
  confidence?: AccountConfidence;
  status?: PersonTrajectoryCandidateStatus;
}

export interface PersonTrajectoryEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  relation:
    | "has_alias"
    | "searched_platform"
    | "matched_public_source"
    | "matched_public_trajectory"
    | "needs_manual_confirmation"
    | "supports_need_signal";
  confidence: AccountConfidence;
  evidenceIds: string[];
}

export interface PersonTrajectoryGraphMetrics {
  totalCandidates: number;
  autoCompletedItems: number;
  needsReviewItems: number;
  platformCoverage: SignalPlatform[];
  contentItemCount: number;
  commentSignalCount: number;
}

export type PersonTrajectoryExpansionIntent =
  | "recent_30_days"
  | "bilibili_video_search"
  | "douyin_video_search"
  | "wechat_article_search"
  | "public_interview_article"
  | "comment_need_search";

export interface PersonTrajectoryExpansionQuery {
  id: string;
  platform: SignalPlatform;
  intent: PersonTrajectoryExpansionIntent;
  query: string;
  searchUrl: string;
  priority: "high" | "medium" | "low";
  canRunAutomatically: boolean;
  requiresManualConfirmation: boolean;
  reason: string;
}

export interface PersonTrajectoryGraph {
  completionStatus: PublicSignalCoverageStatus;
  subjectAliases: string[];
  rankedCandidates: PersonTrajectoryCandidate[];
  followUpQueries: PersonTrajectoryExpansionQuery[];
  nodes: PersonTrajectoryNode[];
  edges: PersonTrajectoryEdge[];
  metrics: PersonTrajectoryGraphMetrics;
  openGaps: string[];
  safetyNotes: string[];
}

export interface PersonTrajectoryCompletionReport extends PersonTrajectoryGraph {
}

export type ChinaLast30DaysPlatformMode =
  | "automatic_public_read"
  | "reviewable_public_candidates"
  | "historical_context_only"
  | "blocked";

export interface ChinaLast30DaysWindow {
  from: string;
  to: string;
  label: string;
}

export interface ChinaLast30DaysPlatformPlan {
  platform: SignalPlatform;
  label: string;
  query: string;
  searchUrl: string;
  mode: ChinaLast30DaysPlatformMode;
  collectionMode: PlatformSafetyTier;
  timeScope: "last_30_days_primary" | "historical_context";
  canAutoFetchTrajectory: boolean;
  canAutoFetchComments: boolean;
  requiresManualConfirmation: boolean;
  expectedSignals: string[];
  safetyNotes: string[];
}

export interface ChinaLast30DaysPersonPlan {
  mode: "china_last_30_days_person";
  lookbackDays: number;
  primaryWindow: ChinaLast30DaysWindow;
  historyContextPolicy: string;
  subjectQuery: string;
  platformPlans: ChinaLast30DaysPlatformPlan[];
  recommendedRunOrder: string[];
}

export interface ChinaLast30DaysEvidenceCluster {
  id: string;
  title: string;
  summary: string;
  signalTypes: NeedSignalType[];
  platformMix: SignalPlatform[];
  evidenceIds: string[];
  trajectoryItemUrls: string[];
  commentEvidenceIds: string[];
  confidence: AccountConfidence;
  recencyFit: "primary_window" | "historical_context" | "mixed";
  commercialRelevance: string;
  openQuestions: string[];
}

export interface ChinaLast30DaysOpportunityBrief {
  primaryWindowSummary: string;
  historyContextSummary: string;
  commercialOpenings: string[];
  strongestEvidence: string[];
  openQuestions: string[];
}

export interface ChinaLast30DaysPersonReport {
  mode: "china_last_30_days_person";
  lookbackDays: number;
  generatedAt: string;
  plan: ChinaLast30DaysPersonPlan;
  clusters: ChinaLast30DaysEvidenceCluster[];
  topSignals: string[];
  opportunityBrief: ChinaLast30DaysOpportunityBrief;
  safetyNotes: string[];
}

export interface NeedSignal {
  id: string;
  signalType: NeedSignalType;
  summary: string;
  confidence: AccountConfidence;
  evidenceIds: string[];
  suggestedUse: string;
}

export type BusinessOpportunityType =
  | "content_asset"
  | "workflow_tooling"
  | "creator_collaboration"
  | "research_validation";

export interface BusinessOpportunityHypothesis {
  id: string;
  opportunityType: BusinessOpportunityType;
  title: string;
  summary: string;
  targetNeed: string;
  confidence: AccountConfidence;
  evidenceIds: string[];
  recommendedNextStep: string;
  openQuestions: string[];
}

export interface OpportunityMap {
  topNeeds: string[];
  repeatedPainPatterns: string[];
  mentionedTools: string[];
  activeTopics: string[];
  recentTimingSignals: string[];
  contentAngles: string[];
  evidenceCoverage: string[];
  evidenceBackedConclusions: string[];
  commercialOpportunityHypotheses: BusinessOpportunityHypothesis[];
  openQuestions: string[];
}

export interface SafetyReportEntry {
  platform: SignalPlatform;
  label: string;
  tier: PlatformSafetyTier;
  collectionMode: string;
  allowedInputs: string[];
  blockedActions: string[];
}

export interface SafetyReport {
  entries: SafetyReportEntry[];
  blockedSources: string[];
  manualReviewSources: string[];
  notes: string[];
}

export type HumanReadableBriefDecision =
  | "act_now"
  | "validate_first"
  | "collect_more_evidence";

export type HumanReadableBriefEvidenceQuality =
  | "strong"
  | "directional"
  | "thin";

export type HumanReadableBriefActionType =
  | "collect_more_public_evidence"
  | "validate_offer"
  | "review_identity"
  | "park_or_watch";

export interface HumanReadableBriefOpportunityCard {
  id: string;
  themeId?: string;
  title: string;
  stage: "validate_now" | "watch_next" | "park";
  opportunityScore: number;
  whyItMatters: string;
  evidenceSummary: string;
  evidenceIds: string[];
  validationTaskIds: string[];
  suggestedValidation: string;
  openQuestions: string[];
}

export interface HumanReadableBriefAction {
  id: string;
  actionType: HumanReadableBriefActionType;
  title: string;
  rationale: string;
  sourceIds: string[];
}

export interface HumanReadableSignalBrief {
  generatedAt: string;
  title: string;
  decision: HumanReadableBriefDecision;
  decisionLabel: string;
  evidenceQuality: HumanReadableBriefEvidenceQuality;
  evidenceQualityLabel: string;
  executiveSummary: string;
  sourceCoverageSummary: string;
  topTakeaways: string[];
  opportunityCards: HumanReadableBriefOpportunityCard[];
  nextBestActions: HumanReadableBriefAction[];
  evidenceLimits: string[];
  safetySummary: string[];
  openQuestions: string[];
}

export interface SignalResearchRun {
  id: string;
  projectId: string;
  target: TargetPerson;
  accountCandidates: AccountCandidate[];
  evidences: SourceEvidence[];
  publicCommentEvidences: PublicCommentEvidence[];
  commentFocusRadar: CommentFocusRadar;
  publicCommentAutoFetch: PublicCommentAutoFetchReport;
  publicTrajectoryFetch: PublicTrajectoryFetchReport;
  publicSignalCoverage: PublicSignalCoverageReport;
  personTrajectoryGraph: PersonTrajectoryGraph;
  chinaLast30Days: ChinaLast30DaysPersonReport;
  discoveredSources: DiscoveredPublicSource[];
  publicSearchDiscovery?: PublicSearchDiscovery;
  searchTasks: ReviewSearchTask[];
  commentCollectionTasks: CommentCollectionTask[];
  needSignals: NeedSignal[];
  commentDemandSignals: CommentDemandSignal[];
  opportunityMap: OpportunityMap;
  safetyReport: SafetyReport;
  humanReadableBrief: HumanReadableSignalBrief;
  createdAt: string;
  status: "completed";
}

export interface BuildPersonalSignalResearchRunInput {
  projectId: string;
  displayName: string;
  knownAliases?: string[];
  roleLabels?: string[];
  companyNames?: string[];
  seedAccounts?: SeedAccountInput[];
  seedUrls?: string[];
  publicComments?: PublicCommentInput[];
  discoveredSources?: DiscoveredPublicSource[];
  publicSearchDiscovery?: PublicSearchDiscovery;
  publicCommentAutoFetch?: PublicCommentAutoFetchReport;
  publicTrajectoryFetch?: PublicTrajectoryFetchReport;
  publicTrajectorySnapshots?: PublicTrajectorySnapshotInput[];
  researchObjective?: string;
}

export interface RunPersonalSignalResearchInput extends BuildPersonalSignalResearchRunInput {
  publicSearchProvider?: PublicSearchProvider;
  maxTrajectoryItemsPerSource?: number;
  maxTrajectoryPagesPerSource?: number;
  maxCommentsPerUrl?: number;
  maxCommentPagesPerUrl?: number;
  fetchTrajectoryHtml?: (url: string) => Promise<string>;
  fetchTrajectoryJson?: (url: string) => Promise<unknown>;
  fetchCommentHtml?: (url: string) => Promise<string>;
  fetchCommentJson?: (url: string) => Promise<unknown>;
}
