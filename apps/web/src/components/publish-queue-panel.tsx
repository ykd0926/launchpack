"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getChannelDraftAction } from "@/lib/channel-draft-action";
import { writeClientClipboardText } from "@/lib/client-clipboard";
import { getFeedbackWritebackActions } from "@/lib/feedback-writeback-action";
import type {
  AssetOutput,
  FeedbackChannelOutcomeStatus,
  FeedbackEvent,
  FeedbackExternalAcknowledgement,
  FeedbackExecutionChecklist,
  FeedbackEventType,
} from "@/lib/first-slice-project";

interface PublishQueuePanelProps {
  projectId: string;
  assets: Array<Pick<AssetOutput, "id" | "assetType" | "targetChannel" | "title" | "body" | "cta" | "reviewStatus">>;
  feedbackEvents: FeedbackEvent[];
  hasExportHistory: boolean;
  latestExportAt: string | null;
  finalEligible: boolean;
}

type QueueState = "not_ready" | "ready" | "queued" | "published" | "rejected" | "needs_reexport";

interface QueueStateDescriptor {
  state: QueueState;
  label: string;
  tone: string;
  detail: string;
}

interface ExecutionHistorySummary {
  queueCount: number;
  submittedCount: number;
  publishedCount: number;
  rejectedCount: number;
  currentAttemptNumber: number;
  hasPendingAttempt: boolean;
  latestQueueEvent: FeedbackEvent | null;
  latestSubmissionEvent: FeedbackEvent | null;
  latestOutcomeEvent: FeedbackEvent | null;
  recentEvents: FeedbackEvent[];
}

const actionLabels: Record<FeedbackEventType, string> = {
  edited: "记录已编辑",
  exported: "加入分发执行",
  submitted: "记录已提交渠道",
  published: "记录已发布",
  rejected: "记录被打回",
};

const assetTypeLabels: Record<AssetOutput["assetType"], string> = {
  demo_post: "演示帖",
  free_asset_post: "免费资产帖",
  comparison_post: "对比帖",
  faq_page: "常见问题页",
};

const eventTypeLabels: Record<FeedbackEventType, string> = {
  edited: "已编辑",
  exported: "已导出",
  submitted: "已提交渠道",
  published: "已发布",
  rejected: "已驳回",
};

const channelOutcomeStatusLabels: Record<FeedbackChannelOutcomeStatus, string> = {
  pending_review: "审核中",
  approved: "审核通过",
  rejected: "审核拒绝",
  published: "已发布",
};

const reviewStatusLabels: Record<AssetOutput["reviewStatus"], string> = {
  pending: "待处理",
  issue: "需修正",
  approved: "已通过",
};

const executionChecklistLabels: Record<keyof FeedbackExecutionChecklist, string> = {
  materialChecked: "素材已核对",
  linkChecked: "链接已替换",
  formatChecked: "渠道格式已确认",
  scheduleChecked: "发布时间已确认",
};

const executionChecklistKeys: Array<keyof FeedbackExecutionChecklist> = [
  "materialChecked",
  "linkChecked",
  "formatChecked",
  "scheduleChecked",
];

const emptyExecutionChecklist: FeedbackExecutionChecklist = {
  materialChecked: false,
  linkChecked: false,
  formatChecked: false,
  scheduleChecked: false,
};

function formatEventTime(value: string) {
  return value.slice(0, 16).replace("T", " ");
}

function getEventTone(eventType: FeedbackEventType) {
  switch (eventType) {
    case "submitted":
      return "bg-[var(--signal)]/12 text-[var(--signal)]";
    case "published":
      return "bg-[var(--success)]/10 text-[var(--success)]";
    case "rejected":
      return "bg-[var(--danger)]/10 text-[var(--danger)]";
    case "edited":
      return "bg-[var(--warning)]/10 text-[var(--warning)]";
    case "exported":
      return "bg-[var(--accent)]/10 text-[var(--accent)]";
  }
}

function getExecutionChecklistCompletion(checklist?: FeedbackExecutionChecklist | null) {
  const totalCount = executionChecklistKeys.length;
  const completedCount = executionChecklistKeys.filter((key) => checklist?.[key]).length;

  return {
    completedCount,
    totalCount,
  };
}

function getCheckedExecutionChecklistLabels(checklist?: FeedbackExecutionChecklist | null) {
  return executionChecklistKeys
    .filter((key) => checklist?.[key])
    .map((key) => executionChecklistLabels[key]);
}

function formatChannelOutcomeStatus(status?: FeedbackChannelOutcomeStatus | null) {
  return status ? channelOutcomeStatusLabels[status] : "";
}

function formatExternalAcknowledgement(acknowledgement?: FeedbackExternalAcknowledgement | null) {
  if (!acknowledgement) {
    return "";
  }

  return [
    acknowledgement.receiptLabel,
    acknowledgement.receiptId,
    acknowledgement.acknowledgedAt ? `确认于 ${acknowledgement.acknowledgedAt}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

function formatScheduleLabel(value: string) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16).replace("T", " ");
}

function getSubmissionReferenceEvent(events: FeedbackEvent[], submissionReferenceId?: string | null) {
  if (!submissionReferenceId) {
    return null;
  }

  return events.find((event) => event.id === submissionReferenceId && event.eventType === "submitted") ?? null;
}

function buildChannelReceiptSyncHref(projectId: string, assetType: AssetOutput["assetType"], submissionReferenceId: string) {
  const params = new URLSearchParams({
    assetType,
    eventType: "published",
    intake: "externalResult",
    submissionReferenceId,
    returnTo: `/projects/${projectId}/export`,
  });

  return `/projects/${projectId}/feedback?${params.toString()}`;
}

function isPastSchedule(value: string) {
  if (!value) {
    return false;
  }

  const scheduledAt = Date.parse(value);

  if (Number.isNaN(scheduledAt)) {
    return false;
  }

  return scheduledAt <= Date.now();
}

function buildExecutionHistory(events: FeedbackEvent[]): ExecutionHistorySummary {
  const queueEvents = events.filter((event) => event.eventType === "exported");
  const submittedEvents = events.filter((event) => event.eventType === "submitted");
  const publishedEvents = events.filter((event) => event.eventType === "published");
  const rejectedEvents = events.filter((event) => event.eventType === "rejected");
  const latestQueueEvent = queueEvents[0] ?? null;
  const latestSubmissionEvent = submittedEvents[0] ?? null;
  const latestOutcomeEvent =
    events.find((event) => event.eventType === "published" || event.eventType === "rejected") ?? null;
  const latestInFlightEvent =
    events.find((event) => event.eventType === "submitted" || event.eventType === "exported") ?? null;
  const hasPendingAttempt =
    latestInFlightEvent !== null &&
    (latestOutcomeEvent === null || Date.parse(latestInFlightEvent.createdAt) > Date.parse(latestOutcomeEvent.createdAt));

  return {
    queueCount: queueEvents.length,
    submittedCount: submittedEvents.length,
    publishedCount: publishedEvents.length,
    rejectedCount: rejectedEvents.length,
    currentAttemptNumber: queueEvents.length,
    hasPendingAttempt,
    latestQueueEvent,
    latestSubmissionEvent,
    latestOutcomeEvent,
    recentEvents: events.slice(0, 4),
  };
}

function getQueueStateDescriptor(
  latestEvent: FeedbackEvent | undefined,
  hasExportHistory: boolean,
): QueueStateDescriptor {
  if (!hasExportHistory) {
    return {
      state: "not_ready",
      label: "未进入队列",
      tone: "bg-[var(--paper)] text-[var(--ink-soft)]",
      detail: "先记录一次导出，再把对象推进真实的平台分发执行。",
    };
  }

  if (!latestEvent) {
    return {
      state: "ready",
      label: "待排队",
      tone: "bg-[var(--accent)]/10 text-[var(--accent)]",
      detail: "当前已有导出记录，但这张对象还没有写入单独的发布回执。",
    };
  }

  switch (latestEvent.eventType) {
    case "published":
      return {
        state: "published",
        label: "已发布",
        tone: "bg-[var(--success)]/10 text-[var(--success)]",
        detail: "这张对象已经记录为对外发布，下一步看回执与效果反馈。",
      };
    case "rejected":
      return {
        state: "rejected",
        label: "已打回",
        tone: "bg-[var(--danger)]/10 text-[var(--danger)]",
        detail: latestEvent.publishReceipt?.channelOutcome?.rejectionReason
          ? `这张对象最近一次渠道结果是被打回，原因是：${latestEvent.publishReceipt.channelOutcome.rejectionReason}`
          : "这张对象最近一次渠道结果是被打回，需要改写后再重新分发。",
      };
    case "edited":
      return {
        state: "needs_reexport",
        label: "已改稿",
        tone: "bg-[var(--warning)]/10 text-[var(--warning)]",
        detail: "最近一次记录是改稿，通常需要重新导出或重新提交后再发布。",
      };
    case "submitted":
      const checklistProgress = getExecutionChecklistCompletion(
        latestEvent.publishReceipt?.executionChecklist,
      );
      const outcomeStatus = latestEvent.publishReceipt?.channelOutcome?.status || "pending_review";

      return {
        state: "queued",
        label: outcomeStatus === "approved" ? "审核通过" : "已提交渠道",
        tone:
          outcomeStatus === "approved"
            ? "bg-[var(--success)]/10 text-[var(--success)]"
            : "bg-[var(--signal)]/12 text-[var(--signal)]",
        detail:
          outcomeStatus === "approved"
            ? `这张对象已经通过渠道审核，等待最终发布；提交前核对已完成 ${checklistProgress.completedCount}/${checklistProgress.totalCount} 项。`
            : `这张对象已经真正提交到渠道侧，当前正在等待审核结果、实际发布结果或渠道打回；提交前核对已完成 ${checklistProgress.completedCount}/${checklistProgress.totalCount} 项。`,
      };
    case "exported":
      if (latestEvent.publishReceipt?.scheduledAt) {
        return {
          state: "queued",
          label: isPastSchedule(latestEvent.publishReceipt.scheduledAt) ? "待执行" : "已排期",
          tone: isPastSchedule(latestEvent.publishReceipt.scheduledAt)
            ? "bg-[var(--warning)]/10 text-[var(--warning)]"
            : "bg-[var(--accent)]/10 text-[var(--accent)]",
          detail: isPastSchedule(latestEvent.publishReceipt.scheduledAt)
            ? `这张对象计划在 ${formatScheduleLabel(latestEvent.publishReceipt.scheduledAt)} 发往真实渠道，但还没补“已发布 / 已打回”回执。`
            : `这张对象已经排到 ${formatScheduleLabel(latestEvent.publishReceipt.scheduledAt)}，等待真实渠道动作或人工外发。`,
        };
      }

      return {
        state: "queued",
        label: "待补排期",
        tone: "bg-[var(--accent)]/10 text-[var(--accent)]",
        detail: "这张对象已经进入分发执行，但还没有明确发送时间。",
      };
  }
}

function buildDefaultNote(
  asset: Pick<AssetOutput, "assetType" | "targetChannel">,
  eventType: FeedbackEventType,
  scheduledAt: string,
) {
  const assetLabel = assetTypeLabels[asset.assetType];

  switch (eventType) {
    case "exported":
      return scheduledAt
        ? `已把${assetLabel}排入 ${asset.targetChannel} 分发执行，计划在 ${formatScheduleLabel(scheduledAt)} 外发。`
        : `已把${assetLabel}排入 ${asset.targetChannel} 分发执行，等待真实外发。`;
    case "submitted":
      return `已把${assetLabel}提交到 ${asset.targetChannel} 渠道侧，等待审核或实际发布结果。`;
    case "published":
      return `已在 ${asset.targetChannel} 发布${assetLabel}，下一步继续观察点击、注册和评论回执。`;
    case "rejected":
      return `${asset.targetChannel} 上的${assetLabel}被打回，需调整后再重新进入分发执行。`;
    case "edited":
      return `已对${assetLabel}做改稿，准备重新导出或重新进入分发执行。`;
  }
}

export function PublishQueuePanel({
  projectId,
  assets,
  feedbackEvents,
  hasExportHistory,
  latestExportAt,
  finalEligible,
}: PublishQueuePanelProps) {
  const router = useRouter();
  const [notesByAssetId, setNotesByAssetId] = useState<Record<string, string>>({});
  const [receiptUrlsByAssetId, setReceiptUrlsByAssetId] = useState<Record<string, string>>({});
  const [scheduledAtByAssetId, setScheduledAtByAssetId] = useState<Record<string, string>>({});
  const [externalAcknowledgementIdsByAssetId, setExternalAcknowledgementIdsByAssetId] = useState<Record<string, string>>({});
  const [externalAcknowledgementLabelsByAssetId, setExternalAcknowledgementLabelsByAssetId] = useState<Record<string, string>>({});
  const [submissionOutcomeStatusByAssetId, setSubmissionOutcomeStatusByAssetId] = useState<
    Record<string, Extract<FeedbackChannelOutcomeStatus, "pending_review" | "approved">>
  >({});
  const [rejectionReasonByAssetId, setRejectionReasonByAssetId] = useState<Record<string, string>>({});
  const [executionChecklistByAssetId, setExecutionChecklistByAssetId] = useState<
    Record<string, FeedbackExecutionChecklist>
  >({});
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);
  const [messagesByAssetId, setMessagesByAssetId] = useState<
    Record<string, { tone: "success" | "error"; text: string }>
  >({});

  const feedbackHistoryByAssetType = useMemo(() => {
    const orderedEvents = [...feedbackEvents].sort(
      (left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt),
    );
    const eventMap = new Map<AssetOutput["assetType"], FeedbackEvent[]>();

    for (const event of orderedEvents) {
      const currentEvents = eventMap.get(event.assetType) ?? [];
      currentEvents.push(event);
      eventMap.set(event.assetType, currentEvents);
    }

    return eventMap;
  }, [feedbackEvents]);

  const latestFeedbackByAssetType = useMemo(() => {
    const eventMap = new Map<AssetOutput["assetType"], FeedbackEvent>();

    for (const [assetType, events] of feedbackHistoryByAssetType) {
      const latestEvent = events[0];

      if (latestEvent) {
        eventMap.set(assetType, latestEvent);
      }
    }

    return eventMap;
  }, [feedbackHistoryByAssetType]);

  const summary = useMemo(() => {
    return assets.reduce(
      (accumulator, asset) => {
        const descriptor = getQueueStateDescriptor(
          latestFeedbackByAssetType.get(asset.assetType),
          hasExportHistory,
        );

        if (descriptor.state === "published") {
          accumulator.published += 1;
        } else if (descriptor.state === "rejected") {
          accumulator.rejected += 1;
        } else if (latestFeedbackByAssetType.get(asset.assetType)?.eventType === "submitted") {
          accumulator.submitted += 1;
        } else if (descriptor.state === "queued") {
          if (latestFeedbackByAssetType.get(asset.assetType)?.publishReceipt?.scheduledAt) {
            accumulator.queued += 1;
          } else {
            accumulator.pending += 1;
          }
        } else if (descriptor.state !== "not_ready") {
          accumulator.pending += 1;
        }

        return accumulator;
      },
      { published: 0, submitted: 0, rejected: 0, queued: 0, pending: 0 },
    );
  }, [assets, hasExportHistory, latestFeedbackByAssetType]);

  async function copyChannelDraft(
    asset: Pick<AssetOutput, "id" | "assetType" | "targetChannel" | "title" | "body" | "cta">,
  ) {
    const draftAction = getChannelDraftAction(asset);

    try {
      await writeClientClipboardText(draftAction.draftText);
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "success",
          text: `${assetTypeLabels[asset.assetType]}的渠道文案已复制，可直接粘贴到 ${asset.targetChannel}。`,
        },
      }));
    } catch (error) {
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "error",
          text: error instanceof Error ? error.message : "自动复制渠道文案失败。",
        },
      }));
    }
  }

  async function copyChannelDraftSilently(
    asset: Pick<AssetOutput, "title" | "body" | "cta" | "targetChannel">,
  ) {
    const draftAction = getChannelDraftAction(asset);
    await writeClientClipboardText(draftAction.draftText);
  }

  async function writeQueueEvent(
    asset: Pick<AssetOutput, "id" | "assetType" | "targetChannel">,
    eventType: FeedbackEventType,
  ) {
    const assetEvents = feedbackHistoryByAssetType.get(asset.assetType) ?? [];
    const latestSubmissionReferenceId = assetEvents.find((event) => event.eventType === "submitted")?.id ?? "";

    if ((eventType === "published" || eventType === "rejected") && !latestSubmissionReferenceId) {
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "error",
          text: `请先为${assetTypeLabels[asset.assetType]}记录一次“已提交渠道”，再写最终结果。`,
        },
      }));
      return false;
    }

    const scheduledAt = eventType === "exported" ? scheduledAtByAssetId[asset.id] ?? "" : "";
    const externalAcknowledgementId = externalAcknowledgementIdsByAssetId[asset.id]?.trim() || "";
    const externalAcknowledgementLabel =
      externalAcknowledgementLabelsByAssetId[asset.id]?.trim() ||
      (externalAcknowledgementId ? `${asset.targetChannel} 提交确认` : "");
    const executionChecklist =
      eventType === "submitted"
        ? executionChecklistByAssetId[asset.id] ?? emptyExecutionChecklist
        : null;
    const channelOutcome =
      eventType === "submitted"
        ? {
            status: submissionOutcomeStatusByAssetId[asset.id] ?? "pending_review",
            rejectionReason: "",
          }
        : eventType === "published"
          ? {
              status: "published" as const,
              rejectionReason: "",
            }
          : eventType === "rejected"
            ? {
                status: "rejected" as const,
                rejectionReason: rejectionReasonByAssetId[asset.id]?.trim() || "",
              }
            : null;
    const note = notesByAssetId[asset.id]?.trim() || buildDefaultNote(asset, eventType, scheduledAt);
    const requestKey = `${asset.id}:${eventType}`;

    setSubmittingKey(requestKey);
    setMessagesByAssetId((current) => {
      const next = { ...current };
      delete next[asset.id];
      return next;
    });

    try {
      const response = await fetch(`/api/projects/${projectId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assetType: asset.assetType,
          eventType,
          note,
          publishReceipt: {
            channel: asset.targetChannel,
            externalUrl: receiptUrlsByAssetId[asset.id] ?? "",
            outcomeSummary: note,
            scheduledAt,
            submissionReferenceId:
              eventType === "published" || eventType === "rejected" ? latestSubmissionReferenceId : "",
            externalAcknowledgement:
              eventType === "submitted"
                ? {
                    receiptId: externalAcknowledgementId,
                    receiptLabel: externalAcknowledgementLabel,
                    acknowledgedAt:
                      externalAcknowledgementId || externalAcknowledgementLabel
                        ? new Date().toISOString()
                        : "",
                  }
                : null,
            channelOutcome,
            executionChecklist,
          },
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "写入发布回执失败。");
      }

      setNotesByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setReceiptUrlsByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setScheduledAtByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setExternalAcknowledgementIdsByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setExternalAcknowledgementLabelsByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setSubmissionOutcomeStatusByAssetId((current) => ({
        ...current,
        [asset.id]: "pending_review",
      }));
      setRejectionReasonByAssetId((current) => ({
        ...current,
        [asset.id]: "",
      }));
      setExecutionChecklistByAssetId((current) => ({
        ...current,
        [asset.id]: emptyExecutionChecklist,
      }));
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "success",
          text: `${assetTypeLabels[asset.assetType]}的${eventTypeLabels[eventType]}回执已写入。`,
        },
      }));
      router.refresh();
      return true;
    } catch (error) {
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "error",
          text: error instanceof Error ? error.message : "写入发布回执失败。",
        },
      }));
      return false;
    } finally {
      setSubmittingKey(null);
    }
  }

  async function triggerDraftAndRecordSubmission(
    asset: Pick<AssetOutput, "id" | "assetType" | "targetChannel" | "title" | "body" | "cta">,
  ) {
    const draftAction = getChannelDraftAction(asset);
    const didWrite = await writeQueueEvent(asset, "submitted");

    if (!didWrite) {
      return;
    }

    try {
      if (draftAction.openUrl) {
        window.open(draftAction.openUrl, "_blank", "noopener,noreferrer");
        setMessagesByAssetId((current) => ({
          ...current,
          [asset.id]: {
            tone: "success",
            text: `${assetTypeLabels[asset.assetType]}已记录为“已提交渠道”，并打开了 ${asset.targetChannel} 草稿页。`,
          },
        }));
        return;
      }

      await copyChannelDraftSilently(asset);
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "success",
          text: `${assetTypeLabels[asset.assetType]}已记录为“已提交渠道”，并复制了渠道文案。`,
        },
      }));
    } catch (error) {
      setMessagesByAssetId((current) => ({
        ...current,
        [asset.id]: {
          tone: "error",
          text: error instanceof Error ? error.message : "渠道草稿动作执行失败。",
        },
      }));
    }
  }

  return (
    <section className="panel rounded-[28px] border p-6 sm:p-7">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">分发执行</p>
          <h2 className="mt-2 text-2xl font-semibold">导出之后，每个素材对象都要进入真实平台动作</h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
          这里先用最小执行层承接平台素材包：记录对象是否已经排期、是否真正提交、以及是否被渠道打回。
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <article className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">已发布</p>
          <p className="mt-2 text-3xl font-semibold">{summary.published}</p>
        </article>
        <article className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">已提交渠道</p>
          <p className="mt-2 text-3xl font-semibold">{summary.submitted}</p>
        </article>
        <article className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">已排期</p>
          <p className="mt-2 text-3xl font-semibold">{summary.queued}</p>
        </article>
        <article className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">待补动作</p>
          <p className="mt-2 text-3xl font-semibold">{summary.pending}</p>
        </article>
        <article className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">已打回</p>
          <p className="mt-2 text-3xl font-semibold">{summary.rejected}</p>
        </article>
      </div>

      <div
        className={`mt-5 rounded-[18px] border px-4 py-4 text-sm leading-7 ${
          finalEligible
            ? "border-[var(--success)]/18 bg-[var(--success)]/8 text-[var(--ink-soft)]"
            : "border-[var(--warning)]/18 bg-[var(--warning)]/7 text-[var(--ink-soft)]"
        }`}
      >
        <p className={`font-semibold ${finalEligible ? "text-[var(--success)]" : "text-[var(--warning)]"}`}>
          {hasExportHistory
            ? finalEligible
              ? "当前已经具备把分发包真正推进到渠道执行层的条件。"
              : "当前仍是草稿或待复核状态，分发执行更适合作为内部排程，而不是直接对外发。"
            : "先记录一次导出，分发执行才会开始承接这些素材对象。"}
        </p>
        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
          {latestExportAt
            ? `最近一次导出时间：${latestExportAt.slice(0, 16).replace("T", " ")}。`
            : "当前还没有导出记录。"}
        </p>
      </div>

      <div className="mt-5 grid gap-4">
        {assets.map((asset) => {
          const assetEvents = feedbackHistoryByAssetType.get(asset.assetType) ?? [];
          const latestEvent = latestFeedbackByAssetType.get(asset.assetType);
          const executionHistory = buildExecutionHistory(
            assetEvents,
          );
          const draftAction = getChannelDraftAction(asset);
          const latestSubmissionReferenceId = executionHistory.latestSubmissionEvent?.id ?? null;
          const writebackActions = getFeedbackWritebackActions(
            projectId,
            asset.assetType,
            latestSubmissionReferenceId,
            `/projects/${projectId}/export`,
          );
          const canWriteOutcome = writebackActions.every((action) => action.isReady);
          const latestSubmissionReferenceEvent = getSubmissionReferenceEvent(
            assetEvents,
            latestEvent?.publishReceipt?.submissionReferenceId,
          );
          const latestChecklistProgress = getExecutionChecklistCompletion(
            latestEvent?.publishReceipt?.executionChecklist,
          );
          const checkedChecklistLabels = getCheckedExecutionChecklistLabels(
            latestEvent?.publishReceipt?.executionChecklist,
          );
          const latestChannelOutcomeLabel = formatChannelOutcomeStatus(
            latestEvent?.publishReceipt?.channelOutcome?.status || null,
          );
          const descriptor = getQueueStateDescriptor(latestEvent, hasExportHistory);
          const message = messagesByAssetId[asset.id];

          return (
            <article
              key={asset.id}
              className="rounded-[20px] border border-[var(--border)] bg-white/85 p-5"
            >
              <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    {asset.targetChannel} · {assetTypeLabels[asset.assetType]}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{asset.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-[10px] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${descriptor.tone}`}>
                    {descriptor.label}
                  </span>
                  <span className="rounded-[10px] bg-[var(--paper)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                    审核状态 {reviewStatusLabels[asset.reviewStatus]}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-3">
                  <div className="rounded-[16px] border border-[var(--border)] bg-[var(--paper)] px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                    <p className="font-semibold text-[var(--ink)]">当前队列状态</p>
                    <p className="mt-2">{descriptor.detail}</p>
                    {asset.reviewStatus !== "approved" ? (
                      <p className="mt-2 text-xs leading-6 text-[var(--warning)]">
                        当前审核状态还不是“已通过”，更适合作为内部排程或待复核对象，而不是立即对外发。
                      </p>
                    ) : null}
                  </div>

                  {latestEvent ? (
                    <div className="rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">最近一次回执</p>
                      <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                        {eventTypeLabels[latestEvent.eventType]}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(latestEvent.publishReceipt?.channel || asset.targetChannel) ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            渠道 {(latestEvent.publishReceipt?.channel || asset.targetChannel)}
                          </span>
                        ) : null}
                        {latestEvent.publishReceipt?.scheduledAt ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            计划 {formatScheduleLabel(latestEvent.publishReceipt.scheduledAt)}
                          </span>
                        ) : null}
                        {latestEvent.publishReceipt?.executionChecklist ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            检查 {latestChecklistProgress.completedCount}/{latestChecklistProgress.totalCount}
                          </span>
                        ) : null}
                        {latestChannelOutcomeLabel ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            结果 {latestChannelOutcomeLabel}
                          </span>
                        ) : null}
                        {latestEvent.publishReceipt?.externalUrl ? (
                          <a
                            href={latestEvent.publishReceipt.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-[999px] bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/16"
                          >
                            查看发布链接
                          </a>
                        ) : null}
                        {latestEvent.publishReceipt?.externalAcknowledgement ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            外部确认 {formatExternalAcknowledgement(latestEvent.publishReceipt.externalAcknowledgement)}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
                        {latestEvent.createdAt.slice(0, 16).replace("T", " ")}
                      </p>
                      {latestSubmissionReferenceEvent ? (
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                          对应提交：{formatEventTime(latestSubmissionReferenceEvent.createdAt)}
                        </p>
                      ) : null}
                      {latestEvent.publishReceipt?.executionChecklist ? (
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                          {checkedChecklistLabels.length > 0
                            ? `已核对：${checkedChecklistLabels.join("、")}`
                            : "当前未勾选提交前核对项。"}
                        </p>
                      ) : null}
                      {latestEvent.publishReceipt?.channelOutcome?.rejectionReason ? (
                        <p className="mt-2 text-xs leading-6 text-[var(--danger)]">
                          拒绝原因：{latestEvent.publishReceipt.channelOutcome.rejectionReason}
                        </p>
                      ) : null}
                      <p className="mt-2">{latestEvent.note}</p>
                    </div>
                  ) : null}

                  {executionHistory.recentEvents.length > 0 ? (
                    <div className="rounded-[16px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">执行轨迹</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                          入队 {executionHistory.queueCount}
                        </span>
                        <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                          提交 {executionHistory.submittedCount}
                        </span>
                        <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                          已发 {executionHistory.publishedCount}
                        </span>
                        <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                          打回 {executionHistory.rejectedCount}
                        </span>
                        {executionHistory.currentAttemptNumber > 0 ? (
                          <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                            当前第 {executionHistory.currentAttemptNumber} 次
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                        {executionHistory.latestQueueEvent
                          ? `最近一次入队：${formatEventTime(executionHistory.latestQueueEvent.createdAt)}。`
                          : "当前还没有真实入队记录。"}
                        {executionHistory.latestSubmissionEvent
                          ? ` 最近一次提交：${formatEventTime(executionHistory.latestSubmissionEvent.createdAt)}。`
                          : " 当前还没有提交到渠道侧的记录。"}
                        {executionHistory.latestSubmissionEvent?.publishReceipt?.executionChecklist
                          ? ` 最近一次提交核对 ${getExecutionChecklistCompletion(executionHistory.latestSubmissionEvent.publishReceipt.executionChecklist).completedCount}/${getExecutionChecklistCompletion(executionHistory.latestSubmissionEvent.publishReceipt.executionChecklist).totalCount}。`
                          : ""}
                        {executionHistory.latestOutcomeEvent
                          ? ` 最近一次结果：${eventTypeLabels[executionHistory.latestOutcomeEvent.eventType]}。`
                          : " 当前还没有最终结果回执。"}
                        {executionHistory.hasPendingAttempt
                          ? " 最新一次尝试仍在队列里等待结果。"
                          : " 最新一次尝试已经有结果回执。"}
                      </p>
                      <div className="mt-3 space-y-2">
                        {executionHistory.recentEvents.map((event) => (
                          (() => {
                            const submissionReferenceEvent = getSubmissionReferenceEvent(
                              assetEvents,
                              event.publishReceipt?.submissionReferenceId,
                            );

                            return (
                              <div
                                key={event.id}
                                className="flex flex-wrap items-center gap-2 text-xs leading-6 text-[var(--ink-soft)]"
                              >
                                <span className={`rounded-[999px] px-2.5 py-1 font-semibold ${getEventTone(event.eventType)}`}>
                                  {eventTypeLabels[event.eventType]}
                                </span>
                                <span>{formatEventTime(event.createdAt)}</span>
                                {event.publishReceipt?.scheduledAt ? (
                                  <span>计划 {formatScheduleLabel(event.publishReceipt.scheduledAt)}</span>
                                ) : null}
                                {event.publishReceipt?.executionChecklist ? (
                                  <span>
                                    检查 {getExecutionChecklistCompletion(event.publishReceipt.executionChecklist).completedCount}/{getExecutionChecklistCompletion(event.publishReceipt.executionChecklist).totalCount}
                                  </span>
                                ) : null}
                                {event.publishReceipt?.channelOutcome ? (
                                  <span>结果 {formatChannelOutcomeStatus(event.publishReceipt.channelOutcome.status)}</span>
                                ) : null}
                                {event.publishReceipt?.externalAcknowledgement ? (
                                  <span>
                                    外部确认 {formatExternalAcknowledgement(event.publishReceipt.externalAcknowledgement)}
                                  </span>
                                ) : null}
                                {submissionReferenceEvent ? (
                                  <span>对应提交 {formatEventTime(submissionReferenceEvent.createdAt)}</span>
                                ) : null}
                              </div>
                            );
                          })()
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div>
                  <div className="rounded-[16px] border border-[var(--border)] bg-[var(--paper)] px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
                    <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">渠道草稿动作</p>
                    <p className="mt-2 text-sm font-semibold text-[var(--ink)]">先把对象推进到真实渠道侧草稿页</p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{draftAction.description}</p>

                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => triggerDraftAndRecordSubmission(asset)}
                        disabled={!hasExportHistory || submittingKey !== null}
                        className="inline-flex items-center justify-center rounded-[14px] border border-[var(--signal)]/18 bg-[var(--signal)]/8 px-4 py-2 text-xs font-semibold text-[var(--signal)] transition-colors hover:bg-[var(--signal)]/12 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submittingKey === `${asset.id}:submitted`
                          ? "正在记录提交..."
                          : draftAction.openUrl
                            ? "打开草稿并记录提交"
                            : "复制文案并记录提交"}
                      </button>
                      {draftAction.openUrl ? (
                        <a
                          href={draftAction.openUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90"
                        >
                          {draftAction.openLabel}
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => copyChannelDraft(asset)}
                        className="inline-flex items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
                      >
                        复制渠道文案
                      </button>
                    </div>

                    <label className="mt-4 block font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      渠道草稿预组装
                    </label>
                    <textarea
                      rows={6}
                      readOnly
                      value={draftAction.draftText}
                      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none"
                    />

                    <div className="mt-4 border-t border-[var(--border)] pt-4">
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                        结果回写入口
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {canWriteOutcome
                          ? "如果外部草稿动作完成后不想在当前卡片直接补结果，也可以跳到反馈页，带着预选对象和事件类型回写最终结果。"
                          : "当前还没有“已提交渠道”记录。先完成一次提交，再去反馈页回写最终结果。"}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        {latestSubmissionReferenceId ? (
                          <Link
                            href={buildChannelReceiptSyncHref(
                              projectId,
                              asset.assetType,
                              latestSubmissionReferenceId,
                            )}
                            className="inline-flex items-center justify-center rounded-[14px] border border-[var(--signal)]/18 bg-[var(--signal)]/8 px-4 py-2 text-xs font-semibold text-[var(--signal)] transition-colors hover:bg-[var(--signal)]/12"
                          >
                            同步渠道回执
                          </Link>
                        ) : null}
                        {writebackActions.map((action) => (
                          action.href ? (
                            <Link
                              key={action.eventType}
                              href={action.href}
                              className="inline-flex items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
                            >
                              {action.label}
                            </Link>
                          ) : (
                            <span
                              key={action.eventType}
                              className="inline-flex cursor-not-allowed items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--paper)] px-4 py-2 text-xs font-semibold text-[var(--ink-soft)] opacity-75"
                              title={action.description}
                            >
                              {action.label}
                            </span>
                          )
                        ))}
                      </div>
                      {!canWriteOutcome ? (
                        <p className="mt-2 text-xs leading-6 text-[var(--warning)]">
                          要记录“已发布 / 已打回”，先点击“打开草稿并记录提交”或“记录已提交渠道”。
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                    计划发布时间
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledAtByAssetId[asset.id] ?? ""}
                    onChange={(event) =>
                      setScheduledAtByAssetId((current) => ({
                        ...current,
                        [asset.id]: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    只在点击“加入分发执行”时写入结构化排期；记录已发布或已打回时会忽略这个字段。
                  </p>

                  <div className="mt-4">
                    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      渠道审核结果
                    </label>
                    <select
                      value={submissionOutcomeStatusByAssetId[asset.id] ?? "pending_review"}
                      onChange={(event) =>
                        setSubmissionOutcomeStatusByAssetId((current) => ({
                          ...current,
                          [asset.id]: event.target.value as Extract<FeedbackChannelOutcomeStatus, "pending_review" | "approved">,
                        }))
                      }
                      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                    >
                      <option value="pending_review">审核中</option>
                      <option value="approved">审核通过</option>
                    </select>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      只在点击“记录已提交渠道”时写入，用来说明当前提交后的渠道审核结果。
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                        外部确认编号
                      </label>
                      <input
                        value={externalAcknowledgementIdsByAssetId[asset.id] ?? ""}
                        onChange={(event) =>
                          setExternalAcknowledgementIdsByAssetId((current) => ({
                            ...current,
                            [asset.id]: event.target.value,
                          }))
                        }
                        placeholder="可选：渠道返回的草稿 ID、审核 ID 或提交编号。"
                        className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                        外部确认说明
                      </label>
                      <input
                        value={externalAcknowledgementLabelsByAssetId[asset.id] ?? ""}
                        onChange={(event) =>
                          setExternalAcknowledgementLabelsByAssetId((current) => ({
                            ...current,
                            [asset.id]: event.target.value,
                          }))
                        }
                        placeholder="可选：例如抖音审核编号、小红书笔记草稿确认。"
                        className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    只在点击“记录已提交渠道”或“打开草稿并记录提交”时写入回执，用来证明素材已经交到平台侧。
                  </p>

                  <div className="mt-4">
                    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      渠道拒绝原因
                    </label>
                    <input
                      value={rejectionReasonByAssetId[asset.id] ?? ""}
                      onChange={(event) =>
                        setRejectionReasonByAssetId((current) => ({
                          ...current,
                          [asset.id]: event.target.value,
                        }))
                      }
                      placeholder="可选：只在记录已打回时写入审核驳回原因或渠道备注。"
                      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="mt-4">
                    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      提交前核对清单
                    </label>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {executionChecklistKeys.map((key) => (
                        <label
                          key={key}
                          className="flex items-center gap-3 rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)]"
                        >
                          <input
                            type="checkbox"
                            checked={(executionChecklistByAssetId[asset.id] ?? emptyExecutionChecklist)[key]}
                            onChange={(event) =>
                              setExecutionChecklistByAssetId((current) => ({
                                ...current,
                                [asset.id]: {
                                  ...(current[asset.id] ?? emptyExecutionChecklist),
                                  [key]: event.target.checked,
                                },
                              }))
                            }
                            className="h-4 w-4 accent-[var(--accent)]"
                          />
                          <span>{executionChecklistLabels[key]}</span>
                        </label>
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      只在点击“记录已提交渠道”时写入，用来说明这次交给渠道前已经完成了哪些执行核对。
                    </p>
                  </div>

                  <div className="mt-4">
                    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      发布链接 / 外部回执
                    </label>
                    <input
                      value={receiptUrlsByAssetId[asset.id] ?? ""}
                      onChange={(event) =>
                        setReceiptUrlsByAssetId((current) => ({
                          ...current,
                          [asset.id]: event.target.value,
                        }))
                      }
                      placeholder="可选：粘贴真实帖子链接、审核链接或外部回执地址。"
                      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="mt-4">
                    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      队列备注 / 发布回执
                    </label>
                    <textarea
                      rows={4}
                      value={notesByAssetId[asset.id] ?? ""}
                      onChange={(event) =>
                        setNotesByAssetId((current) => ({
                          ...current,
                          [asset.id]: event.target.value,
                        }))
                      }
                      placeholder="写下准备发到哪里、什么时候发、为什么被打回，或已经发布后的初步回执。"
                      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>

                  {message ? (
                    <div
                      className={`mt-4 rounded-[16px] border px-4 py-3 text-sm ${
                        message.tone === "success"
                          ? "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]"
                          : "border-[var(--danger)]/20 bg-[var(--danger)]/8 text-[var(--danger)]"
                      }`}
                    >
                      {message.text}
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => writeQueueEvent(asset, "exported")}
                      disabled={!hasExportHistory || submittingKey !== null}
                      className="inline-flex items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingKey === `${asset.id}:exported`
                        ? "正在入队..."
                        : descriptor.state === "queued"
                          ? "重新排入队列"
                          : actionLabels.exported}
                    </button>
                    <button
                      type="button"
                      onClick={() => writeQueueEvent(asset, "submitted")}
                      disabled={!hasExportHistory || submittingKey !== null}
                      className="inline-flex items-center justify-center rounded-[14px] border border-[var(--signal)]/18 bg-[var(--signal)]/8 px-4 py-2 text-xs font-semibold text-[var(--signal)] transition-colors hover:bg-[var(--signal)]/12 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingKey === `${asset.id}:submitted`
                        ? "正在记录提交..."
                        : latestEvent?.eventType === "submitted"
                          ? "重新记录提交"
                          : actionLabels.submitted}
                    </button>
                    <button
                      type="button"
                      onClick={() => writeQueueEvent(asset, "published")}
                      disabled={!hasExportHistory || !canWriteOutcome || submittingKey !== null}
                      className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingKey === `${asset.id}:published` ? "正在记录发布..." : actionLabels.published}
                    </button>
                    <button
                      type="button"
                      onClick={() => writeQueueEvent(asset, "rejected")}
                      disabled={!hasExportHistory || !canWriteOutcome || submittingKey !== null}
                      className="inline-flex items-center justify-center rounded-[14px] border border-[var(--danger)]/18 bg-[var(--danger)]/8 px-4 py-2 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--danger)]/12 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingKey === `${asset.id}:rejected` ? "正在记录打回..." : actionLabels.rejected}
                    </button>
                  </div>
                  {!canWriteOutcome && hasExportHistory ? (
                    <p className="mt-2 text-xs leading-6 text-[var(--warning)]">
                      当前结果按钮已锁定，避免把最终结果写到一条不存在的提交记录上。
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
