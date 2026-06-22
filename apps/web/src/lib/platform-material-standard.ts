export type PlatformId = "douyin" | "xiaohongshu" | "wechat_channels";
export type PlatformAutomationMode = "authorized_api_or_assisted_publish" | "assisted_publish";

export interface PlatformMaterialStandard {
  id: PlatformId;
  name: string;
  role: string;
  primaryFormats: string[];
  requiredMaterials: string[];
  compileChecklist: string[];
  publishChecklist: string[];
  automationMode: PlatformAutomationMode;
  automationBoundary: string;
  draftTargetLabel: string;
  officialReferenceLabel: string;
  officialReferenceUrl: string;
}

const platformMaterialStandards: PlatformMaterialStandard[] = [
  {
    id: "douyin",
    name: "抖音",
    role: "用短视频或图文把产品的第一眼价值讲清楚，适合首发演示、强对比和行动号召。",
    primaryFormats: ["竖版短视频脚本", "图文/图片发布素材", "话题与标题", "封面钩子"],
    requiredMaterials: ["视频或图片素材", "标题/口播脚本", "3-5 个话题", "封面文案", "落地页或 CTA"],
    compileChecklist: [
      "开头 3 秒必须讲清用户问题或结果",
      "标题里保留产品关键词和一个明确利益点",
      "话题只选择与产品/场景直接相关的词",
      "素材里避免不合规水印、强导流或夸大承诺",
    ],
    publishChecklist: ["素材格式已核对", "标题/话题已核对", "CTA 已替换为真实入口", "发布后保留平台回执"],
    automationMode: "authorized_api_or_assisted_publish",
    automationBoundary:
      "优先走官方授权发布能力；未接入授权前，只生成平台素材并打开/复制到创作者发布页。",
    draftTargetLabel: "打开抖音创作者发布页",
    officialReferenceLabel: "抖音开放平台内容发布接入方案",
    officialReferenceUrl:
      "https://open.douyin.com/platform/resource/docs/ability/content-management/douyin-publish-solution",
  },
  {
    id: "xiaohongshu",
    name: "小红书",
    role: "用笔记感、搜索词和实用清单把产品放进用户场景，适合种草、教程和免费资产领取。",
    primaryFormats: ["图文笔记", "视频笔记", "标题关键词", "封面图建议", "正文分段与标签"],
    requiredMaterials: ["笔记标题", "正文段落", "封面建议", "图片/视频素材清单", "搜索关键词与标签"],
    compileChecklist: [
      "标题同时包含场景词和结果词",
      "正文按痛点、方法、结果、领取方式分段",
      "封面建议必须能一眼看懂产品解决什么问题",
      "避免伪装用户体验、夸大承诺或未标识的商业导流",
    ],
    publishChecklist: ["封面和图片顺序已核对", "关键词/标签已核对", "正文 CTA 已自然承接", "发布后同步笔记链接或审核提示"],
    automationMode: "assisted_publish",
    automationBoundary:
      "先生成小红书笔记素材并辅助打开创作服务平台；公开资料未确认通用笔记发布 OpenAPI 前，不默认承诺全自动发布。",
    draftTargetLabel: "打开小红书创作发布页",
    officialReferenceLabel: "小红书创作服务平台",
    officialReferenceUrl: "https://creator.xiaohongshu.com/",
  },
  {
    id: "wechat_channels",
    name: "视频号",
    role: "用短视频成片、封面和清晰标题把产品价值放进微信生态，适合熟人传播、私域承接和轻量转化。",
    primaryFormats: ["竖版短视频", "封面图", "视频标题", "描述与话题", "平台回执"],
    requiredMaterials: ["视频号成片", "封面或首帧", "标题", "描述/话题", "发布后作品链接或提交提示"],
    compileChecklist: [
      "视频前 3 秒能说明结果或场景",
      "标题短而明确，适合微信生态转发",
      "封面或首帧清晰可读",
      "描述不出现内部制作流程或夸大承诺",
    ],
    publishChecklist: ["视频成片已上传", "封面/标题已核对", "描述和话题已核对", "发布后保留作品编号或提交提示"],
    automationMode: "assisted_publish",
    automationBoundary:
      "先生成视频号成片和发布字段，再辅助打开视频号助手；平台侧最终发表仍需用户或授权执行器确认。",
    draftTargetLabel: "打开视频号助手发布页",
    officialReferenceLabel: "视频号助手",
    officialReferenceUrl: "https://channels.weixin.qq.com/platform",
  },
];

export function getPlatformMaterialStandards() {
  return platformMaterialStandards;
}

export function getPlatformMaterialStandardByChannel(channel: string) {
  const normalizedChannel = channel.trim().toLowerCase();

  if (["抖音", "douyin"].includes(normalizedChannel)) {
    return platformMaterialStandards.find((standard) => standard.id === "douyin") ?? null;
  }

  if (["小红书", "xiaohongshu", "rednote"].includes(normalizedChannel)) {
    return platformMaterialStandards.find((standard) => standard.id === "xiaohongshu") ?? null;
  }

  return null;
}

export function formatPlatformAutomationMode(mode: PlatformAutomationMode) {
  return {
    authorized_api_or_assisted_publish: "官方授权 API / 半自动发布",
    assisted_publish: "半自动辅助发布",
  }[mode];
}
