import type {
  AccountCandidate,
  AccountConfidence,
  BuildPersonalSignalResearchRunInput,
  CommentDemandSignal,
  DiscoveredPublicSource,
  NeedSignal,
  PersonTrajectoryCandidate,
  PersonTrajectoryCandidateStatus,
  PersonTrajectoryExpansionQuery,
  PersonTrajectoryGraph,
  PersonTrajectoryNode,
  PublicCommentAutoFetchReport,
  PublicCommentEvidence,
  PublicSearchDiscovery,
  PublicSignalCoverageReport,
  PublicTrajectoryFetchReport,
  SignalPlatform,
  SourceEvidence,
  TargetPerson,
} from "./types.ts";

interface PublicTrajectorySourceDiscoveryInput {
  target: TargetPerson;
  subjectAliases?: string[];
  accountCandidates?: AccountCandidate[];
  discoveredSources?: DiscoveredPublicSource[];
  publicSearchDiscovery?: PublicSearchDiscovery;
  publicTrajectoryFetch?: PublicTrajectoryFetchReport;
  publicCommentAutoFetch?: PublicCommentAutoFetchReport;
  publicCommentEvidences?: PublicCommentEvidence[];
}

interface BuildPersonTrajectoryGraphInput extends PublicTrajectorySourceDiscoveryInput {
  rankedCandidates?: PersonTrajectoryCandidate[];
  publicSignalCoverage?: PublicSignalCoverageReport;
  evidences?: SourceEvidence[];
  needSignals?: NeedSignal[];
  commentDemandSignals?: CommentDemandSignal[];
}

export interface AutoCompletePersonTrajectoryInput extends BuildPersonTrajectoryGraphInput {
}

function cleanList(items: Array<string | undefined>) {
  return [...new Set(items.map((item) => item?.trim()).filter((item): item is string => Boolean(item)))];
}

function compactText(value: string, maxLength = 140) {
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function stableToken(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/https?:\/\//g, "")
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "trajectory"
  );
}

function targetParts(input: BuildPersonalSignalResearchRunInput | TargetPerson) {
  return {
    displayName: input.displayName?.trim() ?? "",
    knownAliases: cleanList(input.knownAliases ?? []),
    companyNames: cleanList(input.companyNames ?? []),
    roleLabels: cleanList(input.roleLabels ?? []),
  };
}

export function discoverSubjectAliases(input: BuildPersonalSignalResearchRunInput | TargetPerson) {
  const { displayName, knownAliases, companyNames, roleLabels } = targetParts(input);
  const aliases = cleanList([
    displayName,
    ...knownAliases,
    ...companyNames,
    ...roleLabels.slice(0, 2),
    companyNames[0] && displayName ? `${companyNames[0]} ${displayName}` : "",
    displayName && knownAliases[0] ? `${displayName} ${knownAliases[0]}` : "",
    companyNames[0] && knownAliases[0] ? `${companyNames[0]} ${knownAliases[0]}` : "",
  ]);

  return aliases.slice(0, 12);
}

function buildSearchUrl(platform: SignalPlatform, query: string) {
  const encodedQuery = encodeURIComponent(query);

  if (platform === "bilibili") return `https://search.bilibili.com/all?keyword=${encodedQuery}`;
  if (platform === "douyin") return `https://www.douyin.com/search/${encodedQuery}?type=video`;
  if (platform === "wechat") return `https://weixin.sogou.com/weixin?type=2&query=${encodedQuery}`;
  if (platform === "zhihu") return `https://www.zhihu.com/search?type=content&q=${encodedQuery}`;

  return `https://www.bing.com/search?q=${encodedQuery}`;
}

function pushExpansionQuery(
  queries: PersonTrajectoryExpansionQuery[],
  seenKeys: Set<string>,
  query: Omit<PersonTrajectoryExpansionQuery, "id" | "searchUrl">,
) {
  const normalizedQuery = query.query.replace(/\s+/g, " ").trim();
  const key = `${query.intent}_${query.platform}_${normalizedQuery}`;

  if (!normalizedQuery || seenKeys.has(key)) {
    return;
  }

  seenKeys.add(key);
  queries.push({
    ...query,
    id: `person_expansion_${stableToken(key)}`,
    query: normalizedQuery,
    searchUrl: buildSearchUrl(query.platform, normalizedQuery),
  });
}

export function buildPersonTrajectoryExpansionQueries(
  input: BuildPersonalSignalResearchRunInput | TargetPerson,
): PersonTrajectoryExpansionQuery[] {
  const { displayName, knownAliases, companyNames, roleLabels } = targetParts(input);
  const primaryCompany = companyNames[0] ?? "";
  const primaryAlias = knownAliases[0] ?? "";
  const primaryRole = roleLabels[0] ?? "";
  const subjectQuery = compactText([primaryCompany || displayName, displayName, primaryAlias].join(" "), 80);
  const roleQuery = compactText([primaryCompany || displayName, displayName, primaryRole].join(" "), 80);
  const queries: PersonTrajectoryExpansionQuery[] = [];
  const seenKeys = new Set<string>();

  if (!subjectQuery) {
    return [];
  }

  pushExpansionQuery(queries, seenKeys, {
    platform: "seed_url",
    intent: "recent_30_days",
    query: `${subjectQuery} 最近 30 天`,
    priority: "high",
    canRunAutomatically: true,
    requiresManualConfirmation: false,
    reason: "优先发现最近 30 天公开报道、公开视频和公开讨论，历史资料只做身份背景补全。",
  });

  pushExpansionQuery(queries, seenKeys, {
    platform: "bilibili",
    intent: "bilibili_video_search",
    query: `site:www.bilibili.com/video ${subjectQuery}`,
    priority: "high",
    canRunAutomatically: true,
    requiresManualConfirmation: false,
    reason: "B 站公开视频 URL 可进入公开轨迹读取和有界评论抽样。",
  });

  pushExpansionQuery(queries, seenKeys, {
    platform: "douyin",
    intent: "douyin_video_search",
    query: `site:www.douyin.com/video ${subjectQuery}`,
    priority: "high",
    canRunAutomatically: true,
    requiresManualConfirmation: true,
    reason: "抖音公开视频候选可自动发现，但必须人工确认主体匹配后才进入后续采样。",
  });

  pushExpansionQuery(queries, seenKeys, {
    platform: "wechat",
    intent: "wechat_article_search",
    query: `site:mp.weixin.qq.com ${subjectQuery}`,
    priority: "medium",
    canRunAutomatically: true,
    requiresManualConfirmation: true,
    reason: "公众号公开文章适合补齐访谈、发布节奏和商业合作背景，但需确认文章主体。",
  });

  pushExpansionQuery(queries, seenKeys, {
    platform: "wechat",
    intent: "public_interview_article",
    query: `${roleQuery || subjectQuery} 访谈 创始人 复盘`,
    priority: "medium",
    canRunAutomatically: true,
    requiresManualConfirmation: true,
    reason: "公开访谈和复盘材料用于补齐人物身份、团队阶段和商业需求背景。",
  });

  pushExpansionQuery(queries, seenKeys, {
    platform: "bilibili",
    intent: "comment_need_search",
    query: `${subjectQuery} 评论 需求 预算 工具`,
    priority: "medium",
    canRunAutomatically: true,
    requiresManualConfirmation: false,
    reason: "公开视频评论线索用于发现用户痛点、预算、替代方案和工具采纳信号。",
  });

  return queries.slice(0, 12);
}

function matchedAliasesForText(subjectAliases: string[], text: string) {
  const haystack = text.toLowerCase();

  return subjectAliases.filter((alias) => alias && haystack.includes(alias.toLowerCase())).slice(0, 6);
}

function confidenceScore(confidence: AccountConfidence) {
  if (confidence === "high") return 300;
  if (confidence === "medium") return 200;
  return 100;
}

function statusScore(status: PersonTrajectoryCandidateStatus) {
  if (status === "auto_confirmed") return 60;
  if (status === "needs_review") return 10;
  if (status === "blocked") return -80;
  return -100;
}

function typeScore(candidateType: PersonTrajectoryCandidate["candidateType"]) {
  if (candidateType === "content_item") return 50;
  if (candidateType === "account") return 40;
  if (candidateType === "public_source") return 30;
  if (candidateType === "comment_thread") return 20;
  return 10;
}

function platformScore(platform: SignalPlatform) {
  if (platform === "bilibili" || platform === "github" || platform === "v2ex") return 20;
  if (platform === "douyin" || platform === "xiaohongshu") return 10;
  return 0;
}

function scoreCandidate(candidate: PersonTrajectoryCandidate) {
  return (
    confidenceScore(candidate.confidence) +
    statusScore(candidate.status) +
    typeScore(candidate.candidateType) +
    platformScore(candidate.platform) +
    Math.min(candidate.matchedAliases.length * 12, 48) +
    Math.min(candidate.evidenceIds.length * 10, 30)
  );
}

function pushCandidate(
  candidates: PersonTrajectoryCandidate[],
  seenUrls: Set<string>,
  candidate: Omit<PersonTrajectoryCandidate, "rank">,
) {
  const urlKey = candidate.url.trim() || candidate.id;

  if (!urlKey || seenUrls.has(urlKey)) {
    return;
  }

  seenUrls.add(urlKey);
  candidates.push({ ...candidate, rank: 0 });
}

function accountStatus(candidate: AccountCandidate): PersonTrajectoryCandidateStatus {
  if (candidate.reviewStatus === "confirmed") return "auto_confirmed";
  if (candidate.reviewStatus === "rejected") return "rejected";
  return "needs_review";
}

export function discoverPublicTrajectorySources(
  input: PublicTrajectorySourceDiscoveryInput,
): PersonTrajectoryCandidate[] {
  const subjectAliases = input.subjectAliases ?? discoverSubjectAliases(input.target);
  const candidates: PersonTrajectoryCandidate[] = [];
  const seenUrls = new Set<string>();

  for (const account of input.accountCandidates ?? []) {
    pushCandidate(candidates, seenUrls, {
      id: `person_candidate_account_${stableToken(account.id || account.url)}`,
      candidateType: "account",
      platform: account.platform,
      label: account.handle,
      url: account.url,
      confidence: account.confidence,
      status: accountStatus(account),
      matchedAliases: matchedAliasesForText(subjectAliases, `${account.handle} ${account.url} ${account.matchReasons.join(" ")}`),
      evidenceIds: account.sourceIds,
      reasons: account.matchReasons,
    });
  }

  for (const seed of input.publicSearchDiscovery?.sourceSeeds ?? []) {
    pushCandidate(candidates, seenUrls, {
      id: `person_candidate_seed_${stableToken(seed.id || seed.url)}`,
      candidateType: "platform_search",
      platform: seed.platform,
      label: seed.title,
      url: seed.url,
      confidence: seed.canFeedTrajectory ? "medium" : "low",
      status: seed.reviewOnly ? "needs_review" : "auto_confirmed",
      matchedAliases: matchedAliasesForText(subjectAliases, `${seed.title} ${seed.query} ${seed.url}`),
      evidenceIds: [],
      reasons: [
        seed.canFeedTrajectory ? "subject-first public trajectory entry" : "manual public review entry",
        seed.recommendedUse,
      ],
    });
  }

  for (const source of input.discoveredSources ?? []) {
    pushCandidate(candidates, seenUrls, {
      id: `person_candidate_source_${stableToken(source.id || source.url)}`,
      candidateType: "public_source",
      platform: source.platform,
      label: compactText(source.title || source.url),
      url: source.url,
      confidence: source.confidence,
      status: source.confidence === "low" ? "needs_review" : "auto_confirmed",
      matchedAliases: matchedAliasesForText(subjectAliases, `${source.title} ${source.snippet} ${source.sourceQuery} ${source.url}`),
      evidenceIds: [],
      reasons: source.matchReasons,
    });
  }

  for (const item of input.publicTrajectoryFetch?.items ?? []) {
    pushCandidate(candidates, seenUrls, {
      id: `person_candidate_item_${stableToken(item.id || item.sourceUrl)}`,
      candidateType: "content_item",
      platform: item.platform,
      label: compactText(item.title || item.sourceUrl),
      url: item.sourceUrl,
      confidence: item.canFeedCommentSampling ? "high" : "medium",
      status: item.canFeedCommentSampling ? "auto_confirmed" : "needs_review",
      matchedAliases: matchedAliasesForText(subjectAliases, `${item.title} ${item.summary} ${item.sourceUrl}`),
      evidenceIds: [],
      reasons: [
        item.canFeedCommentSampling
          ? "public trajectory item can feed bounded public comment sampling"
          : "public trajectory candidate requires confirmation before comment sampling",
      ],
    });
  }

  for (const comment of input.publicCommentEvidences ?? []) {
    pushCandidate(candidates, seenUrls, {
      id: `person_candidate_comment_${stableToken(comment.id || comment.sourceUrl)}`,
      candidateType: "comment_thread",
      platform: comment.platform,
      label: compactText(comment.contextTitle || comment.sourceUrl),
      url: comment.sourceUrl,
      confidence: comment.signalTypes.length >= 2 ? "high" : "medium",
      status: comment.canFeedSignals ? "auto_confirmed" : "needs_review",
      matchedAliases: matchedAliasesForText(subjectAliases, `${comment.contextTitle} ${comment.excerpt} ${comment.sourceUrl}`),
      evidenceIds: [comment.sourceEvidenceId],
      reasons: comment.signalTypes.map((signalType) => `public comment demand signal: ${signalType}`),
    });
  }

  return candidates;
}

export function rankTrajectoryCandidates(candidates: PersonTrajectoryCandidate[]) {
  return [...candidates]
    .sort((left, right) => scoreCandidate(right) - scoreCandidate(left) || left.label.localeCompare(right.label))
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1,
    }));
}

function addNode(nodes: PersonTrajectoryNode[], seenNodeIds: Set<string>, node: PersonTrajectoryNode) {
  if (seenNodeIds.has(node.id)) {
    return;
  }

  seenNodeIds.add(node.id);
  nodes.push(node);
}

function candidateNodeType(candidate: PersonTrajectoryCandidate): PersonTrajectoryNode["nodeType"] {
  if (candidate.candidateType === "account") return "account_candidate";
  if (candidate.candidateType === "content_item") return "trajectory_item";
  if (candidate.candidateType === "comment_thread") return "comment_signal";

  return "public_source";
}

function edgeRelation(candidate: PersonTrajectoryCandidate) {
  if (candidate.status === "needs_review") return "needs_manual_confirmation" as const;
  if (candidate.candidateType === "content_item") return "matched_public_trajectory" as const;
  if (candidate.candidateType === "comment_thread") return "supports_need_signal" as const;
  if (candidate.candidateType === "platform_search") return "searched_platform" as const;

  return "matched_public_source" as const;
}

function confidenceFromStatus(status: PersonTrajectoryCandidateStatus): AccountConfidence {
  if (status === "auto_confirmed") return "high";
  if (status === "needs_review") return "medium";
  return "low";
}

export function buildPersonTrajectoryGraph(input: BuildPersonTrajectoryGraphInput): PersonTrajectoryGraph {
  const subjectAliases = input.subjectAliases ?? discoverSubjectAliases(input.target);
  const rankedCandidates = input.rankedCandidates ?? rankTrajectoryCandidates(discoverPublicTrajectorySources(input));
  const followUpQueries = buildPersonTrajectoryExpansionQueries(input.target);
  const nodes: PersonTrajectoryNode[] = [];
  const edges: PersonTrajectoryGraph["edges"] = [];
  const seenNodeIds = new Set<string>();
  const targetLabel = input.target.displayName || input.target.companyNames[0] || "target";
  const targetNodeId = `person_target_${stableToken(targetLabel)}`;

  addNode(nodes, seenNodeIds, {
    id: targetNodeId,
    nodeType: "target",
    label: targetLabel,
    confidence: "high",
    status: "auto_confirmed",
  });

  for (const alias of subjectAliases) {
    const aliasNodeId = `person_alias_${stableToken(alias)}`;
    addNode(nodes, seenNodeIds, {
      id: aliasNodeId,
      nodeType: "alias",
      label: alias,
      confidence: alias === targetLabel ? "high" : "medium",
      status: "auto_confirmed",
    });
    edges.push({
      id: `person_edge_alias_${stableToken(`${targetNodeId}_${aliasNodeId}`)}`,
      fromNodeId: targetNodeId,
      toNodeId: aliasNodeId,
      relation: "has_alias",
      confidence: alias === targetLabel ? "high" : "medium",
      evidenceIds: [],
    });
  }

  for (const platform of [...new Set(rankedCandidates.map((candidate) => candidate.platform))]) {
    const platformNodeId = `person_platform_${platform}`;
    addNode(nodes, seenNodeIds, {
      id: platformNodeId,
      nodeType: "platform",
      label: platform,
      platform,
      confidence: "medium",
      status: "needs_review",
    });
    edges.push({
      id: `person_edge_platform_${platform}`,
      fromNodeId: targetNodeId,
      toNodeId: platformNodeId,
      relation: "searched_platform",
      confidence: "medium",
      evidenceIds: [],
    });
  }

  for (const candidate of rankedCandidates.slice(0, 40)) {
    const nodeId = `person_node_${stableToken(candidate.id || candidate.url)}`;
    addNode(nodes, seenNodeIds, {
      id: nodeId,
      nodeType: candidateNodeType(candidate),
      label: candidate.label,
      platform: candidate.platform,
      url: candidate.url,
      confidence: candidate.confidence,
      status: candidate.status,
    });
    edges.push({
      id: `person_edge_candidate_${stableToken(`${targetNodeId}_${nodeId}`)}`,
      fromNodeId: targetNodeId,
      toNodeId: nodeId,
      relation: edgeRelation(candidate),
      confidence: candidate.status === "auto_confirmed" ? candidate.confidence : confidenceFromStatus(candidate.status),
      evidenceIds: candidate.evidenceIds,
    });
  }

  const platformCoverage = [...new Set(rankedCandidates.map((candidate) => candidate.platform))];
  const needsReviewItems = rankedCandidates.filter((candidate) => candidate.status === "needs_review").length;
  const autoCompletedItems = rankedCandidates.filter((candidate) => candidate.status === "auto_confirmed").length;
  const manualReviewUrls = input.publicSignalCoverage?.manualReviewSourceUrls ?? [];
  const failedAttempts = input.publicTrajectoryFetch?.attempts.filter((attempt) => attempt.status === "failed") ?? [];
  const openGaps = cleanList([
    needsReviewItems > 0 ? `${needsReviewItems} public trajectory candidates still require confirmation.` : "",
    manualReviewUrls.length > 0 ? `${manualReviewUrls.length} public sources are review-only or gated.` : "",
    failedAttempts.length > 0 ? `${failedAttempts.length} public trajectory attempts failed and need fallback sources.` : "",
    rankedCandidates.length === 0 ? "No public trajectory candidates were discovered from the current subject clues." : "",
  ]);

  return {
    completionStatus: input.publicSignalCoverage?.status ?? (autoCompletedItems > 0 ? "partial" : "empty"),
    subjectAliases,
    rankedCandidates,
    followUpQueries,
    nodes,
    edges,
    metrics: {
      totalCandidates: rankedCandidates.length,
      autoCompletedItems,
      needsReviewItems,
      platformCoverage,
      contentItemCount: rankedCandidates.filter((candidate) => candidate.candidateType === "content_item").length,
      commentSignalCount: input.commentDemandSignals?.length ?? 0,
    },
    openGaps,
    safetyNotes: [
      "Only public or user-authorized sources are represented in the trajectory graph.",
      "Review-only candidates must be confirmed before they feed final need signals or comment sampling.",
      "The graph stores public URLs and evidence references, not private messages, contact details, or commenter identities.",
    ],
  };
}

export function autoCompletePersonTrajectory(
  input: AutoCompletePersonTrajectoryInput,
): PersonTrajectoryGraph {
  const subjectAliases = discoverSubjectAliases(input.target);
  const candidates = discoverPublicTrajectorySources({
    ...input,
    subjectAliases,
  });
  const rankedCandidates = rankTrajectoryCandidates(candidates);

  return buildPersonTrajectoryGraph({
    ...input,
    subjectAliases,
    rankedCandidates,
  });
}
