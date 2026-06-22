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

const assetsStudio = "src/components/animated-assets-studio.tsx";
const sourcesPage = "src/app/projects/[projectId]/sources/page.tsx";
const sourceEditor = "src/components/source-editor.tsx";
const assetsPage = "src/app/projects/[projectId]/assets/page.tsx";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const feedbackPage = "src/app/projects/[projectId]/feedback/page.tsx";
const feedbackForm = "src/components/feedback-event-form.tsx";

assertContains(assetsStudio, 'data-deliverable-strip="above-fold"', "first visible deliverable strip");
assertContains(assetsStudio, 'data-next-step-card="platform-recommendation"', "guided next step card marker");
assertContains(assetsStudio, "surface-card order-2", "mobile next-step card appears after deliverables");
assertContains(assetsStudio, "order-3 grid", "mobile detailed studio appears after next step");
assertContains(assetsStudio, "xl:order-none", "desktop order resets to design layout");
assertNotContains(assetsStudio, "order-first", "mobile next-step card before deliverables");

assertContains(sourcesPage, "产品资料确认", "sources page clearly names the product-material step");
assertContains(sourceEditor, "开始生成素材包", "sources page primary generation action");
assertContains(assetsPage, "素材包工作台", "assets page clearly names the workbench step");
assertContains(exportPage, "分发确认", "export page clearly names the distribution confirmation step");
assertContains(exportPage, "检查素材，确认后去发布", "export page action-oriented heading");

for (const file of [feedbackPage, feedbackForm]) {
  assertNotContains(file, "feedback event", "internal feedback-event wording in user-facing page");
  assertNotContains(file, "submitted gate", "internal submitted-gate wording in user-facing page");
  assertNotContains(file, "反馈事件", "operator event wording in user-facing page");
  assertNotContains(file, "写入反馈", "operator writeback wording in user-facing page");
  assertNotContains(file, "执行层", "internal execution-layer wording in user-facing page");
  assertNotContains(file, "编译", "internal compiler wording in user-facing page");
}

assertNotContains(feedbackForm, "publishReceipt。", "internal receipt field wording in visible copy");
assertNotContains(feedbackPage, "发布相关事件", "operator event wording in page description");

assertContains(feedbackPage, "发布结果", "customer-facing feedback page title");
assertContains(feedbackPage, "当前可以记录的结果", "customer-facing feedback types panel");
assertContains(feedbackPage, "结果记录时间线", "customer-facing feedback timeline");
assertContains(feedbackForm, "记录一次渠道结果", "customer-facing feedback form heading");
assertContains(feedbackForm, "粘贴发布结果", "customer-facing external result intake heading");
assertContains(feedbackForm, "不会自动发布或改动外部平台", "safe result intake explanation");

console.log("end-to-end clarity contract verified");
