import { updateAssetAdjustment } from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeReviewStatus(value: unknown) {
  if (value === "pending" || value === "issue" || value === "approved") {
    return value;
  }

  return null;
}

function normalizeBody(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    assetId?: unknown;
    reviewStatus?: unknown;
    title?: unknown;
    body?: unknown;
    cta?: unknown;
    note?: unknown;
    reset?: unknown;
    focusedIssueId?: unknown;
  };

  const assetId = normalizeString(payload.assetId);
  const reviewStatus = normalizeReviewStatus(payload.reviewStatus);
  const reset = payload.reset === true;

  if (!assetId) {
    return Response.json({ error: "资产 ID 不能为空。" }, { status: 400 });
  }

  if (!reset && !reviewStatus) {
    return Response.json({ error: "资产状态不合法。" }, { status: 400 });
  }

  const project = updateAssetAdjustment(projectId, {
    assetId,
    reviewStatus: reviewStatus ?? "pending",
    title: normalizeString(payload.title),
    body: normalizeBody(payload.body),
    cta: normalizeString(payload.cta),
    note: normalizeString(payload.note),
    reset,
    focusedIssueId: normalizeString(payload.focusedIssueId) || undefined,
  });

  if (!project) {
    return Response.json({ error: "项目不存在，或资产已经失效。" }, { status: 404 });
  }

  return Response.json({ project });
}