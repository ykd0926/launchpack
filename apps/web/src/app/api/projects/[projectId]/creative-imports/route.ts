import { getProject, saveChinaCreativeAuthorizedExport } from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({
    creativeImports: project.creativeImports,
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as Record<string, unknown>;
  const rawExportText = normalizeString(payload.rawExportText);
  const sourceLabel = normalizeString(payload.sourceLabel) || "授权导出案例表";

  if (!rawExportText) {
    return Response.json({ error: "请先粘贴授权导出的案例表。" }, { status: 400 });
  }

  const project = saveChinaCreativeAuthorizedExport(projectId, {
    rawExportText,
    sourceLabel,
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({
    status: "saved",
    creativeImports: project.creativeImports,
    latestImport: project.creativeImports[0] ?? null,
  });
}
