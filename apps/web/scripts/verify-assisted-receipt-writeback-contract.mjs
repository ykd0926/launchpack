import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  const fullPath = join(root, path);

  if (!existsSync(fullPath)) {
    throw new Error(`${path} does not exist`);
  }

  return readFileSync(fullPath, "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const assistedRoute = "src/app/api/projects/[projectId]/feedback/acknowledgement/route.ts";
const projectModel = "src/lib/first-slice-project.ts";
const parser = "src/lib/external-result-intake.ts";
const adapter = "src/lib/platform-receipt-adapter.ts";

const routeChecks = [
  ["parseExternalAcknowledgementText", "platform acknowledgement parser"],
  ["createFeedbackEvent", "feedback event writeback"],
  ["eventType: \"submitted\"", "submitted event writeback"],
  ["publishReceipt", "existing receipt payload reuse"],
  ["externalAcknowledgement", "existing external acknowledgement slot"],
  ["channelOutcome", "existing channel outcome slot"],
  ["executionChecklist", "existing execution checklist slot"],
  ["receiptText", "receipt text intake field"],
  ["submissionReferenceId", "submitted event binding field"],
  ["findSubmittedEventForAcknowledgement", "submitted-first acknowledgement guard"],
  ["event.id === submissionReferenceId", "acknowledgement binds to existing submitted event"],
  ["event.eventType === \"submitted\"", "acknowledgement only binds to submitted events"],
  ["需要先保存发布记录", "missing submitted record user-facing error"],
  ["acknowledgement", "parsed acknowledgement response"],
  ["platform: parsed.platform", "response returns detected platform kind"],
  ["platformLabel: parsed.platformLabel", "response returns detected platform label"],
  ["sourceKind: parsed.sourceKind", "response returns source kind"],
  ["confidence: parsed.confidence", "response returns parse confidence"],
];

for (const [expected, note] of routeChecks) {
  assertContains(assistedRoute, expected, note);
}

const modelChecks = [
  ["externalAcknowledgement?: FeedbackExternalAcknowledgement | null;", "existing acknowledgement field"],
  ["executionChecklist?: FeedbackExecutionChecklist | null;", "existing execution checklist field"],
  ["channelOutcome?: FeedbackChannelOutcome | null;", "existing channel outcome field"],
  ["createFeedbackEvent", "feedback event creator"],
];

for (const [expected, note] of modelChecks) {
  assertContains(projectModel, expected, note);
}

const parserChecks = [
  ["platformLabel", "parser returns human-readable platform label"],
  ["sourceKind", "parser returns source kind"],
  ["confidence", "parser returns parse confidence"],
  ["externalAcknowledgementId", "parser returns acknowledgement id"],
];

for (const [expected, note] of parserChecks) {
  assertContains(parser, expected, note);
}

const adapterChecks = [
  ["douyin", "Douyin receipt adapter"],
  ["xiaohongshu", "Xiaohongshu receipt adapter"],
  ["wechat_channels", "WeChat Channels receipt adapter"],
  ["adaptPlatformReceiptText", "platform receipt adapter entry"],
];

for (const [expected, note] of adapterChecks) {
  assertContains(adapter, expected, note);
}

for (const file of [assistedRoute, projectModel, parser, adapter]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
}

assertContains("package.json", "\"test:assisted-receipt-writeback\"", "package script");

console.log("assisted receipt writeback contract verified");
