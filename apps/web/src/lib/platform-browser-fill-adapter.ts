export type PlatformBrowserFillAdapterId = "douyin" | "xiaohongshu" | "wechat_channels" | "generic";
export type PlatformBrowserFillField = "title" | "body" | "topics" | "media";

export interface PlatformBrowserFieldStrategy {
  targetField: PlatformBrowserFillField;
  platformFieldLabel: string;
  locatorHints: string[];
  fillMode: "paste_text" | "upload_media";
  verificationHint: string;
}

export interface PlatformBrowserFillAdapter {
  id: PlatformBrowserFillAdapterId;
  label: string;
  publishSurface: string;
  fieldStrategies: Record<PlatformBrowserFillField, PlatformBrowserFieldStrategy>;
  mediaUploadStrategy: string;
  submitBoundary: {
    requiresHumanSubmit: true;
    submitButtonHints: string[];
    acknowledgementHint: string;
    storesCredentials: false;
  };
}

const platformBrowserFillAdapters: PlatformBrowserFillAdapter[] = [
  {
    id: "douyin",
    label: "抖音创作者中心",
    publishSurface: "creator.douyin.com 内容发布页",
    mediaUploadStrategy: "优先上传竖屏 MP4 成片，核对封面首帧和作品描述后再进入提交确认。",
    fieldStrategies: {
      title: {
        targetField: "title",
        platformFieldLabel: "作品标题",
        locatorHints: ["标题", "作品标题", "填写作品标题"],
        fillMode: "paste_text",
        verificationHint: "标题栏应出现素材包标题，且不含内部制作标签。",
      },
      body: {
        targetField: "body",
        platformFieldLabel: "作品描述",
        locatorHints: ["作品描述", "添加作品描述", "描述"],
        fillMode: "paste_text",
        verificationHint: "描述区应包含终端用户能直接看到的口语化卖点。",
      },
      topics: {
        targetField: "topics",
        platformFieldLabel: "话题标签",
        locatorHints: ["添加话题", "话题", "#"],
        fillMode: "paste_text",
        verificationHint: "话题只保留与产品、场景、功效直接相关的标签。",
      },
      media: {
        targetField: "media",
        platformFieldLabel: "视频上传",
        locatorHints: ["上传视频", "上传", "选择文件"],
        fillMode: "upload_media",
        verificationHint: "上传后应能预览竖屏成片，封面首帧清晰可读。",
      },
    },
    submitBoundary: {
      requiresHumanSubmit: true,
      submitButtonHints: ["发布", "提交审核", "保存草稿"],
      acknowledgementHint: "复制抖音提交成功、审核编号、草稿确认或作品链接并写回系统。",
      storesCredentials: false,
    },
  },
  {
    id: "xiaohongshu",
    label: "小红书创作服务平台",
    publishSurface: "creator.xiaohongshu.com 笔记发布页",
    mediaUploadStrategy: "优先上传封面图和正文配图；若任务为视频笔记，则上传竖屏成片并核对封面。",
    fieldStrategies: {
      title: {
        targetField: "title",
        platformFieldLabel: "笔记标题",
        locatorHints: ["标题", "填写标题", "笔记标题"],
        fillMode: "paste_text",
        verificationHint: "标题应像真实小红书笔记，不出现痛点/结论等制作标签。",
      },
      body: {
        targetField: "body",
        platformFieldLabel: "笔记正文",
        locatorHints: ["正文", "说点什么", "分享你的经验"],
        fillMode: "paste_text",
        verificationHint: "正文应自然分段，面向终端用户种草或解释产品。",
      },
      topics: {
        targetField: "topics",
        platformFieldLabel: "话题",
        locatorHints: ["添加话题", "话题", "#"],
        fillMode: "paste_text",
        verificationHint: "话题应覆盖产品品类、使用场景和搜索关键词。",
      },
      media: {
        targetField: "media",
        platformFieldLabel: "图片/视频上传",
        locatorHints: ["上传图文", "上传视频", "选择文件"],
        fillMode: "upload_media",
        verificationHint: "封面、主图和正文配图顺序应与素材包一致。",
      },
    },
    submitBoundary: {
      requiresHumanSubmit: true,
      submitButtonHints: ["发布", "提交审核", "存草稿"],
      acknowledgementHint: "复制小红书笔记链接、审核提示或回执编号并写回系统。",
      storesCredentials: false,
    },
  },
  {
    id: "wechat_channels",
    label: "视频号助手",
    publishSurface: "channels.weixin.qq.com 视频号发布页",
    mediaUploadStrategy: "上传视频号成片，核对封面、标题、摘要和可见范围后再进入提交确认。",
    fieldStrategies: {
      title: {
        targetField: "title",
        platformFieldLabel: "视频标题",
        locatorHints: ["标题", "视频标题", "请输入标题"],
        fillMode: "paste_text",
        verificationHint: "标题应短、清楚，适合视频号信息流展示。",
      },
      body: {
        targetField: "body",
        platformFieldLabel: "视频描述",
        locatorHints: ["描述", "简介", "视频描述"],
        fillMode: "paste_text",
        verificationHint: "描述应补充产品价值和行动提示，不写内部流程。",
      },
      topics: {
        targetField: "topics",
        platformFieldLabel: "话题标签",
        locatorHints: ["话题", "添加话题", "#"],
        fillMode: "paste_text",
        verificationHint: "话题应帮助平台理解品类和用户场景。",
      },
      media: {
        targetField: "media",
        platformFieldLabel: "视频上传",
        locatorHints: ["上传视频", "选择文件", "上传"],
        fillMode: "upload_media",
        verificationHint: "上传后应能预览视频号成片并确认封面。",
      },
    },
    submitBoundary: {
      requiresHumanSubmit: true,
      submitButtonHints: ["发表", "发布", "保存草稿"],
      acknowledgementHint: "复制视频号作品编号、提交提示或作品链接并写回系统。",
      storesCredentials: false,
    },
  },
  {
    id: "generic",
    label: "通用发布页",
    publishSurface: "目标平台发布页",
    mediaUploadStrategy: "按素材包清单上传图片或视频，并在平台侧核对标题、正文和标签。",
    fieldStrategies: {
      title: {
        targetField: "title",
        platformFieldLabel: "标题",
        locatorHints: ["标题", "title"],
        fillMode: "paste_text",
        verificationHint: "标题应来自平台素材包。",
      },
      body: {
        targetField: "body",
        platformFieldLabel: "正文",
        locatorHints: ["正文", "描述", "body"],
        fillMode: "paste_text",
        verificationHint: "正文应来自平台素材包。",
      },
      topics: {
        targetField: "topics",
        platformFieldLabel: "标签",
        locatorHints: ["标签", "话题", "topics"],
        fillMode: "paste_text",
        verificationHint: "标签应来自平台素材包。",
      },
      media: {
        targetField: "media",
        platformFieldLabel: "媒体上传",
        locatorHints: ["上传", "选择文件", "media"],
        fillMode: "upload_media",
        verificationHint: "上传素材应来自平台素材包媒体清单。",
      },
    },
    submitBoundary: {
      requiresHumanSubmit: true,
      submitButtonHints: ["发布", "提交", "保存草稿"],
      acknowledgementHint: "复制平台提交提示、审核编号或发布链接并写回系统。",
      storesCredentials: false,
    },
  },
];

function normalizeChannel(value: string) {
  return value.trim().toLowerCase();
}

export function resolvePlatformBrowserFillAdapter(channel: string): PlatformBrowserFillAdapter {
  const normalizedChannel = normalizeChannel(channel);

  if (normalizedChannel === "抖音" || normalizedChannel === "douyin") {
    return platformBrowserFillAdapters.find((adapter) => adapter.id === "douyin")!;
  }

  if (normalizedChannel === "小红书" || normalizedChannel === "xiaohongshu" || normalizedChannel === "rednote") {
    return platformBrowserFillAdapters.find((adapter) => adapter.id === "xiaohongshu")!;
  }

  if (normalizedChannel === "视频号" || normalizedChannel === "wechat_channels") {
    return platformBrowserFillAdapters.find((adapter) => adapter.id === "wechat_channels")!;
  }

  return platformBrowserFillAdapters.find((adapter) => adapter.id === "generic")!;
}
