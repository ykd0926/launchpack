import { getPlatformAdapter } from "./platforms.ts";
import type {
  PlatformSafetyTier,
  PublicCommentAutoFetchAttempt,
  PublicCommentAutoFetchReport,
  PublicCommentInput,
  SignalPlatform,
} from "./types.ts";

export interface FetchPublicCommentSamplesInput {
  sourceUrls: string[];
  maxCommentsPerUrl?: number;
  maxPagesPerUrl?: number;
  fetchHtml?: (url: string) => Promise<string>;
  fetchJson?: (url: string) => Promise<unknown>;
}

function inferPlatformFromUrl(url: string): SignalPlatform {
  const lower = url.toLowerCase();

  if (lower.includes("github.com")) return "github";
  if (lower.includes("v2ex.com")) return "v2ex";
  if (lower.includes("xiaohongshu.com")) return "xiaohongshu";
  if (lower.includes("douyin.com")) return "douyin";
  if (lower.includes("weixin.qq.com") || lower.includes("mp.weixin.qq.com")) return "wechat";
  if (lower.includes("weibo.com")) return "weibo";
  if (lower.includes("zhihu.com")) return "zhihu";
  if (lower.includes("bilibili.com")) return "bilibili";

  return "seed_url";
}

function normalizeMaxComments(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 20;
  }

  return Math.max(1, Math.min(Math.floor(value), 50));
}

function normalizeMaxPages(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 2;
  }

  return Math.max(1, Math.min(Math.floor(value), 5));
}

function calculateCoverageRatio(collectedCount: number, totalAvailable: number | undefined) {
  if (!totalAvailable || totalAvailable <= 0) {
    return collectedCount > 0 ? 1 : 0;
  }

  return Math.min(1, Number((collectedCount / totalAvailable).toFixed(4)));
}

export function buildRecommendedCommentNextAction(
  platform: SignalPlatform,
  status: PublicCommentAutoFetchAttempt["status"],
  commentCount: number,
  reason = "",
) {
  if (status === "sampled") {
    return commentCount > 0
      ? "继续使用已采样的公开评论；如需提高覆盖率，补充更多公开视频、公开主题或公开文章 URL。"
      : "本次没有形成评论样本；补充同一对象的公开视频、公开主题或公开文章 URL 后重试。";
  }

  if (status === "manual_review_required") {
    if (platform === "bilibili" || reason.toLowerCase().includes("verification")) {
      return "打开该公开页面，手动复制可见的公开评论样本到“公开评论样本”；不要使用登录态或 cookie。";
    }

    return "补充该对象的公开评论样本、公开主题或公开视频 URL 后重试。";
  }

  if (status === "blocked") {
    return "不要采集该来源；改用公开报道、公开视频、公开主题或用户提供的公开链接。";
  }

  return "稍后重试，或补充同一对象的其他公开 URL 与可见评论样本。";
}

function compactAutoCommentText(value: string, maxLength = 280) {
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

export function parseV2exPublicReplies(
  html: string,
  sourceUrl: string,
  maxComments = 20,
): PublicCommentInput[] {
  const limit = normalizeMaxComments(maxComments);
  const comments: PublicCommentInput[] = [];
  const seen = new Set<string>();
  const replyBlocks = html.matchAll(/<div[^>]*class=["'][^"']*\breply_content\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi);

  for (const match of replyBlocks) {
    const text = compactAutoCommentText(stripHtml(match[1] ?? ""));

    if (!text || seen.has(text)) {
      continue;
    }

    seen.add(text);
    comments.push({
      platform: "v2ex",
      sourceUrl,
      text,
      contextTitle: "V2EX public reply sample",
    });

    if (comments.length >= limit) {
      break;
    }
  }

  return comments;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function getApiCode(value: unknown): number | null {
  const record = asRecord(value);
  const code = record?.code;

  return typeof code === "number" ? code : null;
}

function hasBilibiliVerificationGate(value: unknown) {
  const record = asRecord(value);
  const data = asRecord(record?.data);

  return getApiCode(value) === -352 || typeof data?.v_voucher === "string";
}

function parseBilibiliTotalAvailableComments(value: unknown) {
  const data = asRecord(asRecord(value)?.data);
  const cursor = asRecord(data?.cursor);
  const page = asRecord(data?.page);
  const allCount = cursor?.all_count;
  const pageCount = page?.count;

  if (typeof allCount === "number" && Number.isFinite(allCount)) {
    return Math.max(0, Math.floor(allCount));
  }

  if (typeof pageCount === "number" && Number.isFinite(pageCount)) {
    return Math.max(0, Math.floor(pageCount));
  }

  return undefined;
}

function parseBilibiliNextCursor(value: unknown) {
  const data = asRecord(asRecord(value)?.data);
  const cursor = asRecord(data?.cursor);
  const next = cursor?.next;

  if (typeof next === "number" && Number.isFinite(next)) {
    return next > 0 ? String(Math.floor(next)) : null;
  }

  if (typeof next === "string" && next.trim() && next !== "0") {
    return next.trim();
  }

  return null;
}

function parseBilibiliBvid(sourceUrl: string) {
  const match = sourceUrl.match(/(?:\/video\/|[?&]bvid=)(BV[0-9A-Za-z]+)/i);

  return match?.[1] ?? null;
}

export function parseBilibiliPublicReplies(
  responseJson: unknown,
  sourceUrl: string,
  maxComments = 20,
): PublicCommentInput[] {
  const limit = normalizeMaxComments(maxComments);
  const data = asRecord(asRecord(responseJson)?.data);
  const replies = Array.isArray(data?.replies) ? data.replies : [];
  const comments: PublicCommentInput[] = [];
  const seen = new Set<string>();

  for (const reply of replies) {
    const content = asRecord(asRecord(reply)?.content);
    const message = typeof content?.message === "string" ? content.message : "";
    const text = compactAutoCommentText(stripHtml(message));

    if (!text || seen.has(text)) {
      continue;
    }

    seen.add(text);
    comments.push({
      platform: "bilibili",
      sourceUrl,
      text,
      contextTitle: "Bilibili public reply sample",
    });

    if (comments.length >= limit) {
      break;
    }
  }

  return comments;
}

async function defaultFetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "accept": "text/html,application/xhtml+xml",
      "user-agent": "ai-cold-start-personal-signal-research/0.1 public-comment-sampler",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.text();
}

async function defaultFetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      "accept": "application/json,text/plain,*/*",
      "referer": "https://www.bilibili.com/",
      "user-agent": "ai-cold-start-personal-signal-research/0.1 public-comment-sampler",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

function buildAttempt(
  platform: SignalPlatform,
  sourceUrl: string,
  status: PublicCommentAutoFetchAttempt["status"],
  collectionMode: PlatformSafetyTier,
  commentCount: number,
  reason: string,
  coverage: {
    attemptedPages?: number;
    sampledPages?: number;
    totalAvailableComments?: number;
  } = {},
): PublicCommentAutoFetchAttempt {
  const totalAvailableComments = coverage.totalAvailableComments ?? commentCount;

  return {
    platform,
    sourceUrl,
    status,
    collectionMode,
    commentCount,
    attemptedPages: coverage.attemptedPages ?? 0,
    sampledPages: coverage.sampledPages ?? (commentCount > 0 ? 1 : 0),
    totalAvailableComments,
    coverageRatio: calculateCoverageRatio(commentCount, totalAvailableComments),
    reason,
    recommendedNextAction: buildRecommendedCommentNextAction(platform, status, commentCount, reason),
  };
}

function isSupportedV2exTopic(platform: SignalPlatform, sourceUrl: string) {
  return platform === "v2ex" && /https?:\/\/(?:www\.)?v2ex\.com\/t\/\d+/i.test(sourceUrl);
}

function isSupportedBilibiliVideo(platform: SignalPlatform, sourceUrl: string) {
  return platform === "bilibili" && Boolean(parseBilibiliBvid(sourceUrl));
}

export async function fetchBilibiliPublicReplies(
  sourceUrl: string,
  maxComments = 20,
  maxPages = 2,
  fetchJson: (url: string) => Promise<unknown> = defaultFetchJson,
): Promise<{
  status: PublicCommentAutoFetchAttempt["status"];
  comments: PublicCommentInput[];
  reason: string;
  attemptedPages: number;
  sampledPages: number;
  totalAvailableComments?: number;
  coverageRatio: number;
}> {
  const bvid = parseBilibiliBvid(sourceUrl);

  if (!bvid) {
    return {
      status: "manual_review_required",
      comments: [],
      reason: "Bilibili source is not a recognizable public BV video URL.",
      attemptedPages: 0,
      sampledPages: 0,
      totalAvailableComments: 0,
      coverageRatio: 0,
    };
  }

  const viewJson = await fetchJson(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`);
  const viewCode = getApiCode(viewJson);

  if (viewCode !== 0) {
    return {
      status: hasBilibiliVerificationGate(viewJson) ? "manual_review_required" : "failed",
      comments: [],
      reason: hasBilibiliVerificationGate(viewJson)
        ? "Bilibili video metadata endpoint requires browser verification in this environment."
        : `Bilibili video metadata endpoint returned code ${viewCode ?? "unknown"}.`,
      attemptedPages: 0,
      sampledPages: 0,
      totalAvailableComments: 0,
      coverageRatio: 0,
    };
  }

  const viewData = asRecord(asRecord(viewJson)?.data);
  const aid = viewData?.aid;

  if (typeof aid !== "number" && typeof aid !== "string") {
    return {
      status: "failed",
      comments: [],
      reason: "Bilibili video metadata did not include an aid for comment lookup.",
      attemptedPages: 0,
      sampledPages: 0,
      totalAvailableComments: 0,
      coverageRatio: 0,
    };
  }

  const normalizedAid = String(aid);
  const commentLimit = normalizeMaxComments(maxComments);
  const pageLimit = normalizeMaxPages(maxPages);
  const comments: PublicCommentInput[] = [];
  const seen = new Set<string>();
  let attemptedPages = 0;
  let sampledPages = 0;
  let totalAvailableComments: number | undefined;
  let nextCursor: string | null = "0";

  for (let page = 0; page < pageLimit && comments.length < commentLimit && nextCursor !== null; page += 1) {
    const replyUrl = `https://api.bilibili.com/x/v2/reply/main?type=1&oid=${encodeURIComponent(
      normalizedAid,
    )}&mode=3&ps=${commentLimit}&next=${encodeURIComponent(nextCursor)}`;
    const replyJson = await fetchJson(replyUrl);
    const replyCode = getApiCode(replyJson);
    attemptedPages += 1;

    if (replyCode !== 0) {
      if (hasBilibiliVerificationGate(replyJson)) {
        const fallbackResult = await fetchBilibiliClassicPublicReplies(
          sourceUrl,
          normalizedAid,
          maxComments,
          maxPages,
          fetchJson,
        );

        if (fallbackResult.comments.length > 0) {
          return {
            ...fallbackResult,
            reason: `Sampled public Bilibili replies from the classic no-login reply endpoint after main endpoint verification gate.`,
            attemptedPages: attemptedPages + fallbackResult.attemptedPages,
          };
        }
      }

      const status = hasBilibiliVerificationGate(replyJson) ? "manual_review_required" : "failed";

      return {
        status,
        comments,
        reason: hasBilibiliVerificationGate(replyJson)
          ? "Bilibili public reply endpoint requires browser verification in this environment."
          : `Bilibili public reply endpoint returned code ${replyCode ?? "unknown"}.`,
        attemptedPages,
        sampledPages,
        totalAvailableComments: totalAvailableComments ?? comments.length,
        coverageRatio: calculateCoverageRatio(comments.length, totalAvailableComments ?? comments.length),
      };
    }

    totalAvailableComments ??= parseBilibiliTotalAvailableComments(replyJson);

    const pageComments = parseBilibiliPublicReplies(replyJson, sourceUrl, commentLimit - comments.length);
    const beforePageCount = comments.length;

    for (const comment of pageComments) {
      const key = `${comment.sourceUrl}\n${comment.text}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      comments.push(comment);

      if (comments.length >= commentLimit) {
        break;
      }
    }

    if (comments.length > beforePageCount) {
      sampledPages += 1;
    }

    if (totalAvailableComments !== undefined && comments.length >= totalAvailableComments) {
      break;
    }

    nextCursor = parseBilibiliNextCursor(replyJson);
  }

  const normalizedTotalAvailableComments = totalAvailableComments ?? comments.length;

  return {
    status: comments.length > 0 ? "sampled" : "failed",
    comments,
    reason:
      comments.length > 0
        ? "Sampled paginated public Bilibili replies from the no-login video reply endpoint."
        : "No public Bilibili reply content found.",
    attemptedPages,
    sampledPages,
    totalAvailableComments: normalizedTotalAvailableComments,
    coverageRatio: calculateCoverageRatio(comments.length, normalizedTotalAvailableComments),
  };
}

export async function fetchBilibiliClassicPublicReplies(
  sourceUrl: string,
  aid: string,
  maxComments = 20,
  maxPages = 2,
  fetchJson: (url: string) => Promise<unknown> = defaultFetchJson,
): Promise<{
  status: PublicCommentAutoFetchAttempt["status"];
  comments: PublicCommentInput[];
  reason: string;
  attemptedPages: number;
  sampledPages: number;
  totalAvailableComments?: number;
  coverageRatio: number;
}> {
  const commentLimit = normalizeMaxComments(maxComments);
  const pageLimit = normalizeMaxPages(maxPages);
  const comments: PublicCommentInput[] = [];
  const seen = new Set<string>();
  let attemptedPages = 0;
  let sampledPages = 0;
  let totalAvailableComments: number | undefined;

  for (let page = 1; page <= pageLimit && comments.length < commentLimit; page += 1) {
    const replyUrl = `https://api.bilibili.com/x/v2/reply?type=1&oid=${encodeURIComponent(
      aid,
    )}&pn=${page}&ps=${commentLimit}&sort=2`;
    const replyJson = await fetchJson(replyUrl);
    const replyCode = getApiCode(replyJson);
    attemptedPages += 1;

    if (replyCode !== 0) {
      const status = hasBilibiliVerificationGate(replyJson) ? "manual_review_required" : "failed";

      return {
        status,
        comments,
        reason: hasBilibiliVerificationGate(replyJson)
          ? "Bilibili classic public reply endpoint requires browser verification in this environment."
          : `Bilibili classic public reply endpoint returned code ${replyCode ?? "unknown"}.`,
        attemptedPages,
        sampledPages,
        totalAvailableComments: totalAvailableComments ?? comments.length,
        coverageRatio: calculateCoverageRatio(comments.length, totalAvailableComments ?? comments.length),
      };
    }

    totalAvailableComments ??= parseBilibiliTotalAvailableComments(replyJson);

    const pageComments = parseBilibiliPublicReplies(replyJson, sourceUrl, commentLimit - comments.length);
    const beforePageCount = comments.length;

    for (const comment of pageComments) {
      const key = `${comment.sourceUrl}\n${comment.text}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      comments.push(comment);

      if (comments.length >= commentLimit) {
        break;
      }
    }

    if (comments.length > beforePageCount) {
      sampledPages += 1;
    }

    if (totalAvailableComments !== undefined && comments.length >= totalAvailableComments) {
      break;
    }
  }

  const normalizedTotalAvailableComments = totalAvailableComments ?? comments.length;

  return {
    status: comments.length > 0 ? "sampled" : "failed",
    comments,
    reason:
      comments.length > 0
        ? "Sampled public Bilibili replies from the classic no-login reply endpoint."
        : "No public Bilibili reply content found on the classic reply endpoint.",
    attemptedPages,
    sampledPages,
    totalAvailableComments: normalizedTotalAvailableComments,
    coverageRatio: calculateCoverageRatio(comments.length, normalizedTotalAvailableComments),
  };
}

export async function fetchPublicCommentSamples(
  input: FetchPublicCommentSamplesInput,
): Promise<PublicCommentAutoFetchReport> {
  const maxCommentsPerUrl = normalizeMaxComments(input.maxCommentsPerUrl);
  const maxPagesPerUrl = normalizeMaxPages(input.maxPagesPerUrl);
  const fetchHtml = input.fetchHtml ?? defaultFetchHtml;
  const fetchJson = input.fetchJson ?? defaultFetchJson;
  const attempts: PublicCommentAutoFetchAttempt[] = [];
  const publicComments: PublicCommentInput[] = [];
  const skippedSources: string[] = [];
  const errors: string[] = [];
  const sourceUrls = [...new Set(input.sourceUrls.map((url) => url.trim()).filter(Boolean))];

  for (const sourceUrl of sourceUrls) {
    const platform = inferPlatformFromUrl(sourceUrl);
    const adapter = getPlatformAdapter(platform);
    const collectionMode = adapter?.tier ?? "manual_review_only";

    if (collectionMode === "blocked") {
      attempts.push(buildAttempt(platform, sourceUrl, "blocked", collectionMode, 0, "Platform is blocked by safety policy."));
      skippedSources.push(sourceUrl);
      continue;
    }

    if (!isSupportedV2exTopic(platform, sourceUrl) && !isSupportedBilibiliVideo(platform, sourceUrl)) {
      attempts.push(
        buildAttempt(
          platform,
          sourceUrl,
          "manual_review_required",
          collectionMode,
          0,
          "No public no-login comment fetch adapter is available for this source in v1.",
        ),
      );
      skippedSources.push(sourceUrl);
      continue;
    }

    try {
      const result = await (async () => {
        if (platform === "bilibili") {
          return fetchBilibiliPublicReplies(sourceUrl, maxCommentsPerUrl, maxPagesPerUrl, fetchJson);
        }

        const comments = parseV2exPublicReplies(await fetchHtml(sourceUrl), sourceUrl, maxCommentsPerUrl);

        return {
          status: comments.length > 0 ? "sampled" as const : "failed" as const,
          comments,
          reason:
            comments.length > 0
              ? "Sampled public V2EX replies from visible page HTML."
              : "No public V2EX reply content found.",
          attemptedPages: 1,
          sampledPages: comments.length > 0 ? 1 : 0,
          totalAvailableComments: comments.length,
          coverageRatio: calculateCoverageRatio(comments.length, comments.length),
        };
      })();
      const comments = result.comments;

      publicComments.push(...comments);
      attempts.push(
        buildAttempt(
          platform,
          sourceUrl,
          comments.length > 0 ? "sampled" : result.status,
          collectionMode,
          comments.length,
          result.reason,
          {
            attemptedPages: result.attemptedPages,
            sampledPages: result.sampledPages,
            totalAvailableComments: result.totalAvailableComments,
          },
        ),
      );

      if (comments.length === 0 && result.status === "manual_review_required") {
        skippedSources.push(sourceUrl);
      }

      if (comments.length === 0 && result.status === "failed") {
        errors.push(`${sourceUrl}: ${result.reason}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      attempts.push(buildAttempt(platform, sourceUrl, "failed", collectionMode, 0, message));
      errors.push(`${sourceUrl}: ${message}`);
    }
  }

  const totalComments = publicComments.length;
  const totalAvailableComments = attempts.reduce(
    (total, attempt) => total + (attempt.totalAvailableComments ?? attempt.commentCount),
    0,
  );

  return {
    attemptedAt: new Date().toISOString(),
    attempts,
    publicComments,
    totalComments,
    totalAvailableComments,
    coverageRatio: calculateCoverageRatio(totalComments, totalAvailableComments),
    skippedSources,
    errors,
  };
}
