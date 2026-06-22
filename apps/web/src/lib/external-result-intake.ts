import { adaptPlatformReceiptText, type PlatformReceiptKind, type PlatformReceiptSourceKind } from "./platform-receipt-adapter";

export type ExternalResultEventType = "published" | "rejected";

export interface ParsedExternalResult {
  eventType: ExternalResultEventType;
  externalUrl: string;
  rejectionReason: string;
  note: string;
}

export interface ParsedExternalAcknowledgement {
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

const urlPattern = /https?:\/\/[^\s)]+/i;
const rejectedPattern = /(rejected|declined|denied|not approved|审核拒绝|审核未通过|已驳回|被打回|拒绝|驳回)/i;
const publishedPattern = /(published|posted|live|approved|审核通过|已发布|已上线|发布成功|通过)/i;
const submittedPattern =
  /(submitted|submission|sent|received|draft|review|pending|queue|草稿|提交成功|已提交|送审|审核中|待审核|平台已接收|回执|确认)/i;
const approvedAcknowledgementPattern = /(approved|passed|审核通过|已通过|已上线|已发布|发布成功)/i;
const receiptIdPattern =
  /(?:receipt|submission|draft|review|ack|id|ID|编号|单号|回执|草稿|审核|提交)[\s#:：-]*([A-Za-z0-9][A-Za-z0-9_-]{3,})/i;

function extractFirstUrl(value: string) {
  return value.match(urlPattern)?.[0] ?? "";
}

function stripUrl(value: string, url: string) {
  return url ? value.replace(url, "").trim() : value.trim();
}

function extractReceiptId(value: string, externalUrl: string) {
  const explicitId = value.match(receiptIdPattern)?.[1] ?? "";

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

export function parseExternalResultText(input: string): ParsedExternalResult | null {
  const text = input.trim();

  if (!text) {
    return null;
  }

  const externalUrl = extractFirstUrl(text);
  const isRejected = rejectedPattern.test(text);
  const isPublished = publishedPattern.test(text) || (!!externalUrl && !isRejected);

  if (!isRejected && !isPublished) {
    return null;
  }

  return {
    eventType: isRejected ? "rejected" : "published",
    externalUrl,
    rejectionReason: isRejected ? stripUrl(text, externalUrl) : "",
    note: text,
  };
}

export function parseExternalAcknowledgementText(
  input: string,
  channel = "渠道",
): ParsedExternalAcknowledgement | null {
  const text = input.trim();

  if (!text) {
    return null;
  }

  const adapted = adaptPlatformReceiptText(text, channel);

  if (adapted) {
    return {
      platform: adapted.platform,
      platformLabel: adapted.platformLabel,
      sourceKind: adapted.sourceKind,
      confidence: adapted.confidence,
      externalAcknowledgementId: adapted.externalAcknowledgementId,
      externalAcknowledgementLabel: adapted.externalAcknowledgementLabel,
      externalUrl: adapted.externalUrl,
      submissionOutcomeStatus: adapted.submissionOutcomeStatus,
      note: adapted.note,
    };
  }

  const externalUrl = extractFirstUrl(text);
  const externalAcknowledgementId = extractReceiptId(text, externalUrl);
  const isSubmitted = submittedPattern.test(text) || !!externalAcknowledgementId || !!externalUrl;

  if (!isSubmitted) {
    return null;
  }

  const submissionOutcomeStatus = approvedAcknowledgementPattern.test(text) ? "approved" : "pending_review";
  const externalAcknowledgementLabel =
    stripUrl(text, externalUrl).slice(0, 80) ||
    (externalAcknowledgementId ? `${channel} 提交确认` : `${channel} 已接收`);

  return {
    platform: "unknown",
    platformLabel: channel,
    sourceKind: externalUrl ? "url" : externalAcknowledgementId ? "id" : "text",
    confidence: externalUrl || externalAcknowledgementId ? 0.55 : 0.35,
    externalAcknowledgementId,
    externalAcknowledgementLabel,
    externalUrl,
    submissionOutcomeStatus,
    note: text,
  };
}
