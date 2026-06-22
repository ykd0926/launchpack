import { parseExternalAcknowledgementText } from "@/lib/external-result-intake";
import {
  createFeedbackEvent,
  getProject,
  type AssetType,
  type FeedbackExecutionChecklist,
  type FeedbackEvent,
} from "@/lib/first-slice-project";

export const runtime = "nodejs";

const defaultExecutionChecklist: FeedbackExecutionChecklist = {
  materialChecked: true,
  linkChecked: true,
  formatChecked: true,
  scheduleChecked: false,
};

function normalizeAssetType(value: unknown): AssetType | null {
  if (
    value === "demo_post" ||
    value === "free_asset_post" ||
    value === "comparison_post" ||
    value === "faq_page"
  ) {
    return value;
  }

  return null;
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getNowIso(value: unknown) {
  const provided = normalizeString(value);

  if (provided) {
    return provided;
  }

  return new Date().toISOString();
}

function findSubmittedEventForAcknowledgement(
  events: FeedbackEvent[],
  assetType: AssetType,
  submissionReferenceId: string,
) {
  return (
    events.find(
      (event) =>
        event.id === submissionReferenceId &&
        event.eventType === "submitted" &&
        event.assetType === assetType,
    ) ?? null
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    assetType?: unknown;
    receiptText?: unknown;
    channel?: unknown;
    acknowledgedAt?: unknown;
    submissionReferenceId?: unknown;
  };
  const assetType = normalizeAssetType(payload.assetType);
  const receiptText = normalizeString(payload.receiptText);
  const submissionReferenceId = normalizeString(payload.submissionReferenceId);

  if (!assetType) {
    return Response.json({ error: "素材类型不合法。" }, { status: 400 });
  }

  if (!receiptText) {
    return Response.json({ error: "请提供平台回执文本。" }, { status: 400 });
  }

  if (!submissionReferenceId) {
    return Response.json({ error: "需要先保存发布记录，再写回平台回执。" }, { status: 409 });
  }

  const currentProject = getProject(projectId);

  if (!currentProject) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const asset = currentProject.assetOutputs.find((item) => item.assetType === assetType);

  if (!asset) {
    return Response.json({ error: "素材不存在。" }, { status: 404 });
  }

  const submittedEvent = findSubmittedEventForAcknowledgement(
    currentProject.feedbackEvents,
    assetType,
    submissionReferenceId,
  );

  if (!submittedEvent) {
    return Response.json({ error: "需要先保存发布记录，再写回平台回执。" }, { status: 409 });
  }

  const channel = normalizeString(payload.channel) || asset.targetChannel;
  const parsed = parseExternalAcknowledgementText(receiptText, channel);

  if (!parsed) {
    return Response.json({ error: "暂时无法识别平台回执。" }, { status: 422 });
  }

  const outcomeSummary = `已识别${parsed.platformLabel}提交确认：${parsed.externalAcknowledgementLabel || parsed.note}`;
  const updatedProject = createFeedbackEvent(projectId, {
    assetType,
    eventType: "submitted",
    note: outcomeSummary,
    publishReceipt: {
      channel,
      externalUrl: parsed.externalUrl || submittedEvent.publishReceipt?.externalUrl || "",
      outcomeSummary,
      scheduledAt: "",
      submissionReferenceId,
      externalAcknowledgement: {
        receiptId: parsed.externalAcknowledgementId,
        receiptLabel: parsed.externalAcknowledgementLabel || `${parsed.platformLabel} 提交确认`,
        acknowledgedAt: getNowIso(payload.acknowledgedAt),
      },
      channelOutcome: {
        status: parsed.submissionOutcomeStatus,
        rejectionReason: "",
      },
      executionChecklist: defaultExecutionChecklist,
    },
  });

  if (!updatedProject) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json(
    {
      project: updatedProject,
      event: updatedProject.feedbackEvents[updatedProject.feedbackEvents.length - 1],
      acknowledgement: {
        platform: parsed.platform,
        platformLabel: parsed.platformLabel,
        sourceKind: parsed.sourceKind,
        confidence: parsed.confidence,
        externalAcknowledgementId: parsed.externalAcknowledgementId,
        externalAcknowledgementLabel: parsed.externalAcknowledgementLabel,
        externalUrl: parsed.externalUrl,
        submissionOutcomeStatus: parsed.submissionOutcomeStatus,
      },
    },
    { status: 201 },
  );
}
