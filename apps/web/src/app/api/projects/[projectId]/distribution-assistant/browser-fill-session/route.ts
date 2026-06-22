import { buildAvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import { buildBrowserAssistedDistributionTask } from "@/lib/browser-assisted-distribution-task";
import { buildBrowserCommandRunnerSession } from "@/lib/browser-command-runner-session";
import {
  buildBrowserExecutionDryRunReport,
  buildBrowserExecutionManifest,
  buildBrowserExecutionRunnerBundle,
  buildBrowserExecutorPlan,
} from "@/lib/browser-execution-manifest";
import { deriveProductTruth } from "@/lib/derived-product-truth";
import { getProject, type FeedbackEvent } from "@/lib/first-slice-project";

export const runtime = "nodejs";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function findSubmittedEventForTask(
  feedbackEvents: FeedbackEvent[],
  task: ReturnType<typeof buildBrowserAssistedDistributionTask>["tasks"][number],
) {
  return [...feedbackEvents]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .find(
      (event) =>
        event.eventType === "submitted" &&
        event.assetType === task.assetType &&
        event.publishReceipt?.channel === task.channel &&
        !!event.publishReceipt,
    );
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

  if (!task.mediaReadinessGate.readyForPlatformHandoff || !task.automationPlan.readyForAutoFill) {
    return Response.json(
      {
        error: task.automationPlan.blockedReason ?? task.mediaReadinessGate.requirementLabel,
        taskId: task.taskId,
        mediaReadinessGate: task.mediaReadinessGate,
        platformAutomationPlan: task.automationPlan,
      },
      { status: 409 },
    );
  }

  const submittedEvent = findSubmittedEventForTask(project.feedbackEvents, task);

  if (!submittedEvent) {
    return Response.json(
      {
        error: "请先记录 submitted 分发任务，再生成浏览器填充会话。",
        taskId: task.taskId,
        requiresSubmittedEvent: true,
        executeEndpoint: task.executeEndpoint,
      },
      { status: 409 },
    );
  }

  const browserExecutorPlan = buildBrowserExecutorPlan(task, submittedEvent);
  const browserExecutionManifest = buildBrowserExecutionManifest(task, submittedEvent, browserExecutorPlan);
  const browserExecutionDryRunReport = buildBrowserExecutionDryRunReport(browserExecutionManifest);
  const browserExecutionRunnerBundle = buildBrowserExecutionRunnerBundle(
    browserExecutionManifest,
    browserExecutionDryRunReport,
  );
  const browserCommandRunnerSession = buildBrowserCommandRunnerSession(browserExecutionRunnerBundle);

  return Response.json({
    status: "browser_fill_ready",
    taskId: task.taskId,
    submittedEventId: submittedEvent.id,
    requiresSubmittedEvent: true,
    publishReceipt: submittedEvent.publishReceipt,
    platformFillPayload: task.platformFillPayload,
    platformAutomationPlan: task.automationPlan,
    browserExecutorPlan,
    browserExecutionManifest,
    browserExecutionDryRunReport,
    browserExecutionRunnerBundle,
    browserCommandRunnerSession,
    acknowledgementEndpoint: task.acknowledgementEndpoint,
    willClickExternalSubmit: false,
    requiresExternalConfirmation: true,
    storesCredentials: false,
  });
}
