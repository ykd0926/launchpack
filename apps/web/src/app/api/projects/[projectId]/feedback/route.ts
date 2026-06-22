import {
  createFeedbackEvent,
  type AssetType,
  type FeedbackEventType,
} from "@/lib/first-slice-project";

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

function normalizeEventType(value: unknown): FeedbackEventType | null {
  if (
    value === "edited" ||
    value === "exported" ||
    value === "submitted" ||
    value === "published" ||
    value === "rejected"
  ) {
    return value;
  }

  return null;
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeBoolean(value: unknown) {
  return value === true;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = (await request.json()) as {
    assetType?: unknown;
    eventType?: unknown;
    note?: unknown;
    publishReceipt?: unknown;
  };

  const assetType = normalizeAssetType(payload.assetType);
  const eventType = normalizeEventType(payload.eventType);

  if (!assetType) {
    return Response.json({ error: "资产类型不合法。" }, { status: 400 });
  }

  if (!eventType) {
    return Response.json({ error: "反馈事件类型不合法。" }, { status: 400 });
  }

  const publishReceiptRecord =
    payload.publishReceipt && typeof payload.publishReceipt === "object"
      ? (payload.publishReceipt as Record<string, unknown>)
      : null;
  const channelOutcomeRecord =
    publishReceiptRecord?.channelOutcome && typeof publishReceiptRecord.channelOutcome === "object"
      ? (publishReceiptRecord.channelOutcome as Record<string, unknown>)
      : null;
  const executionChecklistRecord =
    publishReceiptRecord?.executionChecklist && typeof publishReceiptRecord.executionChecklist === "object"
      ? (publishReceiptRecord.executionChecklist as Record<string, unknown>)
      : null;
  const externalAcknowledgementRecord =
    publishReceiptRecord?.externalAcknowledgement && typeof publishReceiptRecord.externalAcknowledgement === "object"
      ? (publishReceiptRecord.externalAcknowledgement as Record<string, unknown>)
      : null;

  const project = createFeedbackEvent(projectId, {
    assetType,
    eventType,
    note: normalizeString(payload.note),
    publishReceipt: publishReceiptRecord
      ? {
          channel: normalizeString(publishReceiptRecord.channel),
          externalUrl: normalizeString(publishReceiptRecord.externalUrl),
          outcomeSummary: normalizeString(publishReceiptRecord.outcomeSummary),
          scheduledAt: normalizeString(publishReceiptRecord.scheduledAt),
          submissionReferenceId: normalizeString(publishReceiptRecord.submissionReferenceId),
          externalAcknowledgement: externalAcknowledgementRecord
            ? {
                receiptId: normalizeString(externalAcknowledgementRecord.receiptId),
                receiptLabel: normalizeString(externalAcknowledgementRecord.receiptLabel),
                acknowledgedAt: normalizeString(externalAcknowledgementRecord.acknowledgedAt),
              }
            : null,
          channelOutcome: channelOutcomeRecord
            ? {
                status: normalizeString(channelOutcomeRecord.status) as
                  | "pending_review"
                  | "approved"
                  | "rejected"
                  | "published",
                rejectionReason: normalizeString(channelOutcomeRecord.rejectionReason),
              }
            : null,
          executionChecklist: executionChecklistRecord
            ? {
                materialChecked: normalizeBoolean(executionChecklistRecord.materialChecked),
                linkChecked: normalizeBoolean(executionChecklistRecord.linkChecked),
                formatChecked: normalizeBoolean(executionChecklistRecord.formatChecked),
                scheduleChecked: normalizeBoolean(executionChecklistRecord.scheduleChecked),
              }
            : null,
        }
      : null,
  });

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({ project }, { status: 201 });
}
