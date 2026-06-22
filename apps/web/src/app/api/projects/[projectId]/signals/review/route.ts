import type { AccountReviewStatus } from "@/lib/personal-signal-research";

import { updatePersonalSignalAccountReview } from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeReviewStatus(value: unknown): AccountReviewStatus {
  if (value === "confirmed" || value === "rejected" || value === "needs_review") {
    return value;
  }

  return "needs_review";
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as Record<string, unknown>;
  const result = updatePersonalSignalAccountReview(projectId, {
    runId: normalizeString(payload.runId),
    accountCandidateId: normalizeString(payload.accountCandidateId),
    reviewStatus: normalizeReviewStatus(payload.reviewStatus),
  });

  if (!result) {
    return Response.json({ error: "研究记录不存在。" }, { status: 404 });
  }

  return Response.json({
    status: "updated",
    project: result.project,
    run: result.run,
  });
}
