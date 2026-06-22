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

const videoHandoffActions = "src/components/export-video-handoff-actions.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const feedbackRoute = "src/app/api/projects/[projectId]/feedback/route.ts";
const firstSliceProject = "src/lib/first-slice-project.ts";

const componentChecks = [
  ["projectId: string;", "project id prop for feedback writeback"],
  ["assetType: AssetType;", "asset type prop for video submitted event"],
  ["targetChannel: string;", "channel prop for video receipt"],
  ["publishUrl: string;", "external platform url prop"],
  ["latestSubmittedWritebackHref: string | null;", "attempt-aware result writeback link"],
  ["useRouter", "client refresh after submitted writeback"],
  ["eventType: \"submitted\"", "submitted feedback event reuse"],
  ["publishReceipt", "existing receipt payload reuse"],
  ["externalAcknowledgement: null", "receipt keeps acknowledgement slot"],
  ["channelOutcome", "receipt keeps pending channel outcome"],
  ["pending_review", "submitted video starts in pending review state"],
  ["executionChecklist", "submitted video records execution checklist"],
  ["window.open(publishUrl", "opens external platform page after local writeback"],
  ["router.refresh()", "refreshes export page after submitted writeback"],
  ["打开抖音发布页并记录提交", "customer-facing Douyin submitted action"],
  ["同步渠道回执", "attempt-aware result sync entry"],
];

for (const [expected, note] of componentChecks) {
  assertContains(videoHandoffActions, expected, note);
}

const exportPageChecks = [
  ["videoDraftAction", "video draft action derived from video asset"],
  ["videoPublishUrl", "video publish url passed to handoff action"],
  ["latestVideoSubmittedEvent", "latest submitted event scoped to video asset"],
  ["latestVideoSubmittedWritebackHref", "writeback href scoped to video asset"],
  ["projectId={project.id}", "video handoff receives project id"],
  ["assetType={videoAsset.assetType}", "video handoff receives asset type"],
  ["targetChannel={videoAsset.targetChannel}", "video handoff receives target channel"],
  ["publishUrl={videoPublishUrl}", "video handoff receives publish url"],
  [
    "latestSubmittedWritebackHref={latestVideoSubmittedWritebackHref}",
    "video handoff receives attempt-aware writeback href",
  ],
  ["这一步会先记录已提交渠道，再打开抖音发布页", "copy explains submitted-first video handoff"],
];

for (const [expected, note] of exportPageChecks) {
  assertContains(exportPage, expected, note);
}

assertContains(feedbackRoute, "createFeedbackEvent", "video handoff reuses feedback event API");
assertContains(firstSliceProject, "publishReceipt?: FeedbackPublishReceipt | null", "receipt lives on feedback event");
assertContains("package.json", '"test:export-video-submission"', "package script");

for (const file of [videoHandoffActions, exportPage]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
}

console.log("export video submission contract verified");
