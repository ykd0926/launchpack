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

const adapter = "src/lib/platform-receipt-adapter.ts";
const parser = "src/lib/external-result-intake.ts";
const form = "src/components/feedback-event-form.tsx";
const channelAction = "src/lib/channel-draft-action.ts";

const adapterChecks = [
  ["export type PlatformReceiptKind", "adapter platform kind type"],
  ["douyin", "Douyin receipt adapter"],
  ["xiaohongshu", "Xiaohongshu receipt adapter"],
  ["wechat_channels", "WeChat Channels receipt adapter"],
  ["export interface PlatformReceiptAdapterResult", "adapter result contract"],
  ["adaptPlatformReceiptText", "platform receipt adapter entry"],
  ["platformLabel", "human-readable platform label"],
  ["sourceKind", "adapter distinguishes url/id/text source"],
  ["confidence", "adapter exposes parsing confidence"],
  ["externalAcknowledgementId", "adapter preserves acknowledgement id"],
  ["submissionOutcomeStatus", "adapter maps pending/approved status"],
];

for (const [expected, note] of adapterChecks) {
  assertContains(adapter, expected, note);
}

const parserChecks = [
  ["adaptPlatformReceiptText", "acknowledgement parser delegates to platform adapter"],
  ["platform: adapted.platform", "parsed acknowledgement carries platform kind"],
  ["platformLabel: adapted.platformLabel", "parsed acknowledgement carries platform label"],
  ["sourceKind: adapted.sourceKind", "parsed acknowledgement carries source kind"],
  ["confidence: adapted.confidence", "parsed acknowledgement carries confidence"],
];

for (const [expected, note] of parserChecks) {
  assertContains(parser, expected, note);
}

const formChecks = [
  ["acknowledgementPlatformLabel", "feedback form stores detected platform label"],
  ["识别平台", "feedback form shows detected platform to user"],
  ["setAcknowledgementPlatformLabel", "feedback form updates detected platform label"],
];

for (const [expected, note] of formChecks) {
  assertContains(form, expected, note);
}

const channelChecks = [
  ["视频号", "channel draft action recognizes WeChat Channels"],
  ["channels.weixin.qq.com", "channel draft action opens WeChat Channels assistant surface"],
];

for (const [expected, note] of channelChecks) {
  assertContains(channelAction, expected, note);
}

for (const file of [adapter, parser, form, channelAction]) {
  assertNotContains(file, "connector schema", "connector schema language");
  assertNotContains(file, "attempt schema", "attempt schema language");
  assertNotContains(file, "connector job", "connector job language");
}

assertContains("package.json", '"test:platform-receipt-adapter"', "package script");

console.log("platform receipt adapter contract verified");
