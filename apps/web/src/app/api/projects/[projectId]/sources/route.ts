import { updateProjectSources } from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function splitToList(value: unknown) {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as Record<string, unknown>;

  const project = updateProjectSources(projectId, {
    websiteUrl: normalizeString(payload.websiteUrl),
    websiteSummary: normalizeString(payload.websiteSummary),
    readmeUrl: normalizeString(payload.readmeUrl),
    readmeSummary: normalizeString(payload.readmeSummary),
    founderNote: normalizeString(payload.founderNote),
    comparisonName: normalizeString(payload.comparisonName),
    comparisonUrl: normalizeString(payload.comparisonUrl),
    comparisonSummary: normalizeString(payload.comparisonSummary),
    screenshotCandidates: splitToList(payload.screenshotCandidates),
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({ project });
}