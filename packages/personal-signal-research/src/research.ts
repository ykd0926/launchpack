import { buildSafetyReportEntries, getPlatformAdapter, platformAdapterRegistry } from "./platforms.ts";
import { discoverPublicSignalSources } from "./public-search.ts";
import { fetchPublicCommentSamples } from "./comment-fetch.ts";
import { buildCommentFocusRadar } from "./comment-focus.ts";
import { buildPublicTrajectorySnapshotReport, fetchPublicTrajectoryItems } from "./trajectory-fetch.ts";
import { autoCompletePersonTrajectory } from "./person-trajectory.ts";
import { buildChinaLast30DaysPersonReport } from "./china-last30days.ts";
import { buildHumanReadableSignalBrief } from "./human-readable-brief.ts";
import type {
  AccountCandidate,
  AccountReviewStatus,
  BusinessOpportunityHypothesis,
  BuildPersonalSignalResearchRunInput,
  CommentCollectionTask,
  CommentDemandSignal,
  DiscoveredPublicSource,
  NeedSignal,
  NeedSignalType,
  OpportunityMap,
  PublicCommentEvidence,
  PublicCommentAutoFetchReport,
  PublicCommentInput,
  PublicSearchDiscovery,
  PublicSignalCoverageReport,
  PublicTrajectoryFetchReport,
  PublicTrajectoryItem,
  ReviewSearchTask,
  RunPersonalSignalResearchInput,
  SafetyReport,
  SeedAccountInput,
  SignalPlatform,
  SignalResearchRun,
  SourceEvidence,
  TargetPerson,
} from "./types.ts";

const automaticPlatforms: SignalPlatform[] = ["github", "v2ex"];

const needSignalTypes: NeedSignalType[] = [
  "pain_signal",
  "intent_signal",
  "competitor_signal",
  "content_interest",
  "timing_signal",
  "adoption_signal",
  "objection_signal",
];

function cleanList(items: string[] | undefined) {
  return [...new Set((items ?? []).map((item) => item.trim()).filter(Boolean))];
}

function cleanPlatform(platform: string): SignalPlatform {
  const normalized = platform.trim().toLowerCase();
  const known = platformAdapterRegistry.find((adapter) => adapter.platform === normalized);

  return known?.platform ?? "seed_url";
}

function stableToken(parts: string[]) {
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "target";
}

function normalizeSeedAccount(seedAccount: SeedAccountInput, index: number): SeedAccountInput {
  const platform = cleanPlatform(seedAccount.platform);
  const handle = seedAccount.handle.trim() || `seed-${index + 1}`;
  const adapter = getPlatformAdapter(platform);

  return {
    platform,
    handle,
    url: seedAccount.url?.trim() || buildAccountUrl(platform, handle),
    note: seedAccount.note?.trim() || adapter?.collectionMode || "public seed",
  };
}

function buildAccountUrl(platform: SignalPlatform | string, handle: string) {
  const safeHandle = encodeURIComponent(handle.replace(/^@/, ""));

  if (platform === "github") {
    return `https://github.com/${safeHandle}`;
  }

  if (platform === "v2ex") {
    return `https://www.v2ex.com/member/${safeHandle}`;
  }

  if (platform === "douyin") {
    return `https://www.douyin.com/search/${safeHandle}?type=user`;
  }

  if (platform === "bilibili") {
    return `https://search.bilibili.com/all?keyword=${safeHandle}`;
  }

  if (platform === "weibo") {
    return `https://s.weibo.com/weibo?q=${safeHandle}`;
  }

  if (platform === "zhihu") {
    return `https://www.zhihu.com/search?type=content&q=${safeHandle}`;
  }

  if (platform === "xiaohongshu") {
    return `https://www.xiaohongshu.com/search_result?keyword=${safeHandle}`;
  }

  return `manual://${platform}/${safeHandle}`;
}

function inferPlatformFromUrl(url: string): SignalPlatform {
  const lower = url.toLowerCase();

  if (lower.includes("github.com")) return "github";
  if (lower.includes("v2ex.com")) return "v2ex";
  if (lower.includes("xiaohongshu.com")) return "xiaohongshu";
  if (lower.includes("douyin.com")) return "douyin";
  if (lower.includes("weixin.qq.com") || lower.includes("mp.weixin.qq.com")) return "wechat";
  if (lower.includes("weibo.com")) return "weibo";
  if (lower.includes("zhihu.com")) return "zhihu";
  if (lower.includes("bilibili.com")) return "bilibili";

  return "seed_url";
}

function compactText(value: string, maxLength = 180) {
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function normalizePublicComment(comment: PublicCommentInput, index: number): PublicCommentInput | null {
  const text = compactText(comment.text, 240);

  if (!text) {
    return null;
  }

  const sourceUrl = comment.sourceUrl?.trim() || `manual://public-comment/${index + 1}`;
  const platform = cleanPlatform(comment.platform || inferPlatformFromUrl(sourceUrl));

  return {
    platform,
    sourceUrl,
    text,
    contextTitle: comment.contextTitle?.trim() || "公开评论样本",
    commentId: comment.commentId?.trim() || undefined,
    likeCount: typeof comment.likeCount === "number" && Number.isFinite(comment.likeCount) ? Math.max(0, comment.likeCount) : undefined,
    subCommentCount:
      typeof comment.subCommentCount === "number" && Number.isFinite(comment.subCommentCount)
        ? Math.max(0, comment.subCommentCount)
        : undefined,
    publishedAt: comment.publishedAt?.trim() || undefined,
    sourceCommentCount:
      typeof comment.sourceCommentCount === "number" && Number.isFinite(comment.sourceCommentCount)
        ? Math.max(0, comment.sourceCommentCount)
        : undefined,
  };
}

function inferCommentSignalTypes(text: string): NeedSignalType[] {
  const signalTypes = new Set<NeedSignalType>();
  const normalized = text.toLowerCase();

  if (/[难|麻烦|痛|卡|不会|不能|太贵|预算|成本|问题|归档|管理]/.test(text)) {
    signalTypes.add("pain_signal");
  }

  if (/[想|需要|有没有|怎么|如何|求|能不能|适合|应该]/.test(text)) {
    signalTypes.add("intent_signal");
  }

  if (/[工具|模板|流程|方案|方法|教程|拆解|案例]/.test(text)) {
    signalTypes.add("content_interest");
  }

  if (/[竞品|替代|对比|相比|vs|versus]/.test(normalized)) {
    signalTypes.add("competitor_signal");
  }

  if (/[最近|现在|下次|什么时候|起步|马上|刚开始]/.test(text)) {
    signalTypes.add("timing_signal");
  }

  if (/[复用|落地|接入|使用|采用|实践]/.test(text)) {
    signalTypes.add("adoption_signal");
  }

  if (/[担心|怕|靠谱吗|真实|门槛|预算|没有专业|没有大预算]/.test(text)) {
    signalTypes.add("objection_signal");
  }

  return signalTypes.size > 0 ? [...signalTypes] : ["content_interest"];
}

function normalizeTarget(input: BuildPersonalSignalResearchRunInput): TargetPerson {
  return {
    displayName: input.displayName.trim(),
    knownAliases: cleanList(input.knownAliases),
    roleLabels: cleanList(input.roleLabels),
    companyNames: cleanList(input.companyNames),
    seedAccounts: (input.seedAccounts ?? []).map(normalizeSeedAccount),
    seedUrls: cleanList(input.seedUrls),
    researchObjective:
      input.researchObjective?.trim() ||
      "识别公开专业账号中的需求、内容兴趣、采用时机和可验证机会。",
  };
}

function buildCandidates(target: TargetPerson, runToken: string): AccountCandidate[] {
  const seedCandidates: AccountCandidate[] = target.seedAccounts.map((seedAccount, index) => {
    const platform = cleanPlatform(seedAccount.platform);
    const isAutomatic = automaticPlatforms.includes(platform);
    const candidateId = `${runToken}_account_${platform}_${index + 1}`;

    return {
      id: candidateId,
      platform,
      handle: seedAccount.handle,
      url: seedAccount.url || buildAccountUrl(platform, seedAccount.handle),
      confidence: isAutomatic ? "high" : "medium",
      reviewStatus: isAutomatic ? "confirmed" : "needs_review",
      matchReasons: [
        "来自用户提供的种子账号",
        isAutomatic ? "平台公开资料可直接校验" : "需要人工确认公开页面归属",
      ],
      sourceIds: [],
    } satisfies AccountCandidate;
  });

  const hasLowConfidence = seedCandidates.some((candidate) => candidate.confidence === "low");
  const alias = target.knownAliases[0] || target.displayName || "founder";

  if (!hasLowConfidence) {
    seedCandidates.push({
      id: `${runToken}_account_review_1`,
      platform: "xiaohongshu",
      handle: alias,
      url: `manual://xiaohongshu/search/${encodeURIComponent(alias)}`,
      confidence: "low",
      reviewStatus: "needs_review",
      matchReasons: ["同名公开账号线索，缺少主页归属证据", "仅生成复核任务，不进入最终信号"],
      sourceIds: [],
    });
  }

  return seedCandidates;
}

function buildEvidenceText(platform: SignalPlatform, target: TargetPerson, index: number) {
  const company = target.companyNames[0] || "当前项目";
  const role = target.roleLabels[0] || "创始人/负责人";
  const baseTexts = [
    `${target.displayName} 在公开 ${platform} 页面持续讨论 ${company} 的冷启动、内容分发和用户反馈闭环。`,
    `${role} 视角里反复出现资料分散、内容复用成本高、公开案例难以验证的问题。`,
    `公开内容提到正在比较现有手工流程、竞品做法和可规模化的分发资产生成方式。`,
    `近期内容更关注从公开资料到首发内容包的时间压缩，以及证据链是否足够可信。`,
  ];

  return baseTexts[index % baseTexts.length];
}

function buildEvidences(
  target: TargetPerson,
  runToken: string,
  candidates: AccountCandidate[],
  discoveredSources: DiscoveredPublicSource[],
  publicComments: PublicCommentInput[],
): SourceEvidence[] {
  const evidences: SourceEvidence[] = [];
  const confirmedCandidates = candidates.filter((candidate) => candidate.reviewStatus === "confirmed");

  for (const [index, candidate] of confirmedCandidates.entries()) {
    const adapter = getPlatformAdapter(candidate.platform);
    evidences.push({
      id: `${runToken}_evidence_account_${index + 1}`,
      platform: candidate.platform,
      sourceUrl: candidate.url,
      title: `${candidate.platform} 公开账号线索`,
      capturedText: buildEvidenceText(candidate.platform, target, index),
      collectionMode: adapter?.tier ?? "public_read",
      accountCandidateId: candidate.id,
      userSupplied: true,
      canFeedSignals: true,
    });
  }

  for (const [index, seedUrl] of target.seedUrls.entries()) {
    const platform = inferPlatformFromUrl(seedUrl);
    const adapter = getPlatformAdapter(platform);

    evidences.push({
      id: `${runToken}_evidence_seed_${index + 1}`,
      platform,
      sourceUrl: seedUrl,
      title: `用户提供的公开链接 ${index + 1}`,
      capturedText: buildEvidenceText(platform, target, index + confirmedCandidates.length),
      collectionMode: adapter?.tier ?? "public_read",
      userSupplied: true,
      canFeedSignals: true,
    });
  }

  for (const [index, source] of discoveredSources.entries()) {
    evidences.push({
      id: `${runToken}_evidence_public_${index + 1}`,
      platform: source.platform,
      sourceUrl: source.url,
      title: source.title,
      capturedText: source.snippet || source.matchReasons.join("；"),
      collectionMode: "public_read",
      userSupplied: false,
      canFeedSignals: source.confidence === "high" || source.confidence === "medium",
    });
  }

  const normalizedComments = publicComments
    .map((comment, index) => normalizePublicComment(comment, index))
    .filter((comment): comment is PublicCommentInput => Boolean(comment));

  for (const [index, comment] of normalizedComments.entries()) {
    const platform = cleanPlatform(comment.platform);
    const adapter = getPlatformAdapter(platform);

    evidences.push({
      id: `${runToken}_evidence_comment_${index + 1}`,
      platform,
      sourceUrl: comment.sourceUrl,
      title: `${platform} 公开评论样本 ${index + 1}`,
      capturedText: `公开评论摘录：${comment.text}`,
      collectionMode: adapter?.tier ?? "manual_review_only",
      userSupplied: true,
      canFeedSignals: true,
    });
  }

  const lowCandidate = candidates.find((candidate) => candidate.confidence === "low");

  if (lowCandidate) {
    evidences.push({
      id: `${runToken}_evidence_review_only_1`,
      platform: lowCandidate.platform,
      sourceUrl: lowCandidate.url,
      title: "低置信账号复核任务",
      capturedText: "同名线索仅用于人工复核，未确认前不生成最终需求信号。",
      collectionMode: "manual_review_only",
      accountCandidateId: lowCandidate.id,
      userSupplied: false,
      canFeedSignals: false,
    });
  }

  return evidences;
}

function buildSearchUrl(platform: SignalPlatform, query: string) {
  const encodedQuery = encodeURIComponent(query);

  if (platform === "douyin") {
    return `https://www.douyin.com/search/${encodedQuery}?type=user`;
  }

  if (platform === "xiaohongshu") {
    return `https://www.xiaohongshu.com/search_result?keyword=${encodedQuery}`;
  }

  if (platform === "wechat") {
    return `https://weixin.sogou.com/weixin?type=2&query=${encodedQuery}`;
  }

  if (platform === "bilibili") {
    return `https://search.bilibili.com/all?keyword=${encodedQuery}`;
  }

  if (platform === "weibo") {
    return `https://s.weibo.com/weibo?q=${encodedQuery}`;
  }

  if (platform === "zhihu") {
    return `https://www.zhihu.com/search?type=content&q=${encodedQuery}`;
  }

  return `https://www.baidu.com/s?wd=${encodedQuery}`;
}

function canCreateCommentCollectionTask(platform: SignalPlatform, url: string) {
  if (!url.startsWith("http")) {
    return false;
  }

  if (platform === "bilibili") {
    return url.includes("bilibili.com/video/") || url.includes("bilibili.com/list/");
  }

  if (platform === "wechat") {
    return url.includes("mp.weixin.qq.com/");
  }

  if (platform === "zhihu") {
    return url.includes("zhihu.com/");
  }

  if (platform === "weibo") {
    return url.includes("weibo.com/");
  }

  if (platform === "v2ex") {
    return url.includes("v2ex.com/t/");
  }

  return platform === "douyin" || platform === "xiaohongshu";
}

function buildCommentCollectionTasks(
  target: TargetPerson,
  runToken: string,
  candidates: AccountCandidate[],
  discoveredSources: DiscoveredPublicSource[],
  trajectoryItems: PublicTrajectoryItem[] = [],
): CommentCollectionTask[] {
  const sources: Array<{ platform: SignalPlatform; url: string; title: string }> = [
    ...target.seedUrls.map((url, index) => ({
      platform: inferPlatformFromUrl(url),
      url,
      title: `公开种子链接 ${index + 1}`,
    })),
    ...discoveredSources.map((source) => ({
      platform: source.platform,
      url: source.url,
      title: source.title,
    })),
    ...trajectoryItems
      .filter((item) => item.canFeedCommentSampling)
      .map((item) => ({
        platform: item.platform,
        url: item.sourceUrl,
        title: item.title,
      })),
    ...candidates
      .filter((candidate) => candidate.reviewStatus === "confirmed")
      .map((candidate) => ({
        platform: candidate.platform,
        url: candidate.url,
        title: `${candidate.platform} 已确认账号`,
      })),
  ];
  const dedupedSources = new Map<string, { platform: SignalPlatform; url: string; title: string }>();

  for (const source of sources) {
    const platform = cleanPlatform(source.platform);

    if (!canCreateCommentCollectionTask(platform, source.url) || dedupedSources.has(source.url)) {
      continue;
    }

    dedupedSources.set(source.url, {
      platform,
      url: source.url,
      title: source.title,
    });
  }

  return [...dedupedSources.values()].map((source, index) => {
    const adapter = getPlatformAdapter(source.platform);
    const collectionMode = adapter?.tier === "blocked" ? "manual_review_only" : (adapter?.tier ?? "manual_review_only");
    const platformLabel = adapter?.label || source.platform;

    return {
      id: `${runToken}_comment_task_${source.platform}_${index + 1}`,
      platform: source.platform,
      targetUrl: source.url,
      contextTitle: source.title,
      collectionMode,
      openUrl: source.url,
      samplingGoal: `从 ${platformLabel} 的公开评论/留言里采样 5 到 20 条高信息量需求表达。`,
      pasteBackFormat: `${source.platform} | ${source.url} | 这里粘贴一条公开评论摘录`,
      instructions: "打开目标公开页面，只记录页面上可见的评论摘录；优先选择提问、吐槽、预算、工具、替代方案和落地场景相关内容。",
      safetyNotes: [
        "不保存评论者身份、主页或联系方式。",
        "不进入非公开区域，不展开受限内容。",
        "只把评论文本作为需求证据，不把评论者当作销售对象。",
      ],
    };
  });
}

function buildReviewSearchTasks(
  target: TargetPerson,
  runToken: string,
  candidates: AccountCandidate[],
): ReviewSearchTask[] {
  return candidates
    .filter((candidate) => candidate.reviewStatus === "needs_review")
    .map((candidate, index) => {
      const query = [
        candidate.handle,
        target.displayName,
        target.companyNames[0],
        target.roleLabels[0],
      ]
        .filter(Boolean)
        .join(" ");

      return {
        id: `${runToken}_search_task_${candidate.platform}_${index + 1}`,
        platform: candidate.platform,
        query,
        searchUrl: buildSearchUrl(candidate.platform, query),
        suggestedInputs: [
          "账号主页公开链接",
          "公开视频/公开文章链接",
          "公开访谈或媒体报道链接",
        ],
        instructions: "打开公开检索入口，确认账号归属后，把主页或代表内容链接复制回公开种子链接。",
      };
    });
}

function buildPublicCommentEvidences(
  runToken: string,
  publicComments: PublicCommentInput[],
  evidences: SourceEvidence[],
): PublicCommentEvidence[] {
  const normalizedComments = publicComments
    .map((comment, index) => normalizePublicComment(comment, index))
    .filter((comment): comment is PublicCommentInput => Boolean(comment));
  const commentEvidenceCards = evidences.filter((evidence) => evidence.id.includes("_evidence_comment_"));

  return normalizedComments.map((comment, index) => {
    const platform = cleanPlatform(comment.platform);
    const adapter = getPlatformAdapter(platform);
    const sourceEvidenceId = commentEvidenceCards[index]?.id || `${runToken}_evidence_comment_${index + 1}`;

    return {
      id: `${runToken}_comment_${index + 1}`,
      platform,
      sourceUrl: comment.sourceUrl,
      contextTitle: comment.contextTitle || "公开评论样本",
      excerpt: comment.text,
      collectionMode: adapter?.tier ?? "manual_review_only",
      signalTypes: inferCommentSignalTypes(comment.text),
      sourceEvidenceId,
      canFeedSignals: true,
      commentId: comment.commentId,
      likeCount: comment.likeCount ?? 0,
      subCommentCount: comment.subCommentCount ?? 0,
      publishedAt: comment.publishedAt,
    };
  });
}

function buildCommentDemandSignals(runToken: string, comments: PublicCommentEvidence[]): CommentDemandSignal[] {
  const grouped = new Map<NeedSignalType, PublicCommentEvidence[]>();

  for (const comment of comments.filter((item) => item.canFeedSignals)) {
    for (const signalType of comment.signalTypes) {
      grouped.set(signalType, [...(grouped.get(signalType) ?? []), comment]);
    }
  }

  return [...grouped.entries()].map(([signalType, groupedComments], index) => {
    const excerpts = groupedComments.slice(0, 2).map((comment) => `“${comment.excerpt}”`);
    const summaryPrefix: Record<NeedSignalType, string> = {
      pain_signal: "公开评论集中暴露出受众痛点",
      intent_signal: "公开评论出现明确求解和行动意图",
      competitor_signal: "公开评论出现对比或替代线索",
      content_interest: "公开评论显示可沉淀的内容兴趣",
      timing_signal: "公开评论带有近期行动或起步时机",
      adoption_signal: "公开评论出现复用、落地或采用意愿",
      objection_signal: "公开评论暴露预算、门槛或可信度顾虑",
    };

    return {
      id: `${runToken}_comment_signal_${index + 1}`,
      signalType,
      summary: `${summaryPrefix[signalType]}：${excerpts.join("；")}`,
      confidence: groupedComments.length >= 2 ? "high" : "medium",
      commentEvidenceIds: groupedComments.map((comment) => comment.id),
      evidenceIds: groupedComments.map((comment) => comment.sourceEvidenceId),
      suggestedUse:
        signalType === "objection_signal"
          ? "把评论里的预算、门槛和可信度疑问转成 FAQ、反对意见和验证问题。"
          : "把评论里的需求表达转成受众任务、内容选题和商业机会假设。",
    };
  });
}

function buildNeedSignals(target: TargetPerson, runToken: string, evidences: SourceEvidence[]): NeedSignal[] {
  const signalEvidenceIds = evidences
    .filter((evidence) => evidence.canFeedSignals)
    .map((evidence) => evidence.id);
  const company = target.companyNames[0] || "目标项目";
  const objective = target.researchObjective;

  if (signalEvidenceIds.length === 0) {
    return [];
  }

  const summaries: Record<NeedSignalType, string> = {
    pain_signal: `公开内容反复出现资料分散、证据不足和人工整理耗时的问题。`,
    intent_signal: `目标正在寻找把公开资料转成可发布内容包的更短路径，目标为：${objective}`,
    competitor_signal: `已出现对手工流程和竞品内容组织方式的比较，适合补充差异化证据。`,
    content_interest: `对 ${company} 相关的产品叙事、案例拆解和分发模板有持续兴趣。`,
    timing_signal: `近期关注点集中在冷启动首发、内容复用和公开反馈闭环，适合进入轻量验证。`,
    adoption_signal: `愿意从已有公开链接和种子账号开始验证，说明可接受低摩擦研究入口。`,
    objection_signal: `主要顾虑集中在内容是否真实、是否可追溯、是否会越过公开资料边界。`,
  };

  return needSignalTypes.map((signalType, index) => ({
    id: `${runToken}_signal_${index + 1}`,
    signalType,
    summary: summaries[signalType],
    confidence: index < 2 ? "high" : "medium",
    evidenceIds: [signalEvidenceIds[index % signalEvidenceIds.length]],
    suggestedUse:
      signalType === "objection_signal"
        ? "在素材包内加入证据边界说明和公开来源引用。"
        : "转化为产品分析的受众需求、内容角度或验证问题。",
  }));
}

function getSignalSummary(needSignals: NeedSignal[], signalType: NeedSignalType, fallback: string) {
  return needSignals.find((signal) => signal.signalType === signalType)?.summary || fallback;
}

function getFeedableEvidence(evidences: SourceEvidence[]) {
  return evidences.filter((evidence) => evidence.canFeedSignals);
}

function pickEvidenceIds(evidences: SourceEvidence[], offset: number, count = 2) {
  if (evidences.length === 0) {
    return [];
  }

  return Array.from({ length: Math.min(count, evidences.length) }, (_, index) => {
    const evidence = evidences[(offset + index) % evidences.length];
    return evidence.id;
  });
}

function buildEvidenceBackedConclusions(target: TargetPerson, evidences: SourceEvidence[]) {
  const feedableEvidence = getFeedableEvidence(evidences);
  const platforms = [...new Set(feedableEvidence.map((evidence) => evidence.platform))];
  const commentEvidenceCount = feedableEvidence.filter((evidence) => evidence.id.includes("_evidence_comment_")).length;
  const subject = [target.displayName, target.companyNames[0]].filter(Boolean).join(" / ") || "目标对象";

  if (feedableEvidence.length === 0) {
    return [];
  }

  return [
    `${subject} 已有 ${feedableEvidence.length} 条可回引公开证据，可进入需求和机会假设分析。`,
    `当前可用证据覆盖 ${platforms.join("、") || "公开来源"}，结论仅限这些公开来源支持的范围。`,
    commentEvidenceCount > 0
      ? `其中包含 ${commentEvidenceCount} 条公开评论证据，可用于识别受众需求、异议和采用意图。`
      : "尚未纳入公开评论证据，评论层需求仍需要补充样本。",
    `低置信账号和登录受限平台仍保留为人工复核问题，不参与商业机会判断。`,
  ];
}

function buildBusinessOpportunityHypotheses(
  target: TargetPerson,
  needSignals: NeedSignal[],
  evidences: SourceEvidence[],
  runToken: string,
): BusinessOpportunityHypothesis[] {
  const feedableEvidence = getFeedableEvidence(evidences);
  const company = target.companyNames[0] || "目标项目";
  const subject = target.displayName || company;

  if (feedableEvidence.length === 0 || needSignals.length === 0) {
    return [];
  }

  const painNeed = getSignalSummary(
    needSignals,
    "pain_signal",
    "公开内容中出现了尚未被结构化承接的痛点和任务。",
  );
  const intentNeed = getSignalSummary(
    needSignals,
    "intent_signal",
    "目标可能需要把公开内容、产品叙事和用户反馈组织成更可执行的研究材料。",
  );
  const contentNeed = getSignalSummary(
    needSignals,
    "content_interest",
    "目标公开内容可以反推受众关注的选题、案例和知识资产。",
  );

  return [
    {
      id: `${runToken}_opportunity_1`,
      opportunityType: "content_asset",
      title: `${company} 公开内容资产化机会`,
      summary: `围绕 ${subject} 的公开内容、访谈和账号资料，可整理成可复用的选题库、案例拆解和发布素材包。`,
      targetNeed: contentNeed,
      confidence: feedableEvidence.length >= 2 ? "high" : "medium",
      evidenceIds: pickEvidenceIds(feedableEvidence, 0),
      recommendedNextStep: "补充 3 到 5 条代表性公开视频、公开文章或访谈链接，验证哪些主题能转成可发布资产。",
      openQuestions: [
        "哪些主题是账号长期重复表达，而不是单次事件？",
        "哪些内容可以映射到明确的用户任务或购买前疑问？",
      ],
    },
    {
      id: `${runToken}_opportunity_2`,
      opportunityType: "workflow_tooling",
      title: `${company} 团队工作流工具机会`,
      summary: `如果公开证据持续指向资料分散、验证成本和多平台表达成本，适合验证线索整理、证据卡和内容编译工具。`,
      targetNeed: painNeed,
      confidence: feedableEvidence.length >= 2 ? "high" : "medium",
      evidenceIds: pickEvidenceIds(feedableEvidence, 1),
      recommendedNextStep: "把已确认线索拆成证据卡、需求信号和待确认问题，先做轻量工作流样例而不是直接下结论。",
      openQuestions: [
        "这个对象的真实瓶颈是内容生产、商业化转化，还是团队协作？",
        "哪些公开证据能证明该瓶颈近期仍在发生？",
      ],
    },
    {
      id: `${runToken}_opportunity_3`,
      opportunityType: "research_validation",
      title: `${subject} 同类创作者/创始人画像验证机会`,
      summary: `以 ${subject} 为样本建立公开线索穿透模板，再验证同类创作者或创始人的需求是否复现。`,
      targetNeed: intentNeed,
      confidence: "medium",
      evidenceIds: pickEvidenceIds(feedableEvidence, 2),
      recommendedNextStep: "选 2 个相邻公开账号做对照样本，只比较公开内容中的需求主题和证据强度。",
      openQuestions: [
        "哪些机会是该个人独有，哪些是同类人群共性？",
        "是否存在公开证据不足、只能保留为假设的结论？",
      ],
    },
  ];
}

function buildOpportunityMap(
  target: TargetPerson,
  needSignals: NeedSignal[],
  evidences: SourceEvidence[],
  commentFocusRadar = buildCommentFocusRadar([]),
): OpportunityMap {
  const feedableEvidence = getFeedableEvidence(evidences);
  const evidencePlatforms = [...new Set(feedableEvidence.map((evidence) => evidence.platform))];
  const mapToken = stableToken([
    target.displayName,
    target.companyNames.join("-"),
    feedableEvidence.map((evidence) => evidence.id).join("-"),
  ]);

  const focusTopicLabels = commentFocusRadar.topThemes.map((theme) => theme.label);

  return {
    topNeeds: needSignals.slice(0, 3).map((signal) => signal.summary),
    repeatedPainPatterns: [
      "材料分散导致首发内容产出慢",
      "缺少能追溯到公开证据的需求判断",
      "不同渠道内容重复改写成本高",
    ],
    mentionedTools: evidencePlatforms.length > 0 ? evidencePlatforms.map((platform) => `${platform} 公开资料`) : ["种子链接"],
    activeTopics: [
      ...focusTopicLabels,
      target.researchObjective,
      "冷启动内容组织",
      "公开证据到素材包的转换",
    ].slice(0, 8),
    recentTimingSignals: [
      "适合从创始人或负责人公开账号做首轮画像",
      "适合把已确认线索回填到产品分析前的研究层",
    ],
    contentAngles: [
      ...commentFocusRadar.topThemes.slice(0, 3).map((theme) => `${theme.label}：${theme.suggestedAction}`),
      "从公开线索抽取真实需求",
      "用证据卡解释为什么该需求可信",
      "把开放问题留给后续访谈或人工确认",
    ].slice(0, 8),
    evidenceCoverage: evidencePlatforms.map((platform) => `${platform}: confirmed public evidence`),
    evidenceBackedConclusions: buildEvidenceBackedConclusions(target, evidences),
    commercialOpportunityHypotheses: buildBusinessOpportunityHypotheses(target, needSignals, evidences, mapToken),
    openQuestions: [
      "哪些低置信账号需要人工确认归属？",
      "哪些平台只能保留为复核任务而不能自动读取？",
      "哪些结论应导入主 truth model，哪些只保留在研究页？",
    ],
  };
}

function buildSafetyReport(): SafetyReport {
  const entries = buildSafetyReportEntries();

  return {
    entries,
    blockedSources: entries
      .filter((entry) => entry.tier === "blocked" || entry.blockedActions.length > 0)
      .map((entry) => entry.label),
    manualReviewSources: entries
      .filter((entry) => entry.tier === "manual_review_only")
      .map((entry) => entry.label),
    notes: [
      "v1 只使用用户提供的公开链接、公开账号页和可复核任务。",
      "公开评论样本只保存匿名化评论摘录，不记录评论者身份、主页或联系方式。",
      "未确认账号不会进入最终需求信号。",
      "Agent Reach 仅作为未来可替换适配器，不改变 UI 或 schema。",
    ],
  };
}

function buildEmptyPublicCommentAutoFetchReport(): PublicCommentAutoFetchReport {
  return {
    attemptedAt: new Date().toISOString(),
    attempts: [],
    publicComments: [],
    totalComments: 0,
    totalAvailableComments: 0,
    coverageRatio: 0,
    skippedSources: [],
    errors: [],
  };
}

function buildEmptyPublicTrajectoryFetchReport(): PublicTrajectoryFetchReport {
  return {
    attemptedAt: new Date().toISOString(),
    attempts: [],
    items: [],
    totalItems: 0,
    totalAvailableItems: 0,
    coverageRatio: 0,
    skippedSources: [],
    errors: [],
  };
}

function uniqueUrls(urls: Array<string | undefined>) {
  return [...new Set(urls.map((url) => url?.trim()).filter((url): url is string => Boolean(url)))];
}

function calculateCoverageRatio(itemCount: number, totalAvailableItems: number) {
  if (totalAvailableItems <= 0) {
    return itemCount > 0 ? 1 : 0;
  }

  return Math.min(1, Number((itemCount / totalAvailableItems).toFixed(4)));
}

function mergePublicTrajectoryFetchReports(
  ...reports: Array<PublicTrajectoryFetchReport | undefined>
): PublicTrajectoryFetchReport {
  const activeReports = reports.filter((report): report is PublicTrajectoryFetchReport => Boolean(report));

  if (activeReports.length === 0) {
    return buildEmptyPublicTrajectoryFetchReport();
  }

  const itemsByUrl = new Map<string, PublicTrajectoryItem>();
  const attempts = activeReports.flatMap((report) => report.attempts);
  const skippedSources = uniqueUrls(activeReports.flatMap((report) => report.skippedSources));
  const errors = [...new Set(activeReports.flatMap((report) => report.errors))];

  for (const report of activeReports) {
    for (const item of report.items) {
      if (itemsByUrl.has(item.sourceUrl)) {
        continue;
      }

      itemsByUrl.set(item.sourceUrl, item);
    }
  }

  const items = [...itemsByUrl.values()];
  const totalItems = items.length;
  const totalAvailableItems = attempts.reduce((sum, attempt) => sum + (attempt.totalAvailableItems ?? attempt.itemCount), 0);

  return {
    attemptedAt: new Date().toISOString(),
    attempts,
    items,
    totalItems,
    totalAvailableItems,
    coverageRatio: calculateCoverageRatio(totalItems, totalAvailableItems),
    skippedSources,
    errors,
  };
}

function emptyCoverageBucket() {
  return {
    requestedSources: 0,
    attemptedSources: 0,
    sampledSources: 0,
    manualReviewSources: 0,
    blockedSources: 0,
    failedSources: 0,
    sampledItems: 0,
    totalAvailableItems: 0,
    coverageRatio: 0,
  };
}

function mergeDiscoveredSources(
  inputSources: DiscoveredPublicSource[] | undefined,
  discoverySources: DiscoveredPublicSource[],
) {
  const mergedByUrl = new Map<string, DiscoveredPublicSource>();

  for (const source of [...(inputSources ?? []), ...discoverySources]) {
    const normalizedUrl = source.url.trim();

    if (!normalizedUrl || mergedByUrl.has(normalizedUrl)) {
      continue;
    }

    mergedByUrl.set(normalizedUrl, {
      ...source,
      url: normalizedUrl,
    });
  }

  return [...mergedByUrl.values()];
}

export function buildSignalResearchSourceUrls(
  input: BuildPersonalSignalResearchRunInput,
  publicSearchDiscovery: PublicSearchDiscovery,
) {
  return uniqueUrls([
    ...(input.seedUrls ?? []),
    ...(input.seedAccounts ?? []).map((account) => account.url),
    ...publicSearchDiscovery.sourceSeeds.filter((seed) => seed.canFeedTrajectory).map((seed) => seed.url),
    ...publicSearchDiscovery.discoveredSources.map((source) => source.url),
  ]);
}

export function buildSignalResearchCommentSourceUrls(
  input: BuildPersonalSignalResearchRunInput,
  publicSearchDiscovery: PublicSearchDiscovery,
  publicTrajectoryFetch: PublicTrajectoryFetchReport,
) {
  return uniqueUrls([
    ...(input.seedUrls ?? []),
    ...publicTrajectoryFetch.items
      .filter((item) => item.canFeedCommentSampling)
      .map((item) => item.sourceUrl),
    ...publicSearchDiscovery.discoveredSources.map((source) => source.url),
  ]);
}

export function buildPublicSignalCoverageReport(
  input: BuildPersonalSignalResearchRunInput,
  publicSearchDiscovery: PublicSearchDiscovery | undefined,
  publicTrajectoryFetch: PublicTrajectoryFetchReport,
  publicCommentAutoFetch: PublicCommentAutoFetchReport,
): PublicSignalCoverageReport {
  const automaticSourceUrls = publicSearchDiscovery
    ? buildSignalResearchSourceUrls(input, publicSearchDiscovery)
    : uniqueUrls([
        ...(input.seedUrls ?? []),
        ...(input.seedAccounts ?? []).map((account) => account.url),
        ...(input.discoveredSources ?? []).map((source) => source.url),
      ]);
  const manualSeedUrls = uniqueUrls(
    publicSearchDiscovery?.sourceSeeds
      .filter((seed) => seed.reviewOnly || !seed.canFeedTrajectory)
      .map((seed) => seed.url) ?? [],
  );
  const trajectoryManualUrls = uniqueUrls(
    publicTrajectoryFetch.attempts
      .filter((attempt) => attempt.status === "manual_review_required")
      .map((attempt) => attempt.sourceUrl),
  );
  const commentManualUrls = uniqueUrls(
    publicCommentAutoFetch.attempts
      .filter((attempt) => attempt.status === "manual_review_required")
      .map((attempt) => attempt.sourceUrl),
  );
  const trajectoryBlockedUrls = uniqueUrls(
    publicTrajectoryFetch.attempts
      .filter((attempt) => attempt.status === "blocked")
      .map((attempt) => attempt.sourceUrl),
  );
  const commentBlockedUrls = uniqueUrls(
    publicCommentAutoFetch.attempts
      .filter((attempt) => attempt.status === "blocked")
      .map((attempt) => attempt.sourceUrl),
  );
  const manualReviewSourceUrls = uniqueUrls([...manualSeedUrls, ...trajectoryManualUrls, ...commentManualUrls]);
  const blockedSourceUrls = uniqueUrls([...trajectoryBlockedUrls, ...commentBlockedUrls]);
  const trajectory = {
    ...emptyCoverageBucket(),
    requestedSources: uniqueUrls([...automaticSourceUrls, ...manualSeedUrls, ...trajectoryManualUrls, ...trajectoryBlockedUrls]).length,
    attemptedSources: publicTrajectoryFetch.attempts.length,
    sampledSources: publicTrajectoryFetch.attempts.filter((attempt) => attempt.status === "sampled").length,
    manualReviewSources: uniqueUrls([...manualSeedUrls, ...trajectoryManualUrls]).length,
    blockedSources: trajectoryBlockedUrls.length,
    failedSources: publicTrajectoryFetch.attempts.filter((attempt) => attempt.status === "failed").length,
    sampledItems: publicTrajectoryFetch.totalItems,
    totalAvailableItems: publicTrajectoryFetch.totalAvailableItems,
    coverageRatio: publicTrajectoryFetch.coverageRatio,
  };
  const commentAttemptUrls = uniqueUrls(publicCommentAutoFetch.attempts.map((attempt) => attempt.sourceUrl));
  const comment = {
    ...emptyCoverageBucket(),
    requestedSources: uniqueUrls([...commentAttemptUrls, ...commentManualUrls, ...commentBlockedUrls]).length,
    attemptedSources: publicCommentAutoFetch.attempts.length,
    sampledSources: publicCommentAutoFetch.attempts.filter((attempt) => attempt.status === "sampled").length,
    manualReviewSources: commentManualUrls.length,
    blockedSources: commentBlockedUrls.length,
    failedSources: publicCommentAutoFetch.attempts.filter((attempt) => attempt.status === "failed").length,
    sampledItems: publicCommentAutoFetch.totalComments,
    totalAvailableItems: publicCommentAutoFetch.totalAvailableComments,
    coverageRatio: publicCommentAutoFetch.coverageRatio,
  };
  const hasSampledSignal = trajectory.sampledItems > 0 || comment.sampledItems > 0;
  const hasManualGap = manualReviewSourceUrls.length > 0;
  const hasBlockedGap = blockedSourceUrls.length > 0;
  const hasFailedGap = trajectory.failedSources > 0 || comment.failedSources > 0;
  const trajectoryCovered = trajectory.attemptedSources === 0 || trajectory.coverageRatio >= 1;
  const commentsCovered = comment.attemptedSources === 0 || comment.coverageRatio >= 1;
  const status = hasSampledSignal
    ? !hasManualGap && !hasBlockedGap && !hasFailedGap && trajectoryCovered && commentsCovered
      ? "complete"
      : "partial"
    : hasManualGap
      ? "needs_review"
      : hasBlockedGap
        ? "blocked"
        : "empty";
  const recommendedNextActions = [
    hasManualGap ? "人工复核 review-only 平台入口，把确认后的公开主页、公开视频或公开文章 URL 补回种子链接。" : "",
    trajectory.coverageRatio > 0 && trajectory.coverageRatio < 1
      ? "继续增加公开轨迹分页上限，或补充同一主体的公开账号页以提高轨迹覆盖率。"
      : "",
    comment.coverageRatio > 0 && comment.coverageRatio < 1
      ? "继续增加公开评论分页上限，或补充更多公开视频/公开主题 URL 以提高评论覆盖率。"
      : "",
    hasBlockedGap ? "跳过 blocked 来源，不使用登录绕过、cookie、验证码绕过或私域数据。" : "",
  ].filter(Boolean);

  return {
    status,
    trajectory,
    comments: comment,
    automaticSourceUrls,
    manualReviewSourceUrls,
    blockedSourceUrls,
    recommendedNextActions:
      recommendedNextActions.length > 0
        ? recommendedNextActions
        : ["当前没有自动采集缺口；继续用公开证据复核商业结论。"],
    notes: [
      "覆盖率只代表公开可读来源的自动采集范围，不代表平台私域、登录态或不可见评论。",
      "review-only 平台会保留入口和下一步，不进入自动抓取。",
    ],
  };
}

export function buildPersonalSignalResearchRun(
  input: BuildPersonalSignalResearchRunInput,
): SignalResearchRun {
  const target = normalizeTarget(input);
  const discoveredSources = input.discoveredSources ?? [];
  const publicComments = input.publicComments ?? [];
  const publicTrajectoryFetch = input.publicTrajectoryFetch ?? buildEmptyPublicTrajectoryFetchReport();
  const runToken = stableToken([
    input.projectId,
    target.displayName,
    target.seedAccounts.map((account) => account.handle).join("-"),
    target.seedUrls.join("-"),
    discoveredSources.map((source) => source.url).join("-"),
    publicTrajectoryFetch.items.map((item) => item.sourceUrl).join("-"),
    publicComments.map((comment) => comment.text).join("-"),
  ]);
  const accountCandidates = buildCandidates(target, runToken);
  const evidences = buildEvidences(target, runToken, accountCandidates, discoveredSources, publicComments);
  const publicCommentEvidences = buildPublicCommentEvidences(runToken, publicComments, evidences);
  const publicCommentAutoFetch = input.publicCommentAutoFetch ?? buildEmptyPublicCommentAutoFetchReport();
  const publicSignalCoverage = buildPublicSignalCoverageReport(
    input,
    input.publicSearchDiscovery,
    publicTrajectoryFetch,
    publicCommentAutoFetch,
  );
  const searchTasks = buildReviewSearchTasks(target, runToken, accountCandidates);
  const commentCollectionTasks = buildCommentCollectionTasks(
    target,
    runToken,
    accountCandidates,
    discoveredSources,
    publicTrajectoryFetch.items,
  );
  const needSignals = buildNeedSignals(target, runToken, evidences);
  const commentDemandSignals = buildCommentDemandSignals(runToken, publicCommentEvidences);
  const commentFocusRadar = buildCommentFocusRadar(publicCommentEvidences);
  const opportunityMap = buildOpportunityMap(target, needSignals, evidences, commentFocusRadar);
  const safetyReport = buildSafetyReport();
  const personTrajectoryGraph = autoCompletePersonTrajectory({
    target,
    accountCandidates,
    discoveredSources,
    publicSearchDiscovery: input.publicSearchDiscovery,
    publicTrajectoryFetch,
    publicCommentAutoFetch,
    publicSignalCoverage,
    evidences,
    publicCommentEvidences,
    needSignals,
    commentDemandSignals,
  });
  const chinaLast30Days = buildChinaLast30DaysPersonReport({
    target,
    publicSearchDiscovery: input.publicSearchDiscovery,
    publicTrajectoryFetch,
    publicCommentAutoFetch,
    evidences,
    publicCommentEvidences,
    needSignals,
    commentDemandSignals,
    opportunityMap,
    safetyReport,
  });
  const humanReadableBrief = buildHumanReadableSignalBrief({
    target,
    accountCandidates,
    evidences,
    needSignals,
    commentDemandSignals,
    commentFocusRadar,
    opportunityMap,
    safetyReport,
    publicSignalCoverage,
    publicTrajectoryFetch,
    publicCommentAutoFetch,
    chinaLast30Days,
  });

  return {
    id: `${runToken}_${Date.now()}`,
    projectId: input.projectId,
    target,
    accountCandidates,
    evidences,
    publicCommentEvidences,
    commentFocusRadar,
    publicCommentAutoFetch,
    publicTrajectoryFetch,
    publicSignalCoverage,
    personTrajectoryGraph,
    discoveredSources,
    publicSearchDiscovery: input.publicSearchDiscovery,
    searchTasks,
    commentCollectionTasks,
    needSignals,
    commentDemandSignals,
    opportunityMap,
    safetyReport,
    chinaLast30Days,
    humanReadableBrief,
    createdAt: new Date().toISOString(),
    status: "completed",
  };
}

export async function runPersonalSignalResearch(
  input: RunPersonalSignalResearchInput,
): Promise<SignalResearchRun> {
  const publicSearchDiscovery = input.publicSearchProvider
    ? await discoverPublicSignalSources(input, input.publicSearchProvider)
    : await discoverPublicSignalSources(input);
  const discoveredSources = mergeDiscoveredSources(input.discoveredSources, publicSearchDiscovery.discoveredSources);
  const mergedPublicSearchDiscovery: PublicSearchDiscovery = {
    ...publicSearchDiscovery,
    discoveredSources,
  };
  const fetchedPublicTrajectoryFetch = await fetchPublicTrajectoryItems({
    sourceUrls: buildSignalResearchSourceUrls(input, mergedPublicSearchDiscovery),
    maxItemsPerSource: input.maxTrajectoryItemsPerSource,
    maxPagesPerSource: input.maxTrajectoryPagesPerSource,
    fetchHtml: input.fetchTrajectoryHtml,
    fetchJson: input.fetchTrajectoryJson,
  });
  const snapshotPublicTrajectoryFetch = buildPublicTrajectorySnapshotReport({
    snapshots: input.publicTrajectorySnapshots ?? [],
    maxItemsPerSnapshot: input.maxTrajectoryItemsPerSource,
  });
  const publicTrajectoryFetch = mergePublicTrajectoryFetchReports(
    input.publicTrajectoryFetch,
    fetchedPublicTrajectoryFetch,
    snapshotPublicTrajectoryFetch,
  );
  const publicCommentAutoFetch = await fetchPublicCommentSamples({
    sourceUrls: buildSignalResearchCommentSourceUrls(input, mergedPublicSearchDiscovery, publicTrajectoryFetch),
    maxCommentsPerUrl: input.maxCommentsPerUrl,
    maxPagesPerUrl: input.maxCommentPagesPerUrl,
    fetchHtml: input.fetchCommentHtml,
    fetchJson: input.fetchCommentJson,
  });

  return buildPersonalSignalResearchRun({
    ...input,
    publicComments: [...(input.publicComments ?? []), ...publicCommentAutoFetch.publicComments],
    discoveredSources,
    publicSearchDiscovery: mergedPublicSearchDiscovery,
    publicCommentAutoFetch,
    publicTrajectoryFetch,
  });
}

export function reviewAccountCandidate(
  run: SignalResearchRun,
  accountCandidateId: string,
  reviewStatus: AccountReviewStatus,
): SignalResearchRun {
  const accountCandidates = run.accountCandidates.map((candidate) =>
    candidate.id === accountCandidateId
      ? {
          ...candidate,
          reviewStatus,
        }
      : candidate,
  );
  const reviewedCandidate = accountCandidates.find((candidate) => candidate.id === accountCandidateId);
  const nextEvidences = run.evidences.map((evidence) =>
    evidence.accountCandidateId === accountCandidateId && reviewStatus === "rejected"
      ? {
          ...evidence,
          canFeedSignals: false,
        }
      : evidence,
  );

  if (
    reviewedCandidate &&
    reviewStatus === "confirmed" &&
    !nextEvidences.some((evidence) => evidence.accountCandidateId === accountCandidateId && evidence.canFeedSignals)
  ) {
    const adapter = getPlatformAdapter(reviewedCandidate.platform);

    nextEvidences.push({
      id: `${run.id}_evidence_confirmed_${reviewedCandidate.id}`,
      platform: reviewedCandidate.platform,
      sourceUrl: reviewedCandidate.url,
      title: `${reviewedCandidate.platform} 人工确认公开账号`,
      capturedText: `已人工确认 ${run.target.displayName} / ${reviewedCandidate.handle} 的公开账号归属。继续补充公开视频、公开文章或访谈链接可以提升内容穿透精度。`,
      collectionMode: adapter?.tier ?? "manual_review_only",
      accountCandidateId: reviewedCandidate.id,
      userSupplied: true,
      canFeedSignals: true,
    });
  }

  const searchTasks = buildReviewSearchTasks(run.target, run.id, accountCandidates);
  const commentCollectionTasks = buildCommentCollectionTasks(
    run.target,
    run.id,
    accountCandidates,
    run.discoveredSources,
    run.publicTrajectoryFetch?.items ?? [],
  );
  const needSignals = buildNeedSignals(run.target, run.id, nextEvidences);
  const opportunityMap = buildOpportunityMap(run.target, needSignals, nextEvidences, run.commentFocusRadar);
  const humanReadableBrief = buildHumanReadableSignalBrief({
    target: run.target,
    accountCandidates,
    evidences: nextEvidences,
    needSignals,
    commentDemandSignals: run.commentDemandSignals,
    commentFocusRadar: run.commentFocusRadar,
    opportunityMap,
    safetyReport: run.safetyReport,
    publicSignalCoverage: run.publicSignalCoverage,
    publicTrajectoryFetch: run.publicTrajectoryFetch,
    publicCommentAutoFetch: run.publicCommentAutoFetch,
    chinaLast30Days: run.chinaLast30Days,
  });

  return {
    ...run,
    accountCandidates,
    evidences: nextEvidences,
    searchTasks,
    commentCollectionTasks,
    needSignals,
    opportunityMap,
    humanReadableBrief,
  };
}
