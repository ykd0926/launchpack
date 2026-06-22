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

const parser = "src/lib/external-result-intake.ts";
const feedbackForm = "src/components/feedback-event-form.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const graphicActions = "src/components/export-publish-actions.tsx";
const videoActions = "src/components/export-video-handoff-actions.tsx";

const parserChecks = [
  ["export interface ParsedExternalAcknowledgement", "submitted acknowledgement parser shape"],
  ["parseExternalAcknowledgementText", "submitted acknowledgement parser"],
  ["externalAcknowledgementId", "parser returns acknowledgement id"],
  ["externalAcknowledgementLabel", "parser returns acknowledgement label"],
  ["submittedPattern", "parser recognizes submitted/review text"],
  ["receiptIdPattern", "parser extracts receipt id"],
];

for (const [expected, note] of parserChecks) {
  assertContains(parser, expected, note);
}

const formChecks = [
  ["parseExternalAcknowledgementText", "feedback form imports acknowledgement parser"],
  ["isExternalAcknowledgementIntake", "feedback form recognizes acknowledgement intake mode"],
  ["externalAcknowledgementText", "feedback form stores pasted acknowledgement text"],
  ["handleParseExternalAcknowledgement", "feedback form can parse acknowledgement text"],
  ["setEventType(\"submitted\")", "parser preselects submitted event"],
  ["setExternalAcknowledgementId", "parser prefills acknowledgement id"],
  ["setExternalAcknowledgementLabel", "parser prefills acknowledgement label"],
  ["setExecutionChecklist", "parser prefills execution checklist"],
  ["粘贴提交确认", "customer-facing acknowledgement intake panel"],
  ["解析并预填提交确认", "customer-facing acknowledgement parse action"],
];

for (const [expected, note] of formChecks) {
  assertContains(feedbackForm, expected, note);
}

const exportChecks = [
  ["buildAcknowledgementHref", "export page builds submitted acknowledgement intake href"],
  ["latestSubmittedAcknowledgementHref", "graphic submitted acknowledgement href"],
  ["latestVideoSubmittedAcknowledgementHref", "video submitted acknowledgement href"],
  ["intake: \"externalAcknowledgement\"", "acknowledgement intake URL mode"],
  ["eventType: \"submitted\"", "acknowledgement keeps submitted event type"],
  ["latestSubmittedAcknowledgementHref={latestSubmittedAcknowledgementHref}", "graphic action receives ack href"],
  [
    "latestSubmittedAcknowledgementHref={latestVideoSubmittedAcknowledgementHref}",
    "video action receives ack href",
  ],
];

for (const [expected, note] of exportChecks) {
  assertContains(exportPage, expected, note);
}

for (const file of [graphicActions, videoActions]) {
  assertContains(file, "latestSubmittedAcknowledgementHref: string | null;", "acknowledgement href prop");
  assertContains(file, "补充提交确认", "customer-facing acknowledgement link");
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
}

assertContains("package.json", '"test:external-acknowledgement-intake"', "package script");

console.log("external acknowledgement intake contract verified");
