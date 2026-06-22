import { getPlatformAdapter } from "./platforms.ts";
import type {
  PlatformSafetyTier,
  PublicTrajectoryFetchAttempt,
  PublicTrajectoryFetchReport,
  PublicTrajectoryItem,
  PublicTrajectorySnapshotInput,
  SignalPlatform,
} from "./types.ts";

export interface FetchPublicTrajectoryItemsInput {
  sourceUrls: string[];
  maxItemsPerSource?: number;
  maxPagesPerSource?: number;
  fetchHtml?: (url: string) => Promise<string>;
  fetchJson?: (url: string) => Promise<unknown>;
}

interface FetchTrajectorySourceResult {
  status: PublicTrajectoryFetchAttempt["status"];
  items: PublicTrajectoryItem[];
  attemptedPages: number;
  sampledPages: number;
  totalAvailableItems?: number;
  reason: string;
  derivedSourceUrls?: string[];
}

type DouyinVideoExtractionMode = "profile_html" | "search_result_html" | "visible_snapshot";

function inferPlatformFromUrl(url: string): SignalPlatform {
  const lower = url.toLowerCase();

  if (lower.includes("bilibili.com")) return "bilibili";
  if (lower.includes("v2ex.com")) return "v2ex";
  if (lower.includes("github.com")) return "github";
  if (lower.includes("xiaohongshu.com")) return "xiaohongshu";
  if (lower.includes("douyin.com")) return "douyin";
  if (lower.includes("weixin.qq.com") || lower.includes("mp.weixin.qq.com")) return "wechat";
  if (lower.includes("weibo.com")) return "weibo";
  if (lower.includes("zhihu.com")) return "zhihu";

  return "seed_url";
}

function normalizeMaxItems(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 10;
  }

  return Math.max(1, Math.min(Math.floor(value), 30));
}

function normalizeMaxPages(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 2;
  }

  return Math.max(1, Math.min(Math.floor(value), 5));
}

function calculateCoverageRatio(itemCount: number, totalAvailableItems: number | undefined) {
  if (!totalAvailableItems || totalAvailableItems <= 0) {
    return itemCount > 0 ? 1 : 0;
  }

  return Math.min(1, Number((itemCount / totalAvailableItems).toFixed(4)));
}

export function buildRecommendedTrajectoryNextAction(
  platform: SignalPlatform,
  status: PublicTrajectoryFetchAttempt["status"],
  itemCount: number,
  reason = "",
) {
  if (status === "sampled") {
    if (itemCount > 0) {
      return "继续用这些公开轨迹进入证据和评论采样；补充更多公开主页、公开视频或公开文章可提高覆盖。";
    }

    if (reason.includes("Derived") || reason.includes("派生")) {
      return "已从该页面派生公开来源，系统会继续抓取派生的公开视频、空间或文章链接。";
    }

    return "已识别公开来源但没有直接轨迹；继续补充该对象的公开主页、公开视频或公开文章 URL。";
  }

  if (status === "manual_review_required") {
    if (platform === "douyin") {
      return "补充该对象的公开主页、公开视频或公开搜索结果中的具体内容链接后重试。";
    }

    return "补充该对象的公开主页、公开视频、公开文章或公开主题链接后重试。";
  }

  if (status === "blocked") {
    return "不要采集该来源；改用公开报道、公开视频、公开主题或用户提供的公开链接。";
  }

  return "稍后重试，或换用同一对象的其他公开 URL。";
}

function compactText(value: string, maxLength = 220) {
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtml(value: string) {
  return decodeHtmlEntities(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function getApiCode(value: unknown): number | null {
  const record = asRecord(value);
  const code = record?.code;

  return typeof code === "number" ? code : null;
}

function hasVerificationGate(value: unknown) {
  const record = asRecord(value);
  const data = asRecord(record?.data);

  return getApiCode(value) === -352 || typeof data?.v_voucher === "string";
}

function parseBilibiliSpaceMid(sourceUrl: string) {
  const match = sourceUrl.match(/space\.bilibili\.com\/(\d+)/i);

  return match?.[1] ?? null;
}

function parseBilibiliBvid(sourceUrl: string) {
  const match = sourceUrl.match(/(?:\/video\/|[?&]bvid=)(BV[0-9A-Za-z]+)/i);

  return match?.[1] ?? null;
}

function parseBilibiliSearchKeyword(sourceUrl: string) {
  try {
    const url = new URL(sourceUrl);

    return (url.searchParams.get("keyword") || url.searchParams.get("q") || "").trim();
  } catch {
    return "";
  }
}

function parseGitHubUserHandle(sourceUrl: string) {
  const match = sourceUrl.match(/^https?:\/\/(?:www\.)?github\.com\/([^/?#]+)\/?$/i);
  const handle = match?.[1]?.trim();

  if (!handle || ["features", "topics", "marketplace", "pricing", "login", "signup"].includes(handle.toLowerCase())) {
    return null;
  }

  return handle;
}

function parseV2exMemberHandle(sourceUrl: string) {
  const match = sourceUrl.match(/^https?:\/\/(?:www\.)?v2ex\.com\/member\/([^/?#]+)\/?$/i);
  const handle = match?.[1]?.trim();

  return handle || null;
}

function toPublishedAt(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return undefined;
  }

  return new Date(value * 1000).toISOString();
}

function normalizePublishedAt(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined;
}

function stableId(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "public-page";
}

function extractMetaContent(html: string, key: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const propertyPattern = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escapedKey}["'][^>]+content=["']([^"']+)["'][^>]*>`,
    "i",
  );
  const contentFirstPattern = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escapedKey}["'][^>]*>`,
    "i",
  );

  return decodeHtmlEntities(propertyPattern.exec(html)?.[1] ?? contentFirstPattern.exec(html)?.[1] ?? "").trim();
}

function extractFirstText(html: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = pattern.exec(html);
    const text = compactText(stripHtml(match?.[1] ?? ""));

    if (text) {
      return text;
    }
  }

  return "";
}

function extractFirstHref(html: string, parentSourceUrl: string) {
  const href = /<a[^>]+href=["']([^"']+)["'][^>]*>/i.exec(html)?.[1]?.trim();

  if (!href) {
    return parentSourceUrl;
  }

  try {
    return new URL(decodeHtmlEntities(href), parentSourceUrl).toString();
  } catch {
    return parentSourceUrl;
  }
}

function normalizePublicUrl(href: string, parentSourceUrl: string) {
  try {
    const url = new URL(decodeHtmlEntities(href), parentSourceUrl);
    url.search = "";
    url.hash = url.hash.startsWith("#reply") ? url.hash : "";

    return url.toString();
  } catch {
    return "";
  }
}

function normalizeDouyinProfileHtml(html: string) {
  return decodeHtmlEntities(html)
    .replace(/\\\//g, "/")
    .replace(/\\u002f/gi, "/");
}

function normalizeDouyinVideoUrl(videoId: string) {
  return /^\d+$/.test(videoId) ? `https://www.douyin.com/video/${videoId}` : "";
}

function cleanSignalPlatform(platform: string | undefined, sourceUrl: string): SignalPlatform {
  const normalized = (platform ?? "").trim().toLowerCase();
  const adapter = getPlatformAdapter(normalized);

  return adapter?.platform ?? inferPlatformFromUrl(sourceUrl);
}

function buildDouyinVideoTrajectoryItem(
  videoId: string,
  title: string,
  parentSourceUrl: string,
  extractionMode: DouyinVideoExtractionMode = "profile_html",
): PublicTrajectoryItem | null {
  const sourceUrl = normalizeDouyinVideoUrl(videoId);

  if (!sourceUrl) {
    return null;
  }

  const normalizedTitle = compactText(title || "Douyin public video candidate", 120);
  const modeLabel =
    extractionMode === "visible_snapshot"
      ? "visible browser snapshot"
      : extractionMode === "search_result_html"
        ? "search result HTML"
        : "profile HTML";

  return {
    id: `douyin_video_${stableId(sourceUrl)}`,
    platform: "douyin",
    itemType: "video",
    sourceUrl,
    title: normalizedTitle,
    summary: compactText(
      `Visible public Douyin video candidate extracted from ${modeLabel}: ${normalizedTitle}. Manual confirmation required before evidence use.`,
    ),
    parentSourceUrl,
    canFeedCommentSampling: false,
  };
}

function inferTrajectoryItemType(platform: SignalPlatform, sourceUrl: string): PublicTrajectoryItem["itemType"] {
  if (platform === "bilibili" && /bilibili\.com\/video\/BV/i.test(sourceUrl)) {
    return "video";
  }

  if (platform === "wechat" || sourceUrl.includes("zhuanlan.zhihu.com")) {
    return "article";
  }

  return sourceUrl.includes("/t/") || sourceUrl.includes("/status/") ? "post" : "article";
}

function canFeedCommentSampling(platform: SignalPlatform, sourceUrl: string) {
  if (!sourceUrl.startsWith("http")) {
    return false;
  }

  return ["bilibili", "v2ex", "wechat", "zhihu", "weibo", "douyin", "xiaohongshu"].includes(platform);
}

function parseBilibiliTotalAvailableItems(responseJson: unknown) {
  const data = asRecord(asRecord(responseJson)?.data);
  const page = asRecord(data?.page);
  const count = page?.count;

  return typeof count === "number" && Number.isFinite(count) && count >= 0 ? count : undefined;
}

function parseBilibiliSearchTotalAvailableItems(responseJson: unknown) {
  const data = asRecord(asRecord(responseJson)?.data);
  const numResults = data?.numResults;
  const numPages = data?.numPages;

  if (typeof numResults === "number" && Number.isFinite(numResults) && numResults >= 0) {
    return Math.floor(numResults);
  }

  if (typeof numPages === "number" && Number.isFinite(numPages) && numPages >= 0) {
    return Math.floor(numPages);
  }

  return undefined;
}

export function parseBilibiliSpaceVideos(
  responseJson: unknown,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const data = asRecord(asRecord(responseJson)?.data);
  const list = asRecord(data?.list);
  const videos = Array.isArray(list?.vlist) ? list.vlist : [];
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  for (const video of videos) {
    const record = asRecord(video);
    const bvid = typeof record?.bvid === "string" ? record.bvid.trim() : "";

    if (!bvid || seen.has(bvid)) {
      continue;
    }

    seen.add(bvid);
    const title = compactText(typeof record?.title === "string" ? record.title : "Bilibili public video");
    const summary = compactText(typeof record?.description === "string" ? record.description : title);

    items.push({
      id: `bilibili_video_${bvid}`,
      platform: "bilibili",
      itemType: "video",
      sourceUrl: `https://www.bilibili.com/video/${bvid}`,
      title,
      summary,
      publishedAt: toPublishedAt(record?.created),
      parentSourceUrl,
      canFeedCommentSampling: true,
    });

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

export function parseBilibiliPublicVideo(
  responseJson: unknown,
  parentSourceUrl: string,
): PublicTrajectoryItem[] {
  const data = asRecord(asRecord(responseJson)?.data);
  const bvid =
    (typeof data?.bvid === "string" && data.bvid.trim()) ||
    parseBilibiliBvid(parentSourceUrl);

  if (!bvid) {
    return [];
  }

  const title = compactText(typeof data?.title === "string" ? data.title : "Bilibili public video", 120);
  const description = typeof data?.desc === "string" ? data.desc : "";
  const duration = typeof data?.duration === "number" && Number.isFinite(data.duration)
    ? `Duration: ${Math.round(data.duration)}s. `
    : "";
  const stat = asRecord(data?.stat);
  const replyCount = typeof stat?.reply === "number" && Number.isFinite(stat.reply)
    ? `Public replies: ${Math.floor(stat.reply)}. `
    : "";
  const summary = compactText(`${duration}${replyCount}${description || title}`);

  return [
    {
      id: `bilibili_video_${bvid}`,
      platform: "bilibili",
      itemType: "video",
      sourceUrl: `https://www.bilibili.com/video/${bvid}`,
      title,
      summary,
      publishedAt: toPublishedAt(data?.pubdate),
      parentSourceUrl,
      canFeedCommentSampling: true,
    },
  ];
}

export function deriveBilibiliSpaceUrlFromVideo(responseJson: unknown): string[] {
  const data = asRecord(asRecord(responseJson)?.data);
  const owner = asRecord(data?.owner);
  const mid = owner?.mid;
  const normalizedMid =
    typeof mid === "number" && Number.isFinite(mid)
      ? String(Math.floor(mid))
      : typeof mid === "string" && /^\d+$/.test(mid.trim())
        ? mid.trim()
        : "";

  return normalizedMid ? [`https://space.bilibili.com/${normalizedMid}`] : [];
}

export function parseBilibiliSearchTrajectorySources(
  html: string,
  parentSourceUrl: string,
  maxSources = 10,
): string[] {
  const limit = normalizeMaxItems(maxSources);
  const hrefs = html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>/gi);
  const sourceUrls: string[] = [];
  const seen = new Set<string>();

  for (const match of hrefs) {
    const normalizedUrl = normalizePublicUrl(match[1] ?? "", parentSourceUrl);

    if (
      !normalizedUrl ||
      seen.has(normalizedUrl) ||
      !(
        /https:\/\/www\.bilibili\.com\/video\/BV[0-9A-Za-z]+/i.test(normalizedUrl) ||
        /https:\/\/space\.bilibili\.com\/\d+\/?$/i.test(normalizedUrl)
      )
    ) {
      continue;
    }

    seen.add(normalizedUrl);
    sourceUrls.push(normalizedUrl);

    if (sourceUrls.length >= limit) {
      break;
    }
  }

  return sourceUrls;
}

function collectBilibiliSearchApiRecords(value: unknown): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  const visit = (node: unknown) => {
    if (records.length >= 100) {
      return;
    }

    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item);
      }

      return;
    }

    const record = asRecord(node);

    if (!record) {
      return;
    }

    if (typeof record.bvid === "string" || typeof record.mid === "number" || typeof record.mid === "string") {
      records.push(record);
    }

    for (const value of Object.values(record)) {
      if (Array.isArray(value)) {
        visit(value);
      }
    }
  };

  visit(asRecord(value)?.data);

  return records;
}

export function parseBilibiliSearchApiTrajectorySources(
  responseJson: unknown,
  parentSourceUrl: string,
  maxSources = 10,
): string[] {
  const limit = normalizeMaxItems(maxSources);
  const sourceUrls: string[] = [];
  const seen = new Set<string>();

  for (const record of collectBilibiliSearchApiRecords(responseJson)) {
    const bvid = typeof record.bvid === "string" ? record.bvid.trim() : "";
    const mid =
      typeof record.mid === "number" && Number.isFinite(record.mid)
        ? String(Math.floor(record.mid))
        : typeof record.mid === "string" && /^\d+$/.test(record.mid.trim())
          ? record.mid.trim()
          : "";
    const candidates = [
      bvid ? `https://www.bilibili.com/video/${bvid}` : "",
      mid ? `https://space.bilibili.com/${mid}` : "",
    ];

    for (const candidate of candidates) {
      if (!candidate || seen.has(candidate)) {
        continue;
      }

      seen.add(candidate);
      sourceUrls.push(candidate);

      if (sourceUrls.length >= limit) {
        return sourceUrls;
      }
    }
  }

  if (sourceUrls.length === 0) {
    return parseBilibiliSearchTrajectorySources("", parentSourceUrl, maxSources);
  }

  return sourceUrls;
}

export function parseDouyinProfileVideoLinks(
  html: string,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const normalizedHtml = normalizeDouyinProfileHtml(html);
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  const pushCandidate = (videoId: string, title: string) => {
    const item = buildDouyinVideoTrajectoryItem(videoId, title, parentSourceUrl, "profile_html");

    if (!item || seen.has(item.sourceUrl)) {
      return;
    }

    seen.add(item.sourceUrl);
    items.push(item);
  };

  for (const match of normalizedHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const normalizedHref = normalizePublicUrl(match[1] ?? "", parentSourceUrl);
    const videoId = /douyin\.com\/video\/(\d+)/i.exec(normalizedHref)?.[1];

    if (videoId) {
      pushCandidate(videoId, compactText(stripHtml(match[2] ?? ""), 120));
    }

    if (items.length >= limit) {
      return items;
    }
  }

  for (const match of normalizedHtml.matchAll(/(?:https?:)?\/\/(?:www\.)?douyin\.com\/video\/(\d+)|(?:^|["'=\s(])\/video\/(\d+)/gi)) {
    pushCandidate(match[1] ?? match[2] ?? "", "Douyin public video candidate");

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

export function parseDouyinSearchTrajectoryItems(
  html: string,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const normalizedHtml = normalizeDouyinProfileHtml(html);
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();
  const pushCandidate = (videoId: string, title: string) => {
    if (items.length >= limit) {
      return;
    }

    const item = buildDouyinVideoTrajectoryItem(videoId, title, parentSourceUrl, "search_result_html");

    if (!item || seen.has(item.sourceUrl)) {
      return;
    }

    seen.add(item.sourceUrl);
    items.push(item);
  };
  const parseVideoIdFromHref = (href: string) => {
    const normalizedHref = normalizeDouyinProfileHtml(decodeHtmlEntities(href));
    let absoluteHref = normalizedHref;

    try {
      absoluteHref = new URL(normalizedHref, parentSourceUrl).toString();
    } catch {
      // Keep the raw href below; regex extraction still handles visible relative links.
    }

    return (
      /(?:^|\/)video\/(\d+)/i.exec(absoluteHref)?.[1] ||
      /[?&](?:modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)=(\d+)/i.exec(absoluteHref)?.[1] ||
      ""
    );
  };

  for (const match of normalizedHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    pushCandidate(parseVideoIdFromHref(match[1] ?? ""), compactText(stripHtml(match[2] ?? ""), 120));

    if (items.length >= limit) {
      return items;
    }
  }

  for (const match of normalizedHtml.matchAll(/(?:https?:)?\/\/(?:www\.)?douyin\.com\/video\/(\d+)|(?:^|["'=\s(])\/video\/(\d+)/gi)) {
    pushCandidate(match[1] ?? match[2] ?? "", "Douyin public search video candidate");

    if (items.length >= limit) {
      return items;
    }
  }

  const idPatterns = [
    /[?&](modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)=(\d+)/gi,
    /["'](modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)["']\s*:\s*["']?(\d+)/gi,
    /\b(modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)\b\s*[:=]\s*["']?(\d+)/gi,
  ];

  for (const pattern of idPatterns) {
    for (const match of normalizedHtml.matchAll(pattern)) {
      pushCandidate(match[2] ?? "", deriveSnapshotTitle(normalizedHtml, match.index ?? 0));

      if (items.length >= limit) {
        return items;
      }
    }
  }

  return items;
}

function deriveSnapshotTitle(snapshotText: string, matchIndex: number) {
  const lineStart = Math.max(snapshotText.lastIndexOf("\n", matchIndex) + 1, 0);
  const nextLineBreak = snapshotText.indexOf("\n", matchIndex);
  const lineEnd = nextLineBreak === -1 ? snapshotText.length : nextLineBreak;
  const line = snapshotText.slice(lineStart, lineEnd);
  const cleaned = compactText(
    line
      .replace(/https?:\/\/\S+/gi, " ")
      .replace(/(?:href|modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)\s*[:=]\s*["']?\d+["']?/gi, " ")
      .replace(/\/video\/\d+/gi, " ")
      .replace(/[{}[\],]+/g, " ")
      .replace(/["']/g, " "),
    120,
  );

  return cleaned || "Douyin public video candidate";
}

export function parseDouyinVisibleSnapshotVideoLinks(
  snapshotText: string,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const normalizedText = normalizeDouyinProfileHtml(snapshotText);
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();
  const pushCandidate = (videoId: string, title: string) => {
    if (items.length >= limit) {
      return;
    }

    const item = buildDouyinVideoTrajectoryItem(videoId, title, parentSourceUrl, "visible_snapshot");

    if (!item || seen.has(item.sourceUrl)) {
      return;
    }

    seen.add(item.sourceUrl);
    items.push(item);
  };

  for (const item of parseDouyinProfileVideoLinks(normalizedText, parentSourceUrl, limit)) {
    pushCandidate(item.sourceUrl.match(/\/video\/(\d+)/)?.[1] ?? "", item.title);
  }

  const idPatterns = [
    /[?&](modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)=(\d+)/gi,
    /["'](modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)["']\s*:\s*["']?(\d+)/gi,
    /\b(modal_id|aweme_id|awemeId|group_id|groupId|video_id|videoId|item_id|itemId)\b\s*[:=]\s*["']?(\d+)/gi,
  ];

  for (const pattern of idPatterns) {
    for (const match of normalizedText.matchAll(pattern)) {
      pushCandidate(match[2] ?? "", deriveSnapshotTitle(normalizedText, match.index ?? 0));

      if (items.length >= limit) {
        return items;
      }
    }
  }

  return items;
}

export function buildPublicTrajectorySnapshotReport(input: {
  snapshots: PublicTrajectorySnapshotInput[];
  maxItemsPerSnapshot?: number;
}): PublicTrajectoryFetchReport {
  const maxItemsPerSnapshot = normalizeMaxItems(input.maxItemsPerSnapshot);
  const attempts: PublicTrajectoryFetchAttempt[] = [];
  const items: PublicTrajectoryItem[] = [];
  const seenItemUrls = new Set<string>();
  const skippedSources: string[] = [];
  const errors: string[] = [];

  for (const [index, snapshot] of input.snapshots.entries()) {
    const sourceUrl = snapshot.sourceUrl.trim() || `manual://public-trajectory-snapshot/${index + 1}`;
    const platform = cleanSignalPlatform(snapshot.platform, sourceUrl);
    const adapter = getPlatformAdapter(platform);
    const collectionMode = adapter?.tier ?? "manual_review_only";
    const capturedText = snapshot.capturedText.trim();
    let snapshotItems: PublicTrajectoryItem[] = [];
    let status: PublicTrajectoryFetchAttempt["status"] = "manual_review_required";
    let reason = "No visible public trajectory candidates were found in the supplied snapshot.";

    if (collectionMode === "blocked") {
      attempts.push(buildAttempt(platform, sourceUrl, "blocked", collectionMode, 0, 0, 0, undefined, "Platform is blocked by safety policy."));
      skippedSources.push(sourceUrl);
      continue;
    }

    if (!capturedText) {
      attempts.push(
        buildAttempt(
          platform,
          sourceUrl,
          "manual_review_required",
          collectionMode,
          0,
          1,
          0,
          undefined,
          "Snapshot text is empty; paste visible public video links or page text first.",
        ),
      );
      skippedSources.push(sourceUrl);
      continue;
    }

    if (platform === "douyin" || /douyin\.com/i.test(capturedText)) {
      snapshotItems = parseDouyinVisibleSnapshotVideoLinks(capturedText, sourceUrl, maxItemsPerSnapshot);
      status = snapshotItems.length > 0 ? "sampled" : "manual_review_required";
      reason =
        snapshotItems.length > 0
          ? "Extracted visible public Douyin video candidates from a user-supplied public snapshot or URL list; manual confirmation is required before evidence use."
          : "No visible public Douyin video IDs were found in the supplied snapshot; paste visible public video links or modal URLs.";
    }

    const newItems = snapshotItems.filter((item) => {
      if (seenItemUrls.has(item.sourceUrl)) {
        return false;
      }

      seenItemUrls.add(item.sourceUrl);
      return true;
    });

    items.push(...newItems);
    attempts.push(
      buildAttempt(
        platform,
        sourceUrl,
        newItems.length > 0 ? "sampled" : status,
        collectionMode,
        newItems.length,
        1,
        newItems.length > 0 ? 1 : 0,
        Math.max(newItems.length, snapshotItems.length),
        reason,
      ),
    );

    if (newItems.length === 0) {
      skippedSources.push(sourceUrl);
    }
  }

  const totalItems = items.length;
  const totalAvailableItems = attempts.reduce((sum, attempt) => sum + (attempt.totalAvailableItems ?? attempt.itemCount), 0);

  return {
    attemptedAt: new Date().toISOString(),
    attempts,
    items,
    totalItems,
    totalAvailableItems,
    coverageRatio: calculateCoverageRatio(totalItems, totalAvailableItems),
    skippedSources,
    errors,
  };
}

export function parseGitHubPublicRepositories(
  responseJson: unknown,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const repos = Array.isArray(responseJson) ? responseJson : [];
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  for (const repo of repos) {
    const record = asRecord(repo);
    const isPrivate = record?.private === true;
    const htmlUrl = typeof record?.html_url === "string" ? record.html_url.trim() : "";
    const name = typeof record?.name === "string" ? record.name.trim() : "";

    if (isPrivate || !htmlUrl || !name || seen.has(htmlUrl)) {
      continue;
    }

    seen.add(htmlUrl);
    const description = typeof record?.description === "string" ? record.description : "";
    const language = typeof record?.language === "string" && record.language.trim() ? `Language: ${record.language.trim()}. ` : "";
    const forkNote = record?.fork === true ? "Forked public repository. " : "";
    const summary = compactText(`${language}${forkNote}${description || "Public GitHub repository."}`);

    items.push({
      id: `github_repository_${stableId(htmlUrl)}`,
      platform: "github",
      itemType: "repository",
      sourceUrl: htmlUrl,
      title: compactText(name, 120),
      summary,
      publishedAt: normalizePublishedAt(typeof record?.updated_at === "string" ? record.updated_at : undefined),
      parentSourceUrl,
      canFeedCommentSampling: false,
    });

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

export function parseGitHubPublicEvents(
  responseJson: unknown,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const events = Array.isArray(responseJson) ? responseJson : [];
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  for (const event of events) {
    const record = asRecord(event);
    const payload = asRecord(record?.payload);
    const repo = asRecord(record?.repo);
    const eventType = typeof record?.type === "string" ? record.type : "";
    const action = typeof payload?.action === "string" ? payload.action : "";
    const repoName = typeof repo?.name === "string" ? repo.name.trim() : "public GitHub repository";
    let sourceUrl = "";
    let title = "";
    let body = "";
    let itemType: PublicTrajectoryItem["itemType"] | null = null;

    if (eventType === "IssueCommentEvent" || eventType === "CommitCommentEvent" || eventType === "PullRequestReviewCommentEvent") {
      const comment = asRecord(payload?.comment);
      const issue = asRecord(payload?.issue);
      sourceUrl = typeof comment?.html_url === "string" ? comment.html_url.trim() : "";
      title = typeof issue?.title === "string" ? issue.title.trim() : "Public GitHub comment";
      body = typeof comment?.body === "string" ? comment.body : "";
      itemType = "reply";
    }

    if (eventType === "IssuesEvent") {
      const issue = asRecord(payload?.issue);
      sourceUrl = typeof issue?.html_url === "string" ? issue.html_url.trim() : "";
      title = typeof issue?.title === "string" ? issue.title.trim() : "Public GitHub issue";
      body = typeof issue?.body === "string" ? issue.body : "";
      itemType = "post";
    }

    if (eventType === "PullRequestEvent") {
      const pullRequest = asRecord(payload?.pull_request);
      sourceUrl = typeof pullRequest?.html_url === "string" ? pullRequest.html_url.trim() : "";
      title = typeof pullRequest?.title === "string" ? pullRequest.title.trim() : "Public GitHub pull request";
      body = typeof pullRequest?.body === "string" ? pullRequest.body : "";
      itemType = "profile_update";
    }

    if (!itemType || !sourceUrl || seen.has(sourceUrl)) {
      continue;
    }

    seen.add(sourceUrl);
    const actionLabel = action ? `${action} ` : "";
    const summary = compactText(`${actionLabel}${eventType} in ${repoName}. ${body || title}`);

    items.push({
      id: `github_event_${stableId(sourceUrl)}`,
      platform: "github",
      itemType,
      sourceUrl,
      title: compactText(title, 120),
      summary,
      publishedAt: normalizePublishedAt(typeof record?.created_at === "string" ? record.created_at : undefined),
      parentSourceUrl,
      canFeedCommentSampling: false,
    });

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

function extractContextAround(html: string, index: number, fallback: string) {
  const blockStart = Math.max(0, html.lastIndexOf("<div", index));
  const blockEnd = html.indexOf("</div>", index);
  const block = blockEnd > blockStart ? html.slice(blockStart, blockEnd + "</div>".length) : html.slice(index, index + 320);
  const context = compactText(stripHtml(block).replace(fallback, " "));

  return context || fallback;
}

export function parseV2exMemberTrajectoryItems(
  html: string,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const anchors = html.matchAll(/<a[^>]+href=["']([^"']*\/t\/\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi);
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  for (const match of anchors) {
    const href = decodeHtmlEntities(match[1] ?? "").trim();
    const title = compactText(stripHtml(match[2] ?? ""), 120);
    const index = match.index ?? 0;

    if (!href || !title) {
      continue;
    }

    let sourceUrl: string;

    try {
      sourceUrl = new URL(href, parentSourceUrl).toString();
    } catch {
      continue;
    }

    if (!/v2ex\.com\/t\/\d+/i.test(sourceUrl) || seen.has(sourceUrl)) {
      continue;
    }

    seen.add(sourceUrl);
    const itemType: PublicTrajectoryItem["itemType"] = sourceUrl.includes("#reply") ? "reply" : "post";

    items.push({
      id: `v2ex_${itemType}_${stableId(sourceUrl)}`,
      platform: "v2ex",
      itemType,
      sourceUrl,
      title,
      summary: extractContextAround(html, index, title),
      parentSourceUrl,
      canFeedCommentSampling: true,
    });

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

export function parsePublicPageTrajectoryItems(
  html: string,
  parentSourceUrl: string,
  maxItems = 10,
): PublicTrajectoryItem[] {
  const limit = normalizeMaxItems(maxItems);
  const platform = inferPlatformFromUrl(parentSourceUrl);
  const pageTitle =
    extractMetaContent(html, "og:title") ||
    extractFirstText(html, [/<title[^>]*>([\s\S]*?)<\/title>/i, /<h1[^>]*>([\s\S]*?)<\/h1>/i]);
  const pageDescription =
    extractMetaContent(html, "og:description") ||
    extractMetaContent(html, "description") ||
    extractFirstText(html, [/<p[^>]*>([\s\S]*?)<\/p>/i]);
  const pagePublishedAt = normalizePublishedAt(
    extractMetaContent(html, "article:published_time") ||
      /<time[^>]+datetime=["']([^"']+)["'][^>]*>/i.exec(html)?.[1],
  );
  const articleBlocks = [...html.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/gi)].map((match) => match[1] ?? "");
  const blocks = articleBlocks.length > 0 ? articleBlocks : [html];
  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();

  for (const block of blocks) {
    const sourceUrl = extractFirstHref(block, parentSourceUrl);
    const title =
      extractFirstText(block, [
        /<h1[^>]*>([\s\S]*?)<\/h1>/i,
        /<h2[^>]*>([\s\S]*?)<\/h2>/i,
        /<h3[^>]*>([\s\S]*?)<\/h3>/i,
        /<a[^>]*>([\s\S]*?)<\/a>/i,
      ]) ||
      pageTitle ||
      "Public page trajectory item";
    const summary =
      extractFirstText(block, [/<p[^>]*>([\s\S]*?)<\/p>/i]) ||
      pageDescription ||
      compactText(stripHtml(block), 220);
    const publishedAt = normalizePublishedAt(/<time[^>]+datetime=["']([^"']+)["'][^>]*>/i.exec(block)?.[1]) ?? pagePublishedAt;

    if (!title || seen.has(sourceUrl)) {
      continue;
    }

    seen.add(sourceUrl);
    items.push({
      id: `public_page_${stableId(`${platform}-${sourceUrl}`)}`,
      platform,
      itemType: inferTrajectoryItemType(platform, sourceUrl),
      sourceUrl,
      title: compactText(title, 120),
      summary: compactText(summary || title),
      publishedAt,
      parentSourceUrl,
      canFeedCommentSampling: canFeedCommentSampling(platform, sourceUrl),
    });

    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

async function defaultFetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      "accept": "application/json,text/plain,*/*",
      "referer": "https://space.bilibili.com/",
      "user-agent": "ai-cold-start-personal-signal-research/0.1 public-trajectory-sampler",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

async function defaultFetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "accept": "text/html,application/xhtml+xml",
      "user-agent": "ai-cold-start-personal-signal-research/0.1 public-trajectory-page-reader",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.text();
}

function buildAttempt(
  platform: SignalPlatform,
  sourceUrl: string,
  status: PublicTrajectoryFetchAttempt["status"],
  collectionMode: PlatformSafetyTier,
  itemCount: number,
  attemptedPages: number,
  sampledPages: number,
  totalAvailableItems: number | undefined,
  reason: string,
): PublicTrajectoryFetchAttempt {
  return {
    platform,
    sourceUrl,
    status,
    collectionMode,
    itemCount,
    attemptedPages,
    sampledPages,
    totalAvailableItems,
    coverageRatio: calculateCoverageRatio(itemCount, totalAvailableItems),
    reason,
    recommendedNextAction: buildRecommendedTrajectoryNextAction(platform, status, itemCount, reason),
  };
}

function isSupportedBilibiliSpace(platform: SignalPlatform, sourceUrl: string) {
  return platform === "bilibili" && Boolean(parseBilibiliSpaceMid(sourceUrl));
}

function isSupportedBilibiliVideo(platform: SignalPlatform, sourceUrl: string) {
  return platform === "bilibili" && Boolean(parseBilibiliBvid(sourceUrl));
}

function isSupportedBilibiliSearchPage(platform: SignalPlatform, sourceUrl: string) {
  return platform === "bilibili" && /search\.bilibili\.com\//i.test(sourceUrl);
}

function isSupportedGitHubUser(platform: SignalPlatform, sourceUrl: string) {
  return platform === "github" && Boolean(parseGitHubUserHandle(sourceUrl));
}

function isSupportedV2exMember(platform: SignalPlatform, sourceUrl: string) {
  return platform === "v2ex" && Boolean(parseV2exMemberHandle(sourceUrl));
}

function isSupportedDouyinProfile(platform: SignalPlatform, sourceUrl: string) {
  if (platform !== "douyin") {
    return false;
  }

  try {
    const url = new URL(sourceUrl);

    return /(?:^|\.)douyin\.com$/i.test(url.hostname) && /^\/user\/[^/?#]+\/?$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function isSupportedDouyinSearchPage(platform: SignalPlatform, sourceUrl: string) {
  if (platform !== "douyin") {
    return false;
  }

  try {
    const url = new URL(sourceUrl);

    return /(?:^|\.)douyin\.com$/i.test(url.hostname) && /^\/search\/[^/?#]+\/?$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function isSupportedPublicHtmlPage(platform: SignalPlatform, sourceUrl: string) {
  if (!sourceUrl.startsWith("http")) {
    return false;
  }

  if (platform === "wechat") {
    return /mp\.weixin\.qq\.com\/s[/?]/i.test(sourceUrl);
  }

  if (platform === "zhihu") {
    return /zhihu\.com\/(question|p|zvideo|column|people)\//i.test(sourceUrl);
  }

  if (platform === "v2ex") {
    return /v2ex\.com\/(t|member)\//i.test(sourceUrl);
  }

  if (platform === "github") {
    return /github\.com\/[^/]+(?:\/[^/]+)?/i.test(sourceUrl);
  }

  return platform === "seed_url";
}

async function fetchBilibiliSpaceTrajectory(
  sourceUrl: string,
  maxItems: number,
  maxPages: number,
  fetchJson: (url: string) => Promise<unknown>,
): Promise<FetchTrajectorySourceResult> {
  const mid = parseBilibiliSpaceMid(sourceUrl);

  if (!mid) {
    return {
      status: "manual_review_required",
      items: [],
      attemptedPages: 0,
      sampledPages: 0,
      reason: "Bilibili source is not a recognizable public space URL.",
    };
  }

  const items: PublicTrajectoryItem[] = [];
  const seen = new Set<string>();
  let totalAvailableItems: number | undefined;
  let attemptedPages = 0;
  let sampledPages = 0;

  for (let page = 1; page <= maxPages && items.length < maxItems; page += 1) {
    const apiUrl = `https://api.bilibili.com/x/space/wbi/arc/search?mid=${encodeURIComponent(
      mid,
    )}&pn=${page}&ps=${normalizeMaxItems(maxItems)}&order=pubdate`;
    const responseJson = await fetchJson(apiUrl);
    attemptedPages += 1;
    const code = getApiCode(responseJson);

    if (code !== 0) {
      return {
        status: hasVerificationGate(responseJson) ? "manual_review_required" : "failed",
        items,
        attemptedPages,
        sampledPages,
        totalAvailableItems,
        reason: hasVerificationGate(responseJson)
          ? "Bilibili public space trajectory endpoint requires browser verification in this environment."
          : `Bilibili public space trajectory endpoint returned code ${code ?? "unknown"}.`,
      };
    }

    totalAvailableItems ??= parseBilibiliTotalAvailableItems(responseJson);
    const pageItems = parseBilibiliSpaceVideos(responseJson, sourceUrl, maxItems - items.length);

    if (pageItems.length === 0) {
      break;
    }

    sampledPages += 1;

    for (const item of pageItems) {
      if (seen.has(item.sourceUrl) || items.length >= maxItems) {
        continue;
      }

      seen.add(item.sourceUrl);
      items.push(item);
    }

    if (totalAvailableItems && items.length >= totalAvailableItems) {
      break;
    }
  }

  return {
    status: items.length > 0 ? "sampled" : "failed",
    items,
    attemptedPages,
    sampledPages,
    totalAvailableItems,
    reason:
      items.length > 0
        ? "Sampled paginated public Bilibili videos from the account space trajectory endpoint."
        : "No public Bilibili videos found for this space.",
  };
}

async function fetchBilibiliVideoTrajectory(
  sourceUrl: string,
  fetchJson: (url: string) => Promise<unknown>,
): Promise<FetchTrajectorySourceResult> {
  const bvid = parseBilibiliBvid(sourceUrl);

  if (!bvid) {
    return {
      status: "manual_review_required",
      items: [],
      attemptedPages: 0,
      sampledPages: 0,
      reason: "Bilibili source is not a recognizable public BV video URL.",
    };
  }

  const responseJson = await fetchJson(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`);
  const code = getApiCode(responseJson);

  if (code !== 0) {
    return {
      status: hasVerificationGate(responseJson) ? "manual_review_required" : "failed",
      items: [],
      attemptedPages: 1,
      sampledPages: 0,
      totalAvailableItems: 0,
      reason: hasVerificationGate(responseJson)
        ? "Bilibili public video metadata endpoint requires browser verification in this environment."
        : `Bilibili public video metadata endpoint returned code ${code ?? "unknown"}.`,
    };
  }

  const items = parseBilibiliPublicVideo(responseJson, sourceUrl);

  return {
    status: items.length > 0 ? "sampled" : "failed",
    items,
    attemptedPages: 1,
    sampledPages: items.length > 0 ? 1 : 0,
    totalAvailableItems: items.length,
    derivedSourceUrls: deriveBilibiliSpaceUrlFromVideo(responseJson),
    reason:
      items.length > 0
        ? "Sampled public Bilibili video metadata from the no-login video view endpoint."
        : "No public Bilibili video metadata found.",
  };
}

async function fetchBilibiliSearchTrajectory(
  sourceUrl: string,
  maxItems: number,
  maxPages: number,
  fetchHtml: (url: string) => Promise<string>,
  fetchJson: (url: string) => Promise<unknown>,
): Promise<FetchTrajectorySourceResult> {
  const keyword = parseBilibiliSearchKeyword(sourceUrl);
  const derivedSourceUrls: string[] = [];
  const seen = new Set<string>();
  let attemptedPages = 0;
  let sampledPages = 0;
  let totalAvailableItems: number | undefined;

  if (keyword) {
    try {
      for (let page = 1; page <= maxPages && derivedSourceUrls.length < maxItems; page += 1) {
        const searchUrl = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(
          keyword,
        )}&page=${page}`;
        const searchJson = await fetchJson(searchUrl);
        attemptedPages += 1;
        const code = getApiCode(searchJson);

        if (code !== 0) {
          break;
        }

        totalAvailableItems ??= parseBilibiliSearchTotalAvailableItems(searchJson);
        const pageSourceUrls = parseBilibiliSearchApiTrajectorySources(
          searchJson,
          sourceUrl,
          maxItems - derivedSourceUrls.length,
        );

        if (pageSourceUrls.length === 0) {
          break;
        }

        sampledPages += 1;

        for (const pageSourceUrl of pageSourceUrls) {
          if (seen.has(pageSourceUrl) || derivedSourceUrls.length >= maxItems) {
            continue;
          }

          seen.add(pageSourceUrl);
          derivedSourceUrls.push(pageSourceUrl);
        }
      }
    } catch {
      // Keep the HTML fallback below for environments where the public search API is unavailable.
    }
  }

  if (derivedSourceUrls.length > 0) {
    return {
      status: "sampled",
      items: [],
      attemptedPages,
      sampledPages,
      totalAvailableItems: totalAvailableItems ?? 0,
      derivedSourceUrls,
      reason: "Derived public Bilibili video and space URLs from the no-login public search API.",
    };
  }

  const html = await fetchHtml(sourceUrl);
  const htmlDerivedSourceUrls = parseBilibiliSearchTrajectorySources(html, sourceUrl, maxItems);

  return {
    status: htmlDerivedSourceUrls.length > 0 ? "sampled" : "failed",
    items: [],
    attemptedPages: attemptedPages + 1,
    sampledPages: htmlDerivedSourceUrls.length > 0 ? sampledPages + 1 : sampledPages,
    totalAvailableItems: htmlDerivedSourceUrls.length,
    derivedSourceUrls: htmlDerivedSourceUrls,
    reason:
      htmlDerivedSourceUrls.length > 0
        ? "Derived public Bilibili video and space URLs from the visible no-login search result page."
        : "No public Bilibili video or space URLs found on the search result page.",
  };
}

async function fetchGitHubPublicRepositoryTrajectory(
  sourceUrl: string,
  maxItems: number,
  fetchJson: (url: string) => Promise<unknown>,
): Promise<FetchTrajectorySourceResult> {
  const handle = parseGitHubUserHandle(sourceUrl);

  if (!handle) {
    return {
      status: "manual_review_required",
      items: [],
      attemptedPages: 0,
      sampledPages: 0,
      reason: "GitHub source is not a recognizable public user profile URL.",
    };
  }

  const responseJson = await fetchJson(
    `https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=updated&per_page=${normalizeMaxItems(maxItems)}`,
  );
  const repoItems = parseGitHubPublicRepositories(responseJson, sourceUrl, maxItems);
  let eventItems: PublicTrajectoryItem[] = [];
  let attemptedPages = 1;
  let sampledPages = repoItems.length > 0 ? 1 : 0;
  let eventsReason = "";

  if (repoItems.length < maxItems) {
    attemptedPages += 1;

    try {
      const publicEventsJson = await fetchJson(
        `https://api.github.com/users/${encodeURIComponent(handle)}/events/public?per_page=${normalizeMaxItems(maxItems)}`,
      );
      eventItems = parseGitHubPublicEvents(publicEventsJson, sourceUrl, maxItems - repoItems.length);
      sampledPages += eventItems.length > 0 ? 1 : 0;
    } catch (error) {
      eventsReason = ` Public events endpoint unavailable: ${error instanceof Error ? error.message : "unknown error"}.`;
    }
  }

  const seen = new Set<string>();
  const items = [...repoItems, ...eventItems].filter((item) => {
    if (seen.has(item.sourceUrl)) {
      return false;
    }

    seen.add(item.sourceUrl);
    return true;
  }).slice(0, maxItems);

  return {
    status: items.length > 0 ? "sampled" : "failed",
    items,
    attemptedPages,
    sampledPages,
    totalAvailableItems: items.length,
    reason:
      items.length > 0
        ? `Sampled public GitHub repositories and public activity events from no-login endpoints.${eventsReason}`
        : "No public GitHub repository or public event trajectory found for this profile.",
  };
}

export async function fetchPublicTrajectoryItems(
  input: FetchPublicTrajectoryItemsInput,
): Promise<PublicTrajectoryFetchReport> {
  const maxItemsPerSource = normalizeMaxItems(input.maxItemsPerSource);
  const maxPagesPerSource = normalizeMaxPages(input.maxPagesPerSource);
  const fetchHtml = input.fetchHtml ?? defaultFetchHtml;
  const fetchJson = input.fetchJson ?? defaultFetchJson;
  const attempts: PublicTrajectoryFetchAttempt[] = [];
  const items: PublicTrajectoryItem[] = [];
  const seenItemUrls = new Set<string>();
  const skippedSources: string[] = [];
  const errors: string[] = [];
  const sourceUrls = [...new Set(input.sourceUrls.map((url) => url.trim()).filter(Boolean))];
  const queuedSourceUrls = [...sourceUrls];
  const queuedSourceUrlSet = new Set(queuedSourceUrls);
  const processedSourceUrls = new Set<string>();

  for (let sourceIndex = 0; sourceIndex < queuedSourceUrls.length; sourceIndex += 1) {
    const sourceUrl = queuedSourceUrls[sourceIndex];

    if (processedSourceUrls.has(sourceUrl)) {
      continue;
    }

    processedSourceUrls.add(sourceUrl);
    const platform = inferPlatformFromUrl(sourceUrl);
    const adapter = getPlatformAdapter(platform);
    const collectionMode = adapter?.tier ?? "manual_review_only";

    if (collectionMode === "blocked") {
      attempts.push(buildAttempt(platform, sourceUrl, "blocked", collectionMode, 0, 0, 0, undefined, "Platform is blocked by safety policy."));
      skippedSources.push(sourceUrl);
      continue;
    }

    if (
      !isSupportedBilibiliSpace(platform, sourceUrl) &&
      !isSupportedBilibiliVideo(platform, sourceUrl) &&
      !isSupportedBilibiliSearchPage(platform, sourceUrl) &&
      !isSupportedGitHubUser(platform, sourceUrl) &&
      !isSupportedV2exMember(platform, sourceUrl) &&
      !isSupportedDouyinProfile(platform, sourceUrl) &&
      !isSupportedDouyinSearchPage(platform, sourceUrl) &&
      !isSupportedPublicHtmlPage(platform, sourceUrl)
    ) {
      attempts.push(
        buildAttempt(
          platform,
          sourceUrl,
          "manual_review_required",
          collectionMode,
          0,
          0,
          0,
          undefined,
          "No public no-login trajectory fetch adapter is available for this source in v1.",
        ),
      );
      skippedSources.push(sourceUrl);
      continue;
    }

    try {
      const result = await (async (): Promise<FetchTrajectorySourceResult> => {
        if (isSupportedBilibiliSpace(platform, sourceUrl)) {
          return fetchBilibiliSpaceTrajectory(sourceUrl, maxItemsPerSource, maxPagesPerSource, fetchJson);
        }

        if (isSupportedBilibiliVideo(platform, sourceUrl)) {
          return fetchBilibiliVideoTrajectory(sourceUrl, fetchJson);
        }

        if (isSupportedBilibiliSearchPage(platform, sourceUrl)) {
          return fetchBilibiliSearchTrajectory(
            sourceUrl,
            maxItemsPerSource,
            maxPagesPerSource,
            fetchHtml,
            fetchJson,
          );
        }

        if (isSupportedGitHubUser(platform, sourceUrl)) {
          return fetchGitHubPublicRepositoryTrajectory(sourceUrl, maxItemsPerSource, fetchJson);
        }

        if (isSupportedV2exMember(platform, sourceUrl)) {
          const pageItems = parseV2exMemberTrajectoryItems(await fetchHtml(sourceUrl), sourceUrl, maxItemsPerSource);

          return {
            status: pageItems.length > 0 ? "sampled" as const : "failed" as const,
            items: pageItems,
            attemptedPages: 1,
            sampledPages: pageItems.length > 0 ? 1 : 0,
            totalAvailableItems: pageItems.length,
            reason:
              pageItems.length > 0
                ? "Sampled visible public V2EX member topic and reply trajectory without login."
                : "No public V2EX member topic or reply trajectory found.",
          };
        }

        if (isSupportedDouyinProfile(platform, sourceUrl)) {
          const pageItems = parseDouyinProfileVideoLinks(await fetchHtml(sourceUrl), sourceUrl, maxItemsPerSource);

          return {
            status: pageItems.length > 0 ? "sampled" as const : "manual_review_required" as const,
            items: pageItems,
            attemptedPages: 1,
            sampledPages: pageItems.length > 0 ? 1 : 0,
            totalAvailableItems: pageItems.length,
            reason:
              pageItems.length > 0
                ? "Extracted visible public Douyin video candidates from profile HTML; manual confirmation is required before evidence use."
                : "No visible public Douyin video candidates were available in the profile HTML; the page may require browser verification or manual URL input.",
          };
        }

        if (isSupportedDouyinSearchPage(platform, sourceUrl)) {
          const pageItems = parseDouyinSearchTrajectoryItems(await fetchHtml(sourceUrl), sourceUrl, maxItemsPerSource);

          return {
            status: pageItems.length > 0 ? "sampled" as const : "manual_review_required" as const,
            items: pageItems,
            attemptedPages: 1,
            sampledPages: pageItems.length > 0 ? 1 : 0,
            totalAvailableItems: pageItems.length,
            reason:
              pageItems.length > 0
                ? "Extracted visible public Douyin video candidates from search result HTML; manual confirmation is required before evidence use."
                : "No visible public Douyin video candidates were available in the search result HTML; the page may require browser verification or a public video URL.",
          };
        }

        const pageItems = parsePublicPageTrajectoryItems(await fetchHtml(sourceUrl), sourceUrl, maxItemsPerSource);

        return {
          status: pageItems.length > 0 ? "sampled" as const : "failed" as const,
          items: pageItems,
          attemptedPages: 1,
          sampledPages: pageItems.length > 0 ? 1 : 0,
          totalAvailableItems: pageItems.length,
          reason:
            pageItems.length > 0
              ? "Sampled visible public page metadata and article content without login."
              : "No public page trajectory metadata found.",
        };
      })();

      const newItems = result.items.filter((item) => {
        if (seenItemUrls.has(item.sourceUrl)) {
          return false;
        }

        seenItemUrls.add(item.sourceUrl);
        return true;
      });

      items.push(...newItems);
      attempts.push(
        buildAttempt(
          platform,
          sourceUrl,
          newItems.length > 0 ? "sampled" : result.status,
          collectionMode,
          newItems.length,
          result.attemptedPages,
          result.sampledPages,
          Math.max(newItems.length, result.totalAvailableItems ?? newItems.length),
          result.reason,
        ),
      );

      for (const derivedSourceUrl of result.derivedSourceUrls ?? []) {
        if (queuedSourceUrlSet.has(derivedSourceUrl) || processedSourceUrls.has(derivedSourceUrl)) {
          continue;
        }

        queuedSourceUrlSet.add(derivedSourceUrl);
        queuedSourceUrls.push(derivedSourceUrl);
      }

      if (newItems.length === 0 && result.status === "manual_review_required") {
        skippedSources.push(sourceUrl);
      }

      if (newItems.length === 0 && result.status === "failed") {
        errors.push(`${sourceUrl}: ${result.reason}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      attempts.push(buildAttempt(platform, sourceUrl, "failed", collectionMode, 0, 0, 0, undefined, message));
      errors.push(`${sourceUrl}: ${message}`);
    }
  }
  const totalItems = items.length;
  const totalAvailableItems = attempts.reduce((sum, attempt) => sum + (attempt.totalAvailableItems ?? attempt.itemCount), 0);

  return {
    attemptedAt: new Date().toISOString(),
    attempts,
    items,
    totalItems,
    totalAvailableItems,
    coverageRatio: calculateCoverageRatio(totalItems, totalAvailableItems),
    skippedSources,
    errors,
  };
}
