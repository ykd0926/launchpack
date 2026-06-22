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

const adapter = "src/lib/platform-browser-fill-adapter.ts";
const taskBuilder = "src/lib/browser-assisted-distribution-task.ts";
const launchPlan = "src/lib/launch-distribution-compilation-plan.ts";
const exportComponent = "src/components/export-distribution-assistant-actions.tsx";
const platformStandard = "src/lib/platform-material-standard.ts";

const adapterChecks = [
  ["export type PlatformBrowserFillAdapterId", "adapter id type"],
  ["export interface PlatformBrowserFillAdapter", "adapter contract"],
  ["fieldStrategies", "field strategy list"],
  ["locatorHints", "locator hints for Browser/Chrome executor"],
  ["mediaUploadStrategy", "media upload strategy"],
  ["submitBoundary", "submit boundary"],
  ["requiresHumanSubmit: true", "human submit boundary"],
  ["storesCredentials: false", "no credential storage guardrail"],
  ["id: \"douyin\"", "Douyin adapter"],
  ["id: \"xiaohongshu\"", "Xiaohongshu adapter"],
  ["id: \"wechat_channels\"", "WeChat Channels adapter"],
  ["resolvePlatformBrowserFillAdapter", "adapter resolver"],
];

for (const [expected, note] of adapterChecks) {
  assertContains(adapter, expected, note);
}

const taskBuilderChecks = [
  ["import { resolvePlatformBrowserFillAdapter", "task builder imports adapter resolver"],
  ["platformAdapter: PlatformBrowserFillAdapter;", "automation plan carries adapter"],
  ["const platformAdapter = resolvePlatformBrowserFillAdapter(asset.targetChannel);", "task resolves adapter from channel"],
  ["fieldStrategy: platformAdapter.fieldStrategies.title", "title action carries field strategy"],
  ["fieldStrategy: platformAdapter.fieldStrategies.body", "body action carries field strategy"],
  ["fieldStrategy: platformAdapter.fieldStrategies.topics", "topics action carries field strategy"],
  ["fieldStrategy: platformAdapter.fieldStrategies.media", "media action carries field strategy"],
  ["platformAdapter.submitBoundary.requiresHumanSubmit", "confirmation boundary uses adapter boundary"],
];

for (const [expected, note] of taskBuilderChecks) {
  assertContains(taskBuilder, expected, note);
}

const launchPlanChecks = [
  ["platformAdapterId: string;", "launch plan exposes adapter id"],
  ["adapterLabel: string;", "launch plan exposes adapter label"],
  ["fieldStrategyCount: number;", "launch plan exposes field strategy count"],
  ["platformAdapterId: task.automationPlan.platformAdapter.id", "launch plan maps adapter id"],
  ["adapterLabel: task.automationPlan.platformAdapter.label", "launch plan maps adapter label"],
  ["fieldStrategyCount: Object.keys(task.automationPlan.platformAdapter.fieldStrategies).length", "launch plan maps strategy count"],
];

for (const [expected, note] of launchPlanChecks) {
  assertContains(launchPlan, expected, note);
}

const componentChecks = [
  ["平台适配", "customer-facing platform adapter preview"],
  ["automationPlanPreview.platformAdapter.label", "component renders adapter label"],
  ["automationPlanPreview.platformAdapter.mediaUploadStrategy", "component renders media upload strategy"],
  ["automationPlanPreview.platformAdapter.submitBoundary.requiresHumanSubmit", "component renders submit boundary"],
  ["locatorHints", "component can expose locator hints"],
];

for (const [expected, note] of componentChecks) {
  assertContains(exportComponent, expected, note);
}

const standardChecks = [
  ["export type PlatformId = \"douyin\" | \"xiaohongshu\" | \"wechat_channels\";", "platform standards include WeChat Channels"],
  ["id: \"wechat_channels\"", "WeChat Channels material standard"],
];

for (const [expected, note] of standardChecks) {
  assertContains(platformStandard, expected, note);
}

for (const file of [adapter, taskBuilder, launchPlan, exportComponent, platformStandard]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
  assertNotContains(file, "credentialStore", "credential store language");
}

assertContains("package.json", "\"test:platform-browser-fill-adapter\"", "package script");

console.log("platform browser fill adapter contract verified");
