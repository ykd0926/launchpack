import type {
  AccountCandidate,
  ChinaLast30DaysPersonReport,
  CommentDemandSignal,
  CommentFocusRadar,
  HumanReadableBriefAction,
  HumanReadableBriefDecision,
  HumanReadableBriefEvidenceQuality,
  HumanReadableBriefOpportunityCard,
  HumanReadableSignalBrief,
  NeedSignal,
  OpportunityMap,
  PublicCommentAutoFetchReport,
  PublicSignalCoverageReport,
  PublicTrajectoryFetchReport,
  SafetyReport,
  SourceEvidence,
  TargetPerson,
} from "./types.ts";

export interface BuildHumanReadableSignalBriefInput {
  target: TargetPerson;
  accountCandidates: AccountCandidate[];
  evidences: SourceEvidence[];
  needSignals: NeedSignal[];
  commentDemandSignals: CommentDemandSignal[];
  commentFocusRadar: CommentFocusRadar;
  opportunityMap: OpportunityMap;
  safetyReport: SafetyReport;
  publicSignalCoverage: PublicSignalCoverageReport;
  publicTrajectoryFetch: PublicTrajectoryFetchReport;
  publicCommentAutoFetch: PublicCommentAutoFetchReport;
  chinaLast30Days: ChinaLast30DaysPersonReport;
  generatedAt?: string;
}

function unique<T>(items: T[]) {
  return [...new Set(items)];
}

function evidenceQuality(input: BuildHumanReadableSignalBriefInput): HumanReadableBriefEvidenceQuality {
  const confirmedAccounts = input.accountCandidates.filter((candidate) => candidate.reviewStatus === "confirmed").length;
  const feedableEvidence = input.evidences.filter((evidence) => evidence.canFeedSignals).length;
  const scoredComments = input.commentFocusRadar.scoredComments;
  const validateNowCount = input.commentFocusRadar.opportunityPriorities.filter(
    (opportunity) => opportunity.stage === "validate_now",
  ).length;

  if (confirmedAccounts >= 2 && feedableEvidence >= 5 && scoredComments >= 20 && validateNowCount >= 2) {
    return "strong";
  }

  if (feedableEvidence >= 2 || scoredComments >= 3 || validateNowCount > 0) {
    return "directional";
  }

  return "thin";
}

function decision(quality: HumanReadableBriefEvidenceQuality, input: BuildHumanReadableSignalBriefInput): HumanReadableBriefDecision {
  const hasValidateNow = input.commentFocusRadar.opportunityPriorities.some((opportunity) => opportunity.stage === "validate_now");

  if (quality === "strong" && hasValidateNow) {
    return "act_now";
  }

  if (quality !== "thin" && hasValidateNow) {
    return "validate_first";
  }

  return "collect_more_evidence";
}

function decisionLabel(briefDecision: HumanReadableBriefDecision) {
  if (briefDecision === "act_now") {
    return "可以进入小范围商业验证";
  }

  if (briefDecision === "validate_first") {
    return "先补证据再验证机会";
  }

  return "先补公开证据";
}

function evidenceQualityLabel(quality: HumanReadableBriefEvidenceQuality) {
  if (quality === "strong") {
    return "证据较强";
  }

  if (quality === "directional") {
    return "方向性证据";
  }

  return "证据偏薄";
}

function sourceCoverageSummary(input: BuildHumanReadableSignalBriefInput) {
  return [
    `${input.publicTrajectoryFetch.totalItems} 条公开轨迹`,
    `${input.publicCommentAutoFetch.totalComments || input.commentFocusRadar.totalComments} 条公开评论`,
    `${input.evidences.filter((evidence) => evidence.canFeedSignals).length} 张可用证据卡`,
    `覆盖状态 ${input.publicSignalCoverage.status}`,
  ].join("，");
}

function executiveSummary(
  target: TargetPerson,
  qualityLabel: string,
  briefDecisionLabel: string,
  input: BuildHumanReadableSignalBriefInput,
) {
  const topOpportunity = input.commentFocusRadar.opportunityPriorities[0];
  const topTheme = input.commentFocusRadar.topThemes.find((theme) => theme.themeId === topOpportunity?.themeId);
  const opportunityText = topTheme ? `最强机会方向是「${topTheme.label}」` : "暂未形成高置信机会方向";

  return `${target.displayName} 的公开线索当前属于${qualityLabel}，建议${briefDecisionLabel}。已从公开评论、公开轨迹和证据卡里汇总判断，${opportunityText}；历史资料只作为背景补全，最终判断以近期公开证据为主。`;
}

function topTakeaways(input: BuildHumanReadableSignalBriefInput) {
  return unique([
    ...input.opportunityMap.evidenceBackedConclusions,
    ...input.chinaLast30Days.topSignals,
    ...input.commentFocusRadar.topThemes.slice(0, 3).map((theme) => `${theme.label} 是当前评论里重复出现的重点方向，主题分 ${theme.priorityScore}。`),
    ...input.needSignals.slice(0, 2).map((signal) => signal.summary),
  ]).slice(0, 6);
}

function opportunityCards(input: BuildHumanReadableSignalBriefInput): HumanReadableBriefOpportunityCard[] {
  const themesById = new Map(input.commentFocusRadar.topThemes.map((theme) => [theme.themeId, theme]));
  const validationTasks = input.commentFocusRadar.opportunityValidationTaskPackage.tasks;

  return input.commentFocusRadar.opportunityPriorities.slice(0, 5).map((opportunity, index) => {
    const theme = themesById.get(opportunity.themeId);
    const task = validationTasks.find((item) => item.sourceOpportunityId === opportunity.id || item.themeId === opportunity.themeId);
    const commercialText =
      opportunity.commercialRelevance === "high"
        ? "商业相关性高，可能直接转成模板、工具包、课程或服务验证。"
        : "商业相关性仍需验证，更适合先转成内容选题或公开需求假设。";

    return {
      id: `human_opportunity_card_${index + 1}_${opportunity.themeId}`,
      themeId: opportunity.themeId,
      title: theme?.label ?? opportunity.title,
      stage: opportunity.stage,
      opportunityScore: opportunity.opportunityScore,
      whyItMatters: `${commercialText} ${opportunity.whyNow}`,
      evidenceSummary: `关联 ${opportunity.evidenceIds.length} 条公开证据，代表评论 ${opportunity.representativeCommentEvidenceIds.length} 条。`,
      evidenceIds: opportunity.evidenceIds,
      validationTaskIds: task ? [task.id] : [],
      suggestedValidation: task?.validationQuestions[0] ?? opportunity.nextValidationSteps[0] ?? "补充近期公开证据后再判断。",
      openQuestions: unique([...(theme?.openQuestions ?? []), ...opportunity.riskNotes]).slice(0, 3),
    };
  });
}

function nextBestActions(
  input: BuildHumanReadableSignalBriefInput,
  cards: HumanReadableBriefOpportunityCard[],
): HumanReadableBriefAction[] {
  const topCard = cards[0];
  const tasks = input.commentFocusRadar.opportunityValidationTaskPackage.tasks;
  const needsReviewCandidateIds = input.accountCandidates
    .filter((candidate) => candidate.reviewStatus === "needs_review")
    .slice(0, 2)
    .map((candidate) => candidate.id);

  return [
    {
      id: "human_action_collect_more_public_evidence",
      actionType: "collect_more_public_evidence",
      title: topCard ? `补抓「${topCard.title}」的近期公开样本` : "补抓近期公开样本",
      rationale: "先提高最近 30 天公开评论和公开轨迹覆盖率，再决定是否进入资产化验证。",
      sourceIds: topCard?.validationTaskIds.length ? topCard.validationTaskIds : tasks.slice(0, 2).map((task) => task.id),
    },
    {
      id: "human_action_validate_offer",
      actionType: "validate_offer",
      title: topCard ? `把「${topCard.title}」转成最小可验证资产` : "把最高分需求转成最小可验证资产",
      rationale: "用模板、FAQ、工具清单或服务页草案验证评论里的需求能否被明确承接。",
      sourceIds: topCard?.evidenceIds ?? [],
    },
    {
      id: "human_action_review_identity",
      actionType: needsReviewCandidateIds.length > 0 ? "review_identity" : "park_or_watch",
      title: needsReviewCandidateIds.length > 0 ? "复核低置信账号候选" : "观察低分机会，暂不扩大采样",
      rationale: needsReviewCandidateIds.length > 0
        ? "低置信账号不进入最终信号，先人工确认公开账号归属。"
        : "避免因为单点评论过度扩张，先保留到下一轮样本复查。",
      sourceIds: needsReviewCandidateIds,
    },
  ];
}

function evidenceLimits(input: BuildHumanReadableSignalBriefInput) {
  return unique([
    `当前结论基于 ${input.commentFocusRadar.totalComments} 条公开评论和 ${input.publicTrajectoryFetch.totalItems} 条公开轨迹，不能代表全部受众。`,
    "历史资料只用于背景补全，不替代最近 30 天公开证据。",
    input.publicSignalCoverage.status !== "complete"
      ? "自动穿透仍有缺口，需要继续补充公开主页、公开视频、公开文章或公开主题链接。"
      : "自动穿透覆盖较完整，但仍需要人工复核商业结论。",
    ...input.opportunityMap.openQuestions.slice(0, 3),
  ]);
}

function safetySummary(input: BuildHumanReadableSignalBriefInput) {
  return unique([
    "只使用公开页面、用户授权导出和人工确认后的公开链接。",
    "不把平台限制内的内容当成可采集来源。",
    ...input.safetyReport.notes.slice(0, 2),
  ]).slice(0, 4);
}

export function buildHumanReadableSignalBrief(input: BuildHumanReadableSignalBriefInput): HumanReadableSignalBrief {
  const quality = evidenceQuality(input);
  const briefDecision = decision(quality, input);
  const readableDecision = decisionLabel(briefDecision);
  const readableEvidenceQuality = evidenceQualityLabel(quality);
  const cards = opportunityCards(input);

  return {
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    title: `${input.target.displayName} 个人公开线索最终简报`,
    decision: briefDecision,
    decisionLabel: readableDecision,
    evidenceQuality: quality,
    evidenceQualityLabel: readableEvidenceQuality,
    executiveSummary: executiveSummary(input.target, readableEvidenceQuality, readableDecision, input),
    sourceCoverageSummary: sourceCoverageSummary(input),
    topTakeaways: topTakeaways(input),
    opportunityCards: cards,
    nextBestActions: nextBestActions(input, cards),
    evidenceLimits: evidenceLimits(input),
    safetySummary: safetySummary(input),
    openQuestions: unique([
      ...input.opportunityMap.openQuestions,
      ...cards.flatMap((card) => card.openQuestions),
    ]).slice(0, 6),
  };
}
