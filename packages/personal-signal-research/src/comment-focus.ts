import type {
  AccountConfidence,
  CommentFocusItem,
  CommentFocusRadar,
  CommentFocusTheme,
  CommentOpportunityPlatformCollectionPlan,
  CommentOpportunityPriority,
  CommentOpportunityValidationTask,
  CommentOpportunityValidationTaskPackage,
  NeedSignalType,
  PublicCommentEvidence,
} from "./types.ts";

interface ThemeDefinition {
  id: string;
  label: string;
  keywords: string[];
  signalTypes: NeedSignalType[];
  suggestedAction: string;
  openQuestions: string[];
  commercialRelevance: CommentFocusTheme["commercialRelevance"];
}

const themeDefinitions: ThemeDefinition[] = [
  {
    id: "business_short_drama_tools",
    label: "商业化/短剧/提示词/工具",
    keywords: ["短剧", "业务", "包赚钱", "提示词", "工具", "项目", "预算", "成本", "方案", "模板"],
    signalTypes: ["intent_signal", "adoption_signal", "content_interest"],
    suggestedAction: "优先拆成可售卖的模板、提示词、工具清单或业务实验假设。",
    openQuestions: ["这是单条评论的灵感，还是多个视频下反复出现的商业需求？", "用户愿意为模板、课程、工具还是服务付费？"],
    commercialRelevance: "high",
  },
  {
    id: "ai_content_creation",
    label: "AI 内容创作/生成视频",
    keywords: ["AI", "ai", "生成", "视频", "制作", "创作", "标识", "特效", "提示词"],
    signalTypes: ["content_interest", "adoption_signal"],
    suggestedAction: "沉淀成 AI 内容制作流程、案例拆解和工具链说明。",
    openQuestions: ["受众真正想学的是提示词、工具链，还是完整生产流程？", "哪些评论在问可复用方法，而不只是表达惊叹？"],
    commercialRelevance: "medium",
  },
  {
    id: "world_model_virtual_world",
    label: "世界模型/虚拟世界/元宇宙",
    keywords: ["世界模型", "虚拟", "元宇宙", "绿 洲", "黑客帝国", "矩阵", "头号玩家", "创世", "小世界"],
    signalTypes: ["content_interest", "timing_signal"],
    suggestedAction: "作为内容选题和概念教育方向，验证是否能延展成系列内容。",
    openQuestions: ["这是泛兴趣讨论，还是会转化为产品、课程或社群需求？", "是否需要用更多平台评论确认该主题热度？"],
    commercialRelevance: "medium",
  },
  {
    id: "truth_physics_explainability",
    label: "真实性/物理规律/可解释",
    keywords: ["真实", "以假乱真", "物理", "规律", "可解释", "真随机", "概率", "欺骗", "虚假信息"],
    signalTypes: ["objection_signal", "pain_signal"],
    suggestedAction: "把质疑转成 FAQ、风险教育、可信生成和验证方法内容。",
    openQuestions: ["用户担心的是 AI 内容真假、模型可靠性，还是传播风险？", "哪些质疑可以用实验或证据卡直接回应？"],
    commercialRelevance: "medium",
  },
  {
    id: "robotics_vr_interface",
    label: "机器人/VR/人机接口",
    keywords: ["机器人", "vr", "VR", "人机接口", "超梦", "赛博朋克", "虚拟网游"],
    signalTypes: ["content_interest", "timing_signal"],
    suggestedAction: "保留为中长期内容方向，观察是否和现有业务能力相邻。",
    openQuestions: ["这个方向是观众想象力延展，还是存在可落地的产品/内容机会？"],
    commercialRelevance: "low",
  },
  {
    id: "education_cognition_gap",
    label: "认知差距/教育科普",
    keywords: ["科普", "认知", "普通人", "好棒", "质量", "差距", "枯燥", "看懂"],
    signalTypes: ["pain_signal", "content_interest"],
    suggestedAction: "转成低门槛科普、术语解释和普通人可理解的系列内容。",
    openQuestions: ["观众是在夸内容表达，还是明确需要系统学习路径？"],
    commercialRelevance: "medium",
  },
];

const questionKeywords = ["?", "？", "有没有", "怎么", "如何", "能不能", "求", "想", "需要", "可不可以"];
const businessKeywords = ["工具", "模板", "提示词", "项目", "业务", "短剧", "包赚钱", "预算", "成本", "方案", "课程"];
const objectionKeywords = ["真实", "假", "欺骗", "担心", "恐", "门槛", "不行", "干扰", "区别", "靠谱吗"];

function unique<T>(items: T[]) {
  return [...new Set(items)];
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function countMatches(text: string, keywords: string[]) {
  return keywords.filter((keyword) => text.includes(keyword)).length;
}

function matchThemes(comment: PublicCommentEvidence) {
  return themeDefinitions.filter((theme) => countMatches(comment.excerpt, theme.keywords) > 0);
}

function scoreComment(comment: PublicCommentEvidence, themes: ThemeDefinition[]) {
  const likeScore = Math.min(35, Math.log10((comment.likeCount ?? 0) + 1) * 14);
  const replyScore = Math.min(10, Math.log10((comment.subCommentCount ?? 0) + 1) * 6);
  const questionScore = countMatches(comment.excerpt, questionKeywords) > 0 ? 18 : 0;
  const businessScore = countMatches(comment.excerpt, businessKeywords) > 0 ? 24 : 0;
  const objectionScore = countMatches(comment.excerpt, objectionKeywords) > 0 ? 14 : 0;
  const themeScore = Math.min(18, themes.length * 6);
  const signalScore = Math.min(12, comment.signalTypes.length * 3);

  return clampScore(12 + likeScore + replyScore + questionScore + businessScore + objectionScore + themeScore + signalScore);
}

function explainCommentScore(comment: PublicCommentEvidence, themes: ThemeDefinition[]) {
  const reasons: string[] = [];

  if ((comment.likeCount ?? 0) > 0) {
    reasons.push(`${comment.likeCount} 次公开点赞`);
  }

  if (countMatches(comment.excerpt, questionKeywords) > 0) {
    reasons.push("包含提问/求助意图");
  }

  if (countMatches(comment.excerpt, businessKeywords) > 0) {
    reasons.push("包含商业化或工具需求词");
  }

  if (countMatches(comment.excerpt, objectionKeywords) > 0) {
    reasons.push("包含真实性、门槛或风险顾虑");
  }

  if (themes.length > 0) {
    reasons.push(`命中主题：${themes.map((theme) => theme.label).join("、")}`);
  }

  return reasons.length > 0 ? reasons : ["可作为公开评论样本，但暂未命中强需求特征"];
}

function confidenceFromCount(count: number): AccountConfidence {
  if (count >= 3) return "high";
  if (count >= 2) return "medium";
  return "low";
}

function themePriorityScore(comments: CommentFocusItem[], definition: ThemeDefinition) {
  const totalLikeCount = comments.reduce((sum, comment) => sum + comment.likeCount, 0);
  const maxCommentScore = Math.max(...comments.map((comment) => comment.priorityScore), 0);
  const commercialBoost = definition.commercialRelevance === "high" ? 18 : definition.commercialRelevance === "medium" ? 8 : 0;
  const countScore = Math.min(30, Math.log10(comments.length + 1) * 20);
  const likeScore = Math.min(25, Math.log10(totalLikeCount + 1) * 8);

  return clampScore(countScore + likeScore + maxCommentScore * 0.25 + commercialBoost);
}

function opportunityScore(theme: CommentFocusTheme) {
  const relevanceBoost = theme.commercialRelevance === "high" ? 26 : theme.commercialRelevance === "medium" ? 12 : 0;
  const evidenceScore = Math.min(18, theme.commentCount * 6);
  const interactionScore = Math.min(18, Math.log10(theme.totalLikeCount + 1) * 7);

  return clampScore(theme.priorityScore * 0.45 + relevanceBoost + evidenceScore + interactionScore);
}

function opportunityStage(score: number): CommentOpportunityPriority["stage"] {
  if (score >= 70) return "validate_now";
  if (score >= 45) return "watch_next";
  return "park";
}

function buildValidationSteps(theme: CommentFocusTheme) {
  const common = [
    `补抓同主题下 2 到 3 条公开视频/公开笔记评论，确认「${theme.label}」是否跨内容复现。`,
    "把代表评论转成 3 个可访谈问题或内容选题，人工复核是否存在真实付费/合作意图。",
  ];

  if (theme.commercialRelevance === "high") {
    return [
      ...common,
      "做一个最小可售卖资产草案，例如提示词包、模板、工具清单或服务页，验证评论里的需求能否被明确承接。",
    ];
  }

  return [
    ...common,
    "先用内容选题或 FAQ 验证关注度，再决定是否进入商业化假设。",
  ];
}

function buildExpectedPayoff(theme: CommentFocusTheme) {
  if (theme.commercialRelevance === "high") {
    return "可能直接转成产品化资产、课程、工具包或服务线索。";
  }

  if (theme.commercialRelevance === "medium") {
    return "可能转成高置信内容选题、教育材料或后续商业假设。";
  }

  return "更适合作为长期内容观察，不宜立即商业化。";
}

function buildOpportunityPriorities(topThemes: CommentFocusTheme[]): CommentOpportunityPriority[] {
  return topThemes
    .map((theme, index) => {
      const score = opportunityScore(theme);

      return {
        id: `comment_opportunity_${index + 1}_${theme.themeId}`,
        themeId: theme.themeId,
        title: `${theme.label} 优先级机会`,
        stage: opportunityStage(score),
        opportunityScore: score,
        commercialRelevance: theme.commercialRelevance,
        evidenceIds: theme.evidenceIds,
        representativeCommentEvidenceIds: theme.representativeCommentEvidenceIds,
        whyNow: `${theme.label} 已有 ${theme.commentCount} 条公开评论和 ${theme.totalLikeCount} 次公开点赞支撑，当前主题分 ${theme.priorityScore}。`,
        nextValidationSteps: buildValidationSteps(theme),
        expectedPayoff: buildExpectedPayoff(theme),
        riskNotes: theme.openQuestions,
      } satisfies CommentOpportunityPriority;
    })
    .sort((left, right) => right.opportunityScore - left.opportunityScore)
    .slice(0, 5);
}

function buildRecommendedKeywords(theme: CommentFocusTheme, definition: ThemeDefinition | undefined) {
  return unique([theme.label, ...(definition?.keywords ?? []), ...theme.signalTypes]).slice(0, 10);
}

function platformCollectionPlan(
  theme: CommentFocusTheme,
  recommendedKeywords: string[],
): CommentOpportunityPlatformCollectionPlan[] {
  const query = recommendedKeywords.slice(0, 5).join(" ");

  return [
    {
      platform: "douyin",
      collectionMode: "user_authorized_read",
      taskType: "public_comment_sample",
      query,
      instructions: `定位最近 30 天与「${theme.label}」相关的公开视频，采样公开评论并只导入评论文本、来源链接和安全互动元数据。`,
    },
    {
      platform: "xiaohongshu",
      collectionMode: "user_authorized_read",
      taskType: "public_comment_sample",
      query,
      instructions: `定位最近 30 天与「${theme.label}」相关的公开笔记，采样公开评论并只导入评论文本、来源链接和安全互动元数据。`,
    },
    {
      platform: "bilibili",
      collectionMode: "public_read",
      taskType: "public_search_review",
      query,
      instructions: "检索同主题公开视频、动态或专栏，优先补充能公开读取的评论样本和视频链接。",
    },
    {
      platform: "wechat",
      collectionMode: "manual_review_only",
      taskType: "manual_source_review",
      query,
      instructions: "只复核公开文章和公开搜到的页面摘要，把可验证文章链接补回种子链接。",
    },
  ];
}

function validationQuestions(theme: CommentFocusTheme, opportunity: CommentOpportunityPriority) {
  return [
    `「${theme.label}」是否在最近 30 天的多条内容下重复出现，而不是单条爆款评论？`,
    "评论里的需求是在求方法、求工具、求案例，还是只是在表达兴趣？",
    opportunity.commercialRelevance === "high"
      ? "是否能被一个明确的模板、提示词包、工具清单、课程或服务页承接？"
      : "是否先适合转成内容选题或 FAQ，再观察是否出现明确付费/合作意图？",
  ];
}

function sellableAssetHypotheses(theme: CommentFocusTheme, opportunity: CommentOpportunityPriority) {
  if (opportunity.commercialRelevance === "high") {
    return [
      `${theme.label} 最小模板包：把代表评论里的问题拆成可复用流程、提示词和检查清单。`,
      `${theme.label} 服务页假设：用公开证据描述目标人群、使用场景、交付物和验证入口。`,
      `${theme.label} 工具清单：整理可执行工具链、成本边界和上手路径。`,
    ];
  }

  if (opportunity.commercialRelevance === "medium") {
    return [
      `${theme.label} 内容选题包：先用系列内容验证关注度和复现度。`,
      `${theme.label} FAQ/解释卡：把疑问、顾虑和采用条件整理成可复用素材。`,
    ];
  }

  return [`${theme.label} 观察清单：作为后续内容方向，不直接进入商业化验证。`];
}

function evidenceGaps(theme: CommentFocusTheme) {
  return [
    `还缺少「${theme.label}」在抖音、小红书、B站或微信公开来源里的跨平台复现证据。`,
    "还缺少最近 30 天多条内容下的公开评论样本，无法判断是否只是单点热度。",
    "还缺少从公开原话到可承接资产之间的明确需求链路。",
  ];
}

function buildOpportunityValidationTaskPackage(
  opportunityPriorities: CommentOpportunityPriority[],
  topThemes: CommentFocusTheme[],
): CommentOpportunityValidationTaskPackage {
  const themesById = new Map(topThemes.map((theme) => [theme.themeId, theme]));
  const definitionsById = new Map(themeDefinitions.map((definition) => [definition.id, definition]));
  const tasks = opportunityPriorities.map((opportunity, index) => {
    const theme = themesById.get(opportunity.themeId);
    const fallbackTheme: CommentFocusTheme = {
      id: `comment_focus_theme_${opportunity.themeId}`,
      themeId: opportunity.themeId,
      label: opportunity.title.replace(/\s*优先级机会$/, ""),
      summary: opportunity.whyNow,
      commentCount: 0,
      totalLikeCount: 0,
      priorityScore: opportunity.opportunityScore,
      commercialRelevance: opportunity.commercialRelevance,
      signalTypes: [],
      representativeCommentEvidenceIds: opportunity.representativeCommentEvidenceIds,
      evidenceIds: opportunity.evidenceIds,
      suggestedAction: opportunity.nextValidationSteps[0] ?? "",
      openQuestions: opportunity.riskNotes,
    };
    const taskTheme = theme ?? fallbackTheme;
    const recommendedKeywords = buildRecommendedKeywords(taskTheme, definitionsById.get(opportunity.themeId));

    return {
      id: `comment_validation_task_${index + 1}_${opportunity.themeId}`,
      sourceOpportunityId: opportunity.id,
      themeId: opportunity.themeId,
      title: `${taskTheme.label} 验证任务`,
      stage: opportunity.stage,
      opportunityScore: opportunity.opportunityScore,
      platformCollectionPlan: platformCollectionPlan(taskTheme, recommendedKeywords),
      recommendedKeywords,
      validationQuestions: validationQuestions(taskTheme, opportunity),
      sellableAssetHypotheses: sellableAssetHypotheses(taskTheme, opportunity),
      evidenceGaps: evidenceGaps(taskTheme),
      evidenceIds: opportunity.evidenceIds,
      safetyNotes: [
        "只使用公开页面、用户授权导出和人工确认后的公开链接。",
        "不保存评论者身份字段、不可见内容或平台凭据。",
        "每个平台任务都保持小样本验证，先看复现度再扩大采样。",
      ],
    } satisfies CommentOpportunityValidationTask;
  });

  return {
    generatedAt: new Date().toISOString(),
    tasks,
    notes: [
      "验证任务包用于下一轮公开证据采样和人工复核，不代表最终商业结论。",
      "优先验证 validate_now；watch_next 只在样本补足后推进。",
    ],
  };
}

export function buildCommentFocusRadar(comments: PublicCommentEvidence[]): CommentFocusRadar {
  const feedableComments = comments.filter((comment) => comment.canFeedSignals);
  const scoredComments: CommentFocusItem[] = feedableComments.map((comment, index) => {
    const themes = matchThemes(comment);

    return {
      id: `comment_focus_item_${index + 1}`,
      commentEvidenceId: comment.id,
      platform: comment.platform,
      sourceUrl: comment.sourceUrl,
      excerpt: comment.excerpt,
      priorityScore: scoreComment(comment, themes),
      likeCount: comment.likeCount ?? 0,
      subCommentCount: comment.subCommentCount ?? 0,
      signalTypes: comment.signalTypes,
      themeIds: themes.map((theme) => theme.id),
      reasons: explainCommentScore(comment, themes),
    };
  });
  const topComments = [...scoredComments]
    .sort((left, right) => right.priorityScore - left.priorityScore || right.likeCount - left.likeCount)
    .slice(0, 8);
  const topThemes = themeDefinitions
    .map((definition) => {
      const themeComments = scoredComments
        .filter((comment) => comment.themeIds.includes(definition.id))
        .sort((left, right) => right.priorityScore - left.priorityScore || right.likeCount - left.likeCount);
      const totalLikeCount = themeComments.reduce((sum, comment) => sum + comment.likeCount, 0);
      const signalTypes = unique(themeComments.flatMap((comment) => comment.signalTypes).concat(definition.signalTypes));

      if (themeComments.length === 0) {
        return null;
      }

      return {
        id: `comment_focus_theme_${definition.id}`,
        themeId: definition.id,
        label: definition.label,
        summary: `${definition.label} 出现 ${themeComments.length} 条公开评论，合计 ${totalLikeCount} 次公开点赞，${confidenceFromCount(themeComments.length)} 置信度。`,
        commentCount: themeComments.length,
        totalLikeCount,
        priorityScore: themePriorityScore(themeComments, definition),
        commercialRelevance: definition.commercialRelevance,
        signalTypes,
        representativeCommentEvidenceIds: themeComments.slice(0, 3).map((comment) => comment.commentEvidenceId),
        evidenceIds: themeComments.slice(0, 3).map((comment) => comment.commentEvidenceId),
        suggestedAction: definition.suggestedAction,
        openQuestions: definition.openQuestions,
      } satisfies CommentFocusTheme;
    })
    .filter((theme): theme is CommentFocusTheme => Boolean(theme))
    .sort((left, right) => right.priorityScore - left.priorityScore || right.totalLikeCount - left.totalLikeCount)
    .slice(0, 6);

  const opportunityPriorities = buildOpportunityPriorities(topThemes);

  return {
    generatedAt: new Date().toISOString(),
    totalComments: comments.length,
    scoredComments: scoredComments.length,
    topThemes,
    topComments,
    opportunityPriorities,
    opportunityValidationTaskPackage: buildOpportunityValidationTaskPackage(opportunityPriorities, topThemes),
    notes: [
      "重点雷达只使用公开评论文本和安全互动元数据，不保存评论者身份。",
      "priorityScore 用于排序线索，不等于商业结论；商业机会仍需公开证据复核。",
    ],
  };
}
