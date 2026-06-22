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
    throw new Error(`${file} should not expose ${note}: ${unexpected}`);
  }
}

const exportActions = "src/components/export-publish-actions.tsx";
const acknowledgementRoute = "src/app/api/projects/[projectId]/feedback/acknowledgement/route.ts";

const exportActionChecks = [
  ["latestSubmittedEventId", "latest submitted event id prop"],
  ["acknowledgementText", "receipt text state"],
  ["acknowledgementState", "receipt submission state"],
  ["submitAcknowledgement", "inline receipt submit handler"],
  ["`/api/projects/${projectId}/feedback/acknowledgement`", "assisted receipt writeback API call"],
  ["receiptText: acknowledgementText", "receipt text payload"],
  ["submissionReferenceId: latestSubmittedEventId", "receipt payload binds to submitted event"],
  ["channel: targetChannel", "target channel payload"],
  ["assetType", "asset type payload"],
  ["acknowledgement?.platformLabel", "detected platform label from API response"],
  ["粘贴平台提交确认", "customer-facing receipt paste entry"],
  ["识别平台", "detected platform user feedback"],
  ["保存提交确认", "primary acknowledgement save action"],
  ["router.refresh()", "project state refresh after writeback"],
];

for (const [expected, note] of exportActionChecks) {
  assertContains(exportActions, expected, note);
}

const routeChecks = [
  ["parseExternalAcknowledgementText", "receipt parser"],
  ["submissionReferenceId", "submitted event binding field"],
  ["findSubmittedEventForAcknowledgement", "submitted-first acknowledgement guard"],
  ["eventType: \"submitted\"", "submitted writeback"],
  ["externalAcknowledgement", "existing acknowledgement persistence"],
];

for (const [expected, note] of routeChecks) {
  assertContains(acknowledgementRoute, expected, note);
}

for (const file of [exportActions]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
}

assertContains("package.json", "\"test:export-acknowledgement-panel\"", "package script");

console.log("export acknowledgement panel contract verified");
