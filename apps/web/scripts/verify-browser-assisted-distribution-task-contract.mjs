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

const taskBuilder = "src/lib/browser-assisted-distribution-task.ts";
const route = "src/app/api/projects/[projectId]/distribution-assistant/route.ts";
const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const projectModel = "src/lib/first-slice-project.ts";

const taskBuilderChecks = [
  ["export interface BrowserAssistedDistributionTask", "task contract"],
  ["buildBrowserAssistedDistributionTask", "task builder"],
  ["mode: \"assisted_browser_publish\"", "assisted browser publish mode"],
  ["publishUrl", "platform publish URL"],
  ["draftText", "compiled draft text"],
  ["platformFillPayload", "platform form fill payload"],
  ["titleText", "platform title field payload"],
  ["bodyText", "platform body field payload"],
  ["topicTags", "platform topic tag payload"],
  ["mediaChecklist", "platform media checklist"],
  ["fieldMapping", "platform field mapping"],
  ["executeEndpoint", "safe runbook executor endpoint"],
  ["submittedEndpoint", "submitted feedback endpoint"],
  ["submittedPayloadTemplate", "submitted payload template"],
  ["eventType: \"submitted\"", "submitted event payload"],
  ["isSubmittedHandoffEvent", "submitted handoff event classifier"],
  ["!event.publishReceipt?.externalAcknowledgement", "submitted handoff excludes platform acknowledgement events"],
  ["!event.publishReceipt?.submissionReferenceId", "submitted handoff excludes events already bound to an earlier submission"],
  ["acknowledgementEndpoint", "acknowledgement callback endpoint"],
  ["submissionReferenceId", "acknowledgement payload submission binding"],
  ["\"<submitted event id from record_submitted>\"", "acknowledgement payload submitted-event placeholder"],
  ["`/api/projects/${project.id}/feedback/acknowledgement`", "existing acknowledgement API reuse"],
  ["buildCustomerFacingDistributionDraftAsset", "terminal-user distribution draft compiler"],
  ["buildDouyinViralScript", "Douyin draft uses viral script compiler"],
  ["buildXiaohongshuViralCopy", "Xiaohongshu draft uses viral copy compiler"],
  ["getChannelDraftAction(distributionAsset)", "draft action uses customer-facing distribution asset"],
  ["buildPlatformFillPayload(distributionAsset", "platform fill payload uses customer-facing distribution asset"],
  ["writebackActions", "existing result writeback actions"],
  ["runbook", "machine-readable execution runbook"],
  ["stepId: \"record_submitted\"", "record-submitted runbook step"],
  ["stepId: \"open_publish_page\"", "open-platform runbook step"],
  ["stepId: \"write_acknowledgement\"", "acknowledgement runbook step"],
  ["requiresHumanConfirmation: true", "human confirmation guardrail"],
  ["storesCredentials: false", "no credential storage guardrail"],
];

for (const [expected, note] of taskBuilderChecks) {
  assertContains(taskBuilder, expected, note);
}

const routeChecks = [
  ["buildBrowserAssistedDistributionTask", "route uses task builder"],
  ["getProject", "route reads existing project"],
  ["Response.json(task", "route returns task JSON"],
];

for (const [expected, note] of routeChecks) {
  assertContains(route, expected, note);
}

const exportChecks = [
  ["ExportDistributionAssistantActions", "export page assistant component"],
  ["browserAssistedDistributionTask", "task built for export page"],
  ["distributionAssistant", "task included in export bundle"],
];

for (const [expected, note] of exportChecks) {
  assertContains(exportPage, expected, note);
}

const componentChecks = [
  ["浏览器辅助发布任务", "customer-facing assistant entry"],
  ["执行顺序", "runbook sequence preview"],
  ["step.stepId", "runbook step id preview"],
  ["type AssistedDistributionRunState", "assisted execution state"],
  ["startAssistedDistribution", "assisted execution handler"],
  ["step.stepId === \"record_submitted\"", "record-submitted step lookup"],
  ["recordStep?.endpoint", "submitted step presence validation"],
  ["recordStep.payloadTemplate", "submitted payload presence validation"],
  ["fetch(taskItem.executeEndpoint", "safe executor API call"],
  ["taskId: taskItem.taskId", "task-specific executor payload"],
  ["result.platformFillPayload", "executor fill payload reuse"],
  ["writeClientClipboardText(resultDraftText || taskItem.draftText)", "executor draft copied before platform handoff"],
  ["window.open(result.openUrl", "platform publish page handoff"],
  ["copyTitleText", "title copy helper"],
  ["copyBodyText", "body copy helper"],
  ["开始辅助发布", "customer-facing assisted execution action"],
  ["已记录提交，并复制素材文案", "customer-facing assisted execution success"],
  ["复制标题", "copy title action"],
  ["复制正文", "copy body action"],
  ["填表载荷", "field payload preview"],
  ["复制任务包", "copy task package action"],
  ["下载任务包", "download task package action"],
  ["writeClientClipboardText", "clipboard helper reuse"],
  ["distributionAssistantUrl", "route URL exposed"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

assertContains(projectModel, "distributionAssistant: buildBrowserAssistedDistributionTask(project, {", "export bundle task inclusion");
assertContains(projectModel, "avatarExplainerVideo: compiledObjects.avatarExplainerVideo", "export bundle video context");
assertContains("package.json", "\"test:browser-assisted-distribution-task\"", "package script");

for (const file of [taskBuilder, route, exportPage, exportComponent, projectModel]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
}

console.log("browser assisted distribution task contract verified");
