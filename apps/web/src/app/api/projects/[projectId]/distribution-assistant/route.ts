import { buildAvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import { buildBrowserAssistedDistributionTask } from "@/lib/browser-assisted-distribution-task";
import { deriveProductTruth } from "@/lib/derived-product-truth";
import { getProject } from "@/lib/first-slice-project";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const derivedTruth = deriveProductTruth(project);
  const avatarExplainerVideo = buildAvatarExplainerVideo(project, derivedTruth);
  const task = buildBrowserAssistedDistributionTask(project, {
    avatarExplainerVideo,
  });

  return Response.json(task);
}
