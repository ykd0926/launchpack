import type { PlatformSafetyTier, SafetyReportEntry, SignalPlatform } from "./types.ts";

export interface PlatformAdapterDefinition {
  platform: SignalPlatform;
  label: string;
  tier: PlatformSafetyTier;
  automatic: boolean;
  collectionMode: string;
  allowedInputs: string[];
  blockedActions: string[];
}

export const platformAdapterRegistry: PlatformAdapterDefinition[] = [
  {
    platform: "seed_url",
    label: "Seed URL reader",
    tier: "public_read",
    automatic: true,
    collectionMode: "user supplied public URL only",
    allowedInputs: ["公开网页链接", "用户手动提供的账号主页"],
    blockedActions: ["读取登录态", "展开非公开内容"],
  },
  {
    platform: "github",
    label: "GitHub public lookup",
    tier: "public_read",
    automatic: true,
    collectionMode: "public profile and public issue/repository pages",
    allowedInputs: ["公开账号名", "公开仓库/issue 链接"],
    blockedActions: ["读取私有仓库", "读取非公开协作信息"],
  },
  {
    platform: "v2ex",
    label: "V2EX public lookup",
    tier: "public_read",
    automatic: true,
    collectionMode: "public member/topic pages when provided or discoverable",
    allowedInputs: ["公开用户页", "公开主题链接"],
    blockedActions: ["读取登录后内容", "模拟用户会话"],
  },
  {
    platform: "xiaohongshu",
    label: "小红书",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public URL",
    allowedInputs: ["公开笔记链接", "人工确认的账号主页"],
    blockedActions: ["登录态采集", "自动翻页采集", "非公开互动读取"],
  },
  {
    platform: "douyin",
    label: "抖音",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public URL",
    allowedInputs: ["公开视频链接", "人工确认的账号主页"],
    blockedActions: ["登录态采集", "自动操作发布页", "非公开互动读取"],
  },
  {
    platform: "wechat",
    label: "微信/公众号",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public article URL",
    allowedInputs: ["公众号公开文章链接", "人工记录的公开账号名"],
    blockedActions: ["读取聊天内容", "读取通讯录", "自动化登录"],
  },
  {
    platform: "weibo",
    label: "微博",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public URL",
    allowedInputs: ["公开微博链接", "人工确认的账号主页"],
    blockedActions: ["登录态采集", "私域互动读取"],
  },
  {
    platform: "zhihu",
    label: "知乎",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public URL",
    allowedInputs: ["公开回答/文章链接", "人工确认的账号主页"],
    blockedActions: ["登录态采集", "私信或关注列表采集"],
  },
  {
    platform: "bilibili",
    label: "B站",
    tier: "manual_review_only",
    automatic: false,
    collectionMode: "review task or user supplied public URL",
    allowedInputs: ["公开视频链接", "人工确认的账号主页"],
    blockedActions: ["登录态采集", "非公开互动读取"],
  },
  {
    platform: "agent_reach_optional",
    label: "Agent Reach optional adapter",
    tier: "user_authorized_read",
    automatic: false,
    collectionMode: "future adapter behind the same review contract",
    allowedInputs: ["用户明确授权的公开检索任务"],
    blockedActions: ["绕过平台访问规则", "跳过人工确认"],
  },
];

export function getPlatformAdapter(platform: string) {
  return platformAdapterRegistry.find((adapter) => adapter.platform === platform);
}

export function buildSafetyReportEntries(): SafetyReportEntry[] {
  return platformAdapterRegistry.map((adapter) => ({
    platform: adapter.platform,
    label: adapter.label,
    tier: adapter.tier,
    collectionMode: adapter.collectionMode,
    allowedInputs: adapter.allowedInputs,
    blockedActions: adapter.blockedActions,
  }));
}
