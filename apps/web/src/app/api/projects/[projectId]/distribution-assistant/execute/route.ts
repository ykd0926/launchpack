import { buildAvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import { buildBrowserAssistedDistributionTask } from "@/lib/browser-assisted-distribution-task";
import { deriveProductTruth } from "@/lib/derived-product-truth";
import {
  createFeedbackEvent,
  getProject,
  type AssetType,
  type CreateFeedbackEventInput,
} from "@/lib/first-slice-project";

export const runtime = "nodejs";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isSubmittedPayload(value: unknown): value is CreateFeedbackEventInput {
  const payload = value as Partial<CreateFeedbackEventInput> | null;

  return !!payload && payload.eventType === "submitted" && typeof payload.assetType === "string";
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json().catch(() => ({}))) as { taskId?: unknown };
  const taskId = normalizeString(payload.taskId);
  const project = getProject(projectId);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const derivedTruth = deriveProductTruth(project);
  const avatarExplainerVideo = buildAvatarExplainerVideo(project, derivedTruth);
  const taskPackage = buildBrowserAssistedDistributionTask(project, {
    avatarExplainerVideo,
  });
  const task =
    taskPackage.tasks.find((item) => item.taskId === taskId) ??
    taskPackage.tasks.find((item) => item.mediaReadinessGate.readyForPlatformHandoff) ??
    taskPackage.tasks[0] ??
    null;

  if (!task) {
    return Response.json({ error: "当前没有可执行的分发任务。" }, { status: 404 });
  }

  if (!task.mediaReadinessGate.readyForPlatformHandoff) {
    return Response.json(
      {
        error: task.mediaReadinessGate.requirementLabel,
        taskId: task.taskId,
        mediaReadinessGate: task.mediaReadinessGate,
      },
      { status: 409 },
    );
  }

  const recordStep = task.runbook.find((step) => step.stepId === "record_submitted");
  const acknowledgementStep = task.runbook.find((step) => step.stepId === "write_acknowledgement");

  if (!recordStep || !isSubmittedPayload(recordStep.payloadTemplate)) {
    return Response.json({ error: "任务包缺少 submitted 记录步骤。" }, { status: 422 });
  }

  const submittedPayload = recordStep.payloadTemplate;
  const updatedProject = createFeedbackEvent(projectId, {
    assetType: task.assetType as AssetType,
    eventType: "submitted",
    note: submittedPayload.note,
    publishReceipt: submittedPayload.publishReceipt,
  });

  if (!updatedProject) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const event = updatedProject.feedbackEvents[updatedProject.feedbackEvents.length - 1];
  const acknowledgementPayloadTemplate = {
    ...task.acknowledgementPayloadTemplate,
    submissionReferenceId: event.id,
  };
  const nextRunbookStep = acknowledgementStep
    ? {
        ...acknowledgementStep,
        payloadTemplate: acknowledgementPayloadTemplate,
      }
    : null;

  return Response.json(
    {
      status: "handoff_ready",
      taskId: task.taskId,
      assetType: task.assetType,
      channel: task.channel,
      openUrl: task.publishUrl,
      platformFillPayload: task.platformFillPayload,
      platformAutomationPlan: task.automationPlan,
      mediaReadinessGate: task.mediaReadinessGate,
      acknowledgementEndpoint: task.acknowledgementEndpoint,
      acknowledgementPayloadTemplate,
      nextRunbookStep,
      submittedEvent: event,
      requiresExternalConfirmation: true,
      storesCredentials: false,
    },
    { status: 201 },
  );
}
