import type { BrowserAssistedDistributionTaskItem } from "./browser-assisted-distribution-task";
import type { FeedbackEvent } from "./first-slice-project";

type BrowserExecutorPlanStep =
  | {
      stepId: "open_publish_surface";
      actionType: "open_url";
      url: string | null;
      label: string;
    }
  | {
      stepId: string;
      actionType: "paste_text" | "upload_media";
      targetField: "title" | "body" | "topics" | "media";
      platformFieldLabel: string;
      locatorHints: string[];
      value: string;
      verificationHint: string;
      source: "platformFillPayload" | "mediaReadinessGate";
    }
  | {
      stepId: "stop_before_external_submit";
      actionType: "human_confirm";
      submitButtonHints: string[];
      instruction: string;
    };

export interface BrowserExecutorPlan {
  planVersion: 1;
  executorKind: "browser_form_fill";
  submittedEventId: string;
  platformAdapterId: string;
  platformAdapterLabel: string;
  openUrl: string | null;
  willClickExternalSubmit: false;
  requiresExternalConfirmation: true;
  storesCredentials: false;
  steps: BrowserExecutorPlanStep[];
  acknowledgementEndpoint: string;
  receiptCaptureInstruction: string;
}

export interface BrowserExecutionManifest {
  manifestVersion: 1;
  manifestKind: "browser_execution_manifest";
  projectTaskId: string;
  platformAdapterId: string;
  preconditions: {
    requiresSubmittedEvent: true;
    submittedEventId: string;
    mediaReady: boolean;
    adapterReady: boolean;
    authenticatedSessionRequired: true;
  };
  actionSequence: Array<{
    actionId: string;
    actionType: BrowserExecutorPlanStep["actionType"];
    selectorStrategy: {
      targetField: "title" | "body" | "topics" | "media";
      locatorHints: string[];
      platformFieldLabel: string;
    } | null;
    value: string | null;
    verification: string;
  }>;
  stopCondition: {
    stopStepId: "stop_before_external_submit";
    willClickExternalSubmit: false;
    requiresExternalConfirmation: true;
    submitButtonHints: string[];
  };
  handoff: {
    acknowledgementEndpoint: string;
    acknowledgementPayloadTemplate: BrowserAssistedDistributionTaskItem["acknowledgementPayloadTemplate"];
    receiptCaptureInstruction: string;
  };
  safety: {
    storesCredentials: false;
    writesOnlyExistingFeedbackStream: true;
  };
}

type DryRunCheckStatus = "passed" | "requires_action" | "blocked" | "ready";

export interface BrowserExecutionDryRunReport {
  reportVersion: 1;
  reportKind: "browser_execution_dry_run";
  status: "ready_with_authenticated_session" | "blocked_before_browser_fill";
  projectTaskId: string;
  platformAdapterId: string;
  preconditionChecks: Array<{
    checkId: string;
    label: string;
    status: DryRunCheckStatus;
    detail: string;
  }>;
  actionChecks: Array<{
    actionId: string;
    actionType: BrowserExecutorPlanStep["actionType"];
    targetField: string;
    label: string;
    status: "ready" | "needs_selector_review";
    locatorHints: string[];
    verification: string;
  }>;
  stopCheck: {
    status: "will_stop_before_external_submit";
    stopStepId: "stop_before_external_submit";
    willClickExternalSubmit: false;
    submitButtonHints: string[];
  };
  acknowledgementCheck: {
    status: "ready_for_receipt_writeback";
    acknowledgementEndpoint: string;
    receiptCaptureInstruction: string;
  };
  safetyChecks: {
    storesCredentials: false;
    writesOnlyExistingFeedbackStream: true;
  };
}

export interface BrowserExecutionRunnerBundle {
  bundleVersion: 1;
  bundleKind: "browser_execution_runner_bundle";
  projectTaskId: string;
  platformAdapterId: string;
  submittedEventId: string;
  executionMode: "browser_or_chrome_guided_fill";
  entryUrl: string | null;
  runnerActions: Array<{
    actionId: string;
    actionType: BrowserExecutorPlanStep["actionType"];
    targetField: string;
    selectorStrategy: BrowserExecutionManifest["actionSequence"][number]["selectorStrategy"];
    value: string | null;
    verification: string;
    humanReviewRequired: boolean;
  }>;
  browserCommands: Array<
    | {
        commandId: string;
        commandType: "open_page";
        url: string | null;
        requiresAuthenticatedSession: true;
        verification: string;
      }
    | {
        commandId: string;
        commandType: "fill_text";
        targetField: string;
        locatorHints: string[];
        text: string;
        verification: string;
      }
    | {
        commandId: string;
        commandType: "upload_media";
        targetField: string;
        locatorHints: string[];
        mediaReference: string | null;
        requiresFileChooser: true;
        verification: string;
      }
    | {
        commandId: string;
        commandType: "stop_for_external_submit";
        submitButtonHints: string[];
        acknowledgementEndpoint: string;
        instruction: string;
        willClickExternalSubmit: false;
      }
  >;
  dryRunSummary: {
    status: BrowserExecutionDryRunReport["status"];
    readyActionCount: number;
    blockedCheckIds: string[];
    requiresAuthenticatedSession: true;
  };
  acknowledgementHandoff: BrowserExecutionManifest["handoff"];
  stopCondition: BrowserExecutionManifest["stopCondition"];
  safety: {
    willClickExternalSubmit: false;
    requiresExternalConfirmation: true;
    storesCredentials: false;
    writesOnlyExistingFeedbackStream: true;
  };
}

function buildBrowserCommands(manifest: BrowserExecutionManifest): BrowserExecutionRunnerBundle["browserCommands"] {
  return manifest.actionSequence.map((action) => {
    if (action.actionType === "open_url") {
      return {
        commandId: action.actionId,
        commandType: "open_page",
        url: action.value,
        requiresAuthenticatedSession: true,
        verification: action.verification,
      };
    }

    if (action.actionType === "paste_text") {
      return {
        commandId: action.actionId,
        commandType: "fill_text",
        targetField: action.selectorStrategy?.targetField ?? "unknown",
        locatorHints: action.selectorStrategy?.locatorHints ?? [],
        text: action.value ?? "",
        verification: action.verification,
      };
    }

    if (action.actionType === "upload_media") {
      return {
        commandId: action.actionId,
        commandType: "upload_media",
        targetField: action.selectorStrategy?.targetField ?? "media",
        locatorHints: action.selectorStrategy?.locatorHints ?? [],
        mediaReference: action.value,
        requiresFileChooser: true,
        verification: action.verification,
      };
    }

    return {
      commandId: action.actionId,
      commandType: "stop_for_external_submit",
      submitButtonHints: manifest.stopCondition.submitButtonHints,
      acknowledgementEndpoint: manifest.handoff.acknowledgementEndpoint,
      instruction: manifest.handoff.receiptCaptureInstruction,
      willClickExternalSubmit: false,
    };
  });
}

export function buildBrowserExecutorPlan(
  task: BrowserAssistedDistributionTaskItem,
  submittedEvent: FeedbackEvent,
): BrowserExecutorPlan {
  const fillSteps: BrowserExecutorPlanStep[] = task.automationPlan.fillActions.map((action) => ({
    stepId: action.actionId,
    actionType: action.actionType,
    targetField: action.targetField,
    platformFieldLabel: action.platformFieldLabel,
    locatorHints: action.fieldStrategy.locatorHints,
    value: action.value,
    verificationHint: action.fieldStrategy.verificationHint,
    source: action.source,
  }));

  return {
    planVersion: 1,
    executorKind: "browser_form_fill",
    submittedEventId: submittedEvent.id,
    platformAdapterId: task.automationPlan.platformAdapter.id,
    platformAdapterLabel: task.automationPlan.platformAdapter.label,
    openUrl: task.publishUrl,
    willClickExternalSubmit: false,
    requiresExternalConfirmation: true,
    storesCredentials: false,
    steps: [
      {
        stepId: "open_publish_surface",
        actionType: "open_url",
        url: task.publishUrl,
        label: task.openLabel,
      },
      ...fillSteps,
      {
        stepId: "stop_before_external_submit",
        actionType: "human_confirm",
        submitButtonHints: task.automationPlan.confirmationBoundary.submitButtonHints,
        instruction: task.automationPlan.confirmationBoundary.humanInstruction,
      },
    ],
    acknowledgementEndpoint: task.acknowledgementEndpoint,
    receiptCaptureInstruction: task.automationPlan.confirmationBoundary.humanInstruction,
  };
}

export function buildBrowserExecutionManifest(
  task: BrowserAssistedDistributionTaskItem,
  submittedEvent: FeedbackEvent,
  browserExecutorPlan: BrowserExecutorPlan,
): BrowserExecutionManifest {
  return {
    manifestVersion: 1,
    manifestKind: "browser_execution_manifest",
    projectTaskId: task.taskId,
    platformAdapterId: task.automationPlan.platformAdapter.id,
    preconditions: {
      requiresSubmittedEvent: true,
      submittedEventId: submittedEvent.id,
      mediaReady: task.mediaReadinessGate.readyForPlatformHandoff,
      adapterReady: task.automationPlan.readyForAutoFill,
      authenticatedSessionRequired: true,
    },
    actionSequence: browserExecutorPlan.steps.map((step) => {
      const matchingAction = task.automationPlan.fillActions.find((action) => action.actionId === step.stepId);

      return {
        actionId: step.stepId,
        actionType: step.actionType,
        selectorStrategy: matchingAction
          ? {
              targetField: matchingAction.targetField,
              locatorHints: matchingAction.fieldStrategy.locatorHints,
              platformFieldLabel: matchingAction.platformFieldLabel,
            }
          : null,
        value: "value" in step ? step.value : "url" in step ? step.url : null,
        verification: matchingAction?.fieldStrategy.verificationHint ?? "执行后停留在当前安全边界内。",
      };
    }),
    stopCondition: {
      stopStepId: "stop_before_external_submit",
      willClickExternalSubmit: false,
      requiresExternalConfirmation: true,
      submitButtonHints: task.automationPlan.confirmationBoundary.submitButtonHints,
    },
    handoff: {
      acknowledgementEndpoint: task.acknowledgementEndpoint,
      acknowledgementPayloadTemplate: {
        ...task.acknowledgementPayloadTemplate,
        submissionReferenceId: submittedEvent.id,
      },
      receiptCaptureInstruction: browserExecutorPlan.receiptCaptureInstruction,
    },
    safety: {
      storesCredentials: false,
      writesOnlyExistingFeedbackStream: true,
    },
  };
}

export function buildBrowserExecutionRunnerBundle(
  manifest: BrowserExecutionManifest,
  dryRunReport: BrowserExecutionDryRunReport,
): BrowserExecutionRunnerBundle {
  const blockedCheckIds = dryRunReport.preconditionChecks
    .filter((check) => check.status === "blocked")
    .map((check) => check.checkId);
  const readyActionCount = dryRunReport.actionChecks.filter((check) => check.status === "ready").length;
  const browserCommands = buildBrowserCommands(manifest);

  return {
    bundleVersion: 1,
    bundleKind: "browser_execution_runner_bundle",
    projectTaskId: manifest.projectTaskId,
    platformAdapterId: manifest.platformAdapterId,
    submittedEventId: manifest.preconditions.submittedEventId,
    executionMode: "browser_or_chrome_guided_fill",
    entryUrl: manifest.actionSequence.find((action) => action.actionId === "open_publish_surface")?.value ?? null,
    runnerActions: manifest.actionSequence.map((action) => ({
      actionId: action.actionId,
      actionType: action.actionType,
      targetField: action.selectorStrategy?.targetField ?? "publish_surface",
      selectorStrategy: action.selectorStrategy,
      value: action.value,
      verification: action.verification,
      humanReviewRequired: action.actionType === "human_confirm",
    })),
    browserCommands,
    dryRunSummary: {
      status: dryRunReport.status,
      readyActionCount,
      blockedCheckIds,
      requiresAuthenticatedSession: true,
    },
    acknowledgementHandoff: manifest.handoff,
    stopCondition: manifest.stopCondition,
    safety: {
      willClickExternalSubmit: false,
      requiresExternalConfirmation: true,
      storesCredentials: false,
      writesOnlyExistingFeedbackStream: true,
    },
  };
}

export function buildBrowserExecutionDryRunReport(
  manifest: BrowserExecutionManifest,
): BrowserExecutionDryRunReport {
  const blocked =
    !manifest.preconditions.submittedEventId ||
    !manifest.preconditions.mediaReady ||
    !manifest.preconditions.adapterReady ||
    manifest.stopCondition.willClickExternalSubmit;

  return {
    reportVersion: 1,
    reportKind: "browser_execution_dry_run",
    status: blocked ? "blocked_before_browser_fill" : "ready_with_authenticated_session",
    projectTaskId: manifest.projectTaskId,
    platformAdapterId: manifest.platformAdapterId,
    preconditionChecks: [
      {
        checkId: "submitted_event",
        label: "已存在发布记录",
        status: manifest.preconditions.submittedEventId ? "passed" : "blocked",
        detail: manifest.preconditions.submittedEventId || "需要先通过现有反馈事件记录已提交。",
      },
      {
        checkId: "media_ready",
        label: "素材已可交付平台",
        status: manifest.preconditions.mediaReady ? "passed" : "blocked",
        detail: manifest.preconditions.mediaReady ? "素材/视频已通过平台交付前检查。" : "素材或视频还没有达到平台交付条件。",
      },
      {
        checkId: "adapter_ready",
        label: "平台字段适配已就绪",
        status: manifest.preconditions.adapterReady ? "passed" : "blocked",
        detail: manifest.preconditions.adapterReady ? "标题、正文、话题和媒体字段已有填充策略。" : "平台字段适配仍缺少必需动作。",
      },
      {
        checkId: "authenticated_session",
        label: "需要登录平台账号",
        status: "requires_action",
        detail: "Browser/Chrome 执行前需要用户在目标平台保持已登录状态；系统不保存账号密码。",
      },
    ],
    actionChecks: manifest.actionSequence.map((action) => ({
      actionId: action.actionId,
      actionType: action.actionType,
      targetField: action.selectorStrategy?.targetField ?? "publish_surface",
      label: action.selectorStrategy?.platformFieldLabel ?? action.actionId,
      status: action.selectorStrategy?.locatorHints.length ? "ready" : "needs_selector_review",
      locatorHints: action.selectorStrategy?.locatorHints ?? [],
      verification: action.verification,
    })),
    stopCheck: {
      status: "will_stop_before_external_submit",
      stopStepId: "stop_before_external_submit",
      willClickExternalSubmit: false,
      submitButtonHints: manifest.stopCondition.submitButtonHints,
    },
    acknowledgementCheck: {
      status: "ready_for_receipt_writeback",
      acknowledgementEndpoint: manifest.handoff.acknowledgementEndpoint,
      receiptCaptureInstruction: manifest.handoff.receiptCaptureInstruction,
    },
    safetyChecks: {
      storesCredentials: false,
      writesOnlyExistingFeedbackStream: true,
    },
  };
}
