import { notFound } from "next/navigation";

import { ProjectFrame } from "@/components/project-frame";
import { SourceEditor } from "@/components/source-editor";
import { getProject } from "@/lib/first-slice-project";

export default async function SourcesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  return (
    <ProjectFrame
      projectId={project.id}
      activeStep="sources"
      title="产品资料确认"
      description="先确认 AI 已读取的产品资料，再开始生成小红书图文和抖音讲解视频素材包。"
    >
      <SourceEditor project={project} />
    </ProjectFrame>
  );
}
