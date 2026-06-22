import { getPlatformAdapter } from "./platforms.ts";
import { buildPublicPlatformSourceSeeds } from "./public-search.ts";
import type {
  AccountConfidence,
  BuildPersonalSignalResearchRunInput,
  ChinaLast30DaysEvidenceCluster,
  ChinaLast30DaysPersonPlan,
  ChinaLast30DaysPersonReport,
  ChinaLast30DaysPlatformMode,
  ChinaLast30DaysPlatformPlan,
  CommentDemandSignal,
  NeedSignal,
  NeedSignalType,
  OpportunityMap,
  PlatformSafetyTier,
  PublicCommentAutoFetchReport,
  PublicCommentEvidence,
  PublicSearchDiscovery,
  PublicTrajectoryFetchReport,
  SafetyReport,
  SignalPlatform,
  SourceEvidence,
  TargetPerson,
} from "./types.ts";

interface BuildChinaLast30DaysPersonPlanOptions {
  lookbackDays?: number;
  now?: Date | string;
}

interface BuildChinaLast30DaysPersonReportInput extends BuildChinaLast30DaysPersonPlanOptions {
  target: TargetPerson;
  publicSearchDiscovery?: PublicSearchDiscovery;
  publicTrajectoryFetch?: PublicTrajectoryFetchReport;
  publicCommentAutoFetch?: PublicCommentAutoFetchReport;
  evidences?: SourceEvidence[];
  publicCommentEvidences?: PublicCommentEvidence[];
  needSignals?: NeedSignal[];
  commentDemandSignals?: CommentDemandSignal[];
  opportunityMap?: OpportunityMap;
  safetyReport?: SafetyReport;
}

const defaultLookbackDays = 30;
const oneDayMs = 24 * 60 * 60 * 1000;

const platformOrder: SignalPlatform[] = [
  "douyin",
  "xiaohongshu",
  "bilibili",
  "wechat",
  "weibo",
  "zhihu",
  "github",
  "v2ex",
];

const automaticPublicPlatforms = new Set<SignalPlatform>(["bilibili", "github", "v2ex"]);
const reviewableTrajectoryCandidatePlatforms = new Set<SignalPlatform>(["douyin"]);
const commentAutoPlatforms = new Set<SignalPlatform>(["bilibili", "v2ex"]);

function cleanList(items: string[] | undefined) {
  return [...new Set((items ?? []).map((item) => item.trim()).filter(Boolean))];
}

function compactText(parts: Array<string | undefined>, maxLength = 220) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function stableToken(parts: string[]) {
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "last30days";
}

function normalizeLookbackDays(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return defaultLookbackDays;
  }

  return Math.max(7, Math.min(Math.floor(value), 90));
}

function normalizeNow(value: Date | string | undefined) {
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : new Date();

  return Number.isFinite(date.getTime()) ? date : new Date();
}

function toDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

function buildPrimaryWindow(nowInput: Date | string | undefined, lookbackDaysInput: number | undefined) {
  const lookbackDays = normalizeLookbackDays(lookbackDaysInput);
  const to = normalizeNow(nowInput);
  const from = new Date(to.getTime() - lookbackDays * oneDayMs);

  return {
    lookbackDays,
    primaryWindow: {
      from: from.toISOString(),
      to: to.toISOString(),
      label: `最近 ${lookbackDays} 天（${toDateOnly(from)} 至 ${toDateOnly(to)}）`,
    },
  };
}

function subjectQueryFromInput(input: BuildPersonalSignalResearchRunInput | TargetPerson) {
  const displayName = input.displayName.trim();
  const companyNames = cleanList(input.companyNames);
  const aliases = cleanList(input.knownAliases);
  const roleLabels = cleanList(input.roleLabels);

  return compactText([
    companyNames[0],
    displayName,
    aliases[0],
    roleLabels[0],
  ], 96);
}

function buildSearchUrl(platform: SignalPlatform, query: string) {
  const encodedQuery = encodeURIComponent(query);

  if (platform === "douyin") return `https://www.douyin.com/search/${encodedQuery}?type=user`;
  if (platform === "xiaohongshu") return `https://www.xiaohongshu.com/search_result?keyword=${encodedQuery}`;
  if (platform === "bilibili") return `https://search.bilibili.com/all?keyword=${encodedQuery}`;
  if (platform === "wechat") return `https://weixin.sogou.com/weixin?type=2&query=${encodedQuery}`;
  if (platform === "weibo") return `https://s.weibo.com/weibo?q=${encodedQuery}`;
  if (platform === "zhihu") return `https://www.zhihu.com/search?type=content&q=${encodedQuery}`;
  if (platform === "github") return `https://github.com/search?q=${encodedQuery}&type=users`;
  if (platform === "v2ex") return `https://www.google.com/search?q=${encodeURIComponent(`site:v2ex.com/member ${query}`)}`;

  return `https://www.baidu.com/s?wd=${encodedQuery}`;
}

function expectedSignalsForPlatform(platform: SignalPlatform) {
  const common = ["近 30 天公开内容轨迹", "公开互动和评论里的需求表达"];

  if (platform === "douyin") {
    return ["公开视频候选", "标题/简介里的近期创作主题", "人工确认后的公开评论需求"];
  }

  if (platform === "xiaohongshu") {
    return ["公开笔记候选", "近期内容选题", "人工确认后的公开评论需求"];
  }

  if (platform === "bilibili") {
    return ["近 30 天公开视频", "公开视频评论", "播放/回复规模辅助判断"];
  }

  if (platform === "github") {
    return ["近 30 天公开 PR/仓库更新", "release 或 issue 里的真实工作重点", "开发者社区反馈"];
  }

  if (platform === "v2ex") {
    return ["近 30 天公开主题", "公开回复", "开发者/创业者需求表达"];
  }

  if (platform === "wechat") {
    return ["公众号公开文章", "媒体访谈和长期背景", "公开留言需人工补样本"];
  }

  return common;
}

function modeForPlatform(platform: SignalPlatform, collectionMode: PlatformSafetyTier): ChinaLast30DaysPlatformMode {
  if (collectionMode === "blocked") {
    return "blocked";
  }

  if (automaticPublicPlatforms.has(platform)) {
    return "automatic_public_read";
  }

  if (platform === "seed_url") {
    return "automatic_public_read";
  }

  return "reviewable_public_candidates";
}

function buildPlatformPlan(platform: SignalPlatform, query: string): ChinaLast30DaysPlatformPlan {
  const adapter = getPlatformAdapter(platform);
  const collectionMode = adapter?.tier ?? "manual_review_only";
  const mode = modeForPlatform(platform, collectionMode);
  const requiresManualConfirmation = mode === "reviewable_public_candidates";

  return {
    platform,
    label: adapter?.label || platform,
    query,
    searchUrl: buildSearchUrl(platform, query),
    mode,
    collectionMode,
    timeScope: mode === "historical_context_only" ? "historical_context" : "last_30_days_primary",
    canAutoFetchTrajectory: mode === "automatic_public_read" || reviewableTrajectoryCandidatePlatforms.has(platform),
    canAutoFetchComments: commentAutoPlatforms.has(platform),
    requiresManualConfirmation,
    expectedSignals: expectedSignalsForPlatform(platform),
    safetyNotes: requiresManualConfirmation
      ? ["只生成公开候选和复核任务；人工确认后才进入证据链。", "不绕过登录、验证码、cookie 或平台风控。"]
      : ["只读取公开 no-login 来源；不读取私域、私信或联系人。"],
  };
}

export function buildChinaLast30DaysPersonPlan(
  input: BuildPersonalSignalResearchRunInput | TargetPerson,
  options: BuildChinaLast30DaysPersonPlanOptions = {},
): ChinaLast30DaysPersonPlan {
  const { lookbackDays, primaryWindow } = buildPrimaryWindow(options.now, options.lookbackDays);
  const subjectQuery = subjectQueryFromInput(input);
  const seedUrls = new Map<string, string>();

  if ("projectId" in input) {
    for (const seed of buildPublicPlatformSourceSeeds(input)) {
      seedUrls.set(seed.platform, seed.url);
    }
  }

  const platformPlans = platformOrder.map((platform) => {
    const plan = buildPlatformPlan(platform, subjectQuery || input.displayName.trim() || "目标人物");
    const sourceSeedUrl = seedUrls.get(platform);

    return sourceSeedUrl ? { ...plan, searchUrl: sourceSeedUrl } : plan;
  });

  return {
    mode: "china_last_30_days_person",
    lookbackDays,
    primaryWindow,
    historyContextPolicy:
      "历史资料只用于身份消歧、账号归属判断、长期背景和代表作品补全；最近 30 天公开轨迹和评论反馈才进入主线机会判断。",
    subjectQuery,
    platformPlans,
    recommendedRunOrder: [
      "先解析目标姓名、别名、公司和角色，生成主体查询计划。",
      "优先读取 B站、GitHub、V2EX 和用户提供的公开 URL。",
      "对抖音、小红书、微信、微博、知乎生成公开候选和人工确认任务。",
      "将确认后的公开视频、文章、主题和评论样本聚类成需求信号。",
      "只把有公开证据支撑的结论进入商业机会地图。",
    ],
  };
}

function mergeSignalTypes(needSignals: NeedSignal[], commentSignals: CommentDemandSignal[]) {
  const signalTypes = new Set<NeedSignalType>();

  for (const signal of needSignals) {
    signalTypes.add(signal.signalType);
  }

  for (const signal of commentSignals) {
    signalTypes.add(signal.signalType);
  }

  return [...signalTypes];
}

function pickConfidence(count: number): AccountConfidence {
  if (count >= 5) return "high";
  if (count >= 2) return "medium";
  return "low";
}

function buildCluster(
  id: string,
  title: string,
  summary: string,
  signalTypes: NeedSignalType[],
  platforms: SignalPlatform[],
  evidenceIds: string[],
  trajectoryItemUrls: string[],
  commentEvidenceIds: string[],
  commercialRelevance: string,
  openQuestions: string[],
): ChinaLast30DaysEvidenceCluster {
  const evidenceCount = evidenceIds.length + trajectoryItemUrls.length + commentEvidenceIds.length;

  return {
    id,
    title,
    summary,
    signalTypes: signalTypes.length > 0 ? signalTypes : ["content_interest"],
    platformMix: [...new Set(platforms)],
    evidenceIds: [...new Set(evidenceIds)],
    trajectoryItemUrls: [...new Set(trajectoryItemUrls)],
    commentEvidenceIds: [...new Set(commentEvidenceIds)],
    confidence: pickConfidence(evidenceCount),
    recencyFit: "primary_window",
    commercialRelevance,
    openQuestions,
  };
}

function buildClusters(input: BuildChinaLast30DaysPersonReportInput): ChinaLast30DaysEvidenceCluster[] {
  const trajectoryItems = input.publicTrajectoryFetch?.items ?? [];
  const commentEvidences = input.publicCommentEvidences ?? [];
  const evidences = input.evidences ?? [];
  const needSignals = input.needSignals ?? [];
  const commentSignals = input.commentDemandSignals ?? [];
  const clusters: ChinaLast30DaysEvidenceCluster[] = [];
  const subject = input.target.companyNames[0] || input.target.displayName || "目标人物";

  if (trajectoryItems.length > 0) {
    clusters.push(buildCluster(
      `last30days_cluster_trajectory_${stableToken([subject])}`,
      "近 30 天公开轨迹",
      `${subject} 的公开视频、公开文章、公开主题或公开仓库更新构成了近期行动线索。`,
      mergeSignalTypes(needSignals, []),
      trajectoryItems.map((item) => item.platform),
      evidences.filter((evidence) => evidence.canFeedSignals).map((evidence) => evidence.id),
      trajectoryItems.map((item) => item.sourceUrl),
      [],
      "用于判断目标最近正在推进的内容、工具、协作或商业化主题。",
      ["哪些轨迹是最近 30 天内发生，哪些只是历史代表内容？", "哪些公开视频需要人工确认账号归属？"],
    ));
  }

  if (commentEvidences.length > 0) {
    clusters.push(buildCluster(
      `last30days_cluster_comments_${stableToken([subject])}`,
      "公开评论需求反馈",
      "公开评论样本暴露了受众的提问、预算、工具选择、协作流程和采用顾虑。",
      mergeSignalTypes([], commentSignals),
      commentEvidences.map((comment) => comment.platform),
      commentEvidences.map((comment) => comment.sourceEvidenceId),
      [],
      commentEvidences.map((comment) => comment.id),
      "评论层信号优先用于发现真实需求、异议和可验证的商业机会。",
      ["评论样本是否覆盖多个平台？", "哪些评论只代表单条视频受众而不是目标主体长期需求？"],
    ));
  }

  if (clusters.length === 0 && evidences.length > 0) {
    clusters.push(buildCluster(
      `last30days_cluster_evidence_${stableToken([subject])}`,
      "公开证据背景补全",
      "当前只有公开证据卡和候选来源，适合作为身份和背景补全，仍需近期轨迹或评论样本。",
      needSignals.map((signal) => signal.signalType),
      evidences.map((evidence) => evidence.platform),
      evidences.map((evidence) => evidence.id),
      [],
      [],
      "用于判断是否值得继续补充近 30 天公开轨迹。",
      ["还缺哪些近 30 天公开视频、文章或主题？", "哪些平台需要人工确认后才能进入主线？"],
    ));
  }

  return clusters;
}

export function buildChinaLast30DaysPersonReport(
  input: BuildChinaLast30DaysPersonReportInput,
): ChinaLast30DaysPersonReport {
  const plan = buildChinaLast30DaysPersonPlan(input.target, input);
  const generatedAt = normalizeNow(input.now).toISOString();
  const clusters = buildClusters(input);
  const trajectoryItems = input.publicTrajectoryFetch?.items ?? [];
  const comments = input.publicCommentAutoFetch?.publicComments ?? [];
  const opportunityTitles = input.opportunityMap?.commercialOpportunityHypotheses.map((item) => item.title) ?? [];
  const strongestEvidence = [
    ...trajectoryItems.slice(0, 3).map((item) => `${item.platform}: ${item.title}`),
    ...(input.publicCommentEvidences ?? []).slice(0, 3).map((comment) => `${comment.platform}: ${comment.excerpt}`),
  ];

  return {
    mode: "china_last_30_days_person",
    lookbackDays: plan.lookbackDays,
    generatedAt,
    plan,
    clusters,
    topSignals: [
      ...(input.needSignals ?? []).slice(0, 3).map((signal) => signal.summary),
      ...(input.commentDemandSignals ?? []).slice(0, 3).map((signal) => signal.summary),
    ].slice(0, 6),
    opportunityBrief: {
      primaryWindowSummary: `最近 30 天主线聚焦 ${trajectoryItems.length} 条公开轨迹和 ${comments.length} 条公开评论/反馈样本。`,
      historyContextSummary: "历史资料只用于身份消歧、账号归属、长期背景和代表作品补全，不替代近期公开证据。",
      commercialOpenings: opportunityTitles.length > 0 ? opportunityTitles : ["补充近 30 天公开轨迹后再形成商业机会判断。"],
      strongestEvidence,
      openQuestions: input.opportunityMap?.openQuestions ?? ["哪些平台候选账号还需要人工确认？"],
    },
    safetyNotes: [
      input.safetyReport?.notes?.[0] ?? "只使用公开或用户授权来源。",
      "不抓取私信、通讯录、手机号、邮箱或不可见互动。",
      "抖音、小红书、微信、微博、知乎优先生成公开候选和复核任务，不绕过平台限制。",
    ],
  };
}
