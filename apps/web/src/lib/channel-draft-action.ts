export interface ChannelDraftAssetInput {
  title: string;
  body: string[];
  cta: string;
  targetChannel: string;
}

export interface ChannelDraftAction {
  draftText: string;
  openUrl: string | null;
  openLabel: string;
  description: string;
}

function normalizeDraftLine(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function trimDraftText(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function buildChannelDraftText(asset: ChannelDraftAssetInput) {
  const lines = [asset.title, ...asset.body, asset.cta].map(normalizeDraftLine).filter(Boolean);
  const fullDraft = lines.join("\n\n");
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  if (normalizedChannel === "x") {
    return trimDraftText(fullDraft, 260);
  }

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return trimDraftText(fullDraft, 500);
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return trimDraftText(fullDraft, 500);
  }

  return fullDraft;
}

export function getChannelDraftAction(asset: ChannelDraftAssetInput): ChannelDraftAction {
  const draftText = buildChannelDraftText(asset);
  const normalizedChannel = asset.targetChannel.trim().toLowerCase();

  if (normalizedChannel === "x") {
    return {
      draftText,
      openUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(draftText)}`,
      openLabel: "打开 X 草稿页",
      description: "会把精简后的外发文案直接带到 X 发帖页；确认无误后，再回到执行层补提交或发布回执。",
    };
  }

  if (normalizedChannel === "linkedin") {
    return {
      draftText,
      openUrl: "https://www.linkedin.com/feed/",
      openLabel: "打开 LinkedIn 发帖页",
      description: "LinkedIn 侧先打开动态发布页，再把这份已组装文案粘进去；完成提交后，再回到执行层补渠道结果。",
    };
  }

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return {
      draftText,
      openUrl: "https://creator.douyin.com/creator-micro/content/publish",
      openLabel: "打开抖音创作者发布页",
      description:
        "会先生成适合抖音首发位的短视频/图文草稿；在官方授权发布能力接入前，先打开创作者发布页并把提交回执写回系统。",
    };
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return {
      draftText,
      openUrl: "https://channels.weixin.qq.com/platform/post/create",
      openLabel: "打开视频号助手发布页",
      description:
        "会先生成适合视频号的短视频素材说明；在官方能力接入前，先打开视频号助手并把提交确认写回系统。",
    };
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    return {
      draftText,
      openUrl: "https://creator.xiaohongshu.com/publish/publish?from=menu&target=article",
      openLabel: "打开小红书创作发布页",
      description:
        "会先生成小红书笔记素材包，再打开创作服务平台；发布或审核完成后，回到系统同步笔记链接、审核通过或驳回说明。",
    };
  }

  return {
    draftText,
    openUrl: null,
    openLabel: "复制渠道文案",
    description: "当前渠道还没有专用草稿直达页，先复制这份结构化文案，再手动粘贴到目标渠道。",
  };
}
