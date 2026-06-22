import { notFound } from "next/navigation";

import { PersonalSignalResearchPanel } from "@/components/personal-signal-research-panel";
import { ProjectFrame } from "@/components/project-frame";
import { getProject } from "@/lib/first-slice-project";

export default async function ProjectSignalsPage({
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
      activeStep="signals"
      title="个人公开线索研究"
      description="围绕创始人、负责人或明确目标用户的公开专业账号做种子线索穿透，先形成可复核证据、需求信号和机会地图。"
    >
      <PersonalSignalResearchPanel project={project} />
    </ProjectFrame>
  );
}
