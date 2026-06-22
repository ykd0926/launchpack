import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

const contractChecks = [
  {
    file: "src/lib/first-slice-project.ts",
    expected: "externalAcknowledgement?: FeedbackExternalAcknowledgement | null;",
    note: "publishReceipt external acknowledgement type",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: "function normalizeFeedbackExternalAcknowledgement",
    note: "external acknowledgement normalizer",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: "外部确认",
    note: "exported artifact acknowledgement label",
  },
  {
    file: "src/app/api/projects/[projectId]/feedback/route.ts",
    expected: "externalAcknowledgement",
    note: "feedback API acknowledgement passthrough",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "外部确认编号",
    note: "manual feedback acknowledgement input",
  },
  {
    file: "src/components/publish-queue-panel.tsx",
    expected: "外部确认编号",
    note: "export-side submitted acknowledgement input",
  },
  {
    file: "src/app/projects/[projectId]/feedback/page.tsx",
    expected: "外部确认",
    note: "feedback timeline acknowledgement display",
  },
  {
    file: "src/lib/external-result-intake.ts",
    expected: "parseExternalResultText",
    note: "external result intake parser",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "粘贴发布结果",
    note: "manual external result intake panel",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "latestSubmittedEventForAsset",
    note: "latest submitted fallback for result writeback",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "isResultEventWithoutSubmission",
    note: "result writeback submitted gate",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "disabled={isSubmitting || isResultEventWithoutSubmission}",
    note: "submit button blocks unbound result writes",
  },
  {
    file: "src/components/publish-queue-panel.tsx",
    expected: "同步渠道回执",
    note: "export-side channel receipt sync entry",
  },
  {
    file: "src/components/publish-queue-panel.tsx",
    expected: 'intake: "externalResult"',
    note: "export-side sync link opens external result intake",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "isExternalResultIntake",
    note: "feedback form recognizes external result intake mode",
  },
  {
    file: "src/components/feedback-event-form.tsx",
    expected: "从分发确认页带入发布结果",
    note: "feedback form explains channel receipt sync mode",
  },
];

for (const check of contractChecks) {
  assertContains(check.file, check.expected, check.note);
}

console.log("execution receipt contract verified");
