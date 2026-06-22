import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const repoRoot = join(root, "..", "..");

function read(path, base = root) {
  const fullPath = join(base, path);

  if (!existsSync(fullPath)) {
    throw new Error(`${path} does not exist`);
  }

  return readFileSync(fullPath, "utf8");
}

function assertContains(file, expected, note, base = root) {
  const content = read(file, base);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note, base = root) {
  const content = read(file, base);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const packageFiles = [
  "packages/personal-signal-research/package.json",
  "packages/personal-signal-research/tsconfig.json",
  "packages/personal-signal-research/src/index.ts",
  "packages/personal-signal-research/src/types.ts",
  "packages/personal-signal-research/src/platforms.ts",
  "packages/personal-signal-research/src/research.ts",
  "packages/personal-signal-research/src/comment-fetch.ts",
  "packages/personal-signal-research/src/comment-focus.ts",
  "packages/personal-signal-research/src/media-crawler-import.ts",
  "packages/personal-signal-research/src/trajectory-fetch.ts",
  "packages/personal-signal-research/src/person-trajectory.ts",
  "packages/personal-signal-research/src/china-last30days.ts",
  "packages/personal-signal-research/src/human-readable-brief.ts",
];

for (const file of packageFiles) {
  if (!existsSync(join(repoRoot, file))) {
    throw new Error(`missing personal signal research package file: ${file}`);
  }
}

const typeChecks = [
  ["src/types.ts", "export interface TargetPerson", "target person type"],
  ["src/types.ts", "export interface AccountCandidate", "account candidate type"],
  ["src/types.ts", "export interface SourceEvidence", "source evidence type"],
  ["src/types.ts", "export interface ReviewSearchTask", "review search task type"],
  ["src/types.ts", "export interface PublicSearchResult", "public search result type"],
  ["src/types.ts", "export interface PublicPlatformSourceSeed", "public platform source seed type"],
  ["src/types.ts", "export interface DiscoveredPublicSource", "discovered public source type"],
  ["src/types.ts", "export interface PublicSearchDiscovery", "public search discovery type"],
  ["src/types.ts", "sourceSeeds", "public discovery source seed field"],
  ["src/types.ts", "export interface PublicCommentInput", "public comment input type"],
  ["src/types.ts", "export interface PublicCommentEvidence", "public comment evidence type"],
  ["src/types.ts", "export interface CommentFocusItem", "comment focus item type"],
  ["src/types.ts", "export interface CommentFocusTheme", "comment focus theme type"],
  ["src/types.ts", "export interface CommentOpportunityPriority", "comment opportunity priority type"],
  ["src/types.ts", "export interface CommentOpportunityPlatformCollectionPlan", "comment opportunity platform collection plan type"],
  ["src/types.ts", "export interface CommentOpportunityValidationTask", "comment opportunity validation task type"],
  ["src/types.ts", "export interface CommentOpportunityValidationTaskPackage", "comment opportunity validation task package type"],
  ["src/types.ts", "opportunityValidationTaskPackage", "comment opportunity validation task package field"],
  ["src/types.ts", "platformCollectionPlan", "comment opportunity validation platform collection plan field"],
  ["src/types.ts", "recommendedKeywords", "comment opportunity validation keywords field"],
  ["src/types.ts", "validationQuestions", "comment opportunity validation questions field"],
  ["src/types.ts", "sellableAssetHypotheses", "comment opportunity sellable asset hypotheses field"],
  ["src/types.ts", "evidenceGaps", "comment opportunity evidence gaps field"],
  ["src/types.ts", "export interface CommentFocusRadar", "comment focus radar type"],
  ["src/types.ts", "export interface MediaCrawlerImportParseResult", "MediaCrawler import parse result type"],
  ["src/types.ts", "export interface MediaCrawlerImportGuide", "MediaCrawler import guide type"],
  ["src/types.ts", "export interface MediaCrawlerPlatformImportPlan", "MediaCrawler platform import plan type"],
  ["src/types.ts", "export interface MediaCrawlerLocalTask", "MediaCrawler local authorized task type"],
  ["src/types.ts", "export interface MediaCrawlerLocalTaskPackage", "MediaCrawler local task package type"],
  ["src/types.ts", "localTaskPackage", "MediaCrawler import guide local task package field"],
  ["src/types.ts", "export interface CommentDemandSignal", "comment demand signal type"],
  ["src/types.ts", "export interface CommentCollectionTask", "comment collection task type"],
  ["src/types.ts", "export interface PublicCommentAutoFetchAttempt", "public comment auto-fetch attempt type"],
  ["src/types.ts", "export interface PublicCommentAutoFetchReport", "public comment auto-fetch report type"],
  ["src/types.ts", "attemptedPages", "public comment attempted pages field"],
  ["src/types.ts", "sampledPages", "public comment sampled pages field"],
  ["src/types.ts", "totalAvailableComments", "public comment total available comments field"],
  ["src/types.ts", "recommendedNextAction", "attempt recommended next action field"],
  ["src/types.ts", "export interface RunPersonalSignalResearchInput", "end-to-end personal signal runner input type"],
  ["src/types.ts", "export interface PublicTrajectoryItem", "public trajectory item type"],
  ["src/types.ts", "export interface PublicTrajectorySnapshotInput", "public trajectory visible snapshot input type"],
  ["src/types.ts", "export interface PublicTrajectoryFetchReport", "public trajectory fetch report type"],
  ["src/types.ts", "coverageRatio", "public trajectory coverage ratio field"],
  ["src/types.ts", "attemptedPages", "public trajectory attempted pages field"],
  ["src/types.ts", "totalAvailableItems", "public trajectory total available items field"],
  ["src/types.ts", "export interface PublicSignalCoverageReport", "run-level public signal coverage report type"],
  ["src/types.ts", "manualReviewSourceUrls", "run-level manual review coverage source URLs"],
  ["src/types.ts", "recommendedNextActions", "run-level coverage next actions"],
  ["src/types.ts", "export interface PersonTrajectoryGraph", "person trajectory graph type"],
  ["src/types.ts", "export interface PersonTrajectoryCandidate", "person trajectory candidate type"],
  ["src/types.ts", "export interface PersonTrajectoryExpansionQuery", "person trajectory expansion query type"],
  ["src/types.ts", "export interface PersonTrajectoryCompletionReport", "person trajectory completion report type"],
  ["src/types.ts", "followUpQueries", "person trajectory graph follow-up query field"],
  ["src/types.ts", "personTrajectoryGraph", "research run person trajectory graph field"],
  ["src/types.ts", "export interface ChinaLast30DaysPersonPlan", "China last-30-days person plan type"],
  ["src/types.ts", "export interface ChinaLast30DaysPlatformPlan", "China last-30-days platform plan type"],
  ["src/types.ts", "export interface ChinaLast30DaysEvidenceCluster", "China last-30-days evidence cluster type"],
  ["src/types.ts", "export interface ChinaLast30DaysPersonReport", "China last-30-days person report type"],
  ["src/types.ts", "chinaLast30Days", "research run China last-30-days report field"],
  ["src/types.ts", "export interface HumanReadableSignalBrief", "human-readable signal brief type"],
  ["src/types.ts", "export interface HumanReadableBriefOpportunityCard", "human-readable opportunity card type"],
  ["src/types.ts", "export interface HumanReadableBriefAction", "human-readable next action type"],
  ["src/types.ts", "humanReadableBrief", "research run human-readable brief field"],
  ["src/types.ts", "executiveSummary", "human-readable brief executive summary field"],
  ["src/types.ts", "decision", "human-readable brief decision field"],
  ["src/types.ts", "decisionLabel", "human-readable brief decision label field"],
  ["src/types.ts", "evidenceQualityLabel", "human-readable brief evidence quality label field"],
  ["src/types.ts", "topTakeaways", "human-readable brief top takeaways field"],
  ["src/types.ts", "opportunityCards", "human-readable brief opportunity cards field"],
  ["src/types.ts", "nextBestActions", "human-readable brief next actions field"],
  ["src/types.ts", "evidenceLimits", "human-readable brief evidence limits field"],
  ["src/types.ts", "export interface NeedSignal", "need signal type"],
  ["src/types.ts", "export interface BusinessOpportunityHypothesis", "business opportunity hypothesis type"],
  ["src/types.ts", "export interface OpportunityMap", "opportunity map type"],
  ["src/types.ts", "commercialOpportunityHypotheses", "opportunity map business hypothesis field"],
  ["src/types.ts", "evidenceBackedConclusions", "opportunity map evidence conclusion field"],
  ["src/types.ts", "export interface SafetyReport", "safety report type"],
  ["src/types.ts", "export interface SignalResearchRun", "research run type"],
  ["src/types.ts", "publicCommentEvidences", "research run public comment evidence field"],
  ["src/types.ts", "publicCommentAutoFetch", "research run public comment auto-fetch report field"],
  ["src/types.ts", "publicTrajectoryFetch", "research run public trajectory fetch report field"],
  ["src/types.ts", "publicSignalCoverage", "research run public signal coverage report field"],
  ["src/types.ts", "commentDemandSignals", "research run comment demand signal field"],
  ["src/types.ts", "commentCollectionTasks", "research run comment collection task field"],
  ["src/platforms.ts", "public_read", "public readability tier"],
  ["src/platforms.ts", "user_authorized_read", "authorized readability tier"],
  ["src/platforms.ts", "manual_review_only", "manual-review readability tier"],
  ["src/platforms.ts", "blocked", "blocked readability tier"],
  ["src/platforms.ts", "agent_reach_optional", "optional Agent Reach adapter marker"],
  ["src/platforms.ts", "xiaohongshu", "China-first Xiaohongshu platform"],
  ["src/platforms.ts", "douyin", "China-first Douyin platform"],
  ["src/platforms.ts", "wechat", "China-first WeChat platform"],
  ["src/public-search.ts", "buildPublicSearchQueries", "public search query builder"],
  ["src/public-search.ts", "buildPublicPlatformSourceSeeds", "subject-first platform source seed builder"],
  ["src/public-search.ts", "discoverPublicSignalSources", "public discovery runner"],
  ["src/public-search.ts", "search.bilibili.com/all", "Bilibili platform search seed URL"],
  ["src/public-search.ts", "site:douyin.com", "Douyin site query"],
  ["src/public-search.ts", "site:bilibili.com", "Bilibili site query"],
  ["src/public-search.ts", "site:mp.weixin.qq.com", "WeChat article site query"],
  ["src/comment-fetch.ts", "parseV2exPublicReplies", "V2EX public reply parser"],
  ["src/comment-fetch.ts", "parseBilibiliPublicReplies", "Bilibili public reply parser"],
  ["src/comment-fetch.ts", "fetchBilibiliPublicReplies", "Bilibili public reply fetcher"],
  ["src/comment-fetch.ts", "fetchBilibiliClassicPublicReplies", "Bilibili classic public reply fallback"],
  ["src/comment-fetch.ts", "/x/v2/reply?", "Bilibili classic public reply endpoint"],
  ["src/comment-fetch.ts", "fetchPublicCommentSamples", "bounded public comment auto-fetcher"],
  ["src/comment-fetch.ts", "buildRecommendedCommentNextAction", "public comment next action builder"],
  ["src/comment-fetch.ts", "maxPagesPerUrl", "bounded public comment pagination"],
  ["src/comment-fetch.ts", "AbortSignal.timeout", "bounded public comment network timeout"],
  ["src/comment-fetch.ts", "manual_review_required", "manual review auto-fetch status"],
  ["src/comment-focus.ts", "buildCommentFocusRadar", "comment focus radar builder"],
  ["src/comment-focus.ts", "buildOpportunityValidationTaskPackage", "comment opportunity validation task package builder"],
  ["src/comment-focus.ts", "priorityScore", "comment priority score"],
  ["src/comment-focus.ts", "opportunityScore", "comment opportunity priority score"],
  ["src/comment-focus.ts", "nextValidationSteps", "comment opportunity validation steps"],
  ["src/comment-focus.ts", "platformCollectionPlan", "comment opportunity platform collection plan builder"],
  ["src/comment-focus.ts", "recommendedKeywords", "comment opportunity recommended keywords builder"],
  ["src/comment-focus.ts", "validationQuestions", "comment opportunity validation questions builder"],
  ["src/comment-focus.ts", "sellableAssetHypotheses", "comment opportunity sellable asset hypotheses builder"],
  ["src/comment-focus.ts", "evidenceGaps", "comment opportunity evidence gaps builder"],
  ["src/comment-focus.ts", "commercialRelevance", "comment commercial relevance"],
  ["src/comment-focus.ts", "representativeCommentEvidenceIds", "focus theme representative evidence links"],
  ["src/media-crawler-import.ts", "parseMediaCrawlerComments", "MediaCrawler exported comment parser"],
  ["src/media-crawler-import.ts", "buildMediaCrawlerImportGuide", "MediaCrawler local run guide builder"],
  ["src/media-crawler-import.ts", "comment_content", "MediaCrawler comment content field"],
  ["src/media-crawler-import.ts", "note_url", "MediaCrawler Xiaohongshu source URL field"],
  ["src/media-crawler-import.ts", "aweme_id", "MediaCrawler Douyin video id field"],
  ["src/media-crawler-import.ts", "ENABLE_GET_COMMENTS", "MediaCrawler comment crawl config instruction"],
  ["src/media-crawler-import.ts", "--platform xhs", "MediaCrawler Xiaohongshu command template"],
  ["src/media-crawler-import.ts", "--platform dy", "MediaCrawler Douyin command template"],
  ["src/media-crawler-import.ts", "buildMediaCrawlerLocalTaskPackage", "MediaCrawler local authorized task package builder"],
  ["src/media-crawler-import.ts", "python -X utf8", "MediaCrawler Windows-safe UTF-8 command"],
  ["src/media-crawler-import.ts", "--max_comments_count_singlenotes", "MediaCrawler bounded comment count command"],
  ["src/media-crawler-import.ts", "expectedOutputGlobs", "MediaCrawler expected export file hints"],
  ["src/trajectory-fetch.ts", "parseBilibiliSpaceVideos", "Bilibili public trajectory parser"],
  ["src/trajectory-fetch.ts", "parseBilibiliPublicVideo", "Bilibili public video trajectory parser"],
  ["src/trajectory-fetch.ts", "deriveBilibiliSpaceUrlFromVideo", "Bilibili video to public space trajectory derivation"],
  ["src/trajectory-fetch.ts", "parseBilibiliSearchTrajectorySources", "Bilibili search result trajectory source parser"],
  ["src/trajectory-fetch.ts", "parseBilibiliSearchApiTrajectorySources", "Bilibili search API trajectory source parser"],
  ["src/trajectory-fetch.ts", "/x/web-interface/search/type", "Bilibili public search API endpoint"],
  ["src/trajectory-fetch.ts", "parseV2exMemberTrajectoryItems", "V2EX public member trajectory parser"],
  ["src/trajectory-fetch.ts", "parseGitHubPublicRepositories", "GitHub public repository trajectory parser"],
  ["src/trajectory-fetch.ts", "parseGitHubPublicEvents", "GitHub public event trajectory parser"],
  ["src/trajectory-fetch.ts", "/events/public", "GitHub public events endpoint"],
  ["src/trajectory-fetch.ts", "parseDouyinProfileVideoLinks", "Douyin public profile video candidate parser"],
  ["src/trajectory-fetch.ts", "parseDouyinSearchTrajectoryItems", "Douyin public search video candidate parser"],
  ["src/trajectory-fetch.ts", "isSupportedDouyinSearchPage", "Douyin public search source support"],
  ["src/trajectory-fetch.ts", "parseDouyinVisibleSnapshotVideoLinks", "Douyin visible browser snapshot video parser"],
  ["src/trajectory-fetch.ts", "buildPublicTrajectorySnapshotReport", "public trajectory snapshot report builder"],
  ["src/trajectory-fetch.ts", "isSupportedDouyinProfile", "Douyin public profile source support"],
  ["src/trajectory-fetch.ts", "parsePublicPageTrajectoryItems", "public page trajectory parser"],
  ["src/trajectory-fetch.ts", "fetchPublicTrajectoryItems", "public trajectory fetcher"],
  ["src/trajectory-fetch.ts", "buildRecommendedTrajectoryNextAction", "public trajectory next action builder"],
  ["src/trajectory-fetch.ts", "maxPagesPerSource", "bounded trajectory pagination"],
  ["src/trajectory-fetch.ts", "fetchHtml", "public HTML trajectory fetch input"],
  ["src/trajectory-fetch.ts", "AbortSignal.timeout", "bounded trajectory network timeout"],
  ["src/trajectory-fetch.ts", "video", "public trajectory video item kind"],
  ["src/person-trajectory.ts", "discoverSubjectAliases", "subject alias discovery builder"],
  ["src/person-trajectory.ts", "discoverPublicTrajectorySources", "public trajectory source discovery builder"],
  ["src/person-trajectory.ts", "buildPersonTrajectoryExpansionQueries", "person trajectory expansion query builder"],
  ["src/person-trajectory.ts", "rankTrajectoryCandidates", "trajectory candidate ranker"],
  ["src/person-trajectory.ts", "buildPersonTrajectoryGraph", "person trajectory graph builder"],
  ["src/person-trajectory.ts", "autoCompletePersonTrajectory", "person trajectory auto-completion builder"],
  ["src/china-last30days.ts", "buildChinaLast30DaysPersonPlan", "China last-30-days plan builder"],
  ["src/china-last30days.ts", "buildChinaLast30DaysPersonReport", "China last-30-days report builder"],
  ["src/china-last30days.ts", "historyContextPolicy", "history should be context-only"],
  ["src/china-last30days.ts", "reviewable_public_candidates", "reviewable China platform candidate mode"],
  ["src/china-last30days.ts", "automatic_public_read", "automatic public read platform mode"],
  ["src/human-readable-brief.ts", "buildHumanReadableSignalBrief", "human-readable signal brief builder"],
  ["src/human-readable-brief.ts", "decisionLabel", "human-readable decision label builder"],
  ["src/human-readable-brief.ts", "evidenceQualityLabel", "human-readable evidence quality label builder"],
  ["src/human-readable-brief.ts", "executiveSummary", "human-readable executive summary builder"],
  ["src/human-readable-brief.ts", "opportunityCards", "human-readable opportunity cards builder"],
  ["src/human-readable-brief.ts", "nextBestActions", "human-readable next best actions builder"],
  ["src/human-readable-brief.ts", "evidenceLimits", "human-readable evidence limits builder"],
  ["src/types.ts", "\"reply\"", "public trajectory reply item kind"],
  ["src/types.ts", "\"repository\"", "public trajectory repository item kind"],
  ["src/research.ts", "buildPersonalSignalResearchRun", "research run builder"],
  ["src/research.ts", "runPersonalSignalResearch", "end-to-end research runner"],
  ["src/research.ts", "buildChinaLast30DaysPersonReport", "research run China last-30-days report integration"],
  ["src/research.ts", "buildHumanReadableSignalBrief", "research run human-readable brief integration"],
  ["src/research.ts", "publicTrajectorySnapshots", "runner visible snapshot trajectory input"],
  ["src/research.ts", "autoCompletePersonTrajectory", "research run person trajectory auto-completion integration"],
  ["src/research.ts", "personTrajectoryGraph", "research run person trajectory graph output"],
  ["src/public-search.ts", "buildPersonTrajectoryExpansionQueries", "public search uses person trajectory expansion queries"],
  ["src/research.ts", "buildSignalResearchSourceUrls", "runner trajectory source URL builder"],
  ["src/research.ts", "buildSignalResearchCommentSourceUrls", "runner comment source URL builder"],
  ["src/research.ts", "buildPublicSignalCoverageReport", "run-level public signal coverage builder"],
  ["src/research.ts", "buildPublicCommentEvidences", "public comment evidence builder"],
  ["src/research.ts", "buildCommentDemandSignals", "comment demand signal builder"],
  ["src/research.ts", "buildCommentCollectionTasks", "comment collection task builder"],
  ["src/research.ts", "buildReviewSearchTasks", "manual platform review search tasks"],
  ["src/research.ts", "buildBusinessOpportunityHypotheses", "business opportunity hypothesis builder"],
  ["src/research.ts", "reviewAccountCandidate", "account review helper"],
  ["src/research.ts", "pain_signal", "pain signal extraction"],
  ["src/research.ts", "intent_signal", "intent signal extraction"],
  ["src/research.ts", "competitor_signal", "competitor signal extraction"],
  ["src/research.ts", "content_interest", "content interest extraction"],
  ["src/research.ts", "timing_signal", "timing signal extraction"],
  ["src/research.ts", "adoption_signal", "adoption signal extraction"],
  ["src/research.ts", "objection_signal", "objection signal extraction"],
];

for (const [file, expected, note] of typeChecks) {
  assertContains(`packages/personal-signal-research/${file}`, expected, note, repoRoot);
}

const appChecks = [
  ["src/lib/first-slice-project.ts", "personalSignalResearchRuns", "project stores personal signal runs"],
  ["src/lib/first-slice-project.ts", "publicCommentAutoFetch", "project stores public comment auto-fetch reports"],
  ["src/lib/first-slice-project.ts", "publicTrajectoryFetch", "project stores public trajectory fetch reports"],
  ["src/lib/first-slice-project.ts", "chinaLast30Days", "project stores China last-30-days person reports"],
  ["src/lib/first-slice-project.ts", "personTrajectoryGraph", "project stores person trajectory graph reports"],
  ["src/lib/first-slice-project.ts", "savePersonalSignalResearchRun", "research run persistence"],
  ["src/lib/first-slice-project.ts", "updatePersonalSignalAccountReview", "account review persistence"],
  ["src/components/project-frame.tsx", "\"signals\"", "signals project nav step"],
  ["src/components/project-frame.tsx", "个人线索", "signals nav label"],
  ["src/app/projects/[projectId]/signals/page.tsx", "PersonalSignalResearchPanel", "signals page panel"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"human-readable-brief\"", "human-readable final brief panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "最终简报", "human-readable final brief panel label"],
  ["src/components/personal-signal-research-panel.tsx", "humanReadableBrief", "human-readable final brief rendering"],
  ["src/components/personal-signal-research-panel.tsx", "executiveSummary", "human-readable executive summary rendering"],
  ["src/components/personal-signal-research-panel.tsx", "decision", "human-readable decision rendering"],
  ["src/components/personal-signal-research-panel.tsx", "decisionLabel", "human-readable decision label rendering"],
  ["src/components/personal-signal-research-panel.tsx", "evidenceQualityLabel", "human-readable evidence quality label rendering"],
  ["src/components/personal-signal-research-panel.tsx", "topTakeaways", "human-readable takeaway rendering"],
  ["src/components/personal-signal-research-panel.tsx", "opportunityCards", "human-readable opportunity card rendering"],
  ["src/components/personal-signal-research-panel.tsx", "nextBestActions", "human-readable next action rendering"],
  ["src/components/personal-signal-research-panel.tsx", "evidenceLimits", "human-readable evidence limits rendering"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"target-setup\"", "target setup panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"account-candidates\"", "candidate panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "公开检索任务", "manual review search task panel"],
  ["src/components/personal-signal-research-panel.tsx", "searchTasks", "manual review search task rendering"],
  ["src/components/personal-signal-research-panel.tsx", "publicTrajectoryFetch", "public trajectory report rendering"],
  ["src/components/personal-signal-research-panel.tsx", "publicCommentAutoFetch", "public comment auto-fetch report rendering"],
  ["src/components/personal-signal-research-panel.tsx", "publicSignalCoverage", "run-level public signal coverage rendering"],
  ["src/components/personal-signal-research-panel.tsx", "自动穿透覆盖", "run-level coverage panel label"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"person-trajectory-graph\"", "person trajectory graph panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "personTrajectoryGraph", "person trajectory graph rendering"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"trajectory-follow-up-queries\"", "person trajectory follow-up query panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "followUpQueries", "person trajectory follow-up query rendering"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"china-last30days\"", "China last-30-days person report panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "近 30 天人物穿透", "China last-30-days person report panel label"],
  ["src/components/personal-signal-research-panel.tsx", "researchDepth", "research depth form field"],
  ["src/components/personal-signal-research-panel.tsx", "深度公开穿透", "deep public crawl UI option"],
  ["src/components/personal-signal-research-panel.tsx", "standard_public", "standard public crawl option"],
  ["src/components/personal-signal-research-panel.tsx", "deep_public", "deep public crawl option"],
  ["src/components/personal-signal-research-panel.tsx", "自动平台入口", "subject-first platform source seed rendering"],
  ["src/components/personal-signal-research-panel.tsx", "sourceSeeds", "public search source seed rendering"],
  ["src/components/personal-signal-research-panel.tsx", "建议下一步", "attempt next action rendering"],
  ["src/components/personal-signal-research-panel.tsx", "公开评论样本", "public comment input panel"],
  ["src/components/personal-signal-research-panel.tsx", "MediaCrawler 导出", "MediaCrawler import textarea label"],
  ["src/components/personal-signal-research-panel.tsx", "mediaCrawlerComments", "MediaCrawler import form field"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"media-crawler-guide\"", "MediaCrawler local guide panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "抖音定位链接", "Douyin locator link guidance label"],
  ["src/components/personal-signal-research-panel.tsx", "主页链接复制浏览器地址栏里的 https://www.douyin.com/user/", "Douyin profile link copy guidance"],
  ["src/components/personal-signal-research-panel.tsx", "视频链接复制 https://www.douyin.com/video/", "Douyin video link copy guidance"],
  ["src/components/personal-signal-research-panel.tsx", "主页链接用 creator，视频链接用 detail", "Douyin creator/detail routing guidance"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"media-crawler-local-task-package\"", "MediaCrawler local task package panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "任务包", "MediaCrawler local task package label"],
  ["src/components/personal-signal-research-panel.tsx", "本机运行指引", "MediaCrawler local guide label"],
  ["src/components/personal-signal-research-panel.tsx", "填入导入模板", "MediaCrawler paste-back template action"],
  ["src/components/personal-signal-research-panel.tsx", "buildMediaCrawlerImportGuide", "MediaCrawler guide builder integration"],
  ["src/components/personal-signal-research-panel.tsx", "publicTrajectorySnapshots", "public trajectory snapshot form field"],
  ["src/components/personal-signal-research-panel.tsx", "抖音可见视频链接/页面快照", "Douyin visible snapshot textarea label"],
  ["src/components/personal-signal-research-panel.tsx", "评论采集任务", "public comment collection task panel"],
  ["src/components/personal-signal-research-panel.tsx", "评论需求信号", "comment demand signal panel"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"comment-focus-radar\"", "comment focus radar panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "重点雷达", "comment focus radar panel label"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"comment-opportunity-priorities\"", "comment opportunity priority panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "机会优先级", "comment opportunity priority panel label"],
  ["src/components/personal-signal-research-panel.tsx", "opportunityScore", "comment opportunity score rendering"],
  ["src/components/personal-signal-research-panel.tsx", "nextValidationSteps", "comment opportunity validation steps rendering"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"comment-opportunity-validation-tasks\"", "comment opportunity validation task panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "验证任务包", "comment opportunity validation task panel label"],
  ["src/components/personal-signal-research-panel.tsx", "platformCollectionPlan", "comment opportunity platform collection plan rendering"],
  ["src/components/personal-signal-research-panel.tsx", "recommendedKeywords", "comment opportunity recommended keywords rendering"],
  ["src/components/personal-signal-research-panel.tsx", "validationQuestions", "comment opportunity validation questions rendering"],
  ["src/components/personal-signal-research-panel.tsx", "sellableAssetHypotheses", "comment opportunity sellable asset hypotheses rendering"],
  ["src/components/personal-signal-research-panel.tsx", "evidenceGaps", "comment opportunity evidence gaps rendering"],
  ["src/components/personal-signal-research-panel.tsx", "priorityScore", "comment priority score rendering"],
  ["src/components/personal-signal-research-panel.tsx", "commercialRelevance", "comment commercial relevance rendering"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"evidence-signals\"", "evidence panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "data-personal-signal-research=\"opportunity-safety\"", "opportunity/safety panel marker"],
  ["src/components/personal-signal-research-panel.tsx", "商业机会假设", "business opportunity panel"],
  ["src/components/personal-signal-research-panel.tsx", "recommendedNextStep", "business opportunity next-step rendering"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "runPersonalSignalResearch", "research API package runner"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "normalizeResearchDepth", "research API depth normalization"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "deep_public", "research API deep public crawl preset"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "maxTrajectoryPagesPerSource: 5", "deep public crawl trajectory page ceiling"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "maxCommentPagesPerUrl: 5", "deep public crawl comment page ceiling"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "maxCommentsPerUrl: 50", "deep public crawl comment sample ceiling"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "normalizePublicComments", "research API public comment parsing"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "parseMediaCrawlerComments", "research API MediaCrawler import parser"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "mediaCrawlerComments", "research API accepts MediaCrawler exports"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "normalizePublicTrajectorySnapshots", "research API public trajectory snapshot parsing"],
  ["src/app/api/projects/[projectId]/signals/research/route.ts", "publicTrajectorySnapshots", "research API accepts public trajectory snapshots"],
  ["src/app/api/projects/[projectId]/signals/review/route.ts", "updatePersonalSignalAccountReview", "review API persistence"],
  ["src/lib/first-slice-project.ts", "publicSignalCoverage", "project normalizes public signal coverage"],
  ["package.json", "\"test:personal-signal-research\"", "package script"],
];

for (const [file, expected, note] of appChecks) {
  assertContains(file, expected, note);
}

for (const [unexpected, note] of [
  ["buildPersonalSignalResearchRun", "direct research builder orchestration"],
  ["discoverPublicSignalSources", "direct public discovery orchestration"],
  ["fetchPublicTrajectoryItems", "direct trajectory orchestration"],
  ["fetchPublicCommentSamples", "direct comment orchestration"],
]) {
  assertNotContains("src/app/api/projects/[projectId]/signals/research/route.ts", unexpected, note);
}

const forbiddenBehaviorTerms = [
  "privateMessage",
  "private_message",
  "contactScrape",
  "contact_scrape",
  "sensitiveAttributeInference",
  "autoOutreach",
  "postingBot",
  "crmPipeline",
  "batchPeopleSearch",
  "bypassCaptcha",
  "commenterIdentity",
  "commenterUserId",
  "commenterProfile",
  "commentAuthorUrl",
  "commentContact",
];

for (const file of [
  "src/app/projects/[projectId]/signals/page.tsx",
  "src/components/personal-signal-research-panel.tsx",
  "src/app/api/projects/[projectId]/signals/research/route.ts",
  "src/app/api/projects/[projectId]/signals/review/route.ts",
]) {
  for (const forbidden of forbiddenBehaviorTerms) {
    assertNotContains(file, forbidden, "forbidden active personal-data behavior");
  }
}

const mod = await import("../../../packages/personal-signal-research/src/index.ts");

const run = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "林晓舟",
  knownAliases: ["xiaozhou", "晓舟"],
  roleLabels: ["AI 工具创始人", "独立开发者"],
  companyNames: ["FlowKit"],
  seedAccounts: [
    { platform: "github", handle: "xiaozhou-flow" },
    { platform: "v2ex", handle: "xiaozhou" },
  ],
  seedUrls: [
    "https://github.com/xiaozhou-flow/flowkit/issues/12",
    "https://www.v2ex.com/t/1181016",
  ],
  researchObjective: "挖掘 AI 工具创始人的真实需求、内容兴趣和替代机会。",
});

if (run.accountCandidates.filter((candidate) => candidate.reviewStatus === "confirmed").length < 2) {
  throw new Error("fixture should create at least two confirmed seed account candidates");
}

if (!run.accountCandidates.some((candidate) => candidate.confidence === "low" && candidate.reviewStatus === "needs_review")) {
  throw new Error("fixture should keep low-confidence candidates in review");
}

const finalSignalEvidenceIds = new Set(run.needSignals.flatMap((signal) => signal.evidenceIds));
const lowConfidenceAccountIds = new Set(
  run.accountCandidates
    .filter((candidate) => candidate.confidence === "low")
    .map((candidate) => candidate.id),
);
const lowConfidenceEvidenceIds = new Set(
  run.evidences
    .filter((evidence) => lowConfidenceAccountIds.has(evidence.accountCandidateId))
    .map((evidence) => evidence.id),
);

for (const evidenceId of lowConfidenceEvidenceIds) {
  if (finalSignalEvidenceIds.has(evidenceId)) {
    throw new Error("low-confidence account evidence must not feed final signals");
  }
}

if (run.needSignals.length < 5) {
  throw new Error(`fixture should create at least five need signals, got ${run.needSignals.length}`);
}

for (const signal of run.needSignals) {
  if (signal.evidenceIds.length === 0) {
    throw new Error(`signal must link back to evidence: ${signal.id}`);
  }
}

if (run.opportunityMap.topNeeds.length === 0 || run.opportunityMap.openQuestions.length === 0) {
  throw new Error("opportunity map must separate conclusions from open questions");
}

if (run.opportunityMap.evidenceBackedConclusions.length === 0) {
  throw new Error("opportunity map must include evidence-backed conclusions");
}

if (run.opportunityMap.commercialOpportunityHypotheses.length < 2) {
  throw new Error("founder-like fixture should produce commercial opportunity hypotheses");
}

if (!run.publicSignalCoverage || run.publicSignalCoverage.status === "complete") {
  throw new Error("baseline run should include a conservative public signal coverage report");
}

const feedableEvidenceIds = new Set(run.evidences.filter((evidence) => evidence.canFeedSignals).map((evidence) => evidence.id));

for (const hypothesis of run.opportunityMap.commercialOpportunityHypotheses) {
  if (!hypothesis.title || !hypothesis.targetNeed || !hypothesis.recommendedNextStep) {
    throw new Error(`business opportunity hypothesis must include title, target need, and next step: ${hypothesis.id}`);
  }

  if (hypothesis.evidenceIds.length === 0) {
    throw new Error(`business opportunity hypothesis must link to evidence: ${hypothesis.id}`);
  }

  for (const evidenceId of hypothesis.evidenceIds) {
    if (!feedableEvidenceIds.has(evidenceId)) {
      throw new Error(`business opportunity hypothesis used non-feedable evidence: ${hypothesis.id} -> ${evidenceId}`);
    }
  }
}

const douyinRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  seedAccounts: [{ platform: "douyin", handle: "影视飓风" }],
  seedUrls: [],
  researchObjective: "穿透影视飓风账号和创始人公开内容中的需求与机会。",
});

const douyinTask = douyinRun.searchTasks.find((task) => task.platform === "douyin");

if (!douyinTask || !douyinTask.searchUrl.includes("douyin.com/search")) {
  throw new Error("douyin-only research should create a public review search task");
}

const douyinCandidate = douyinRun.accountCandidates.find((candidate) => candidate.platform === "douyin");

if (!douyinCandidate || douyinRun.needSignals.length !== 0) {
  throw new Error("douyin candidate should start as review-only without final signals");
}

const reviewedDouyinRun = mod.reviewAccountCandidate(douyinRun, douyinCandidate.id, "confirmed");

if (reviewedDouyinRun.needSignals.length < 5) {
  throw new Error("confirmed douyin candidate should rebuild evidence-backed need signals");
}

if (!reviewedDouyinRun.evidences.some((evidence) => evidence.accountCandidateId === douyinCandidate.id && evidence.canFeedSignals)) {
  throw new Error("confirmed douyin candidate should create feedable account evidence");
}

if (reviewedDouyinRun.opportunityMap.commercialOpportunityHypotheses.length < 2) {
  throw new Error("confirmed douyin candidate should produce evidence-backed business opportunity hypotheses");
}

const discovery = await mod.discoverPublicSignalSources(
  {
    projectId: "fixture-project",
    displayName: "潘天鸿",
    knownAliases: ["Tim", "影视飓风Tim"],
    roleLabels: ["影视飓风创始人"],
    companyNames: ["影视飓风"],
    seedAccounts: [],
    seedUrls: [],
    researchObjective: "自动发现影视飓风和潘天鸿的公开线索。",
  },
  {
    search: async (query) => [
      {
        title: `${query} - 影视飓风 Tim 公开访谈`,
        url: "https://example.com/interview-yingshijufeng-pan-tianhong",
        snippet: "潘天鸿 Tim 分享影视飓风内容团队、商业化和创作者工具需求。",
      },
      {
        title: "影视飓风 B站公开主页",
        url: "https://space.bilibili.com/946974",
        snippet: "影视飓风公开内容主页，包含视频制作、相机、团队内容和创作者相关主题。",
      },
    ],
  },
);

if (discovery.discoveredSources.length < 2) {
  throw new Error("person-only public discovery should return discovered public sources");
}

const discoveredRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  seedAccounts: [],
  seedUrls: [],
  discoveredSources: discovery.discoveredSources,
  researchObjective: "自动发现影视飓风和潘天鸿的公开线索。",
});

if (discoveredRun.needSignals.length < 5) {
  throw new Error("discovered public sources should feed evidence-backed need signals");
}

if (discoveredRun.opportunityMap.commercialOpportunityHypotheses.length < 2) {
  throw new Error("person-only discovered public sources should produce business opportunity hypotheses");
}

if (
  !discoveredRun.opportunityMap.evidenceBackedConclusions.some(
    (conclusion) => conclusion.includes("潘天鸿") || conclusion.includes("影视飓风"),
  )
) {
  throw new Error("person-only opportunity conclusions should keep the target subject visible");
}

const subjectOnlyInput = {
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  seedAccounts: [],
  seedUrls: [],
  researchObjective: "自动发现影视飓风和潘天鸿的公开线索。",
};
const platformSourceSeeds = mod.buildPublicPlatformSourceSeeds(subjectOnlyInput);
const bilibiliPlatformSeed = platformSourceSeeds.find((seed) => seed.platform === "bilibili");
const douyinPlatformSeed = platformSourceSeeds.find((seed) => seed.platform === "douyin");

if (
  !bilibiliPlatformSeed ||
  !bilibiliPlatformSeed.canFeedTrajectory ||
  !bilibiliPlatformSeed.url.includes("search.bilibili.com/all") ||
  !decodeURIComponent(bilibiliPlatformSeed.url).includes("影视飓风") ||
  !decodeURIComponent(bilibiliPlatformSeed.url).includes("潘天鸿")
) {
  throw new Error("subject-only source seeding should create a Bilibili search URL that can feed trajectory fetch");
}

if (
  !douyinPlatformSeed ||
  !douyinPlatformSeed.canFeedTrajectory ||
  !douyinPlatformSeed.reviewOnly ||
  !douyinPlatformSeed.url.includes("douyin.com/search")
) {
  throw new Error("subject-only source seeding should create a Douyin auto-discovery search URL that remains review-only");
}

const seededDiscovery = await mod.discoverPublicSignalSources(subjectOnlyInput, {
  search: async () => [],
});

if (!seededDiscovery.sourceSeeds?.some((seed) => seed.platform === "bilibili" && seed.canFeedTrajectory)) {
  throw new Error("public discovery should preserve subject-first platform source seeds even when web search is empty");
}

if (!seededDiscovery.sourceSeeds?.some((seed) => seed.platform === "douyin" && seed.canFeedTrajectory && seed.reviewOnly)) {
  throw new Error("public discovery should preserve subject-first Douyin candidate source seeds even when web search is empty");
}

const subjectAliases = mod.discoverSubjectAliases(subjectOnlyInput);

if (
  !subjectAliases.includes(subjectOnlyInput.displayName) ||
  !subjectAliases.includes(subjectOnlyInput.companyNames[0]) ||
  !subjectAliases.includes(subjectOnlyInput.knownAliases[0])
) {
  throw new Error("subject alias discovery should include display name, company/account subject, and known aliases");
}

const trajectoryExpansionQueries = mod.buildPersonTrajectoryExpansionQueries(subjectOnlyInput);

if (
  !trajectoryExpansionQueries.some(
    (query) =>
      query.intent === "bilibili_video_search" &&
      query.platform === "bilibili" &&
      query.canRunAutomatically &&
      query.query.includes("site:www.bilibili.com/video"),
  )
) {
  throw new Error("person trajectory expansion should include automatic Bilibili public video search queries");
}

if (
  !trajectoryExpansionQueries.some(
    (query) =>
      query.intent === "douyin_video_search" &&
      query.platform === "douyin" &&
      query.requiresManualConfirmation &&
      query.query.includes("site:www.douyin.com/video"),
  )
) {
  throw new Error("person trajectory expansion should include reviewable Douyin public video search queries");
}

if (
  !trajectoryExpansionQueries.some(
    (query) =>
      query.intent === "recent_30_days" &&
      query.canRunAutomatically &&
      query.query.includes("最近 30 天"),
  )
) {
  throw new Error("person trajectory expansion should include recent 30 day public search queries");
}

if (
  !trajectoryExpansionQueries.some(
    (query) => query.intent === "public_interview_article" && query.platform === "wechat",
  )
) {
  throw new Error("person trajectory expansion should include public WeChat interview/article queries");
}

const subjectSearchQueries = mod.buildPublicSearchQueries(subjectOnlyInput);

if (
  !subjectSearchQueries.some((query) => query.includes("site:www.bilibili.com/video")) ||
  !subjectSearchQueries.some((query) => query.includes("site:www.douyin.com/video")) ||
  !subjectSearchQueries.some((query) => query.includes("最近 30 天"))
) {
  throw new Error("public search queries should include person trajectory expansion queries for no-URL subject runs");
}

const last30DaysPlan = mod.buildChinaLast30DaysPersonPlan(subjectOnlyInput, {
  now: "2026-06-16T00:00:00.000Z",
});
const douyinLast30DaysPlan = last30DaysPlan.platformPlans.find((plan) => plan.platform === "douyin");
const bilibiliLast30DaysPlan = last30DaysPlan.platformPlans.find((plan) => plan.platform === "bilibili");
const githubLast30DaysPlan = last30DaysPlan.platformPlans.find((plan) => plan.platform === "github");

if (
  last30DaysPlan.lookbackDays !== 30 ||
  !last30DaysPlan.primaryWindow.label.includes("最近 30 天") ||
  !last30DaysPlan.historyContextPolicy.includes("身份消歧")
) {
  throw new Error("China last-30-days person plan should default to a 30-day window and keep history as background context");
}

if (
  !douyinLast30DaysPlan ||
  douyinLast30DaysPlan.mode !== "reviewable_public_candidates" ||
  !douyinLast30DaysPlan.requiresManualConfirmation ||
  douyinLast30DaysPlan.canAutoFetchComments
) {
  throw new Error("China last-30-days plan should treat Douyin as reviewable public candidates without auto comment fetching");
}

if (
  !bilibiliLast30DaysPlan ||
  bilibiliLast30DaysPlan.mode !== "automatic_public_read" ||
  !bilibiliLast30DaysPlan.canAutoFetchTrajectory ||
  !bilibiliLast30DaysPlan.searchUrl.includes("search.bilibili.com/all")
) {
  throw new Error("China last-30-days plan should make Bilibili an automatic public trajectory source");
}

if (
  !githubLast30DaysPlan ||
  githubLast30DaysPlan.mode !== "automatic_public_read" ||
  !githubLast30DaysPlan.expectedSignals.some((signal) => signal.includes("PR") || signal.includes("仓库"))
) {
  throw new Error("China last-30-days plan should keep GitHub as an automatic public person-mode signal source");
}

const commentRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  seedAccounts: [],
  seedUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  publicComments: [
    {
      platform: "bilibili",
      sourceUrl: "https://www.bilibili.com/video/BV1B5xkzPEhx",
      text: "想知道影视飓风这种拍摄协作工具怎么选，预算怎么控制，普通小团队能不能复用这个流程。",
      contextTitle: "B站公开视频公开评论",
    },
    {
      platform: "bilibili",
      sourceUrl: "https://www.bilibili.com/video/BV1B5xkzPEhx",
      text: "每次素材归档、脚本版本和项目管理都太麻烦了，有没有适合内容团队的模板或工具？",
      contextTitle: "B站公开视频公开评论",
    },
    {
      platform: "wechat",
      sourceUrl: "https://mp.weixin.qq.com/s/public-comment-fixture",
      text: "如果没有专业摄影师和大预算，普通品牌应该怎么起步，能不能先学一套低成本流程？",
      contextTitle: "微信公众号文章精选留言",
    },
  ],
  researchObjective: "穿透影视飓风公开评论里的受众需求和商业机会。",
});

if (commentRun.publicCommentEvidences.length < 3) {
  throw new Error("public comment samples should become public comment evidences");
}

if (commentRun.commentDemandSignals.length < 2) {
  throw new Error("public comment evidences should generate comment demand signals");
}

const commentSourceEvidenceIds = new Set(commentRun.evidences.map((evidence) => evidence.id));

for (const commentEvidence of commentRun.publicCommentEvidences) {
  if (!commentEvidence.sourceEvidenceId || !commentSourceEvidenceIds.has(commentEvidence.sourceEvidenceId)) {
    throw new Error(`comment evidence must link to a source evidence card: ${commentEvidence.id}`);
  }

  if (!commentEvidence.canFeedSignals) {
    throw new Error(`public comment evidence should feed signal analysis: ${commentEvidence.id}`);
  }

  if ("author" in commentEvidence || "profileUrl" in commentEvidence || "userId" in commentEvidence) {
    throw new Error("comment evidence must not store commenter identity fields");
  }
}

for (const signal of commentRun.commentDemandSignals) {
  if (signal.commentEvidenceIds.length === 0 || signal.evidenceIds.length === 0) {
    throw new Error(`comment demand signal must link back to comment evidence and source evidence: ${signal.id}`);
  }
}

if (!commentRun.opportunityMap.evidenceBackedConclusions.some((conclusion) => conclusion.includes("公开评论"))) {
  throw new Error("opportunity map should acknowledge public comment evidence coverage");
}

if (commentRun.commentCollectionTasks.length === 0) {
  throw new Error("content URLs should create public comment collection tasks");
}

const bilibiliCommentTask = commentRun.commentCollectionTasks.find((task) => task.platform === "bilibili");

if (!bilibiliCommentTask || !bilibiliCommentTask.targetUrl.includes("bilibili.com/video/")) {
  throw new Error("bilibili content URL should create a bilibili comment collection task");
}

if (!bilibiliCommentTask.pasteBackFormat.includes("bilibili |")) {
  throw new Error("comment collection task should provide paste-back format for public comment samples");
}

for (const task of commentRun.commentCollectionTasks) {
  if (task.collectionMode === "blocked") {
    throw new Error(`comment collection tasks should not auto-create blocked tasks: ${task.id}`);
  }

  if (task.instructions.includes("登录") || task.instructions.includes("cookie") || task.instructions.includes("私信")) {
    throw new Error(`comment collection task should stay within public review instructions: ${task.id}`);
  }
}

const mediaCrawlerJsonFixture = JSON.stringify([
  {
    platform: "xhs",
    note_url: "https://www.xiaohongshu.com/explore/xhs-note-001",
    note_title: "影视飓风同款拍摄流程",
    comment_content: "想要小团队也能复制这种拍摄流程，预算有限时最需要模板和工具清单。",
    nickname: "should_not_be_preserved",
    user_id: "should_not_be_preserved",
  },
  {
    platform: "douyin",
    aweme_id: "7522000000000000001",
    aweme_title: "影视飓风器材预算复盘",
    content: "抖音评论里很多人问普通品牌怎么低成本开始，最好有现成脚本和设备预算表。",
    user_url: "https://www.douyin.com/user/private-should-not-preserve",
  },
]);
const mediaCrawlerCsvFixture = [
  "platform,note_url,note_title,comment_content,nickname,user_id",
  "xhs,https://www.xiaohongshu.com/explore/xhs-note-002,影视飓风流程复盘,有没有给内容团队用的项目管理模板和素材归档工具？,hidden,hidden-id",
].join("\n");
const mediaCrawlerComments = [
  ...mod.parseMediaCrawlerComments(mediaCrawlerJsonFixture).publicComments,
  ...mod.parseMediaCrawlerComments(mediaCrawlerCsvFixture).publicComments,
];
const mediaCrawlerGuide = mod.buildMediaCrawlerImportGuide(subjectOnlyInput);
const mediaCrawlerTaskPackage = mod.buildMediaCrawlerLocalTaskPackage(subjectOnlyInput);
const mediaCrawlerXhsPlan = mediaCrawlerGuide.platformPlans.find((plan) => plan.platform === "xiaohongshu");
const mediaCrawlerDouyinPlan = mediaCrawlerGuide.platformPlans.find((plan) => plan.platform === "douyin");
const mediaCrawlerPackageXhsSearch = mediaCrawlerTaskPackage.tasks.find(
  (task) => task.platform === "xiaohongshu" && task.taskType === "search",
);
const mediaCrawlerPackageDouyinDetail = mediaCrawlerTaskPackage.tasks.find(
  (task) => task.platform === "douyin" && task.taskType === "detail",
);
const mediaCrawlerPackageDouyinCreator = mediaCrawlerTaskPackage.tasks.find(
  (task) => task.platform === "douyin" && task.taskType === "creator",
);
const mediaCrawlerPackageBilibiliSearch = mediaCrawlerTaskPackage.tasks.find(
  (task) => task.platform === "bilibili" && task.taskType === "search",
);
const mediaCrawlerBilibiliPlan = mediaCrawlerGuide.platformPlans.find((plan) => plan.platform === "bilibili");

if (
  mediaCrawlerGuide.mode !== "user_authorized_import" ||
  mediaCrawlerGuide.localTaskPackage.mode !== "local_user_authorized_crawl_task" ||
  !mediaCrawlerGuide.subjectQuery.includes("影视飓风") ||
  !mediaCrawlerGuide.subjectQuery.includes("潘天鸿")
) {
  throw new Error("MediaCrawler guide should be user-authorized and keep the target subject visible");
}

if (
  !mediaCrawlerGuide.setupCommands.some((command) => command.includes("uv sync")) ||
  !mediaCrawlerGuide.setupCommands.some((command) => command.includes("python -m venv")) ||
  !mediaCrawlerGuide.setupCommands.some((command) => command.includes("uv run playwright install")) ||
  !mediaCrawlerGuide.configChecklist.some((item) => item.includes("ENABLE_GET_COMMENTS"))
) {
  throw new Error("MediaCrawler guide should include setup commands and comment crawl config checklist");
}

if (
  mediaCrawlerTaskPackage.subjectQuery !== mediaCrawlerGuide.subjectQuery ||
  mediaCrawlerTaskPackage.tasks.length < 4 ||
  !mediaCrawlerTaskPackage.windowsUtf8Notes.some((note) => note.includes("python -X utf8")) ||
  !mediaCrawlerTaskPackage.operatorChecklist.some((item) => item.includes("扫码") || item.includes("授权"))
) {
  throw new Error("MediaCrawler local task package should expose subject, tasks, UTF-8 notes, and operator checklist");
}

if (
  !mediaCrawlerPackageXhsSearch ||
  !mediaCrawlerPackageXhsSearch.command.includes("python -X utf8 main.py") ||
  !mediaCrawlerPackageXhsSearch.command.includes("--platform xhs") ||
  !mediaCrawlerPackageXhsSearch.command.includes("--type search") ||
  !mediaCrawlerPackageXhsSearch.command.includes("--get_comment true") ||
  !mediaCrawlerPackageXhsSearch.command.includes("--max_comments_count_singlenotes 10") ||
  !mediaCrawlerPackageXhsSearch.expectedOutputGlobs.some((glob) => glob.includes("jsonl")) ||
  !mediaCrawlerPackageXhsSearch.pasteBackFields.includes("comment_content")
) {
  throw new Error("MediaCrawler Xiaohongshu local search task should be executable, bounded, and paste-back ready");
}

if (
  !mediaCrawlerPackageDouyinDetail ||
  !mediaCrawlerPackageDouyinDetail.command.includes("--platform dy") ||
  !mediaCrawlerPackageDouyinDetail.command.includes("--type detail") ||
  !mediaCrawlerPackageDouyinDetail.command.includes("DOUYIN_VIDEO_URL_OR_AWEME_ID") ||
  mediaCrawlerPackageDouyinDetail.collectionMode !== "user_authorized_read" ||
  !mediaCrawlerPackageDouyinDetail.pasteBackFields.includes("aweme_id")
) {
  throw new Error("MediaCrawler Douyin detail task should support authorized video/comment extraction");
}

if (
  !mediaCrawlerPackageDouyinCreator ||
  !mediaCrawlerPackageDouyinCreator.command.includes("--platform dy") ||
  !mediaCrawlerPackageDouyinCreator.command.includes("--type creator") ||
  !mediaCrawlerPackageDouyinCreator.command.includes("--creator_id DOUYIN_PROFILE_URL_OR_SEC_UID") ||
  !mediaCrawlerPackageDouyinCreator.command.includes("--crawler_max_notes_count") ||
  !mediaCrawlerPackageDouyinCreator.pasteBackFields.includes("aweme_url") ||
  !mediaCrawlerPackageDouyinCreator.reviewGate.includes("主页链接用 creator") ||
  !mediaCrawlerPackageDouyinCreator.reviewGate.includes("复制浏览器地址栏里的 https://www.douyin.com/user/")
) {
  throw new Error("MediaCrawler Douyin creator task should support authorized homepage-to-video comment extraction");
}

if (
  !mediaCrawlerPackageDouyinDetail.command.includes("DOUYIN_VIDEO_URL_OR_AWEME_ID") ||
  !mediaCrawlerPackageDouyinDetail.reviewGate.includes("视频链接用 detail") ||
  !mediaCrawlerPackageDouyinDetail.reviewGate.includes("https://www.douyin.com/video/")
) {
  throw new Error("MediaCrawler Douyin detail task should explain which video link to copy");
}

if (
  !mediaCrawlerPackageBilibiliSearch ||
  !mediaCrawlerPackageBilibiliSearch.command.includes("--platform bili") ||
  !mediaCrawlerPackageBilibiliSearch.command.includes("--type search") ||
  !mediaCrawlerPackageBilibiliSearch.pasteBackFields.includes("video_id")
) {
  throw new Error("MediaCrawler Bilibili search task should be available for automatic public video discovery");
}

if (
  !mediaCrawlerBilibiliPlan ||
  !mediaCrawlerBilibiliPlan.searchCommand.includes("--platform bili") ||
  !mediaCrawlerBilibiliPlan.importTemplate.includes("video_id")
) {
  throw new Error("MediaCrawler guide should include Bilibili command and video_id paste-back template");
}

if (
  mediaCrawlerTaskPackage.safety.noCredentialStorage !== true ||
  !mediaCrawlerTaskPackage.safety.allowedDataFields.includes("content") ||
  !mediaCrawlerTaskPackage.safety.allowedDataFields.includes("aweme_url") ||
  !mediaCrawlerTaskPackage.safety.allowedDataFields.includes("video_id") ||
  !mediaCrawlerTaskPackage.safety.blockedDataFields.includes("user_id") ||
  !mediaCrawlerTaskPackage.safety.blockedActions.some((item) => item.includes("cookie"))
) {
  throw new Error("MediaCrawler local task package should keep credentials and commenter identity out of the product");
}

if (
  !mediaCrawlerXhsPlan ||
  !mediaCrawlerXhsPlan.searchCommand.includes("--platform xhs") ||
  !mediaCrawlerXhsPlan.detailCommand.includes("--type detail")
) {
  throw new Error("MediaCrawler guide should include Xiaohongshu search and detail command templates");
}

if (
  !mediaCrawlerDouyinPlan ||
  !mediaCrawlerDouyinPlan.searchCommand.includes("--platform dy") ||
  !mediaCrawlerDouyinPlan.importTemplate.includes("aweme_id")
) {
  throw new Error("MediaCrawler guide should include Douyin command and aweme_id paste-back template");
}

if (
  !mediaCrawlerGuide.pasteBackTemplate.includes("comment_content") ||
  !mediaCrawlerGuide.safetyNotes.some((note) => note.includes("用户本机") && note.includes("登录凭据"))
) {
  throw new Error("MediaCrawler guide should include a paste-back template and local-authorization safety notes");
}

if (
  mediaCrawlerComments.length !== 3 ||
  !mediaCrawlerComments.some((comment) => comment.platform === "xiaohongshu") ||
  !mediaCrawlerComments.some((comment) => comment.platform === "douyin" && comment.sourceUrl.includes("douyin.com/video/7522000000000000001"))
) {
  throw new Error("MediaCrawler import parser should normalize Douyin and Xiaohongshu exported comments");
}

for (const comment of mediaCrawlerComments) {
  if ("nickname" in comment || "user_id" in comment || "userUrl" in comment || "user_url" in comment) {
    throw new Error("MediaCrawler imported comments must not preserve commenter identity fields");
  }
}

const realMediaCrawlerDouyinJsonl = [
  JSON.stringify({
    comment_id: "7651971420985574171",
    create_time: 1781686898,
    ip_location: "浙江",
    aweme_id: "7651845897613020462",
    content: "Tim抓住了AI犹如何同学抓住了5G",
    user_id: "blocked-user-id",
    sec_uid: "blocked-sec-uid",
    nickname: "blocked-nickname",
    like_count: 560,
  }),
  JSON.stringify({
    comment_id: "7652022779198849844",
    aweme_id: "7651845897613020462",
    content: "能不能告诉我AI生成提示词，求求你们了",
    like_count: 12,
  }),
].join("\n");
const realMediaCrawlerBilibiliJsonl = [
  JSON.stringify({
    comment_id: "167464315648",
    video_id: "292058545",
    content: "我2021在集团公司从项目部转岗摄像，我80%的专业知识来自于影视飓风。",
    user_id: "blocked-bili-user-id",
    nickname: "blocked-bili-nickname",
    like_count: 88,
  }),
].join("\n");
const realMediaCrawlerComments = [
  ...mod.parseMediaCrawlerComments(realMediaCrawlerDouyinJsonl).publicComments,
  ...mod.parseMediaCrawlerComments(realMediaCrawlerBilibiliJsonl).publicComments,
];

if (
  realMediaCrawlerComments.length !== 3 ||
  !realMediaCrawlerComments.some(
    (comment) =>
      comment.platform === "douyin" &&
      comment.sourceUrl === "https://www.douyin.com/video/7651845897613020462" &&
      comment.text.includes("AI生成提示词"),
  ) ||
  !realMediaCrawlerComments.some(
    (comment) =>
      comment.platform === "bilibili" &&
      comment.sourceUrl === "https://www.bilibili.com/video/av292058545" &&
      comment.text.includes("专业知识"),
  )
) {
  throw new Error("MediaCrawler parser should normalize real Douyin/Bilibili JSONL comment exports without platform/source URL fields");
}

if (
  !realMediaCrawlerComments.some(
    (comment) =>
      comment.platform === "douyin" &&
      comment.likeCount === 560 &&
      comment.commentId === "7651971420985574171" &&
      comment.publishedAt,
  ) ||
  !realMediaCrawlerComments.some(
    (comment) => comment.platform === "bilibili" && comment.likeCount === 88 && comment.commentId === "167464315648",
  )
) {
  throw new Error("MediaCrawler parser should preserve safe ranking metadata while dropping commenter identity fields");
}

for (const comment of realMediaCrawlerComments) {
  if ("nickname" in comment || "user_id" in comment || "sec_uid" in comment) {
    throw new Error("real MediaCrawler imported comments must not preserve commenter identity fields");
  }
}

const commentFocusFixtureComments = mod.parseMediaCrawlerComments(
  [
    JSON.stringify({
      platform: "douyin",
      aweme_id: "7651845897613020462",
      content: "能不能告诉我AI生成提示词，求求你们了",
      like_count: 120,
      comment_id: "focus-comment-1",
    }),
    JSON.stringify({
      platform: "douyin",
      aweme_id: "7651845897613020462",
      content: "影视飓风不出短剧可惜了，加上这个业务吧，包赚钱",
      like_count: 90,
      comment_id: "focus-comment-2",
    }),
    JSON.stringify({
      platform: "douyin",
      aweme_id: "7651845897613020462",
      content: "看完这个视频，感觉普通人和科技领域的认知差距太大了",
      like_count: 8,
      comment_id: "focus-comment-3",
    }),
  ].join("\n"),
).publicComments;

const commentFocusRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  publicComments: commentFocusFixtureComments,
  researchObjective: "快速识别公开评论里最值得追的需求和商业机会。",
});

if (
  !commentFocusRun.commentFocusRadar ||
  commentFocusRun.commentFocusRadar.totalComments !== 3 ||
  commentFocusRun.commentFocusRadar.topComments[0]?.priorityScore <= commentFocusRun.commentFocusRadar.topComments[1]?.priorityScore ||
  !commentFocusRun.commentFocusRadar.topThemes.some(
    (theme) =>
      theme.themeId === "business_short_drama_tools" &&
      theme.commentCount >= 2 &&
      theme.commercialRelevance === "high" &&
      theme.representativeCommentEvidenceIds.length > 0,
  ) ||
  !commentFocusRun.commentFocusRadar.opportunityPriorities.some(
    (opportunity) =>
      opportunity.themeId === "business_short_drama_tools" &&
      opportunity.opportunityScore >= 70 &&
      opportunity.stage === "validate_now" &&
      opportunity.nextValidationSteps.length >= 2 &&
      opportunity.evidenceIds.length > 0,
  ) ||
  !commentFocusRun.opportunityMap.activeTopics.some((topic) => topic.includes("商业化/短剧/提示词/工具"))
) {
  throw new Error("comment focus radar should rank safe comment metadata into high-priority themes and feed opportunity topics");
}

const businessValidationTask = commentFocusRun.commentFocusRadar.opportunityValidationTaskPackage.tasks.find(
  (task) => task.themeId === "business_short_drama_tools",
);

if (
  !businessValidationTask ||
  businessValidationTask.sourceOpportunityId.length === 0 ||
  businessValidationTask.stage !== "validate_now" ||
  businessValidationTask.platformCollectionPlan.length < 3 ||
  !businessValidationTask.platformCollectionPlan.some(
    (plan) => plan.platform === "douyin" && plan.collectionMode === "user_authorized_read",
  ) ||
  !businessValidationTask.platformCollectionPlan.some(
    (plan) => plan.platform === "xiaohongshu" && plan.collectionMode === "user_authorized_read",
  ) ||
  businessValidationTask.recommendedKeywords.length < 4 ||
  businessValidationTask.validationQuestions.length < 3 ||
  businessValidationTask.sellableAssetHypotheses.length < 2 ||
  businessValidationTask.evidenceGaps.length < 2 ||
  businessValidationTask.evidenceIds.length === 0 ||
  businessValidationTask.safetyNotes.some((note) => /私信|联系人|手机号|cookie/i.test(note))
) {
  throw new Error("comment opportunity validation task package should turn priority themes into safe China-platform validation tasks");
}

const humanBrief = commentFocusRun.humanReadableBrief;
const businessOpportunityCard = humanBrief.opportunityCards.find(
  (card) => card.themeId === "business_short_drama_tools",
);

if (
  !humanBrief ||
  !humanBrief.title.includes("潘天鸿") ||
  !humanBrief.executiveSummary.includes("公开评论") ||
  !["act_now", "validate_first", "collect_more_evidence"].includes(humanBrief.decision) ||
  !humanBrief.decisionLabel.includes("验证") ||
  humanBrief.evidenceQuality !== "directional" ||
  humanBrief.evidenceQualityLabel !== "方向性证据" ||
  humanBrief.executiveSummary.includes("validate_first") ||
  humanBrief.executiveSummary.includes("directional") ||
  humanBrief.topTakeaways.length < 3 ||
  !businessOpportunityCard ||
  businessOpportunityCard.stage !== "validate_now" ||
  businessOpportunityCard.validationTaskIds.length === 0 ||
  businessOpportunityCard.evidenceIds.length === 0 ||
  !businessOpportunityCard.whyItMatters.includes("商业") ||
  humanBrief.nextBestActions.length < 3 ||
  !humanBrief.nextBestActions.some((action) => action.actionType === "collect_more_public_evidence") ||
  humanBrief.evidenceLimits.length < 2 ||
  humanBrief.safetySummary.length < 2
) {
  throw new Error("human-readable brief should turn the signal graph into a decision-ready final result");
}

const mediaCrawlerRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "潘天鸿",
  knownAliases: ["Tim", "影视飓风Tim"],
  roleLabels: ["影视飓风创始人"],
  companyNames: ["影视飓风"],
  seedAccounts: [],
  seedUrls: [],
  publicComments: mediaCrawlerComments,
  researchObjective: "导入 MediaCrawler 的抖音/小红书评论并提炼需求线索。",
});

if (mediaCrawlerRun.publicCommentEvidences.length < 3 || mediaCrawlerRun.commentDemandSignals.length < 2) {
  throw new Error("MediaCrawler imported comments should feed public comment evidence and demand signals");
}

if (
  !mediaCrawlerRun.personTrajectoryGraph.rankedCandidates.some(
    (candidate) => candidate.candidateType === "comment_thread" && candidate.platform === "xiaohongshu",
  ) ||
  !mediaCrawlerRun.personTrajectoryGraph.rankedCandidates.some(
    (candidate) => candidate.candidateType === "comment_thread" && candidate.platform === "douyin",
  )
) {
  throw new Error("MediaCrawler imported comments should appear as comment-thread candidates in the person trajectory graph");
}

const v2exReplyFixtureHtml = `
  <div class="reply_content">Need a lightweight template for creator research, budget is small and current workflow is too manual.</div>
  <div class="reply_content">How can a small content team reuse this production workflow without hiring a large crew?</div>
  <div class="reply_content">Need a comparison with existing project management tools before adopting it.</div>
`;
const parsedV2exReplies = mod.parseV2exPublicReplies(
  v2exReplyFixtureHtml,
  "https://www.v2ex.com/t/1181016",
  2,
);

if (parsedV2exReplies.length !== 2) {
  throw new Error(`V2EX public reply parser should honor max sample count, got ${parsedV2exReplies.length}`);
}

for (const parsedReply of parsedV2exReplies) {
  if (parsedReply.platform !== "v2ex" || parsedReply.sourceUrl !== "https://www.v2ex.com/t/1181016") {
    throw new Error("parsed V2EX replies should preserve platform and source URL");
  }

  if ("author" in parsedReply || "profileUrl" in parsedReply || "userId" in parsedReply) {
    throw new Error("auto-fetched comment samples must not store commenter identity fields");
  }
}

const v2exReplyAutoFetchFixtureHtml = `
  <div class="reply_content">Need a lightweight template for creator research, budget is small and current workflow is too manual.</div>
  <div class="reply_content">How can a small content team reuse this production workflow without hiring a large crew?</div>
`;
const bilibiliReplyFixture = {
  code: 0,
  message: "0",
  data: {
    replies: [
      {
        content: {
          message: "Need a cheaper camera workflow template for a small creator team.",
        },
      },
      {
        content: {
          message: "How can this production process be reused without a large crew or budget?",
        },
      },
      {
        content: {
          message: "Need a comparison with existing editing and project management tools.",
        },
      },
    ],
  },
};
const parsedBilibiliReplies = mod.parseBilibiliPublicReplies(
  bilibiliReplyFixture,
  "https://www.bilibili.com/video/BV1B5xkzPEhx",
  2,
);

if (parsedBilibiliReplies.length !== 2) {
  throw new Error(`Bilibili public reply parser should honor max sample count, got ${parsedBilibiliReplies.length}`);
}

for (const parsedReply of parsedBilibiliReplies) {
  if (parsedReply.platform !== "bilibili" || parsedReply.sourceUrl !== "https://www.bilibili.com/video/BV1B5xkzPEhx") {
    throw new Error("parsed Bilibili replies should preserve platform and source URL");
  }

  if ("author" in parsedReply || "profileUrl" in parsedReply || "userId" in parsedReply || "rpid" in parsedReply) {
    throw new Error("Bilibili auto-fetched comment samples must not store commenter identity or platform comment ids");
  }
}

const bilibiliReplyFixturePage1 = {
  code: 0,
  message: "0",
  data: {
    cursor: {
      all_count: 3,
      next: 1,
    },
    replies: [
      {
        content: {
          message: "Need a cheaper camera workflow template for a small creator team.",
        },
      },
      {
        content: {
          message: "How can this production process be reused without a large crew or budget?",
        },
      },
    ],
  },
};
const bilibiliReplyFixturePage2 = {
  code: 0,
  message: "0",
  data: {
    cursor: {
      all_count: 3,
      next: 0,
    },
    replies: [
      {
        content: {
          message: "Need a comparison with existing editing and project management tools.",
        },
      },
    ],
  },
};
const autoFetchReport = await mod.fetchPublicCommentSamples({
  sourceUrls: [
    "https://www.v2ex.com/t/1181016",
    "https://www.bilibili.com/video/BV1B5xkzPEhx",
  ],
  maxCommentsPerUrl: 3,
  maxPagesPerUrl: 2,
  fetchHtml: async (url) => {
    if (!url.includes("v2ex.com/t/")) {
      throw new Error(`unexpected fixture fetch: ${url}`);
    }

    return v2exReplyAutoFetchFixtureHtml;
  },
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return {
        code: 0,
        message: "0",
        data: {
          aid: 115343158742178,
          title: "Fixture Bilibili video",
        },
      };
    }

    if (url.includes("/x/v2/reply/main")) {
      return url.includes("next=1") ? bilibiliReplyFixturePage2 : bilibiliReplyFixturePage1;
    }

    throw new Error(`unexpected fixture fetchJson: ${url}`);
  },
});

if (autoFetchReport.publicComments.length !== 5) {
  throw new Error("auto-fetch report should include sampled public comments from supported public pages");
}

const v2exAttempt = autoFetchReport.attempts.find((attempt) => attempt.platform === "v2ex");
const bilibiliAttempt = autoFetchReport.attempts.find((attempt) => attempt.platform === "bilibili");

if (
  !v2exAttempt ||
  v2exAttempt.status !== "sampled" ||
  v2exAttempt.commentCount !== 2 ||
  v2exAttempt.attemptedPages !== 1 ||
  v2exAttempt.sampledPages !== 1 ||
  v2exAttempt.totalAvailableComments !== 2 ||
  v2exAttempt.coverageRatio !== 1
) {
  throw new Error("V2EX public topic should be sampled by the auto-fetcher");
}

if (!bilibiliAttempt || bilibiliAttempt.status !== "sampled" || bilibiliAttempt.commentCount !== 3) {
  throw new Error("Bilibili public video replies should be sampled when public APIs return visible replies");
}

if (
  bilibiliAttempt.attemptedPages !== 2 ||
  bilibiliAttempt.sampledPages !== 2 ||
  bilibiliAttempt.totalAvailableComments !== 3 ||
  bilibiliAttempt.coverageRatio !== 1
) {
  throw new Error("Bilibili public reply attempt should record pagination coverage");
}

if (autoFetchReport.totalComments !== 5 || autoFetchReport.totalAvailableComments !== 5 || autoFetchReport.coverageRatio !== 1) {
  throw new Error("public comment auto-fetch report should summarize total coverage across attempts");
}

const bilibiliClassicFallbackReport = await mod.fetchPublicCommentSamples({
  sourceUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  maxCommentsPerUrl: 2,
  maxPagesPerUrl: 1,
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return {
        code: 0,
        message: "0",
        data: {
          aid: 115343158742178,
          title: "Fixture Bilibili video",
        },
      };
    }

    if (url.includes("/x/v2/reply/main")) {
      return {
        code: -352,
        message: "-352",
        data: null,
      };
    }

    if (url.includes("/x/v2/reply?")) {
      return {
        code: 0,
        message: "OK",
        data: {
          page: {
            count: 2,
          },
          replies: [
            {
              rpid: 1,
              member: {
                mid: 10001,
                uname: "ignored",
              },
              content: {
                message: "想知道这种团队协作工具怎么选，有没有预算和落地建议？",
              },
            },
            {
              rpid: 2,
              member: {
                mid: 10002,
                uname: "ignored too",
              },
              content: {
                message: "如果能把拍摄流程和素材管理模板公开出来就好了。",
              },
            },
          ],
        },
      };
    }

    throw new Error(`unexpected Bilibili classic fallback fixture URL: ${url}`);
  },
});
const bilibiliClassicFallbackAttempt = bilibiliClassicFallbackReport.attempts.find(
  (attempt) => attempt.platform === "bilibili",
);

if (
  !bilibiliClassicFallbackAttempt ||
  bilibiliClassicFallbackAttempt.status !== "sampled" ||
  bilibiliClassicFallbackAttempt.commentCount !== 2 ||
  !bilibiliClassicFallbackAttempt.reason.includes("classic")
) {
  throw new Error("Bilibili public reply fetcher should fall back to the classic public reply endpoint when main is gated");
}

for (const comment of bilibiliClassicFallbackReport.publicComments) {
  if ("member" in comment || "rpid" in comment || "mid" in comment || "uname" in comment) {
    throw new Error("Bilibili classic fallback comments must not store commenter identity or platform comment ids");
  }
}

const blockedBilibiliReport = await mod.fetchPublicCommentSamples({
  sourceUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  maxCommentsPerUrl: 2,
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return {
        code: 0,
        message: "0",
        data: {
          aid: 115343158742178,
          title: "Fixture Bilibili video",
        },
      };
    }

    return {
      code: -352,
      message: "-352",
      data: null,
    };
  },
});
const blockedBilibiliAttempt = blockedBilibiliReport.attempts.find((attempt) => attempt.platform === "bilibili");

if (!blockedBilibiliAttempt || blockedBilibiliAttempt.status !== "manual_review_required") {
  throw new Error("Bilibili public reply fetcher should record manual review when public API is gated");
}

if (
  !blockedBilibiliAttempt.recommendedNextAction ||
  !blockedBilibiliAttempt.recommendedNextAction.includes("公开评论样本")
) {
  throw new Error("gated Bilibili comment fetch should explain the next public comment sampling step");
}

const autoFetchRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "creator-target",
  seedUrls: ["https://www.v2ex.com/t/1181016"],
  publicComments: autoFetchReport.publicComments,
  publicCommentAutoFetch: autoFetchReport,
  researchObjective: "Find public comment demand signals without collecting commenter identity.",
});

if (!autoFetchRun.publicCommentAutoFetch || autoFetchRun.publicCommentAutoFetch.publicComments.length !== 5) {
  throw new Error("research run should preserve the public comment auto-fetch report");
}

if (autoFetchRun.publicCommentEvidences.length < 5 || autoFetchRun.commentDemandSignals.length === 0) {
  throw new Error("auto-fetched public comments should feed public comment evidence and demand signals");
}

const bilibiliSpaceFixture = {
  code: 0,
  message: "0",
  data: {
    page: {
      count: 3,
      pn: 1,
      ps: 2,
    },
    list: {
      vlist: [
        {
          bvid: "BV1B5xkzPEhx",
          title: "Fixture creator interview",
          description: "Founder talks about creator workflow and production needs.",
          created: 1781500000,
          length: "12:34",
        },
        {
          bvid: "BV1C5xkzPEhy",
          title: "Fixture behind the scenes",
          description: "Small team collaboration and equipment choices.",
          created: 1781400000,
          length: "08:20",
        },
      ],
    },
  },
};
const bilibiliSpaceFixturePage2 = {
  code: 0,
  message: "0",
  data: {
    page: {
      count: 3,
      pn: 2,
      ps: 2,
    },
    list: {
      vlist: [
        {
          bvid: "BV1D5xkzPEhz",
          title: "Fixture public workflow Q&A",
          description: "Audience questions and public production workflow recap.",
          created: 1781300000,
          length: "06:12",
        },
      ],
    },
  },
};
const parsedTrajectoryItems = mod.parseBilibiliSpaceVideos(
  bilibiliSpaceFixture,
  "https://space.bilibili.com/946974",
  1,
);

if (parsedTrajectoryItems.length !== 1) {
  throw new Error(`Bilibili trajectory parser should honor max item count, got ${parsedTrajectoryItems.length}`);
}

if (
  parsedTrajectoryItems[0].platform !== "bilibili" ||
  parsedTrajectoryItems[0].itemType !== "video" ||
  !parsedTrajectoryItems[0].sourceUrl.includes("bilibili.com/video/BV1B5xkzPEhx")
) {
  throw new Error("Bilibili trajectory parser should produce public video trajectory items");
}

if ("author" in parsedTrajectoryItems[0] || "profileUrl" in parsedTrajectoryItems[0] || "userId" in parsedTrajectoryItems[0]) {
  throw new Error("public trajectory items must not store private identity fields");
}

const trajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://space.bilibili.com/946974"],
  maxItemsPerSource: 3,
  maxPagesPerSource: 2,
  fetchJson: async (url) => {
    if (!url.includes("/x/space/wbi/arc/search")) {
      throw new Error(`unexpected trajectory fixture URL: ${url}`);
    }

    return url.includes("pn=2") ? bilibiliSpaceFixturePage2 : bilibiliSpaceFixture;
  },
});

if (trajectoryReport.items.length !== 3) {
  throw new Error("Bilibili space trajectory fetch should collect paginated public video items");
}

const trajectoryAttempt = trajectoryReport.attempts.find((attempt) => attempt.platform === "bilibili");

if (!trajectoryAttempt || trajectoryAttempt.status !== "sampled" || trajectoryAttempt.itemCount !== 3) {
  throw new Error("Bilibili space trajectory attempt should record sampled public video items");
}

if (
  trajectoryAttempt.attemptedPages !== 2 ||
  trajectoryAttempt.sampledPages !== 2 ||
  trajectoryAttempt.totalAvailableItems !== 3 ||
  trajectoryAttempt.coverageRatio !== 1
) {
  throw new Error("Bilibili trajectory attempt should record pagination coverage");
}

if (trajectoryReport.totalItems !== 3 || trajectoryReport.totalAvailableItems !== 3 || trajectoryReport.coverageRatio !== 1) {
  throw new Error("trajectory report should summarize total coverage across attempts");
}

const trajectoryRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "creator-target",
  seedUrls: ["https://space.bilibili.com/946974"],
  publicTrajectoryFetch: trajectoryReport,
  researchObjective: "Find public creator trajectory and feed public video URLs into comment sampling.",
});

if (!trajectoryRun.publicTrajectoryFetch || trajectoryRun.publicTrajectoryFetch.items.length !== 3) {
  throw new Error("research run should preserve the public trajectory fetch report");
}

if (!trajectoryRun.commentCollectionTasks.some((task) => task.targetUrl.includes("bilibili.com/video/BV1B5xkzPEhx"))) {
  throw new Error("trajectory video URLs should create downstream public comment collection tasks");
}

const bilibiliVideoFixture = {
  code: 0,
  message: "0",
  data: {
    bvid: "BV1B5xkzPEhx",
    title: "Fixture creator interview video",
    desc: "Founder talks about creator workflow, camera budget, and production tooling.",
    pubdate: 1781500000,
    duration: 754,
    owner: {
      mid: 946974,
      name: "Fixture creator",
    },
    stat: {
      view: 120000,
      reply: 320,
    },
  },
};
const parsedBilibiliVideoItems = mod.parseBilibiliPublicVideo(
  bilibiliVideoFixture,
  "https://www.bilibili.com/video/BV1B5xkzPEhx",
);

if (parsedBilibiliVideoItems.length !== 1) {
  throw new Error(`Bilibili public video parser should return one video item, got ${parsedBilibiliVideoItems.length}`);
}

if (
  parsedBilibiliVideoItems[0].platform !== "bilibili" ||
  parsedBilibiliVideoItems[0].itemType !== "video" ||
  !parsedBilibiliVideoItems[0].sourceUrl.includes("BV1B5xkzPEhx") ||
  !parsedBilibiliVideoItems[0].summary.includes("creator workflow")
) {
  throw new Error("Bilibili public video parser should preserve video type, URL, and description summary");
}

if ("author" in parsedBilibiliVideoItems[0] || "profileUrl" in parsedBilibiliVideoItems[0] || "userId" in parsedBilibiliVideoItems[0] || "mid" in parsedBilibiliVideoItems[0]) {
  throw new Error("Bilibili video trajectory items must not store uploader identity fields");
}

const bilibiliVideoTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  maxItemsPerSource: 1,
  fetchJson: async (url) => {
    if (!url.includes("/x/web-interface/view") || !url.includes("BV1B5xkzPEhx")) {
      throw new Error(`unexpected Bilibili video trajectory fixture URL: ${url}`);
    }

    return bilibiliVideoFixture;
  },
});
const bilibiliVideoAttempt = bilibiliVideoTrajectoryReport.attempts.find((attempt) => attempt.platform === "bilibili");

if (!bilibiliVideoAttempt || bilibiliVideoAttempt.status !== "sampled" || bilibiliVideoAttempt.itemCount !== 1) {
  throw new Error("Bilibili public video trajectory fetch should sample visible video metadata");
}

if (
  bilibiliVideoAttempt.attemptedPages !== 1 ||
  bilibiliVideoAttempt.sampledPages !== 1 ||
  bilibiliVideoAttempt.totalAvailableItems !== 1 ||
  bilibiliVideoAttempt.coverageRatio !== 1
) {
  throw new Error("Bilibili public video trajectory attempt should record single-video coverage");
}

const bilibiliVideoTrajectoryRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "creator-target",
  seedUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  publicTrajectoryFetch: bilibiliVideoTrajectoryReport,
  researchObjective: "Find public video trajectory and feed it into public reply sampling.",
});

if (!bilibiliVideoTrajectoryRun.publicTrajectoryFetch.items.some((item) => item.sourceUrl.includes("BV1B5xkzPEhx"))) {
  throw new Error("research run should preserve Bilibili public video trajectory items");
}

if (!bilibiliVideoTrajectoryRun.commentCollectionTasks.some((task) => task.targetUrl.includes("bilibili.com/video/BV1B5xkzPEhx"))) {
  throw new Error("Bilibili video trajectory URLs should create downstream public comment collection tasks");
}

const bilibiliDerivedSpaceFixture = {
  code: 0,
  message: "0",
  data: {
    page: {
      count: 3,
      pn: 1,
      ps: 3,
    },
    list: {
      vlist: [
        {
          bvid: "BV1C5xkzPEhy",
          title: "Fixture creator production workflow follow-up",
          description: "Follow-up public video about creator production workflow.",
          created: 1781400000,
        },
        {
          bvid: "BV1D5xkzPEhz",
          title: "Fixture camera budget Q&A",
          description: "Public Q&A about camera budget and small team tooling.",
          created: 1781300000,
        },
      ],
    },
  },
};
const derivedSpaceUrls = mod.deriveBilibiliSpaceUrlFromVideo(bilibiliVideoFixture);

if (derivedSpaceUrls.length !== 1 || derivedSpaceUrls[0] !== "https://space.bilibili.com/946974") {
  throw new Error("Bilibili video metadata should derive the public owner space URL without storing owner identity on items");
}

const bilibiliVideoToSpaceReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://www.bilibili.com/video/BV1B5xkzPEhx"],
  maxItemsPerSource: 3,
  maxPagesPerSource: 1,
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return bilibiliVideoFixture;
    }

    if (url.includes("/x/space/wbi/arc/search") && url.includes("mid=946974")) {
      return bilibiliDerivedSpaceFixture;
    }

    throw new Error(`unexpected Bilibili video-to-space fixture URL: ${url}`);
  },
});

if (bilibiliVideoToSpaceReport.items.length !== 3) {
  throw new Error(`Bilibili video should expand to its public space trajectory, got ${bilibiliVideoToSpaceReport.items.length} items`);
}

if (!bilibiliVideoToSpaceReport.items.some((item) => item.sourceUrl.includes("BV1D5xkzPEhz"))) {
  throw new Error("Bilibili video-to-space expansion should include additional public account videos");
}

if (!bilibiliVideoToSpaceReport.attempts.some((attempt) => attempt.sourceUrl === "https://space.bilibili.com/946974" && attempt.status === "sampled")) {
  throw new Error("Bilibili video-to-space expansion should record the derived public space fetch attempt");
}

for (const item of bilibiliVideoToSpaceReport.items) {
  if ("author" in item || "profileUrl" in item || "userId" in item || "mid" in item) {
    throw new Error("Bilibili video-to-space trajectory items must not store uploader identity fields");
  }
}

const bilibiliSearchFixtureHtml = `
  <div class="video-list">
    <a href="//www.bilibili.com/video/BV1B5xkzPEhx?from=search" title="影视飓风 Tim 公开访谈">影视飓风 Tim 公开访谈</a>
    <a href="https://space.bilibili.com/946974?spm_id_from=333.337.search-card.all.click">影视飓风</a>
    <a href="/video/BV1B5xkzPEhx">duplicate video link</a>
  </div>
`;
const parsedBilibiliSearchSources = mod.parseBilibiliSearchTrajectorySources(
  bilibiliSearchFixtureHtml,
  "https://search.bilibili.com/all?keyword=%E5%BD%B1%E8%A7%86%E9%A3%93%E9%A3%8E",
  5,
);

if (
  parsedBilibiliSearchSources.length !== 2 ||
  !parsedBilibiliSearchSources.includes("https://www.bilibili.com/video/BV1B5xkzPEhx") ||
  !parsedBilibiliSearchSources.includes("https://space.bilibili.com/946974")
) {
  throw new Error("Bilibili search parser should derive unique public video and space URLs");
}

const bilibiliSearchApiFixture = {
  code: 0,
  message: "OK",
  data: {
    numResults: 3,
    result: [
      {
        bvid: "BV1E5xkzPEha",
        title: "影视飓风 Tim 公开制作流程访谈",
        description: "公开搜索 API 返回的视频结果。",
        pubdate: 1781200000,
        mid: 946974,
      },
      {
        uname: "影视飓风",
        mid: 946974,
      },
      {
        title: "duplicate should be ignored",
        bvid: "BV1E5xkzPEha",
        mid: 946974,
      },
    ],
  },
};
const parsedBilibiliSearchApiSources = mod.parseBilibiliSearchApiTrajectorySources(
  bilibiliSearchApiFixture,
  "https://search.bilibili.com/all?keyword=%E5%BD%B1%E8%A7%86%E9%A3%93%E9%A3%8E",
  5,
);

if (
  parsedBilibiliSearchApiSources.length !== 2 ||
  !parsedBilibiliSearchApiSources.includes("https://www.bilibili.com/video/BV1E5xkzPEha") ||
  !parsedBilibiliSearchApiSources.includes("https://space.bilibili.com/946974")
) {
  throw new Error("Bilibili search API parser should derive unique public video and space URLs");
}

const bilibiliSearchTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://search.bilibili.com/all?keyword=%E5%BD%B1%E8%A7%86%E9%A3%93%E9%A3%8E"],
  maxItemsPerSource: 3,
  maxPagesPerSource: 1,
  fetchHtml: async (url) => {
    if (!url.includes("search.bilibili.com/all")) {
      throw new Error(`unexpected Bilibili search fixture HTML URL: ${url}`);
    }

    return bilibiliSearchFixtureHtml;
  },
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return bilibiliVideoFixture;
    }

    if (url.includes("/x/space/wbi/arc/search") && url.includes("mid=946974")) {
      return bilibiliDerivedSpaceFixture;
    }

    throw new Error(`unexpected Bilibili search trajectory fixture JSON URL: ${url}`);
  },
});

if (bilibiliSearchTrajectoryReport.items.length !== 3) {
  throw new Error(`Bilibili search page should expand into public video/space trajectory items, got ${bilibiliSearchTrajectoryReport.items.length}`);
}

if (!bilibiliSearchTrajectoryReport.attempts.some((attempt) => attempt.sourceUrl.includes("search.bilibili.com/all") && attempt.status === "sampled")) {
  throw new Error("Bilibili search expansion should record the search page discovery attempt");
}

const bilibiliSearchAttempt = bilibiliSearchTrajectoryReport.attempts.find((attempt) =>
  attempt.sourceUrl.includes("search.bilibili.com/all"),
);

if (
  !bilibiliSearchAttempt?.recommendedNextAction ||
  !bilibiliSearchAttempt.recommendedNextAction.includes("派生")
) {
  throw new Error("Bilibili search expansion should explain that derived public sources will be fetched next");
}

if (!bilibiliSearchTrajectoryReport.items.some((item) => item.sourceUrl.includes("BV1D5xkzPEhz"))) {
  throw new Error("Bilibili search expansion should include additional public account videos from the derived space");
}

const bilibiliJsonSearchTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://search.bilibili.com/all?keyword=%E5%BD%B1%E8%A7%86%E9%A3%93%E9%A3%8E"],
  maxItemsPerSource: 3,
  maxPagesPerSource: 1,
  fetchHtml: async () => "",
  fetchJson: async (url) => {
    if (url.includes("/x/web-interface/search/type") && url.includes("search_type=video")) {
      return bilibiliSearchApiFixture;
    }

    if (url.includes("/x/web-interface/view") && url.includes("BV1E5xkzPEha")) {
      return {
        ...bilibiliVideoFixture,
        data: {
          ...bilibiliVideoFixture.data,
          bvid: "BV1E5xkzPEha",
          owner: {
            mid: 946974,
            name: "Fixture creator",
          },
        },
      };
    }

    if (url.includes("/x/space/wbi/arc/search") && url.includes("mid=946974")) {
      return bilibiliDerivedSpaceFixture;
    }

    throw new Error(`unexpected Bilibili JSON search trajectory fixture URL: ${url}`);
  },
});

if (bilibiliJsonSearchTrajectoryReport.items.length !== 3) {
  throw new Error(`Bilibili search JSON API should expand into trajectory items when HTML is empty, got ${bilibiliJsonSearchTrajectoryReport.items.length}`);
}

if (!bilibiliJsonSearchTrajectoryReport.items.some((item) => item.sourceUrl.includes("BV1E5xkzPEha"))) {
  throw new Error("Bilibili search JSON API should include the direct video result");
}

const runnerRun = await mod.runPersonalSignalResearch({
  ...subjectOnlyInput,
  publicSearchProvider: {
    search: async () => [],
  },
  maxTrajectoryItemsPerSource: 3,
  maxTrajectoryPagesPerSource: 1,
  maxCommentsPerUrl: 2,
  maxCommentPagesPerUrl: 1,
  fetchTrajectoryHtml: async () => "",
  fetchTrajectoryJson: async (url) => {
    if (url.includes("/x/web-interface/search/type") && url.includes("search_type=video")) {
      return bilibiliSearchApiFixture;
    }

    if (url.includes("/x/web-interface/view")) {
      const bvid = url.includes("BV1C5xkzPEhy")
        ? "BV1C5xkzPEhy"
        : url.includes("BV1D5xkzPEhz")
          ? "BV1D5xkzPEhz"
          : "BV1E5xkzPEha";

      return {
        ...bilibiliVideoFixture,
        data: {
          ...bilibiliVideoFixture.data,
          bvid,
        },
      };
    }

    if (url.includes("/x/space/wbi/arc/search") && url.includes("mid=946974")) {
      return bilibiliDerivedSpaceFixture;
    }

    throw new Error(`unexpected runner trajectory fixture URL: ${url}`);
  },
  fetchCommentJson: async (url) => {
    if (url.includes("/x/web-interface/view")) {
      return {
        code: 0,
        message: "0",
        data: {
          aid: 115343158742178,
          title: "Fixture runner Bilibili video",
        },
      };
    }

    if (url.includes("/x/v2/reply/main")) {
      return {
        code: -352,
        message: "-352",
        data: null,
      };
    }

    if (url.includes("/x/v2/reply?")) {
      return {
        code: 0,
        message: "OK",
        data: {
          page: {
            count: 2,
          },
          replies: [
            {
              content: {
                message: "想知道影视飓风这种内容团队怎么控制拍摄预算，有没有小团队能复用的流程模板？",
              },
            },
            {
              content: {
                message: "如果能把素材管理、脚本版本和项目协作工具公开成模板就好了。",
              },
            },
          ],
        },
      };
    }

    throw new Error(`unexpected runner comment fixture URL: ${url}`);
  },
});

if (!runnerRun.publicSearchDiscovery?.sourceSeeds.some((seed) => seed.platform === "bilibili" && seed.canFeedTrajectory)) {
  throw new Error("end-to-end runner should preserve subject-first Bilibili source seeds");
}

if (!runnerRun.publicSearchDiscovery?.sourceSeeds.some((seed) => seed.platform === "douyin" && seed.canFeedTrajectory && seed.reviewOnly)) {
  throw new Error("end-to-end runner should preserve subject-first Douyin public candidate source seeds");
}

if (
  !runnerRun.chinaLast30Days.plan.platformPlans.some(
    (plan) => plan.platform === "douyin" && plan.canAutoFetchTrajectory && plan.requiresManualConfirmation,
  )
) {
  throw new Error("China last-30-days plan should mark Douyin as auto-discovered public candidates that still require confirmation");
}

if (!runnerRun.publicTrajectoryFetch.items.some((item) => item.sourceUrl.includes("bilibili.com/video/"))) {
  throw new Error("end-to-end runner should fetch public trajectory items from subject-first source seeds");
}

if (runnerRun.publicCommentAutoFetch.publicComments.length < 2 || runnerRun.publicCommentEvidences.length < 2) {
  throw new Error("end-to-end runner should auto-fetch public comments from discovered public trajectory URLs");
}

if (runnerRun.commentDemandSignals.length === 0) {
  throw new Error("end-to-end runner should turn auto-fetched public comments into demand signals");
}

const runnerTrajectoryGraph = runnerRun.personTrajectoryGraph;

if (
  !runnerTrajectoryGraph ||
  runnerTrajectoryGraph.subjectAliases.length < 3 ||
  runnerTrajectoryGraph.metrics.totalCandidates < 2
) {
  throw new Error("end-to-end runner should attach a subject-first person trajectory graph with aliases and candidates");
}

if (
  !runnerTrajectoryGraph.rankedCandidates.some(
    (candidate) =>
      candidate.platform === "bilibili" &&
      candidate.candidateType === "content_item" &&
      candidate.status === "auto_confirmed",
  )
) {
  throw new Error("person trajectory graph should auto-confirm supported public Bilibili content items");
}

if (
  !runnerTrajectoryGraph.rankedCandidates.some(
    (candidate) =>
      candidate.platform === "douyin" &&
      candidate.candidateType === "platform_search" &&
      candidate.status === "needs_review",
  )
) {
  throw new Error("person trajectory graph should preserve Douyin public search as reviewable auto-discovery candidates");
}

if (
  !runnerTrajectoryGraph.nodes.some((node) => node.nodeType === "target") ||
  !runnerTrajectoryGraph.nodes.some((node) => node.nodeType === "trajectory_item") ||
  !runnerTrajectoryGraph.edges.some((edge) => edge.relation === "matched_public_trajectory")
) {
  throw new Error("person trajectory graph should connect target, trajectory items, and matching edges");
}

if (
  runnerTrajectoryGraph.metrics.autoCompletedItems < 1 ||
  runnerTrajectoryGraph.metrics.needsReviewItems < 1 ||
  !runnerTrajectoryGraph.metrics.platformCoverage.includes("bilibili") ||
  !runnerTrajectoryGraph.metrics.platformCoverage.includes("douyin")
) {
  throw new Error("person trajectory graph should summarize automatic completion and review gaps by platform");
}

if (
  !runnerTrajectoryGraph.followUpQueries.some(
    (query) =>
      query.intent === "bilibili_video_search" &&
      query.canRunAutomatically &&
      query.query.includes("site:www.bilibili.com/video"),
  )
) {
  throw new Error("person trajectory graph should carry automatic Bilibili follow-up queries");
}

if (
  !runnerTrajectoryGraph.followUpQueries.some(
    (query) =>
      query.intent === "douyin_video_search" &&
      query.requiresManualConfirmation &&
      query.query.includes("site:www.douyin.com/video"),
  )
) {
  throw new Error("person trajectory graph should carry reviewable Douyin follow-up queries");
}

if (!runnerRun.opportunityMap.evidenceBackedConclusions.some((conclusion) => conclusion.includes("公开评论"))) {
  throw new Error("end-to-end runner opportunity map should include public comment evidence coverage");
}

if (
  runnerRun.publicSignalCoverage.status !== "partial" ||
  runnerRun.publicSignalCoverage.trajectory.sampledItems < 1 ||
  runnerRun.publicSignalCoverage.comments.sampledItems < 2
) {
  throw new Error("end-to-end runner should summarize sampled trajectory/comment coverage as a partial public-signal crawl");
}

if (
  runnerRun.publicSignalCoverage.manualReviewSourceUrls.length === 0 ||
  !runnerRun.publicSignalCoverage.recommendedNextActions.some((action) => action.includes("人工复核"))
) {
  throw new Error("end-to-end runner coverage should preserve review-only China platform gaps");
}

if (
  !runnerRun.chinaLast30Days ||
  runnerRun.chinaLast30Days.mode !== "china_last_30_days_person" ||
  runnerRun.chinaLast30Days.lookbackDays !== 30
) {
  throw new Error("end-to-end runner should attach a China last-30-days person report");
}

if (
  !runnerRun.chinaLast30Days.plan.platformPlans.some(
    (plan) => plan.platform === "xiaohongshu" && plan.mode === "reviewable_public_candidates",
  ) ||
  !runnerRun.chinaLast30Days.plan.platformPlans.some(
    (plan) => plan.platform === "bilibili" && plan.mode === "automatic_public_read",
  )
) {
  throw new Error("China last-30-days report should preserve China platform collection modes");
}

if (
  runnerRun.chinaLast30Days.clusters.length === 0 ||
  !runnerRun.chinaLast30Days.clusters.some((cluster) => cluster.trajectoryItemUrls.length > 0) ||
  !runnerRun.chinaLast30Days.clusters.some((cluster) => cluster.commentEvidenceIds.length > 0)
) {
  throw new Error("China last-30-days report should cluster trajectory and public comment signals");
}

if (
  !runnerRun.chinaLast30Days.opportunityBrief.primaryWindowSummary.includes("最近 30 天") ||
  !runnerRun.chinaLast30Days.opportunityBrief.historyContextSummary.includes("历史资料只用于")
) {
  throw new Error("China last-30-days opportunity brief should separate the primary 30-day window from historical context");
}

for (const comment of runnerRun.publicCommentAutoFetch.publicComments) {
  if ("member" in comment || "rpid" in comment || "mid" in comment || "uname" in comment) {
    throw new Error("end-to-end runner comments must not store commenter identity or platform comment ids");
  }
}

const douyinSearchUrl = "https://www.douyin.com/search/%E5%BD%B1%E8%A7%86%E9%A3%93%E9%A3%8E?type=user";
const douyinSearchFixtureHtml = `
  <!doctype html>
  <html>
    <body>
      <a href="/video/7523000000000000001">recent workflow recap</a>
      <a href="https://www.douyin.com/user/MS4w?modal_id=7523000000000000002">camera budget public video</a>
      <script>
        window.__search = {"aweme_id":"7523000000000000003","desc":"creator tool public candidate"};
      </script>
      <a href="/video/7523000000000000001">duplicate</a>
    </body>
  </html>
`;
const parsedDouyinSearchVideos = mod.parseDouyinSearchTrajectoryItems(
  douyinSearchFixtureHtml,
  douyinSearchUrl,
  3,
);

if (
  parsedDouyinSearchVideos.length !== 3 ||
  !parsedDouyinSearchVideos.every((item) => item.platform === "douyin" && item.itemType === "video")
) {
  throw new Error("Douyin search parser should extract visible public video candidates from no-login search HTML");
}

for (const item of parsedDouyinSearchVideos) {
  if (item.canFeedCommentSampling) {
    throw new Error("Douyin search video candidates should require manual confirmation before comment sampling");
  }

  if ("author" in item || "profileUrl" in item || "userId" in item || "secUid" in item) {
    throw new Error("Douyin search video candidates must not store private identity fields");
  }
}

const douyinSearchTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: [douyinSearchUrl],
  maxItemsPerSource: 3,
  fetchHtml: async (url) => {
    if (url !== douyinSearchUrl) {
      throw new Error(`unexpected Douyin search fixture URL: ${url}`);
    }

    return douyinSearchFixtureHtml;
  },
});
const douyinTrajectoryAttempt = douyinSearchTrajectoryReport.attempts.find((attempt) => attempt.platform === "douyin");

if (!douyinTrajectoryAttempt || douyinTrajectoryAttempt.status !== "sampled" || douyinTrajectoryAttempt.itemCount !== 3) {
  throw new Error("Douyin search trajectory fetch should sample public video candidates from readable search HTML");
}

if (!douyinSearchTrajectoryReport.items.every((item) => item.sourceUrl.includes("douyin.com/video/"))) {
  throw new Error("Douyin search trajectory items should normalize candidates to public video URLs");
}

const douyinProfileUrl = "https://www.douyin.com/user/MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ";
const douyinProfileFixtureHtml = `
  <!doctype html>
  <html>
    <head>
      <meta property="og:title" content="影视飓风的抖音主页">
      <meta property="og:description" content="影视飓风公开视频候选">
    </head>
    <body>
      <a href="/video/7521000000000000001">拍摄流程复盘</a>
      <a href="https://www.douyin.com/video/7521000000000000002?previous_page=web_code_link">器材预算方案</a>
      <script>
        window.__fixture = {"videoUrl":"https:\\/\\/www.douyin.com\\/video\\/7521000000000000003"};
      </script>
      <a href="/video/7521000000000000001">duplicate</a>
    </body>
  </html>
`;
const parsedDouyinProfileVideos = mod.parseDouyinProfileVideoLinks(
  douyinProfileFixtureHtml,
  douyinProfileUrl,
  2,
);

if (
  parsedDouyinProfileVideos.length !== 2 ||
  !parsedDouyinProfileVideos[0].sourceUrl.includes("7521000000000000001") ||
  !parsedDouyinProfileVideos[1].sourceUrl.includes("7521000000000000002")
) {
  throw new Error("Douyin profile parser should extract unique visible public video candidates from profile HTML");
}

for (const item of parsedDouyinProfileVideos) {
  if (item.platform !== "douyin" || item.itemType !== "video" || item.canFeedCommentSampling) {
    throw new Error("Douyin profile video candidates should be reviewable video trajectory items without auto comment sampling");
  }

  if ("author" in item || "profileUrl" in item || "userId" in item || "secUid" in item) {
    throw new Error("Douyin profile video candidates must not store private identity fields");
  }
}

const douyinProfileTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: [douyinProfileUrl],
  maxItemsPerSource: 3,
  fetchHtml: async (url) => {
    if (url !== douyinProfileUrl) {
      throw new Error(`unexpected Douyin profile fixture URL: ${url}`);
    }

    return douyinProfileFixtureHtml;
  },
});
const douyinProfileAttempt = douyinProfileTrajectoryReport.attempts.find((attempt) => attempt.platform === "douyin");

if (!douyinProfileAttempt || douyinProfileAttempt.status !== "sampled" || douyinProfileAttempt.itemCount !== 3) {
  throw new Error("Douyin public profile trajectory fetch should extract visible video candidates when profile HTML is readable");
}

if (!douyinProfileTrajectoryReport.items.every((item) => item.sourceUrl.includes("douyin.com/video/"))) {
  throw new Error("Douyin public profile trajectory items should be normalized to video URLs");
}

const douyinVisibleSnapshotText = `
  link "近期拍摄预算复盘" href="/video/7522000000000000001"
  https://www.douyin.com/user/MS4w?modal_id=7522000000000000002
  {"aweme_id":"7522000000000000003","desc":"创作者工具复盘"}
  duplicate https://www.douyin.com/video/7522000000000000001
`;
const parsedDouyinVisibleSnapshotVideos = mod.parseDouyinVisibleSnapshotVideoLinks(
  douyinVisibleSnapshotText,
  douyinProfileUrl,
  3,
);

if (
  parsedDouyinVisibleSnapshotVideos.length !== 3 ||
  !parsedDouyinVisibleSnapshotVideos.every((item) => item.platform === "douyin" && item.itemType === "video")
) {
  throw new Error("Douyin visible snapshot parser should extract three unique public video candidates");
}

for (const item of parsedDouyinVisibleSnapshotVideos) {
  if (item.canFeedCommentSampling) {
    throw new Error("Douyin visible snapshot video candidates should require manual confirmation before comment sampling");
  }

  if ("author" in item || "profileUrl" in item || "userId" in item || "secUid" in item) {
    throw new Error("Douyin visible snapshot video candidates must not store private identity fields");
  }
}

const douyinSnapshotReport = mod.buildPublicTrajectorySnapshotReport({
  snapshots: [
    {
      platform: "douyin",
      sourceUrl: douyinProfileUrl,
      capturedText: douyinVisibleSnapshotText,
      captureMode: "visible_browser_snapshot",
    },
  ],
  maxItemsPerSnapshot: 3,
});
const douyinSnapshotAttempt = douyinSnapshotReport.attempts.find((attempt) => attempt.platform === "douyin");

if (!douyinSnapshotAttempt || douyinSnapshotAttempt.status !== "sampled" || douyinSnapshotReport.totalItems !== 3) {
  throw new Error("Douyin visible snapshot report should expose sampled public video candidates");
}

if (!douyinSnapshotReport.items.every((item) => item.sourceUrl.includes("douyin.com/video/"))) {
  throw new Error("Douyin visible snapshot report should normalize candidates to public video URLs");
}

const runnerWithDouyinSnapshot = await mod.runPersonalSignalResearch({
  ...subjectOnlyInput,
  seedUrls: [douyinProfileUrl],
  publicTrajectorySnapshots: [
    {
      platform: "douyin",
      sourceUrl: douyinProfileUrl,
      capturedText: douyinVisibleSnapshotText,
      captureMode: "visible_browser_snapshot",
    },
  ],
  publicSearchProvider: {
    search: async () => [],
  },
  maxTrajectoryItemsPerSource: 3,
  maxTrajectoryPagesPerSource: 1,
  maxCommentsPerUrl: 2,
  maxCommentPagesPerUrl: 1,
  fetchTrajectoryHtml: async () => "",
  fetchTrajectoryJson: async () => {
    throw new Error("network disabled for Douyin visible snapshot fixture");
  },
  fetchCommentHtml: async () => "",
  fetchCommentJson: async () => {
    throw new Error("network disabled for Douyin visible snapshot fixture");
  },
});

if (!runnerWithDouyinSnapshot.publicTrajectoryFetch.items.some((item) => item.sourceUrl.includes("7522000000000000003"))) {
  throw new Error("end-to-end runner should merge Douyin visible snapshot trajectory candidates");
}

if (runnerWithDouyinSnapshot.publicSignalCoverage.trajectory.sampledItems < 3) {
  throw new Error("end-to-end runner should count visible snapshot trajectory candidates in coverage");
}

if (!runnerWithDouyinSnapshot.chinaLast30Days.clusters.some((cluster) => cluster.trajectoryItemUrls.length >= 3)) {
  throw new Error("China last-30-days report should cluster visible snapshot trajectory candidates");
}

const publicWechatArticleFixtureHtml = `
  <!doctype html>
  <html>
    <head>
      <meta property="og:title" content="影视飓风 Tim 的内容团队流程复盘">
      <meta property="og:description" content="潘天鸿分享影视飓风团队拍摄协作、素材管理和创作者工具选择。">
      <meta property="article:published_time" content="2026-06-01T08:00:00.000Z">
    </head>
    <body>
      <article>
        <h1>影视飓风 Tim 的内容团队流程复盘</h1>
        <time datetime="2026-06-01T08:00:00.000Z">2026-06-01</time>
        <p>潘天鸿分享影视飓风团队拍摄协作、素材管理和创作者工具选择。</p>
      </article>
    </body>
  </html>
`;
const parsedPublicPageItems = mod.parsePublicPageTrajectoryItems(
  publicWechatArticleFixtureHtml,
  "https://mp.weixin.qq.com/s/public-article-fixture",
  2,
);

if (parsedPublicPageItems.length !== 1) {
  throw new Error(`public page trajectory parser should return one public article item, got ${parsedPublicPageItems.length}`);
}

if (
  parsedPublicPageItems[0].platform !== "wechat" ||
  parsedPublicPageItems[0].itemType !== "article" ||
  !parsedPublicPageItems[0].sourceUrl.includes("mp.weixin.qq.com/s/public-article-fixture") ||
  !parsedPublicPageItems[0].summary.includes("创作者工具")
) {
  throw new Error("public page trajectory parser should preserve platform, URL, type, and summary");
}

if ("author" in parsedPublicPageItems[0] || "profileUrl" in parsedPublicPageItems[0] || "userId" in parsedPublicPageItems[0]) {
  throw new Error("public page trajectory items must not store private identity fields");
}

const publicPageTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://mp.weixin.qq.com/s/public-article-fixture"],
  maxItemsPerSource: 2,
  fetchHtml: async (url) => {
    if (!url.includes("mp.weixin.qq.com/s/public-article-fixture")) {
      throw new Error(`unexpected public page fixture URL: ${url}`);
    }

    return publicWechatArticleFixtureHtml;
  },
});
const publicPageAttempt = publicPageTrajectoryReport.attempts.find((attempt) => attempt.platform === "wechat");

if (!publicPageAttempt || publicPageAttempt.status !== "sampled" || publicPageAttempt.itemCount !== 1) {
  throw new Error("public HTML page trajectory fetch should sample a visible public article");
}

if (
  publicPageAttempt.attemptedPages !== 1 ||
  publicPageAttempt.sampledPages !== 1 ||
  publicPageAttempt.totalAvailableItems !== 1 ||
  publicPageAttempt.coverageRatio !== 1
) {
  throw new Error("public HTML page trajectory attempt should record single-page coverage");
}

const publicPageTrajectoryRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "creator-target",
  seedUrls: ["https://mp.weixin.qq.com/s/public-article-fixture"],
  publicTrajectoryFetch: publicPageTrajectoryReport,
  researchObjective: "Find public article trajectory and leave public comment/manual review tasks.",
});

if (!publicPageTrajectoryRun.publicTrajectoryFetch.items.some((item) => item.itemType === "article")) {
  throw new Error("research run should preserve public article trajectory items");
}

if (!publicPageTrajectoryRun.commentCollectionTasks.some((task) => task.targetUrl.includes("mp.weixin.qq.com/s/public-article-fixture"))) {
  throw new Error("public article trajectory URLs should create downstream comment/manual review tasks");
}

const v2exMemberFixtureHtml = `
  <div class="cell">
    <span class="item_title"><a href="/t/1181016#reply12">How can a small team reuse this production workflow?</a></span>
    <span class="small fade">最近回复了内容团队、素材管理和工具预算相关讨论</span>
  </div>
  <div class="cell">
    <span class="item_title"><a href="/t/1181001">Creator research workflow launch notes</a></span>
    <span class="small fade">最近创建的主题</span>
  </div>
  <div class="cell">
    <a href="/member/other-user">other user link should not become trajectory</a>
  </div>
`;
const parsedV2exMemberItems = mod.parseV2exMemberTrajectoryItems(
  v2exMemberFixtureHtml,
  "https://www.v2ex.com/member/xiaozhou",
  3,
);

if (parsedV2exMemberItems.length !== 2) {
  throw new Error(`V2EX member parser should extract public topic/reply trajectories, got ${parsedV2exMemberItems.length}`);
}

if (
  parsedV2exMemberItems[0].platform !== "v2ex" ||
  parsedV2exMemberItems[0].itemType !== "reply" ||
  !parsedV2exMemberItems[0].sourceUrl.includes("v2ex.com/t/1181016#reply12") ||
  !parsedV2exMemberItems[0].summary.includes("工具预算")
) {
  throw new Error("V2EX member parser should preserve reply topic URL, item type, and context summary");
}

if (
  parsedV2exMemberItems[1].itemType !== "post" ||
  !parsedV2exMemberItems[1].sourceUrl.includes("v2ex.com/t/1181001")
) {
  throw new Error("V2EX member parser should preserve public topic creation as post trajectory");
}

for (const item of parsedV2exMemberItems) {
  if ("author" in item || "profileUrl" in item || "userId" in item || "email" in item) {
    throw new Error("V2EX member trajectory items must not store private identity fields");
  }
}

const v2exMemberTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://www.v2ex.com/member/xiaozhou"],
  maxItemsPerSource: 3,
  fetchHtml: async (url) => {
    if (!url.includes("v2ex.com/member/xiaozhou")) {
      throw new Error(`unexpected V2EX member fixture URL: ${url}`);
    }

    return v2exMemberFixtureHtml;
  },
});
const v2exMemberAttempt = v2exMemberTrajectoryReport.attempts.find((attempt) => attempt.platform === "v2ex");

if (!v2exMemberAttempt || v2exMemberAttempt.status !== "sampled" || v2exMemberAttempt.itemCount !== 2) {
  throw new Error("V2EX public member trajectory fetch should sample topic/reply links");
}

if (
  v2exMemberAttempt.attemptedPages !== 1 ||
  v2exMemberAttempt.sampledPages !== 1 ||
  v2exMemberAttempt.totalAvailableItems !== 2 ||
  v2exMemberAttempt.coverageRatio !== 1
) {
  throw new Error("V2EX member trajectory attempt should record single-page coverage");
}

const v2exTrajectoryRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "xiaozhou",
  seedAccounts: [{ platform: "v2ex", handle: "xiaozhou", url: "https://www.v2ex.com/member/xiaozhou" }],
  publicTrajectoryFetch: v2exMemberTrajectoryReport,
  researchObjective: "Find public V2EX topic and reply trajectory from a confirmed account.",
});

if (!v2exTrajectoryRun.publicTrajectoryFetch.items.some((item) => item.itemType === "reply")) {
  throw new Error("research run should preserve V2EX reply trajectory items");
}

if (!v2exTrajectoryRun.commentCollectionTasks.some((task) => task.targetUrl.includes("v2ex.com/t/1181016"))) {
  throw new Error("V2EX trajectory topic URLs should create downstream public comment collection tasks");
}

const githubReposFixture = [
  {
    name: "creator-workflow-kit",
    full_name: "founder-target/creator-workflow-kit",
    html_url: "https://github.com/founder-target/creator-workflow-kit",
    description: "Templates and tooling for creator team production workflow research.",
    language: "TypeScript",
    updated_at: "2026-06-02T12:00:00Z",
    private: false,
    fork: false,
  },
  {
    name: "comment-signal-miner",
    full_name: "founder-target/comment-signal-miner",
    html_url: "https://github.com/founder-target/comment-signal-miner",
    description: "Public comment evidence sampling and demand signal extraction.",
    language: "Python",
    updated_at: "2026-05-28T09:30:00Z",
    private: false,
    fork: false,
  },
  {
    name: "private-ignored",
    full_name: "founder-target/private-ignored",
    html_url: "https://github.com/founder-target/private-ignored",
    description: "Should not appear.",
    language: "TypeScript",
    updated_at: "2026-05-01T00:00:00Z",
    private: true,
    fork: false,
  },
];
const parsedGitHubTrajectoryItems = mod.parseGitHubPublicRepositories(
  githubReposFixture,
  "https://github.com/founder-target",
  5,
);

if (parsedGitHubTrajectoryItems.length !== 2) {
  throw new Error(`GitHub repository parser should include only public repos, got ${parsedGitHubTrajectoryItems.length}`);
}

if (
  parsedGitHubTrajectoryItems[0].platform !== "github" ||
  parsedGitHubTrajectoryItems[0].itemType !== "repository" ||
  !parsedGitHubTrajectoryItems[0].sourceUrl.includes("creator-workflow-kit") ||
  !parsedGitHubTrajectoryItems[0].summary.includes("TypeScript")
) {
  throw new Error("GitHub repository parser should preserve platform, item type, URL, language, and summary");
}

for (const item of parsedGitHubTrajectoryItems) {
  if ("author" in item || "profileUrl" in item || "userId" in item || "email" in item) {
    throw new Error("GitHub public trajectory items must not store contact or private identity fields");
  }
}

const githubEventsFixture = [
  {
    type: "IssueCommentEvent",
    created_at: "2026-06-03T08:30:00Z",
    repo: {
      name: "founder-target/creator-workflow-kit",
    },
    payload: {
      action: "created",
      issue: {
        title: "Need a small-team production workflow template",
      },
      comment: {
        html_url: "https://github.com/founder-target/creator-workflow-kit/issues/12#issuecomment-100",
        body: "We need a cheaper creator workflow that connects scripts, assets, and review comments.",
      },
    },
  },
  {
    type: "IssuesEvent",
    created_at: "2026-06-02T10:15:00Z",
    repo: {
      name: "founder-target/comment-signal-miner",
    },
    payload: {
      action: "opened",
      issue: {
        html_url: "https://github.com/founder-target/comment-signal-miner/issues/8",
        title: "Compare public comments with existing PM tools",
        body: "Teams need competitor comparisons before adopting the workflow.",
      },
    },
  },
  {
    type: "PullRequestEvent",
    created_at: "2026-06-01T09:00:00Z",
    repo: {
      name: "founder-target/creator-workflow-kit",
    },
    payload: {
      action: "opened",
      pull_request: {
        html_url: "https://github.com/founder-target/creator-workflow-kit/pull/9",
        title: "Add creator budget planning templates",
        body: "Adds public workflow templates for content teams with tight budgets.",
      },
    },
  },
  {
    type: "WatchEvent",
    created_at: "2026-05-20T09:00:00Z",
    repo: {
      name: "founder-target/ignored",
    },
    payload: {},
  },
];
const parsedGitHubEventItems = mod.parseGitHubPublicEvents(
  githubEventsFixture,
  "https://github.com/founder-target",
  5,
);

if (parsedGitHubEventItems.length !== 3) {
  throw new Error(`GitHub public event parser should extract issue/comment/PR trajectories, got ${parsedGitHubEventItems.length}`);
}

if (
  !parsedGitHubEventItems.some((item) => item.itemType === "reply" && item.sourceUrl.includes("#issuecomment-100")) ||
  !parsedGitHubEventItems.some((item) => item.itemType === "post" && item.sourceUrl.includes("/issues/8")) ||
  !parsedGitHubEventItems.some((item) => item.itemType === "profile_update" && item.sourceUrl.includes("/pull/9"))
) {
  throw new Error("GitHub public events should preserve public comment, issue, and pull-request trajectory item types");
}

for (const item of parsedGitHubEventItems) {
  if ("author" in item || "profileUrl" in item || "userId" in item || "email" in item || "actor" in item) {
    throw new Error("GitHub public event trajectory items must not store actor/contact/private identity fields");
  }
}

const githubTrajectoryReport = await mod.fetchPublicTrajectoryItems({
  sourceUrls: ["https://github.com/founder-target"],
  maxItemsPerSource: 5,
  fetchJson: async (url) => {
    if (url.includes("api.github.com/users/founder-target/repos")) {
      return githubReposFixture;
    }

    if (url.includes("api.github.com/users/founder-target/events/public")) {
      return githubEventsFixture;
    }

    throw new Error(`unexpected GitHub trajectory fixture URL: ${url}`);
  },
});
const githubTrajectoryAttempt = githubTrajectoryReport.attempts.find((attempt) => attempt.platform === "github");

if (!githubTrajectoryAttempt || githubTrajectoryAttempt.status !== "sampled" || githubTrajectoryAttempt.itemCount !== 5) {
  throw new Error("GitHub profile trajectory fetch should sample public repositories and public events");
}

if (
  githubTrajectoryAttempt.attemptedPages !== 2 ||
  githubTrajectoryAttempt.sampledPages !== 2 ||
  githubTrajectoryAttempt.totalAvailableItems !== 5 ||
  githubTrajectoryAttempt.coverageRatio !== 1
) {
  throw new Error("GitHub public repository/event trajectory attempt should record endpoint coverage");
}

const githubTrajectoryRun = mod.buildPersonalSignalResearchRun({
  projectId: "fixture-project",
  displayName: "founder-target",
  seedAccounts: [{ platform: "github", handle: "founder-target", url: "https://github.com/founder-target" }],
  publicTrajectoryFetch: githubTrajectoryReport,
  researchObjective: "Find public developer trajectory from a confirmed GitHub account.",
});

if (!githubTrajectoryRun.publicTrajectoryFetch.items.some((item) => item.itemType === "repository")) {
  throw new Error("research run should preserve GitHub repository trajectory items");
}

if (!githubTrajectoryRun.publicTrajectoryFetch.items.some((item) => item.itemType === "reply")) {
  throw new Error("research run should preserve GitHub public comment trajectory items");
}

for (const platform of ["xiaohongshu", "douyin", "wechat"]) {
  const entry = run.safetyReport.entries.find((item) => item.platform === platform);

  if (!entry || (entry.tier !== "manual_review_only" && entry.tier !== "blocked" && entry.tier !== "user_authorized_read")) {
    throw new Error(`safety report must record conservative handling for ${platform}`);
  }
}

console.log("personal signal research contract verified");
