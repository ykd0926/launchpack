import { updateReviewIssueDecision } from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeAction(value: unknown) {
  if (value === "resolve" || value === "reopen") {
    return value;
  }

  return null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    issueId?: unknown;
    action?: unknown;
    note?: unknown;
  };

  const issueId = normalizeString(payload.issueId);
  const action = normalizeAction(payload.action);

  if (!issueId) {
    return Response.json({ error: "问题 ID 不能为空。" }, { status: 400 });
  }

  if (!action) {
    return Response.json({ error: "审核动作不合法。" }, { status: 400 });
  }

  const project = updateReviewIssueDecision(projectId, {
    issueId,
    resolved: action === "resolve",
    note: normalizeString(payload.note),
  });

  if (!project) {
    return Response.json({ error: "项目不存在，或问题已经失效。" }, { status: 404 });
  }

  return Response.json({ project });
}