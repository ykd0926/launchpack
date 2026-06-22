export type PlatformReceiptKind = "douyin" | "xiaohongshu" | "wechat_channels" | "unknown";

export type PlatformReceiptSourceKind = "url" | "id" | "text";

export interface PlatformReceiptAdapterResult {
  platform: PlatformReceiptKind;
  platformLabel: string;
  sourceKind: PlatformReceiptSourceKind;
  confidence: number;
  externalAcknowledgementId: string;
  externalAcknowledgementLabel: string;
  externalUrl: string;
  submissionOutcomeStatus: "pending_review" | "approved";
  note: string;
}

const platformDefinitions: Array<{
  platform: PlatformReceiptKind;
  platformLabel: string;
  patterns: RegExp[];
}> = [
  {
    platform: "douyin",
    platformLabel: "抖音",
    patterns: [/douyin/i, /creator\.douyin\.com/i, /抖音/i],
  },
  {
    platform: "xiaohongshu",
    platformLabel: "小红书",
    patterns: [/xiaohongshu/i, /xhslink/i, /rednote/i, /小红书/i],
  },
  {
    platform: "wechat_channels",
    platformLabel: "视频号",
    patterns: [/channels\.weixin\.qq\.com/i, /weixin/i, /wechat/i, /视频号/i],
  },
];

const urlPattern = /https?:\/\/[^\s)]+/i;
const approvedPattern = /(approved|passed|审核通过|已通过|已上线|发布成功)/i;
const explicitIdPattern =
  /(?:receipt|submission|draft|review|ack|id|ID|编号|单号|回执|草稿|审核|提交|作品)[\s#:：-]*([A-Za-z0-9][A-Za-z0-9_-]{3,})/i;

function extractFirstUrl(value: string) {
  return value.match(urlPattern)?.[0] ?? "";
}

function extractReceiptId(value: string, externalUrl: string) {
  const explicitId = value.match(explicitIdPattern)?.[1] ?? "";

  if (explicitId) {
    return explicitId;
  }

  if (!externalUrl) {
    return "";
  }

  return (
    externalUrl
      .split(/[/?#=&]/)
      .map((part) => part.trim())
      .filter(Boolean)
      .reverse()
      .find((part) => /^[A-Za-z0-9_-]{4,}$/.test(part)) ?? ""
  );
}

function detectPlatform(text: string, channel: string) {
  const haystack = `${channel} ${text}`;
  const matched = platformDefinitions.find((definition) =>
    definition.patterns.some((pattern) => pattern.test(haystack)),
  );

  return matched ?? { platform: "unknown" as const, platformLabel: channel.trim() || "渠道" };
}

function inferSourceKind(externalUrl: string, externalAcknowledgementId: string): PlatformReceiptSourceKind {
  if (externalUrl) {
    return "url";
  }

  if (externalAcknowledgementId) {
    return "id";
  }

  return "text";
}

function scoreConfidence(platform: PlatformReceiptKind, sourceKind: PlatformReceiptSourceKind) {
  const platformScore = platform === "unknown" ? 0.25 : 0.45;
  const sourceScore = sourceKind === "url" ? 0.4 : sourceKind === "id" ? 0.32 : 0.18;

  return Math.min(0.95, Number((platformScore + sourceScore).toFixed(2)));
}

export function adaptPlatformReceiptText(input: string, channel = "渠道"): PlatformReceiptAdapterResult | null {
  const note = input.trim();

  if (!note) {
    return null;
  }

  const externalUrl = extractFirstUrl(note);
  const externalAcknowledgementId = extractReceiptId(note, externalUrl);
  const { platform, platformLabel } = detectPlatform(note, channel);
  const sourceKind = inferSourceKind(externalUrl, externalAcknowledgementId);
  const submissionOutcomeStatus = approvedPattern.test(note) ? "approved" : "pending_review";
  const externalAcknowledgementLabel =
    note.replace(externalUrl, "").trim().slice(0, 80) ||
    (externalAcknowledgementId ? `${platformLabel} 提交确认` : `${platformLabel} 已接收`);

  return {
    platform,
    platformLabel,
    sourceKind,
    confidence: scoreConfidence(platform, sourceKind),
    externalAcknowledgementId,
    externalAcknowledgementLabel,
    externalUrl,
    submissionOutcomeStatus,
    note,
  };
}
