import type {
  BuildPersonalSignalResearchRunInput,
  DiscoveredPublicSource,
  PublicPlatformSourceSeed,
  PublicSearchDiscovery,
  PublicSearchProvider,
  PublicSearchResult,
  SignalPlatform,
} from "./types.ts";
import { buildPersonTrajectoryExpansionQueries } from "./person-trajectory.ts";

const platformSiteQueries = [
  ["douyin", "site:douyin.com"],
  ["douyin_video", "site:www.douyin.com/video"],
  ["bilibili", "site:bilibili.com"],
  ["bilibili_video", "site:www.bilibili.com/video"],
  ["wechat", "site:mp.weixin.qq.com"],
  ["weibo", "site:weibo.com"],
  ["zhihu", "site:zhihu.com"],
  ["xiaohongshu", "site:xiaohongshu.com"],
] as const;

const platformSourceSeedDefinitions = [
  {
    platform: "bilibili",
    title: "B站公开搜索入口",
    canFeedTrajectory: true,
    buildUrl: (query: string) => `https://search.bilibili.com/all?keyword=${encodeURIComponent(query)}`,
    recommendedUse: "自动读取公开搜索页，派生公开视频和公开空间后继续采样轨迹。",
  },
  {
    platform: "douyin",
    title: "抖音公开搜索入口",
    canFeedTrajectory: true,
    reviewOnly: true,
    buildUrl: (query: string) => `https://www.douyin.com/search/${encodeURIComponent(query)}?type=user`,
    recommendedUse: "自动尝试读取可见公开视频候选；候选只用于复核，不自动采样评论。",
  },
  {
    platform: "xiaohongshu",
    title: "小红书公开搜索入口",
    canFeedTrajectory: false,
    buildUrl: (query: string) => `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(query)}`,
    recommendedUse: "用于人工确认公开账号、公开笔记或可见评论样本。",
  },
  {
    platform: "wechat",
    title: "公众号公开文章搜索入口",
    canFeedTrajectory: false,
    buildUrl: (query: string) => `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(query)}`,
    recommendedUse: "用于人工打开公开文章链接，再补回 mp.weixin.qq.com 公开文章 URL。",
  },
  {
    platform: "weibo",
    title: "微博公开搜索入口",
    canFeedTrajectory: false,
    buildUrl: (query: string) => `https://s.weibo.com/weibo?q=${encodeURIComponent(query)}`,
    recommendedUse: "用于人工确认公开微博、公开账号页或可见讨论链接。",
  },
  {
    platform: "zhihu",
    title: "知乎公开搜索入口",
    canFeedTrajectory: false,
    buildUrl: (query: string) => `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(query)}`,
    recommendedUse: "用于人工确认公开回答、文章或视频链接。",
  },
] satisfies Array<{
  platform: SignalPlatform;
  title: string;
  canFeedTrajectory: boolean;
  reviewOnly?: boolean;
  buildUrl: (query: string) => string;
  recommendedUse: string;
}>;

function cleanList(items: string[] | undefined) {
  return [...new Set((items ?? []).map((item) => item.trim()).filter(Boolean))];
}

function compactText(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ");
}

function stableToken(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/https?:\/\//g, "")
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 56) || "source"
  );
}

function inferPlatformFromUrl(url: string): SignalPlatform {
  const lower = url.toLowerCase();

  if (lower.includes("douyin.com")) return "douyin";
  if (lower.includes("bilibili.com")) return "bilibili";
  if (lower.includes("mp.weixin.qq.com") || lower.includes("weixin.qq.com")) return "wechat";
  if (lower.includes("weibo.com")) return "weibo";
  if (lower.includes("zhihu.com")) return "zhihu";
  if (lower.includes("xiaohongshu.com")) return "xiaohongshu";
  if (lower.includes("github.com")) return "github";
  if (lower.includes("v2ex.com")) return "v2ex";

  return "seed_url";
}

function stripTags(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeSearchUrl(url: string) {
  try {
    const parsedUrl = new URL(url);
    const uddg = parsedUrl.searchParams.get("uddg");

    return uddg ? decodeURIComponent(uddg) : parsedUrl.toString();
  } catch {
    return url;
  }
}

function normalizeResultUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("javascript:")) {
    return "";
  }

  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }

  return decodeSearchUrl(trimmed);
}

function parseDuckDuckGoHtml(html: string, query: string): PublicSearchResult[] {
  const results: PublicSearchResult[] = [];
  const resultPattern =
    /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]+class="result__snippet"[^>]*>|<div[^>]+class="result__snippet"[^>]*>)([\s\S]*?)(?:<\/a>|<\/div>)/gi;

  for (const match of html.matchAll(resultPattern)) {
    const url = normalizeResultUrl(match[1] ?? "");
    const title = stripTags(match[2] ?? "");
    const snippet = stripTags(match[3] ?? "");

    if (url && title) {
      results.push({ title, url, snippet, sourceQuery: query });
    }
  }

  return results;
}

function parseBingHtml(html: string, query: string): PublicSearchResult[] {
  const results: PublicSearchResult[] = [];
  const resultPattern = /<li class="b_algo"[\s\S]*?<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/gi;

  for (const match of html.matchAll(resultPattern)) {
    const url = normalizeResultUrl(match[1] ?? "");
    const title = stripTags(match[2] ?? "");
    const snippet = stripTags(match[3] ?? "");

    if (url && title) {
      results.push({ title, url, snippet, sourceQuery: query });
    }
  }

  return results;
}

async function fetchSearchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AIColdStartPublicResearch/0.1; +https://localhost)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`public search HTTP ${response.status}`);
  }

  return response.text();
}

export function buildPublicSearchQueries(input: BuildPersonalSignalResearchRunInput) {
  const displayName = input.displayName.trim();
  const aliases = cleanList(input.knownAliases);
  const companyNames = cleanList(input.companyNames);
  const roleLabels = cleanList(input.roleLabels);
  const primaryCompany = companyNames[0] ?? "";
  const primaryRole = roleLabels[0] ?? "";
  const baseQueries = [
    compactText([primaryCompany, displayName]),
    compactText([displayName, primaryCompany, primaryRole]),
    ...aliases.slice(0, 3).map((alias) => compactText([primaryCompany, alias])),
  ];
  const platformQueries = platformSiteQueries.map(([, siteQuery]) =>
    compactText([siteQuery, primaryCompany || displayName, displayName, aliases[0]]),
  );
  const expansionQueries = buildPersonTrajectoryExpansionQueries(input).map((query) => query.query);

  return [...new Set([...baseQueries, ...platformQueries, ...expansionQueries].filter(Boolean))].slice(0, 24);
}

function buildSubjectSourceQuery(input: BuildPersonalSignalResearchRunInput) {
  const displayName = input.displayName.trim();
  const aliases = cleanList(input.knownAliases);
  const companyNames = cleanList(input.companyNames);
  const roleLabels = cleanList(input.roleLabels);
  const orderedTerms = [
    companyNames[0],
    displayName,
    aliases[0],
    roleLabels[0],
  ].filter((term): term is string => Boolean(term?.trim()));
  const uniqueTerms: string[] = [];

  for (const term of orderedTerms) {
    if (uniqueTerms.includes(term)) {
      continue;
    }

    uniqueTerms.push(term);
  }

  return compactText(uniqueTerms).slice(0, 80);
}

export function buildPublicPlatformSourceSeeds(
  input: BuildPersonalSignalResearchRunInput,
): PublicPlatformSourceSeed[] {
  const query = buildSubjectSourceQuery(input);

  if (!query) {
    return [];
  }

  return platformSourceSeedDefinitions.map((definition) => ({
    id: `platform_seed_${definition.platform}_${stableToken(query)}`,
    platform: definition.platform,
    title: definition.title,
    url: definition.buildUrl(query),
    query,
    canFeedTrajectory: definition.canFeedTrajectory,
    reviewOnly: definition.reviewOnly ?? !definition.canFeedTrajectory,
    recommendedUse: definition.recommendedUse,
  }));
}

function scorePublicSearchResult(
  input: BuildPersonalSignalResearchRunInput,
  result: PublicSearchResult,
) {
  const haystack = `${result.title} ${result.snippet} ${result.url}`.toLowerCase();
  const displayName = input.displayName.trim().toLowerCase();
  const aliases = cleanList(input.knownAliases).map((item) => item.toLowerCase());
  const companies = cleanList(input.companyNames).map((item) => item.toLowerCase());
  const roles = cleanList(input.roleLabels).map((item) => item.toLowerCase());
  const matchReasons: string[] = [];
  let score = 0;

  if (displayName && haystack.includes(displayName)) {
    score += 3;
    matchReasons.push("命中目标姓名");
  }

  for (const company of companies) {
    if (company && haystack.includes(company)) {
      score += 3;
      matchReasons.push("命中公司/账号主体");
      break;
    }
  }

  for (const alias of aliases) {
    if (alias && haystack.includes(alias)) {
      score += 2;
      matchReasons.push("命中别名/昵称");
      break;
    }
  }

  for (const role of roles) {
    if (role && haystack.includes(role)) {
      score += 1;
      matchReasons.push("命中角色线索");
      break;
    }
  }

  const platform = inferPlatformFromUrl(result.url);

  if (platform !== "seed_url") {
    score += 1;
    matchReasons.push(`命中公开平台：${platform}`);
  }

  return {
    confidence: score >= 6 ? "high" : score >= 3 ? "medium" : "low",
    matchReasons: matchReasons.length > 0 ? matchReasons : ["公开搜索结果，需要人工复核"],
    platform,
    score,
  } as const;
}

export async function defaultPublicSearchProvider(query: string): Promise<PublicSearchResult[]> {
  const duckUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

  try {
    const duckHtml = await fetchSearchHtml(duckUrl);
    const duckResults = parseDuckDuckGoHtml(duckHtml, query);

    if (duckResults.length > 0) {
      return duckResults;
    }
  } catch {
    // Fall through to Bing-compatible public result parsing.
  }

  const bingUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
  const bingHtml = await fetchSearchHtml(bingUrl);

  return parseBingHtml(bingHtml, query);
}

export async function discoverPublicSignalSources(
  input: BuildPersonalSignalResearchRunInput,
  provider: PublicSearchProvider = { search: defaultPublicSearchProvider },
): Promise<PublicSearchDiscovery> {
  const queries = buildPublicSearchQueries(input);
  const sourceSeeds = buildPublicPlatformSourceSeeds(input);
  const discoveredByUrl = new Map<string, DiscoveredPublicSource>();
  const errors: string[] = [];

  await Promise.all(queries.map(async (query) => {
    try {
      const results = await provider.search(query);

      for (const result of results.slice(0, 5)) {
        const normalizedUrl = normalizeResultUrl(result.url);

        if (!normalizedUrl || discoveredByUrl.has(normalizedUrl)) {
          continue;
        }

        const scored = scorePublicSearchResult(input, {
          ...result,
          url: normalizedUrl,
          sourceQuery: result.sourceQuery ?? query,
        });

        if (scored.confidence === "low") {
          continue;
        }

        discoveredByUrl.set(normalizedUrl, {
          id: `public_${stableToken(normalizedUrl)}`,
          platform: scored.platform,
          title: result.title.trim(),
          url: normalizedUrl,
          snippet: result.snippet.trim(),
          sourceQuery: result.sourceQuery ?? query,
          confidence: scored.confidence,
          matchReasons: scored.matchReasons,
        });
      }
    } catch (error) {
      errors.push(`${query}: ${error instanceof Error ? error.message : "public search failed"}`);
    }
  }));

  return {
    queries,
    sourceSeeds,
    discoveredSources: [...discoveredByUrl.values()].slice(0, 12),
    searchedAt: new Date().toISOString(),
    errors,
  };
}
