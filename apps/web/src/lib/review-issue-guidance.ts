import type { AssetOutput, ReviewIssueType } from "@/lib/first-slice-project";

export interface ReviewIssueGuidance {
  nextStepLabel: string;
  nextStepHref: (projectId: string) => string;
  fieldHint: string;
  noteLead: string;
  suggestedStatus: AssetOutput["reviewStatus"];
  preferredField: "cta" | "body" | "note";
}

export const assetReviewStatusLabels: Record<AssetOutput["reviewStatus"], string> = {
  pending: "待处理",
  issue: "需修正",
  approved: "已通过",
};

const reviewIssueGuidanceMap: Record<ReviewIssueType, ReviewIssueGuidance> = {
  missing_evidence: {
    nextStepLabel: "来源材料",
    nextStepHref: (projectId) => `/projects/${projectId}/sources`,
    fieldHint: "先补证据、截图或对比锚点，再决定这张资产能否放行。",
    noteLead: "当前建议先保持“需修正”，并在备注里写清还缺哪类证据。",
    suggestedStatus: "issue",
    preferredField: "note",
  },
  missing_field: {
    nextStepLabel: "真相模型",
    nextStepHref: (projectId) => `/projects/${projectId}/truth-model`,
    fieldHint: "这类问题更适合先补齐真相模型字段，而不是直接改资产文案。",
    noteLead: "当前建议先保持“需修正”，并注明缺失字段会影响哪些资产。",
    suggestedStatus: "issue",
    preferredField: "note",
  },
  claim_conflict: {
    nextStepLabel: "真相模型",
    nextStepHref: (projectId) => `/projects/${projectId}/truth-model`,
    fieldHint: "先统一 claim 口径，再回到资产页做人工覆写。",
    noteLead: "当前建议先保持“需修正”，避免两套矛盾表述同时留在资产里。",
    suggestedStatus: "issue",
    preferredField: "body",
  },
  weak_cta: {
    nextStepLabel: "真相模型",
    nextStepHref: (projectId) => `/projects/${projectId}/truth-model`,
    fieldHint: "主 CTA 更适合先在真相模型里定稿，再同步到所有资产。",
    noteLead: "当前建议先保持“需修正”，并在备注里说明 CTA 还未定稿。",
    suggestedStatus: "issue",
    preferredField: "cta",
  },
  screenshot_gap: {
    nextStepLabel: "来源材料",
    nextStepHref: (projectId) => `/projects/${projectId}/sources`,
    fieldHint: "先补截图候选或相关说明，再决定演示帖里的 UI 描述是否还能保留。",
    noteLead: "当前建议先保持“待处理”，并在备注里说明截图缺口会影响哪些表述。",
    suggestedStatus: "pending",
    preferredField: "note",
  },
  unsupported_comparison: {
    nextStepLabel: "来源材料",
    nextStepHref: (projectId) => `/projects/${projectId}/sources`,
    fieldHint: "先补对比锚点或收缩比较范围，再决定对比帖是否继续保留。",
    noteLead: "当前建议先保持“待处理”，并在正文或备注里记录当前比较边界。",
    suggestedStatus: "pending",
    preferredField: "body",
  },
};

export function getReviewIssueGuidance(issueType: ReviewIssueType) {
  return reviewIssueGuidanceMap[issueType];
}