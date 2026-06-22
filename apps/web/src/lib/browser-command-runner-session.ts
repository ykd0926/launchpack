import type { BrowserExecutionRunnerBundle } from "./browser-execution-manifest";

type BrowserCommandRunnerOperation =
  | {
      commandId: string;
      operationKind: "navigate";
      url: string | null;
      requiresAuthenticatedSession: true;
      verification: string;
    }
  | {
      commandId: string;
      operationKind: "locate_and_fill";
      targetField: string;
      locatorHints: string[];
      text: string;
      verification: string;
    }
  | {
      commandId: string;
      operationKind: "open_file_chooser";
      targetField: string;
      locatorHints: string[];
      mediaReference: string | null;
      requiresFileChooser: true;
      verification: string;
    }
  | {
      commandId: string;
      operationKind: "pause_for_external_submit";
      submitButtonHints: string[];
      acknowledgementEndpoint: string;
      instruction: string;
      willClickExternalSubmit: false;
    };

export interface BrowserCommandRunnerSession {
  sessionVersion: 1;
  sessionKind: "browser_command_runner_session";
  sourceBundleKind: "browser_execution_runner_bundle";
  projectTaskId: string;
  platformAdapterId: string;
  submittedEventId: string;
  executionMode: "semi_automated_browser_commands";
  entryUrl: string | null;
  commandCount: number;
  requiresAuthenticatedSession: true;
  storesCredentials: false;
  willClickExternalSubmit: false;
  capabilityChecks: Array<{
    checkId: "browser_navigation" | "text_clipboard" | "file_upload" | "external_submit_boundary";
    label: string;
    status: "required" | "manual_required";
    detail: string;
  }>;
  executionSteps: BrowserCommandRunnerOperation[];
  finalStop: {
    operationKind: "pause_for_external_submit";
    stopStepId: "stop_before_external_submit";
    willClickExternalSubmit: false;
    submitButtonHints: string[];
    acknowledgementEndpoint: string;
    instruction: string;
  };
  acknowledgementHandoff: BrowserExecutionRunnerBundle["acknowledgementHandoff"];
}

function buildExecutionSteps(bundle: BrowserExecutionRunnerBundle): BrowserCommandRunnerOperation[] {
  return bundle.browserCommands.map((command) => {
    if (command.commandType === "open_page") {
      return {
        commandId: command.commandId,
        operationKind: "navigate",
        url: command.url,
        requiresAuthenticatedSession: true,
        verification: command.verification,
      };
    }

    if (command.commandType === "fill_text") {
      return {
        commandId: command.commandId,
        operationKind: "locate_and_fill",
        targetField: command.targetField,
        locatorHints: command.locatorHints,
        text: command.text,
        verification: command.verification,
      };
    }

    if (command.commandType === "upload_media") {
      return {
        commandId: command.commandId,
        operationKind: "open_file_chooser",
        targetField: command.targetField,
        locatorHints: command.locatorHints,
        mediaReference: command.mediaReference,
        requiresFileChooser: true,
        verification: command.verification,
      };
    }

    return {
      commandId: command.commandId,
      operationKind: "pause_for_external_submit",
      submitButtonHints: command.submitButtonHints,
      acknowledgementEndpoint: command.acknowledgementEndpoint,
      instruction: command.instruction,
      willClickExternalSubmit: false,
    };
  });
}

export function buildBrowserCommandRunnerSession(
  bundle: BrowserExecutionRunnerBundle,
): BrowserCommandRunnerSession {
  return {
    sessionVersion: 1,
    sessionKind: "browser_command_runner_session",
    sourceBundleKind: "browser_execution_runner_bundle",
    projectTaskId: bundle.projectTaskId,
    platformAdapterId: bundle.platformAdapterId,
    submittedEventId: bundle.submittedEventId,
    executionMode: "semi_automated_browser_commands",
    entryUrl: bundle.entryUrl,
    commandCount: bundle.browserCommands.length,
    requiresAuthenticatedSession: true,
    storesCredentials: false,
    willClickExternalSubmit: false,
    capabilityChecks: [
      {
        checkId: "browser_navigation",
        label: "打开平台发布页",
        status: "required",
        detail: "执行器需要能打开目标平台页面，并由用户保持已登录状态。",
      },
      {
        checkId: "text_clipboard",
        label: "填充标题、正文和话题",
        status: "required",
        detail: "执行器需要按 locator hints 定位输入框并填入素材包文本。",
      },
      {
        checkId: "file_upload",
        label: "上传图片或视频素材",
        status: "manual_required",
        detail: "媒体上传可能触发系统文件选择器，必要时需要用户确认本地文件。",
      },
      {
        checkId: "external_submit_boundary",
        label: "外部平台最终提交前停止",
        status: "manual_required",
        detail: "执行器必须停在发布/提交审核/保存草稿按钮前，等待用户或授权执行器确认。",
      },
    ],
    executionSteps: buildExecutionSteps(bundle),
    finalStop: {
      operationKind: "pause_for_external_submit",
      stopStepId: "stop_before_external_submit",
      willClickExternalSubmit: false,
      submitButtonHints: bundle.stopCondition.submitButtonHints,
      acknowledgementEndpoint: bundle.acknowledgementHandoff.acknowledgementEndpoint,
      instruction: bundle.acknowledgementHandoff.receiptCaptureInstruction,
    },
    acknowledgementHandoff: bundle.acknowledgementHandoff,
  };
}
