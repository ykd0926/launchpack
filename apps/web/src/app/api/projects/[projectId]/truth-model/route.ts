import {
  type ClaimStatus,
  type TruthModelStatus,
  updateProjectTruthModel,
} from "@/lib/first-slice-project";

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

function normalizeClaimStatus(value: unknown): ClaimStatus {
  if (value === "draft" || value === "weak" || value === "reviewed" || value === "approved") {
    return value;
  }

  return "draft";
}

function normalizeTruthModelStatus(value: unknown): TruthModelStatus {
  if (value === "draft" || value === "reviewed" || value === "approved") {
    return value;
  }

  return "draft";
}

function normalizeConfidenceScore(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(parsed)) {
    return 0.5;
  }

  return Math.min(1, Math.max(0, parsed));
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    primaryCta?: unknown;
    truthModelStatus?: unknown;
    audienceName?: unknown;
    jobToBeDone?: unknown;
    painPoints?: unknown;
    objections?: unknown;
    screenshotCandidates?: unknown;
    comparisonName?: unknown;
    comparisonNote?: unknown;
    claims?: Array<{
      id?: unknown;
      statement?: unknown;
      claimStatus?: unknown;
      confidenceScore?: unknown;
    }>;
  };

  const project = updateProjectTruthModel(projectId, {
    primaryCta: normalizeString(payload.primaryCta),
    truthModelStatus: normalizeTruthModelStatus(payload.truthModelStatus),
    audienceName: normalizeString(payload.audienceName),
    jobToBeDone: normalizeString(payload.jobToBeDone),
    painPoints: splitToList(payload.painPoints),
    objections: splitToList(payload.objections),
    screenshotCandidates: splitToList(payload.screenshotCandidates),
    comparisonName: normalizeString(payload.comparisonName),
    comparisonNote: normalizeString(payload.comparisonNote),
    claims: (payload.claims || []).map((claim, index) => ({
      id: normalizeString(claim.id) || `${projectId}_claim_${index + 1}`,
      statement: normalizeString(claim.statement),
      claimStatus: normalizeClaimStatus(claim.claimStatus),
      confidenceScore: normalizeConfidenceScore(claim.confidenceScore),
    })),
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({ project });
}