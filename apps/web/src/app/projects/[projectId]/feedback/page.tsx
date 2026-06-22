import { notFound } from "next/navigation";

import { FeedbackEventForm } from "@/components/feedback-event-form";
import { ProjectFrame } from "@/components/project-frame";
import {
  formatAssetType,
  formatFeedbackChannelOutcomeStatus,
  formatFeedbackEventType,
  formatFeedbackExternalAcknowledgement,
  getProject,
  type FeedbackExecutionChecklist,
} from "@/lib/first-slice-project";

const feedbackEventTypes = ["edited", "exported", "submitted", "published", "rejected"] as const;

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

export default async function FeedbackPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const channelByAssetType = new Map(
    project.assetOutputs.map((asset) => [asset.assetType, asset.targetChannel]),
  );

  return (
    <ProjectFrame
      projectId={project.id}
      activeStep="feedback"
      title="发布结果"
      description="记录发布后的链接、审核状态或被打回原因，方便下一次调整素材。这里不会自动发布，只记录你已经在渠道侧看到的结果。"
    >
      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <FeedbackEventForm project={project} />

          <article className="panel rounded-[28px] border p-6 sm:p-7">
            <div className="border-b border-[var(--border)] pb-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">结果记录</p>
              <h2 className="mt-2 text-2xl font-semibold">当前可以记录的结果</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {feedbackEventTypes.map((eventType) => (
                <div
                  key={eventType}
                  className="rounded-[18px] border border-[var(--border)] bg-white/75 p-4 text-sm text-[var(--ink-soft)]"
                >
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    结果类型
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[var(--ink)]">
                    {formatFeedbackEventType(eventType)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[18px] border border-[var(--border)] bg-[var(--paper)] p-4 text-sm leading-7 text-[var(--ink-soft)]">
              每条记录都会带上素材类型、结果类型、备注和时间。发布后的链接、排期、审核结果、外部确认和提交前核对信息，会一起留在时间线上，方便你下次继续优化素材。
            </div>
          </article>
        </div>

        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">时间线</p>
            <h2 className="mt-2 text-2xl font-semibold">结果记录时间线</h2>
          </div>

          <div className="mt-5 space-y-4">
            {project.feedbackEvents.map((event) => {
              const channel = event.publishReceipt?.channel || channelByAssetType.get(event.assetType) || "";
              const summary = event.publishReceipt?.outcomeSummary?.trim() || event.note;
              const referencedSubmissionEvent = event.publishReceipt?.submissionReferenceId
                ? project.feedbackEvents.find(
                    (candidate) =>
                      candidate.id === event.publishReceipt?.submissionReferenceId &&
                      candidate.eventType === "submitted",
                  ) ?? null
                : null;
              const channelOutcomeLabel = event.publishReceipt?.channelOutcome
                ? formatFeedbackChannelOutcomeStatus(event.publishReceipt.channelOutcome.status)
                : "";
              const checklistProgress = getExecutionChecklistCompletion(
                event.publishReceipt?.executionChecklist,
              );
              const checkedChecklistLabels = getCheckedExecutionChecklistLabels(
                event.publishReceipt?.executionChecklist,
              );

              return (
                <article
                  key={event.id}
                  className="rounded-[20px] border border-[var(--border)] bg-white/80 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                        {formatAssetType(event.assetType)}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">{formatFeedbackEventType(event.eventType)}</h3>
                    </div>
                    <span className="rounded-[10px] bg-[var(--paper-strong)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                      {event.createdAt.slice(0, 10)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {channel ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        渠道 {channel}
                      </span>
                    ) : null}
                    {event.publishReceipt?.scheduledAt ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        计划 {event.publishReceipt.scheduledAt.slice(0, 16).replace("T", " ")}
                      </span>
                    ) : null}
                    {event.publishReceipt?.executionChecklist ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        检查 {checklistProgress.completedCount}/{checklistProgress.totalCount}
                      </span>
                    ) : null}
                    {channelOutcomeLabel ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        结果 {channelOutcomeLabel}
                      </span>
                    ) : null}
                    {referencedSubmissionEvent ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        对应提交 {referencedSubmissionEvent.createdAt.slice(0, 16).replace("T", " ")}
                      </span>
                    ) : null}
                    {event.publishReceipt?.externalUrl ? (
                      <a
                        href={event.publishReceipt.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-[999px] bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/16"
                      >
                        查看外部回执
                      </a>
                    ) : null}
                    {event.publishReceipt?.externalAcknowledgement ? (
                      <span className="rounded-[999px] bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                        外部确认 {formatFeedbackExternalAcknowledgement(event.publishReceipt.externalAcknowledgement)}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{summary}</p>
                  {event.publishReceipt?.executionChecklist ? (
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      {checkedChecklistLabels.length > 0
                        ? `已核对：${checkedChecklistLabels.join("、")}`
                        : "当前未勾选提交前核对项。"}
                    </p>
                  ) : null}
                  {event.publishReceipt?.channelOutcome?.rejectionReason ? (
                    <p className="mt-2 text-xs leading-6 text-[var(--danger)]">
                      拒绝原因：{event.publishReceipt.channelOutcome.rejectionReason}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        </article>
      </section>
    </ProjectFrame>
  );
}
