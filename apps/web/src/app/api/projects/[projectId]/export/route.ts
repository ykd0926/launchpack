import {
  createExportAction,
  getExportArtifact,
} from "@/lib/first-slice-project";

function normalizeFormat(value: unknown) {
  if (value === "markdown" || value === "json" || value === "copy_blocks") {
    return value;
  }

  return null;
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const requestUrl = new URL(request.url);
  const format = normalizeFormat(requestUrl.searchParams.get("format")) ?? "json";
  const artifact = getExportArtifact(projectId, format);

  if (!artifact) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return new Response(artifact.content, {
    headers: {
      "Content-Type": `${artifact.mimeType}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${artifact.fileName}"`,
    },
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    format?: unknown;
    note?: unknown;
  };
  const format = normalizeFormat(payload.format);

  if (!format) {
    return Response.json({ error: "导出格式不合法。" }, { status: 400 });
  }

  const project = createExportAction(projectId, {
    format,
    note: normalizeString(payload.note),
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const artifact = getExportArtifact(projectId, format);

  if (!artifact) {
    return Response.json({ error: "导出内容生成失败。" }, { status: 500 });
  }

  return Response.json({
    action: project.exportActions[project.exportActions.length - 1],
    artifact,
  });
}