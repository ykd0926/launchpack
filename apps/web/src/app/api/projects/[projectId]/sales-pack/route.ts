import {
  exportFirstCustomerSalesPackArtifact,
  type FirstCustomerSalesPackExportFormat,
} from "@/lib/first-customer-sales-pack";
import { getProject } from "@/lib/first-slice-project";

function normalizeFormat(value: unknown): FirstCustomerSalesPackExportFormat | null {
  if (value === "markdown" || value === "json") {
    return value;
  }

  return null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const requestUrl = new URL(request.url);
  const format = normalizeFormat(requestUrl.searchParams.get("format")) ?? "json";
  const artifact = exportFirstCustomerSalesPackArtifact(project, format);

  return new Response(artifact.content, {
    headers: {
      "Content-Type": `${artifact.mimeType}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${artifact.fileName}"`,
    },
  });
}
