export interface ImportedSourceData {
  url: string;
  title: string;
  summary: string;
}

const IMPORT_HEADERS = {
  Accept: "text/html,application/xhtml+xml,text/plain,text/markdown;q=0.9,*/*;q=0.8",
  "User-Agent": "AIColdStartDistributionCompiler/0.1 (+local-ingest)",
};

const MAX_SUMMARY_LENGTH = 220;

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x27;/gi, "'");
}

function collapseWhitespace(value: string) {
  return decodeHtmlEntities(value).replace(/\s+/g, " ").trim();
}

function truncateSummary(value: string) {
  const normalized = collapseWhitespace(value);

  if (normalized.length <= MAX_SUMMARY_LENGTH) {
    return normalized;
  }

  const candidate = normalized.slice(0, MAX_SUMMARY_LENGTH);
  const cutIndex = Math.max(candidate.lastIndexOf("。"), candidate.lastIndexOf("."), candidate.lastIndexOf(" "));

  return `${candidate.slice(0, cutIndex > 80 ? cutIndex : MAX_SUMMARY_LENGTH).trim()}…`;
}

function normalizeSourceLabel(value: string) {
  return value.trim().split(/[\\/]/).filter(Boolean).pop() ?? "";
}

function buildFallbackTitle(sourceLabel: string) {
  const normalizedLabel = normalizeSourceLabel(sourceLabel);

  if (!normalizedLabel) {
    return "未命名来源";
  }

  try {
    return new URL(normalizedLabel).hostname;
  } catch {
    const withoutExtension = normalizedLabel.replace(/\.[^.]+$/, "");

    return collapseWhitespace(withoutExtension.replace(/[-_]+/g, " ")) || "未命名来源";
  }
}

function looksLikeHtml(body: string, sourceLabel: string) {
  return /<html[\s>]/i.test(body) || /<!doctype\s+html/i.test(body) || /\.html?$/i.test(sourceLabel);
}

function normalizeExternalUrl(rawUrl: string) {
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function getTagAttribute(tag: string, attribute: string) {
  const match = tag.match(new RegExp(`${attribute}\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))`, "i"));

  return collapseWhitespace(match?.[1] ?? match?.[2] ?? match?.[3] ?? "");
}

function extractMetaContent(html: string, keys: string[]) {
  const normalizedKeys = new Set(keys.map((key) => key.toLowerCase()));
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];

  for (const tag of metaTags) {
    const key = (getTagAttribute(tag, "name") || getTagAttribute(tag, "property")).toLowerCase();
    const content = getTagAttribute(tag, "content");

    if (content && normalizedKeys.has(key)) {
      return content;
    }
  }

  return "";
}

function stripHtml(html: string) {
  return collapseWhitespace(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|section|article|li|h1|h2|h3|h4|h5|h6)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  );
}

function extractTitleFromHtml(html: string, fallbackLabel: string) {
  const ogTitle = extractMetaContent(html, ["og:title", "twitter:title"]);

  if (ogTitle) {
    return ogTitle;
  }

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = collapseWhitespace(titleMatch?.[1] ?? "");

  if (title) {
    return title;
  }

  return buildFallbackTitle(fallbackLabel);
}

function extractSummaryFromHtml(html: string) {
  const metaDescription = extractMetaContent(html, ["description", "og:description", "twitter:description"]);

  if (metaDescription) {
    return truncateSummary(metaDescription);
  }

  const text = stripHtml(html);
  const lines = text
    .split(/\n+/)
    .map((line) => collapseWhitespace(line))
    .filter((line) => line.length >= 30);

  return truncateSummary(lines.join(" "));
}

function extractTitleFromText(text: string, fallbackLabel: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => collapseWhitespace(line.replace(/^#+\s*/, "")))
    .filter(Boolean);

  return lines[0] || buildFallbackTitle(fallbackLabel);
}

function extractSummaryFromText(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => collapseWhitespace(line.replace(/^#+\s*/, "")))
    .filter((line) => line.length >= 20);

  return truncateSummary(lines.slice(1).join(" ") || lines[0] || "");
}

export function importSourceFromText(rawText: string, sourceLabel: string, sourceUrl = ""): ImportedSourceData {
  const body = rawText.trim();

  if (!body) {
    throw new Error("上传内容为空，暂时无法生成来源摘要。");
  }

  if (looksLikeHtml(body, sourceLabel)) {
    return {
      url: sourceUrl,
      title: extractTitleFromHtml(body, sourceUrl || sourceLabel),
      summary: extractSummaryFromHtml(body),
    };
  }

  return {
    url: sourceUrl,
    title: extractTitleFromText(body, sourceUrl || sourceLabel),
    summary: extractSummaryFromText(body),
  };
}

export async function importSourceFromUrl(rawUrl: string): Promise<ImportedSourceData> {
  const normalizedUrl = normalizeExternalUrl(rawUrl);

  if (!normalizedUrl) {
    throw new Error("请输入有效的公开 URL。支持 http 或 https。");
  }

  const response = await fetch(normalizedUrl, {
    headers: IMPORT_HEADERS,
    redirect: "follow",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`抓取失败，状态码 ${response.status}。`);
  }

  const body = await response.text();
  const url = response.url || normalizedUrl;

  return importSourceFromText(body, url, url);
}