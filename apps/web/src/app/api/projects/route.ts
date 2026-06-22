import { createProject, listProjects, type CreateProjectInput } from "@/lib/first-slice-project";

function splitToList(value: unknown) {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function toCreateProjectInput(payload: Record<string, unknown>): CreateProjectInput {
  return {
    name: normalizeString(payload.name),
    tagline: normalizeString(payload.tagline),
    primaryCta: normalizeString(payload.primaryCta),
    channels: splitToList(payload.channels),
    audienceName: normalizeString(payload.audienceName),
    coreJob: normalizeString(payload.coreJob),
    painPoints: splitToList(payload.painPoints),
    objections: splitToList(payload.objections),
    websiteSummary: normalizeString(payload.websiteSummary),
    readmeSummary: normalizeString(payload.readmeSummary),
    founderNote: normalizeString(payload.founderNote),
    comparisonName: normalizeString(payload.comparisonName),
    comparisonSummary: normalizeString(payload.comparisonSummary),
    screenshotCandidate: normalizeString(payload.screenshotCandidate),
    manualClaims: splitToList(payload.manualClaims),
  };
}

function validateInput(input: CreateProjectInput) {
  if (!input.name) {
    return "项目名称不能为空。";
  }

  if (!input.tagline) {
    return "一句话定位不能为空。";
  }

  if (!input.primaryCta) {
    return "主 CTA 不能为空。";
  }

  if (!input.websiteSummary && !input.readmeSummary && !input.founderNote) {
    return "官网摘要、README 摘要和创始人备注里至少要有一项。";
  }

  return null;
}

export async function GET() {
  const projects = listProjects().map((project) => ({
    id: project.id,
    name: project.name,
    tagline: project.tagline,
    truthModelStatus: project.truthModelStatus,
    channels: project.channels,
    sourceCount: project.sources.length,
  }));

  return Response.json({ projects });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Record<string, unknown>;
  const input = toCreateProjectInput(payload);
  const validationError = validateInput(input);

  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  const project = createProject(input);

  return Response.json({ project }, { status: 201 });
}