import type { FirstSliceProject, SourceType } from "./first-slice-project";
import { normalizeSoftwareCustomerMaterialText } from "./product-creative-router";

export interface ProductIntakeInsightItem {
  label: string;
  value: string;
  status: "ready" | "missing" | "draft";
}

export interface ProductIntakeInsights {
  summaryLine: string;
  sourceCoverage: ProductIntakeInsightItem[];
  customerSignals: ProductIntakeInsightItem[];
  proofSignals: ProductIntakeInsightItem[];
  materialPlan: ProductIntakeInsightItem[];
  missingInputs: ProductIntakeInsightItem[];
  readiness: {
    readyCount: number;
    missingCount: number;
    label: string;
  };
}

function cleanText(value?: string | null) {
  return (value ?? "").trim().replace(/\s+/g, " ");
}

function uniqueValues(values: string[], maxCount: number) {
  return Array.from(new Set(values.map(cleanText).filter(Boolean))).slice(0, maxCount);
}

function getSource(project: FirstSliceProject, sourceType: SourceType) {
  return project.sources.find((source) => source.sourceType === sourceType);
}

function item(
  label: string,
  value: string,
  status: ProductIntakeInsightItem["status"],
): ProductIntakeInsightItem {
  return {
    label,
    value: normalizeSoftwareCustomerMaterialText(value, value),
    status,
  };
}

function buildSourceCoverage(project: FirstSliceProject) {
  const website = getSource(project, "website");
  const readme = getSource(project, "readme");
  const founderNote = getSource(project, "founder_note");
  const comparison = getSource(project, "competitor_page");
  const visualCount = project.screenshotCandidates.filter((candidate) => cleanText(candidate)).length;
  const draftCount = project.sourceImportDrafts.length;

  return [
    item(
      "产品页面",
      website?.summary ? "已整理官网或产品页信息" : "还可以补充官网、详情页或商品链接",
      website?.summary ? "ready" : "missing",
    ),
    item(
      "产品文档",
      readme?.summary ? "已整理产品介绍、brief 或说明文档" : "还可以补充产品 brief、README 或卖点文档",
      readme?.summary ? "ready" : "missing",
    ),
    item(
      "品牌补充",
      founderNote?.summary ? "已整理品牌故事或人工补充说明" : "还可以补充品牌口吻、适用边界或创始人备注",
      founderNote?.summary ? "ready" : "missing",
    ),
    item(
      "对比信息",
      comparison?.summary ? "已整理竞品或普通替代方案的对比点" : "还可以补充普通同类产品的使用差异",
      comparison?.summary ? "ready" : "missing",
    ),
    item(
      "视觉线索",
      visualCount > 0 ? `已有 ${visualCount} 条图片或画面线索` : "还可以补充产品图、使用图或截图线索",
      visualCount > 0 ? "ready" : "missing",
    ),
    item(
      "待确认资料",
      draftCount > 0 ? `还有 ${draftCount} 条资料待确认` : "当前没有待确认资料",
      draftCount > 0 ? "draft" : "ready",
    ),
  ];
}

function buildCustomerSignals(project: FirstSliceProject) {
  const audience = project.audienceProfiles[0];
  const heroClaim = project.claims[0]?.statement;
  const painPoint = audience?.painPoints[0];
  const objection = audience?.objections[0];
  const useScene = project.screenshotCandidates[0];

  return [
    item("主推人群", audience?.name || "还需要明确优先讲给哪类用户", audience?.name ? "ready" : "missing"),
    item(
      "核心需求",
      audience?.jobToBeDone || "还需要明确用户想完成的任务",
      audience?.jobToBeDone ? "ready" : "missing",
    ),
    item("首要卖点", heroClaim || "还需要补充一句最想让用户记住的卖点", heroClaim ? "ready" : "missing"),
    item("真实困扰", painPoint || "还需要补充用户为什么会在意这个产品", painPoint ? "ready" : "missing"),
    item("购买顾虑", objection || "还可以补充用户下单前会担心什么", objection ? "ready" : "missing"),
    item(
      "使用场景",
      useScene || "还可以补充通勤、户外、妆前或其他真实使用场景",
      useScene ? "ready" : "missing",
    ),
  ];
}

function buildProofSignals(project: FirstSliceProject) {
  const evidenceQuotes = uniqueValues(
    project.evidences.map((evidence) => evidence.quoteText),
    3,
  );
  const claimSummaries = uniqueValues(
    project.claims.map((claim) => claim.sourceSummary),
    2,
  );
  const comparisonNote = cleanText(project.competitorAnchors[0]?.note);
  const sourceSummaries = uniqueValues(
    project.sources.map((source) => source.summary),
    2,
  );

  return uniqueValues([...evidenceQuotes, ...claimSummaries, comparisonNote, ...sourceSummaries], 5).map(
    (value, index) => item(index === 0 ? "强支撑点" : "可用细节", value, "ready"),
  );
}

function buildMaterialPlan(project: FirstSliceProject) {
  const plans = project.assetOutputs.slice(0, 4).map((asset) =>
    item(
      asset.targetChannel || "平台素材",
      `${asset.title} - ${asset.body[0] ?? asset.cta}`,
      asset.reviewStatus === "approved" ? "ready" : "draft",
    ),
  );

  if (plans.length > 0) {
    return plans;
  }

  return [
    item("小红书图文", "先生成封面、正文、标签和收藏引导", "draft"),
    item("抖音视频", "先生成开头钩子、讲解分镜和字幕节奏", "draft"),
  ];
}

function buildMissingInputs(
  project: FirstSliceProject,
  sourceCoverage: ProductIntakeInsightItem[],
  customerSignals: ProductIntakeInsightItem[],
  proofSignals: ProductIntakeInsightItem[],
) {
  const gaps = [
    ...sourceCoverage.filter((entry) => entry.status === "missing").map((entry) => entry.value),
    ...customerSignals.filter((entry) => entry.status === "missing").map((entry) => entry.value),
  ];

  if (proofSignals.length === 0) {
    gaps.push("还建议补充成分、功能、用户反馈或真实使用细节");
  }

  const openIssueCount = project.reviewIssues.filter((issue) => issue.resolutionStatus === "open").length;

  if (openIssueCount > 0) {
    gaps.push(`还有 ${openIssueCount} 条素材审核建议可以继续处理`);
  }

  return uniqueValues(gaps, 5).map((value) => item("建议补充", value, "missing"));
}

function buildReadiness(
  sourceCoverage: ProductIntakeInsightItem[],
  customerSignals: ProductIntakeInsightItem[],
  proofSignals: ProductIntakeInsightItem[],
  missingInputs: ProductIntakeInsightItem[],
) {
  const readyCount = [...sourceCoverage, ...customerSignals, ...proofSignals].filter(
    (entry) => entry.status === "ready",
  ).length;
  const missingCount = missingInputs.length;
  const label =
    missingCount === 0
      ? "产品信息已经比较完整"
      : readyCount >= 8
        ? "可以先生成，再补强细节"
        : "建议先补齐关键产品信息";

  return {
    readyCount,
    missingCount,
    label,
  };
}

export function buildProductIntakeInsights(project: FirstSliceProject): ProductIntakeInsights {
  const sourceCoverage = buildSourceCoverage(project);
  const customerSignals = buildCustomerSignals(project);
  const proofSignals = buildProofSignals(project);
  const materialPlan = buildMaterialPlan(project);
  const missingInputs = buildMissingInputs(project, sourceCoverage, customerSignals, proofSignals);
  const readiness = buildReadiness(sourceCoverage, customerSignals, proofSignals, missingInputs);
  const topAudience = customerSignals.find((signal) => signal.label === "主推人群" && signal.status === "ready")?.value;
  const topBenefit = customerSignals.find((signal) => signal.label === "首要卖点" && signal.status === "ready")?.value;

  return {
    summaryLine:
      topAudience && topBenefit
        ? `当前会优先把「${topBenefit}」讲给「${topAudience}」。`
        : "当前已经整理出一版产品理解，可以继续补充资料让素材更准确。",
    sourceCoverage,
    customerSignals,
    proofSignals,
    materialPlan,
    missingInputs,
    readiness,
  };
}
