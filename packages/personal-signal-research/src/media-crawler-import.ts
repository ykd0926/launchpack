import type {
  BuildPersonalSignalResearchRunInput,
  MediaCrawlerImportParseResult,
  MediaCrawlerImportGuide,
  MediaCrawlerLocalTask,
  MediaCrawlerLocalTaskPackage,
  PublicCommentInput,
  SignalPlatform,
  TargetPerson,
} from "./types.ts";

const textFields = [
  "text",
  "content",
  "comment",
  "comment_content",
  "commentContent",
  "comment_text",
  "评论内容",
  "评论文本",
  "内容",
];

const sourceUrlFields = [
  "sourceUrl",
  "source_url",
  "url",
  "note_url",
  "noteUrl",
  "video_url",
  "videoUrl",
  "aweme_url",
  "awemeUrl",
  "笔记链接",
  "视频链接",
  "作品链接",
  "链接",
];

const titleFields = [
  "contextTitle",
  "context_title",
  "title",
  "note_title",
  "noteTitle",
  "aweme_title",
  "awemeTitle",
  "video_title",
  "videoTitle",
  "笔记标题",
  "视频标题",
  "作品标题",
  "标题",
];

const platformFields = [
  "platform",
  "source_platform",
  "sourcePlatform",
  "平台",
];

const commentIdFields = [
  "commentId",
  "comment_id",
  "cid",
  "rpid",
  "评论ID",
];

const likeCountFields = [
  "likeCount",
  "like_count",
  "liked_count",
  "digg_count",
  "点赞数",
];

const subCommentCountFields = [
  "subCommentCount",
  "sub_comment_count",
  "reply_comment_total",
  "回复数",
];

const publishedAtFields = [
  "publishedAt",
  "published_at",
  "create_time",
  "created_at",
  "time",
  "发布时间",
];

const sourceCommentCountFields = [
  "sourceCommentCount",
  "source_comment_count",
  "comment_count",
  "video_comment",
  "评论数",
];

const douyinIdFields = [
  "aweme_id",
  "awemeId",
  "item_id",
  "itemId",
  "作品ID",
];

const mediaCrawlerVideoIdFields = [
  "video_id",
  "videoId",
  "视频ID",
];

const xhsIdFields = [
  "note_id",
  "noteId",
  "笔记ID",
];

const bilibiliIdFields = [
  "bvid",
  "bvid_id",
  "bv_id",
  "bvId",
  "aid",
  "avid",
  ...mediaCrawlerVideoIdFields,
];

function normalizeString(value: unknown) {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
}

function cleanList(items: Array<string | undefined>) {
  return [...new Set(items.map((item) => item?.trim()).filter((item): item is string => Boolean(item)))];
}

function compactText(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

function targetParts(input: BuildPersonalSignalResearchRunInput | TargetPerson) {
  return {
    displayName: normalizeString(input.displayName),
    knownAliases: cleanList(input.knownAliases ?? []),
    companyNames: cleanList(input.companyNames ?? []),
    roleLabels: cleanList(input.roleLabels ?? []),
  };
}

function readFirst(record: Record<string, unknown>, fields: string[]) {
  for (const field of fields) {
    const value = normalizeString(record[field]);

    if (value) {
      return value;
    }
  }

  return "";
}

function readFirstNumber(record: Record<string, unknown>, fields: string[]) {
  for (const field of fields) {
    const value = record[field];

    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.max(0, value);
    }

    if (typeof value === "string" && value.trim()) {
      const numericValue = Number(value.trim());

      if (Number.isFinite(numericValue)) {
        return Math.max(0, numericValue);
      }
    }
  }

  return undefined;
}

function normalizePublishedAt(value: string) {
  if (!value) {
    return "";
  }

  const numericValue = Number(value);

  if (Number.isFinite(numericValue)) {
    const milliseconds = numericValue > 10_000_000_000 ? numericValue : numericValue * 1000;
    const date = new Date(milliseconds);

    return Number.isFinite(date.getTime()) ? date.toISOString() : "";
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime()) ? date.toISOString() : "";
}

function normalizePlatform(value: string, sourceUrl: string): SignalPlatform | "xhs" | string {
  const lower = `${value} ${sourceUrl}`.toLowerCase();

  if (lower.includes("xiaohongshu") || lower.includes("xhs") || lower.includes("小红书")) return "xiaohongshu";
  if (lower.includes("douyin") || lower.includes("iesdouyin") || lower.includes("抖音")) return "douyin";
  if (lower.includes("bilibili") || lower.includes("bili") || lower.includes("b站") || lower.includes("哔哩")) return "bilibili";
  if (lower.includes("weibo") || lower.includes("微博")) return "weibo";
  if (lower.includes("zhihu") || lower.includes("知乎")) return "zhihu";

  return value || "seed_url";
}

function inferPlatformFromRecord(
  record: Record<string, unknown>,
  platformHint: string,
  sourceUrl: string,
): SignalPlatform | "xhs" | string {
  const platform = normalizePlatform(platformHint, sourceUrl);

  if (platform !== "seed_url") {
    return platform;
  }

  if (readFirst(record, douyinIdFields)) {
    return "douyin";
  }

  if (readFirst(record, xhsIdFields)) {
    return "xiaohongshu";
  }

  if (readFirst(record, bilibiliIdFields)) {
    return "bilibili";
  }

  return platform;
}

function buildBilibiliVideoUrl(videoId: string) {
  const safeVideoId = videoId.trim();

  if (/^bv/i.test(safeVideoId)) {
    return `https://www.bilibili.com/video/${encodeURIComponent(safeVideoId)}`;
  }

  if (/^av/i.test(safeVideoId)) {
    return `https://www.bilibili.com/video/${encodeURIComponent(safeVideoId)}`;
  }

  return `https://www.bilibili.com/video/av${encodeURIComponent(safeVideoId)}`;
}

function deriveSourceUrl(record: Record<string, unknown>, platformHint: string) {
  const explicitSourceUrl = readFirst(record, sourceUrlFields);

  if (explicitSourceUrl) {
    return explicitSourceUrl;
  }

  const normalizedPlatform = inferPlatformFromRecord(record, platformHint, "");
  const douyinId = readFirst(
    record,
    normalizedPlatform === "douyin" ? [...douyinIdFields, ...mediaCrawlerVideoIdFields] : douyinIdFields,
  );

  if (normalizedPlatform === "douyin" && douyinId) {
    return `https://www.douyin.com/video/${encodeURIComponent(douyinId)}`;
  }

  const xhsId = readFirst(record, xhsIdFields);

  if (normalizedPlatform === "xiaohongshu" && xhsId) {
    return `https://www.xiaohongshu.com/explore/${encodeURIComponent(xhsId)}`;
  }

  const bilibiliId = readFirst(record, bilibiliIdFields);

  if (normalizedPlatform === "bilibili" && bilibiliId) {
    return buildBilibiliVideoUrl(bilibiliId);
  }

  return "";
}

function parseCsvRows(value: string) {
  const rows: string[][] = [];
  let current = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    const nextChar = value[index + 1];

    if (char === "\"" && inQuotes && nextChar === "\"") {
      current += "\"";
      index += 1;
      continue;
    }

    if (char === "\"") {
      inQuotes = !inQuotes;
      continue;
    }

    if ((char === "," || char === "\t") && !inQuotes) {
      row.push(current.trim());
      current = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      row.push(current.trim());
      current = "";

      if (row.some(Boolean)) {
        rows.push(row);
      }

      row = [];
      continue;
    }

    current += char;
  }

  row.push(current.trim());

  if (row.some(Boolean)) {
    rows.push(row);
  }

  return rows;
}

function csvToRecords(value: string): Record<string, unknown>[] {
  const rows = parseCsvRows(value);
  const headers = rows[0]?.map((header) => header.trim()).filter(Boolean) ?? [];

  if (headers.length === 0) {
    return [];
  }

  return rows.slice(1).map((row) => {
    const record: Record<string, unknown> = {};

    headers.forEach((header, index) => {
      record[header] = row[index] ?? "";
    });

    return record;
  });
}

function flattenJsonRecords(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  const record = value as Record<string, unknown>;

  for (const key of ["comments", "comment_list", "items", "data", "list", "rows"]) {
    const nested = record[key];

    if (Array.isArray(nested)) {
      return nested;
    }

    if (nested && typeof nested === "object") {
      const nestedRecords = flattenJsonRecords(nested);

      if (nestedRecords.length > 0) {
        return nestedRecords;
      }
    }
  }

  return [record];
}

function parseJsonLike(value: string): unknown[] {
  try {
    return flattenJsonRecords(JSON.parse(value));
  } catch {
    const records: unknown[] = [];

    for (const line of value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
      try {
        records.push(...flattenJsonRecords(JSON.parse(line)));
      } catch {
        return [];
      }
    }

    return records;
  }
}

function normalizeRecord(record: Record<string, unknown>): PublicCommentInput | null {
  const text = readFirst(record, textFields);

  if (!text) {
    return null;
  }

  const platformHint = readFirst(record, platformFields);
  const sourceUrl = deriveSourceUrl(record, platformHint);
  const platform = inferPlatformFromRecord(record, platformHint, sourceUrl);

  return {
    platform,
    sourceUrl,
    text,
    contextTitle: readFirst(record, titleFields) || "MediaCrawler 授权导入评论",
    commentId: readFirst(record, commentIdFields) || undefined,
    likeCount: readFirstNumber(record, likeCountFields),
    subCommentCount: readFirstNumber(record, subCommentCountFields),
    publishedAt: normalizePublishedAt(readFirst(record, publishedAtFields)) || undefined,
    sourceCommentCount: readFirstNumber(record, sourceCommentCountFields),
  };
}

export function parseMediaCrawlerComments(value: unknown): MediaCrawlerImportParseResult {
  const errors: string[] = [];
  const inputRecords = (() => {
    if (Array.isArray(value)) {
      return value;
    }

    if (value && typeof value === "object") {
      return flattenJsonRecords(value);
    }

    if (typeof value !== "string" || !value.trim()) {
      return [];
    }

    const jsonRecords = parseJsonLike(value);

    if (jsonRecords.length > 0) {
      return jsonRecords;
    }

    return csvToRecords(value);
  })();
  const seen = new Set<string>();
  const publicComments: PublicCommentInput[] = [];
  let skippedRows = 0;

  for (const item of inputRecords) {
    if (!item || typeof item !== "object") {
      skippedRows += 1;
      continue;
    }

    const normalized = normalizeRecord(item as Record<string, unknown>);

    if (!normalized) {
      skippedRows += 1;
      continue;
    }

    const key = `${normalized.platform}\n${normalized.sourceUrl}\n${normalized.text}`;

    if (seen.has(key)) {
      skippedRows += 1;
      continue;
    }

    seen.add(key);
    publicComments.push(normalized);
  }

  if (inputRecords.length === 0 && typeof value === "string" && value.trim()) {
    errors.push("MediaCrawler import did not contain recognizable JSON, JSONL, CSV, or TSV comment rows.");
  }

  return {
    publicComments: publicComments.slice(0, 500),
    skippedRows,
    errors,
  };
}

function quoteCommandArg(value: string) {
  return JSON.stringify(value);
}

function buildMediaCrawlerCommand(args: string[]) {
  return ["python -X utf8 main.py", ...args.map((arg) => (arg.includes(" ") ? quoteCommandArg(arg) : arg))].join(" ");
}

function buildMediaCrawlerTask(input: {
  platform: MediaCrawlerLocalTask["platform"];
  mediaCrawlerPlatform: MediaCrawlerLocalTask["mediaCrawlerPlatform"];
  taskType: MediaCrawlerLocalTask["taskType"];
  label: string;
  query: string;
  identifierPlaceholder?: string;
  pasteBackFields: string[];
  maxCommentsPerItem: number;
  maxItemsPerTask: number;
  reviewGate?: string;
}): MediaCrawlerLocalTask {
  const identifierFlag =
    input.taskType === "search" ? "--keywords" : input.taskType === "creator" ? "--creator_id" : "--specified_id";
  const identifierValue =
    input.taskType === "search" ? input.query : (input.identifierPlaceholder ?? "PUBLIC_ITEM_ID_OR_URL");
  const taskArgs = [
    "--platform",
    input.mediaCrawlerPlatform,
    "--lt",
    "qrcode",
    "--type",
    input.taskType,
    identifierFlag,
    identifierValue,
    "--get_comment",
    "true",
    "--get_sub_comment",
    "false",
    "--max_comments_count_singlenotes",
    String(input.maxCommentsPerItem),
    "--crawler_max_notes_count",
    String(input.maxItemsPerTask),
    "--save_data_option",
    "jsonl",
  ];

  return {
    platform: input.platform,
    mediaCrawlerPlatform: input.mediaCrawlerPlatform,
    taskType: input.taskType,
    label: input.label,
    query: input.query,
    command: buildMediaCrawlerCommand(taskArgs),
    arguments: taskArgs,
    collectionMode: "user_authorized_read",
    requiresUserAuthorization: true,
    maxCommentsPerItem: input.maxCommentsPerItem,
    maxItemsPerTask: input.maxItemsPerTask,
    expectedOutputGlobs: [
      `data/${input.mediaCrawlerPlatform}/jsonl/*.jsonl`,
      `data/${input.mediaCrawlerPlatform}/comment/*.jsonl`,
      `data/${input.mediaCrawlerPlatform}/comments/*.jsonl`,
    ],
    pasteBackFields: input.pasteBackFields,
    reviewGate:
      input.reviewGate ??
      (input.taskType === "search"
        ? "先人工确认搜索结果确实属于目标主体，再运行 detail 任务。"
        : input.taskType === "creator"
          ? "扫码授权后只抓取已确认目标主页的公开视频/公开笔记和评论，不导入评论者身份字段。"
          : "只导入已确认公开视频/公开笔记的评论导出，不导入账号身份字段。"),
  };
}

export function buildMediaCrawlerLocalTaskPackage(
  input: BuildPersonalSignalResearchRunInput | TargetPerson,
  options?: { maxCommentsPerItem?: number; maxItemsPerTask?: number },
): MediaCrawlerLocalTaskPackage {
  const { displayName, knownAliases, companyNames, roleLabels } = targetParts(input);
  const primaryCompany = companyNames[0] ?? "";
  const primaryAlias = knownAliases[0] ?? "";
  const primaryRole = roleLabels[0] ?? "";
  const subjectQuery = compactText([primaryCompany || displayName, displayName, primaryAlias || primaryRole]).slice(0, 80);
  const effectiveQuery = subjectQuery || "目标主体 关键词";
  const maxCommentsPerItem = options?.maxCommentsPerItem ?? 10;
  const maxItemsPerTask = options?.maxItemsPerTask ?? 10;

  return {
    mode: "local_user_authorized_crawl_task",
    subjectQuery: effectiveQuery,
    setupCommands: [
      "git clone https://github.com/NanmiCoder/MediaCrawler.git",
      "cd MediaCrawler",
      "uv sync",
      "uv run playwright install",
      "python -m venv .venv",
      ".venv\\Scripts\\python.exe -m pip install -r requirements.txt",
      ".venv\\Scripts\\python.exe -m playwright install chromium",
    ],
    tasks: [
      buildMediaCrawlerTask({
        platform: "xiaohongshu",
        mediaCrawlerPlatform: "xhs",
        taskType: "search",
        label: "小红书公开笔记搜索",
        query: effectiveQuery,
        pasteBackFields: ["platform", "note_url", "note_id", "note_title", "comment_content"],
        maxCommentsPerItem,
        maxItemsPerTask,
      }),
      buildMediaCrawlerTask({
        platform: "xiaohongshu",
        mediaCrawlerPlatform: "xhs",
        taskType: "detail",
        label: "小红书公开笔记评论",
        query: effectiveQuery,
        identifierPlaceholder: "NOTE_ID_OR_URL",
        pasteBackFields: ["platform", "note_url", "note_id", "note_title", "comment_content"],
        maxCommentsPerItem,
        maxItemsPerTask: 1,
      }),
      buildMediaCrawlerTask({
        platform: "douyin",
        mediaCrawlerPlatform: "dy",
        taskType: "search",
        label: "抖音公开视频搜索",
        query: effectiveQuery,
        pasteBackFields: ["platform", "aweme_id", "aweme_url", "title", "content"],
        maxCommentsPerItem,
        maxItemsPerTask,
      }),
      buildMediaCrawlerTask({
        platform: "douyin",
        mediaCrawlerPlatform: "dy",
        taskType: "creator",
        label: "抖音主页作品与评论",
        query: effectiveQuery,
        identifierPlaceholder: "DOUYIN_PROFILE_URL_OR_SEC_UID",
        pasteBackFields: ["platform", "aweme_id", "aweme_url", "title", "content", "comment_count"],
        maxCommentsPerItem,
        maxItemsPerTask,
        reviewGate:
          "主页链接用 creator：复制浏览器地址栏里的 https://www.douyin.com/user/...，或直接填 sec_user_id。扫码授权后抓取公开作品列表，再按作品导入公开评论。",
      }),
      buildMediaCrawlerTask({
        platform: "douyin",
        mediaCrawlerPlatform: "dy",
        taskType: "detail",
        label: "抖音公开视频评论",
        query: effectiveQuery,
        identifierPlaceholder: "DOUYIN_VIDEO_URL_OR_AWEME_ID",
        pasteBackFields: ["platform", "aweme_id", "aweme_url", "title", "content"],
        maxCommentsPerItem,
        maxItemsPerTask: 1,
        reviewGate:
          "视频链接用 detail：复制 https://www.douyin.com/video/...，或填纯 aweme_id；分享页里带 modal_id 的链接也可先提取 modal_id。",
      }),
      buildMediaCrawlerTask({
        platform: "bilibili",
        mediaCrawlerPlatform: "bili",
        taskType: "search",
        label: "B站公开视频搜索",
        query: effectiveQuery,
        pasteBackFields: ["platform", "video_id", "video_url", "title", "content"],
        maxCommentsPerItem,
        maxItemsPerTask,
        reviewGate: "优先用公开搜索发现候选视频，确认与目标主体相关后再导入评论 JSONL。",
      }),
      buildMediaCrawlerTask({
        platform: "bilibili",
        mediaCrawlerPlatform: "bili",
        taskType: "detail",
        label: "B站公开视频评论",
        query: effectiveQuery,
        identifierPlaceholder: "BV_OR_AV_ID_OR_VIDEO_URL",
        pasteBackFields: ["platform", "video_id", "video_url", "title", "content"],
        maxCommentsPerItem,
        maxItemsPerTask: 1,
      }),
    ],
    operatorChecklist: [
      "在用户本机打开 MediaCrawler，不把浏览器会话、二维码截图或 cookie 粘贴到本系统。",
      "扫码或授权完成后，只运行与目标主体相关的 search/detail 任务。",
      "抖音定位时，主页链接用 creator，视频链接用 detail。",
      "先人工确认搜索结果属于目标主体，再导入对应公开视频/公开笔记评论。",
      "导出 JSONL/CSV 后，只把公开评论文本、来源链接、标题粘贴回本页。",
    ],
    windowsUtf8Notes: [
      "Windows 运行中文关键词时使用 python -X utf8 main.py，避免关键词变成问号。",
      "如果使用虚拟环境，可把命令前缀替换为 .venv\\Scripts\\python.exe -X utf8 main.py。",
    ],
    safety: {
      noCredentialStorage: true,
      allowedDataFields: [
        "platform",
        "note_url",
        "note_id",
        "note_title",
        "aweme_id",
        "aweme_url",
        "video_id",
        "video_url",
        "title",
        "aweme_title",
        "content",
        "comment_content",
      ],
      blockedDataFields: [
        "user_id",
        "sec_uid",
        "short_user_id",
        "user_unique_id",
        "nickname",
        "avatar",
        "user_signature",
        "user_url",
      ],
      blockedActions: [
        "上传 cookie、token、二维码、浏览器用户目录或代理配置。",
        "批量抓取非目标主体内容。",
        "把评论者作为销售线索、联系方式或外联对象。",
      ],
    },
  };
}

export function buildMediaCrawlerImportGuide(
  input: BuildPersonalSignalResearchRunInput | TargetPerson,
): MediaCrawlerImportGuide {
  const { displayName, knownAliases, companyNames, roleLabels } = targetParts(input);
  const primaryCompany = companyNames[0] ?? "";
  const primaryAlias = knownAliases[0] ?? "";
  const primaryRole = roleLabels[0] ?? "";
  const subjectQuery = compactText([primaryCompany || displayName, displayName, primaryAlias || primaryRole]).slice(0, 80);
  const effectiveQuery = subjectQuery || "目标主体 关键词";
  const localTaskPackage = buildMediaCrawlerLocalTaskPackage(input);
  const pasteBackTemplate = JSON.stringify(
    [
      {
        platform: "xhs",
        note_url: "https://www.xiaohongshu.com/explore/NOTE_ID",
        note_title: `${effectiveQuery} 公开笔记标题`,
        comment_content: "把 MediaCrawler 导出的公开评论内容粘贴在这里",
      },
      {
        platform: "douyin",
        aweme_id: "7522000000000000001",
        aweme_url: "https://www.douyin.com/video/7522000000000000001",
        aweme_title: `${effectiveQuery} 公开视频标题`,
        content: "把 MediaCrawler 导出的抖音评论内容粘贴在这里",
      },
      {
        platform: "bili",
        video_id: "BV1xxxxxxx",
        video_url: "https://www.bilibili.com/video/BV1xxxxxxx",
        video_title: `${effectiveQuery} B站视频标题`,
        content: "把 MediaCrawler 导出的 B 站评论内容粘贴在这里",
      },
    ],
    null,
    2,
  );

  return {
    mode: "user_authorized_import",
    subjectQuery: effectiveQuery,
    setupCommands: localTaskPackage.setupCommands,
    configChecklist: [
      "确认 config/base_config.py 中 ENABLE_GET_COMMENTS=True。",
      `把关键词配置为：${effectiveQuery}`,
      "优先使用 search 找到候选内容；已知抖音主页时可直接使用 creator 任务，再把确认后的 note_id/aweme_id/video_id 放入 detail 任务。",
      "导出 JSON、JSONL、CSV 或 TSV 后，粘贴到本页的 MediaCrawler 导出输入区。",
    ],
    platformPlans: [
      {
        platform: "xiaohongshu",
        mediaCrawlerPlatform: "xhs",
        label: "小红书评论导入",
        query: effectiveQuery,
        searchCommand: "uv run main.py --platform xhs --lt qrcode --type search",
        detailCommand: "uv run main.py --platform xhs --lt qrcode --type detail",
        configHints: [
          "用关键词 search 发现公开笔记候选。",
          "人工确认笔记与目标主体相关后，再用 detail 抓取该笔记评论。",
          "导入字段优先识别 note_url、note_id、note_title、comment_content。",
        ],
        importTemplate: "platform,note_url,note_title,comment_content\nxhs,https://www.xiaohongshu.com/explore/NOTE_ID,公开笔记标题,公开评论内容",
      },
      {
        platform: "douyin",
        mediaCrawlerPlatform: "dy",
        label: "抖音评论导入",
        query: effectiveQuery,
        searchCommand: "uv run main.py --platform dy --lt qrcode --type search",
        detailCommand: "uv run main.py --platform dy --lt qrcode --type detail",
        configHints: [
          "用关键词 search 发现公开视频候选。",
          "已知主页链接时使用 creator 抓取公开作品列表，再按作品导入评论。",
          "人工确认公开视频与目标主体相关后，再用 detail 抓取该视频评论。",
          "导入字段优先识别 aweme_id、aweme_url、title、content、comment_content。",
        ],
        importTemplate: "platform,aweme_id,aweme_url,title,content\ndouyin,7522000000000000001,https://www.douyin.com/video/7522000000000000001,公开视频标题,公开评论内容",
      },
      {
        platform: "bilibili",
        mediaCrawlerPlatform: "bili",
        label: "B站评论导入",
        query: effectiveQuery,
        searchCommand: "uv run main.py --platform bili --lt qrcode --type search",
        detailCommand: "uv run main.py --platform bili --lt qrcode --type detail",
        configHints: [
          "用关键词 search 自动发现公开视频候选。",
          "人工确认公开视频与目标主体相关后，再用 detail 抓取该视频评论。",
          "导入字段优先识别 video_id、video_url、title、content、comment_content。",
        ],
        importTemplate: "platform,video_id,video_url,video_title,content\nbili,BV1xxxxxxx,https://www.bilibili.com/video/BV1xxxxxxx,B站视频标题,公开评论内容",
      },
    ],
    localTaskPackage,
    pasteBackTemplate,
    safetyNotes: [
      "MediaCrawler 只在用户本机运行，不要把登录凭据、浏览器会话文件、代理配置或原始账号资料粘贴到本系统。",
      "系统只接收导出的公开评论文本、来源链接和上下文标题。",
      "导入前先确认评论来源是公开可见内容，并且目标主体匹配。",
      "评论者昵称、用户 ID、主页链接等身份字段不会进入线索图谱。",
    ],
  };
}
