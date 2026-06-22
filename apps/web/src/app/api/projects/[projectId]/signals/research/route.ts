import {
  parseMediaCrawlerComments,
  runPersonalSignalResearch,
  type PublicCommentInput,
  type PublicTrajectorySnapshotInput,
  type SeedAccountInput,
} from "@/lib/personal-signal-research";

import {
  getProject,
  savePersonalSignalResearchRun,
} from "@/lib/first-slice-project";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

type ResearchDepth = "standard_public" | "deep_public";

const researchDepthLimits: Record<ResearchDepth, {
  maxTrajectoryItemsPerSource: number;
  maxTrajectoryPagesPerSource: number;
  maxCommentsPerUrl: number;
  maxCommentPagesPerUrl: number;
}> = {
  standard_public: {
    maxTrajectoryItemsPerSource: 10,
    maxTrajectoryPagesPerSource: 2,
    maxCommentsPerUrl: 20,
    maxCommentPagesPerUrl: 2,
  },
  deep_public: {
    maxTrajectoryItemsPerSource: 30,
    maxTrajectoryPagesPerSource: 5,
    maxCommentsPerUrl: 50,
    maxCommentPagesPerUrl: 5,
  },
};

function normalizeResearchDepth(value: unknown): ResearchDepth {
  return value === "standard_public" ? "standard_public" : "deep_public";
}

function splitToList(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeString(item)).filter(Boolean);
  }

  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeSeedAccounts(value: unknown): SeedAccountInput[] {
  if (Array.isArray(value)) {
    const seedAccounts: SeedAccountInput[] = [];

    for (const item of value) {
      if (!item || typeof item !== "object") {
        continue;
      }

      const record = item as Record<string, unknown>;
      const platform = normalizeString(record.platform);
      const handle = normalizeString(record.handle);

      if (!platform || !handle) {
        continue;
      }

      seedAccounts.push({
        platform,
        handle,
        url: normalizeString(record.url),
        note: normalizeString(record.note),
      });
    }

    return seedAccounts;
  }

  return splitToList(value)
    .map((line) => {
      const [platformPart, ...handleParts] = line.split(":");
      const platform = platformPart?.trim();
      const handle = handleParts.join(":").trim();

      if (!platform || !handle) {
        return null;
      }

      return {
        platform,
        handle,
      } satisfies SeedAccountInput;
    })
    .filter((item): item is SeedAccountInput => Boolean(item));
}

function normalizePublicComments(value: unknown): PublicCommentInput[] {
  function normalizeNumber(value: unknown) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.max(0, value);
    }

    if (typeof value === "string" && value.trim()) {
      const numericValue = Number(value.trim());

      return Number.isFinite(numericValue) ? Math.max(0, numericValue) : undefined;
    }

    return undefined;
  }

  if (Array.isArray(value)) {
    const publicComments: PublicCommentInput[] = [];

    for (const item of value) {
      if (!item || typeof item !== "object") {
        continue;
      }

      const record = item as Record<string, unknown>;
      const text = normalizeString(record.text);

      if (!text) {
        continue;
      }

      publicComments.push({
        platform: normalizeString(record.platform) || "seed_url",
        sourceUrl: normalizeString(record.sourceUrl),
        text,
        contextTitle: normalizeString(record.contextTitle),
        commentId: normalizeString(record.commentId || record.comment_id) || undefined,
        likeCount: normalizeNumber(record.likeCount ?? record.like_count),
        subCommentCount: normalizeNumber(record.subCommentCount ?? record.sub_comment_count),
        publishedAt: normalizeString(record.publishedAt || record.published_at || record.create_time) || undefined,
        sourceCommentCount: normalizeNumber(record.sourceCommentCount ?? record.source_comment_count),
      });
    }

    return publicComments;
  }

  if (typeof value !== "string") {
    return [];
  }

  const publicComments: PublicCommentInput[] = [];

  for (const line of value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
    const parts = line
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length >= 3) {
      publicComments.push({
        platform: parts[0],
        sourceUrl: parts[1],
        text: parts.slice(2).join(" | "),
        contextTitle: "用户粘贴的公开评论",
      });
      continue;
    }

    if (parts.length === 2) {
      publicComments.push({
        platform: "seed_url",
        sourceUrl: parts[0],
        text: parts[1],
        contextTitle: "用户粘贴的公开评论",
      });
      continue;
    }

    if (parts.length === 1) {
      publicComments.push({
        platform: "seed_url",
        sourceUrl: "",
        text: parts[0],
        contextTitle: "用户粘贴的公开评论",
      });
    }
  }

  return publicComments;
}

function inferSnapshotPlatform(sourceUrl: string) {
  const lower = sourceUrl.toLowerCase();

  if (lower.includes("douyin.com")) return "douyin";
  if (lower.includes("xiaohongshu.com")) return "xiaohongshu";
  if (lower.includes("bilibili.com")) return "bilibili";
  if (lower.includes("mp.weixin.qq.com") || lower.includes("weixin.qq.com")) return "wechat";
  if (lower.includes("weibo.com")) return "weibo";
  if (lower.includes("zhihu.com")) return "zhihu";
  if (lower.includes("github.com")) return "github";
  if (lower.includes("v2ex.com")) return "v2ex";

  return "seed_url";
}

function normalizeSnapshotCaptureMode(value: unknown): PublicTrajectorySnapshotInput["captureMode"] {
  return value === "manual_public_url_list" ? "manual_public_url_list" : "visible_browser_snapshot";
}

function normalizePublicTrajectorySnapshots(
  value: unknown,
  seedUrls: string[],
): PublicTrajectorySnapshotInput[] {
  const fallbackSourceUrl = seedUrls.find((url) => url.toLowerCase().includes("douyin.com")) || seedUrls[0] || "";

  if (Array.isArray(value)) {
    const snapshots: PublicTrajectorySnapshotInput[] = [];

    for (const item of value) {
      if (!item || typeof item !== "object") {
        continue;
      }

      const record = item as Record<string, unknown>;
      const capturedText =
        normalizeString(record.capturedText) ||
        normalizeString(record.text) ||
        normalizeString(record.snapshot);

      if (!capturedText) {
        continue;
      }

      const sourceUrl = normalizeString(record.sourceUrl) || fallbackSourceUrl;

      snapshots.push({
        platform: normalizeString(record.platform) || inferSnapshotPlatform(sourceUrl),
        sourceUrl,
        capturedText,
        capturedAt: normalizeString(record.capturedAt),
        captureMode: normalizeSnapshotCaptureMode(record.captureMode),
        note: normalizeString(record.note),
      });
    }

    return snapshots;
  }

  const capturedText = normalizeString(value);

  if (!capturedText) {
    return [];
  }

  return [
    {
      platform: inferSnapshotPlatform(fallbackSourceUrl || capturedText),
      sourceUrl: fallbackSourceUrl,
      capturedText,
      captureMode: "visible_browser_snapshot",
    },
  ];
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const payload = (await request.json()) as Record<string, unknown>;
  const seedUrls = splitToList(payload.seedUrls);
  const mediaCrawlerCommentImport = parseMediaCrawlerComments(payload.mediaCrawlerComments);
  const researchInput = {
    projectId,
    displayName: normalizeString(payload.displayName) || project.name,
    knownAliases: splitToList(payload.knownAliases),
    roleLabels: splitToList(payload.roleLabels),
    companyNames: splitToList(payload.companyNames),
    seedAccounts: normalizeSeedAccounts(payload.seedAccounts),
    seedUrls,
    publicComments: [
      ...normalizePublicComments(payload.publicComments),
      ...mediaCrawlerCommentImport.publicComments,
    ],
    publicTrajectorySnapshots: normalizePublicTrajectorySnapshots(payload.publicTrajectorySnapshots, seedUrls),
    researchObjective: normalizeString(payload.researchObjective),
  };
  const depthLimits = researchDepthLimits[normalizeResearchDepth(payload.researchDepth)];
  const run = await runPersonalSignalResearch({
    ...researchInput,
    ...depthLimits,
  });
  const nextProject = savePersonalSignalResearchRun(projectId, run);

  if (!nextProject) {
    return Response.json({ error: "研究结果保存失败。" }, { status: 500 });
  }

  return Response.json({
    status: "completed",
    run,
    project: nextProject,
  });
}
