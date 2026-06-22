import type { AssetType, FeedbackEventType } from "./first-slice-project";

type ResultWritebackEventType = Extract<FeedbackEventType, "published" | "rejected">;

export interface FeedbackWritebackAction {
  eventType: ResultWritebackEventType;
  label: string;
  href: string | null;
  isReady: boolean;
  description: string;
}

function normalizeReturnTo(projectId: string, returnTo?: string | null) {
  if (!returnTo) {
    return null;
  }

  return returnTo.startsWith(`/projects/${projectId}/export`) ? returnTo : null;
}

function buildFeedbackWritebackHref(
  projectId: string,
  assetType: AssetType,
  eventType: ResultWritebackEventType,
  submissionReferenceId?: string | null,
  returnTo?: string | null,
) {
  const params = new URLSearchParams({
    assetType,
    eventType,
  });
  const safeSubmissionReferenceId = submissionReferenceId?.trim() || "";
  const safeReturnTo = normalizeReturnTo(projectId, returnTo);

  if (safeSubmissionReferenceId) {
    params.set("submissionReferenceId", safeSubmissionReferenceId);
  }

  if (safeReturnTo) {
    params.set("returnTo", safeReturnTo);
  }

  return `/projects/${projectId}/feedback?${params.toString()}`;
}

export function getFeedbackWritebackActions(
  projectId: string,
  assetType: AssetType,
  submissionReferenceId?: string | null,
  returnTo?: string | null,
): FeedbackWritebackAction[] {
  const safeSubmissionReferenceId = submissionReferenceId?.trim() || "";

  return [
    {
      eventType: "published",
      label: "去回写已发布",
      href: safeSubmissionReferenceId
        ? buildFeedbackWritebackHref(projectId, assetType, "published", safeSubmissionReferenceId, returnTo)
        : null,
      isReady: safeSubmissionReferenceId.length > 0,
      description:
        safeSubmissionReferenceId.length > 0
          ? "回到反馈页，把结果回写到最近一次已提交渠道记录。"
          : "需先记录一次“已提交渠道”，再回写最终结果。",
    },
    {
      eventType: "rejected",
      label: "去回写被打回",
      href: safeSubmissionReferenceId
        ? buildFeedbackWritebackHref(projectId, assetType, "rejected", safeSubmissionReferenceId, returnTo)
        : null,
      isReady: safeSubmissionReferenceId.length > 0,
      description:
        safeSubmissionReferenceId.length > 0
          ? "回到反馈页，把结果回写到最近一次已提交渠道记录。"
          : "需先记录一次“已提交渠道”，再回写最终结果。",
    },
  ];
}