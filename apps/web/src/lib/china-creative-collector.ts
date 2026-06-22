import type { DerivedProductTruth } from "./derived-product-truth";
import type { ChinaCreativePlatform } from "./china-creative-intelligence";

export type ChinaCreativeCollectionSourceKind =
  | "official_trend"
  | "third_party_export"
  | "public_keyword_search"
  | "manual_public_seed";

export interface ChinaCreativeCollectionSource {
  id: string;
  platform: ChinaCreativePlatform;
  label: string;
  sourceKind: ChinaCreativeCollectionSourceKind;
  entryPoint: string;
  noLoginRequired: boolean;
  metadataOnly: boolean;
  noBulkVideoDownload: boolean;
  complianceNote: string;
  suggestedKeywords: string[];
}

export interface ChinaCreativeCollectionRun {
  id: string;
  sourceIds: string[];
  queryKeywords: string[];
  productCategory: string;
  status: "seed-ready" | "queued" | "metadata-ready" | "analysis-ready";
  policySummary: string;
}

export interface ChinaCreativeCandidateCase {
  id: string;
  sourceId: string;
  platform: ChinaCreativePlatform;
  title: string;
  category: string;
  publicSignalLabels: string[];
  candidateUrl: string;
  captureStatus: "queued" | "metadata-ready" | "analysis-ready";
  evidenceLevel: "seed" | "public-metadata" | "authorized-export";
  collectedAt: string;
}

export interface ChinaCreativeAnalysisResult {
  candidateId: string;
  hookObservation: string;
  visualObservation: string;
  timelineObservation: string;
  copyObservation: string;
  complianceFlags: string[];
  patternHints: string[];
}

export interface ChinaCreativeEvidenceLevelCounts {
  seed: number;
  "public-metadata": number;
  "authorized-export": number;
}

export type ChinaCreativeTemplateStructureStep =
  | "fullscreen-material"
  | "typewriter-proof"
  | "corner-guide"
  | "micro-caption"
  | "save-export";

export type ProductPatternType =
  | "skincare_beauty"
  | "software_tool"
  | "food_beverage"
  | "fashion_lifestyle"
  | "home_lifestyle"
  | "knowledge_service"
  | "generic_product";

export interface ChinaCreativeTemplatePlaybook {
  playbookKind: "china_creative_template_playbook";
  playbookId: string;
  platform: ChinaCreativePlatform;
  productPatternType: ProductPatternType;
  strongestEvidenceLevel: ChinaCreativeCandidateCase["evidenceLevel"];
  evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts;
  sourceCaseIds: string[];
  sourceTitles: string[];
  dominantSignals: string[];
  structureSequence: ChinaCreativeTemplateStructureStep[];
  motionDirectives: string[];
  materialFocusRules: string[];
  selectionReason: string;
}

interface ChinaCreativeProductTypeStructureProfile {
  productPatternType: ProductPatternType;
  preferredStructureSequence: ChinaCreativeTemplateStructureStep[];
  materialFocusRules: string[];
  motionDirectives: string[];
}

interface ChinaCreativePublicPatternCatalogCase {
  id: string;
  sourceId: string;
  platform: ChinaCreativePlatform;
  productPatternType: ProductPatternType;
  category: string;
  title: string;
  publicSignalLabels: string[];
  hookObservation: string;
  visualObservation: string;
  timelineObservation: string;
  copyObservation: string;
  complianceFlags: string[];
  patternHints: string[];
}

export interface ChinaCreativeCollectorResult {
  collectionRun: ChinaCreativeCollectionRun;
  candidateCases: ChinaCreativeCandidateCase[];
  analysisResults: ChinaCreativeAnalysisResult[];
}

export interface ChinaCreativeCollectorSummary {
  sourceCount: number;
  candidateCount: number;
  analysisCount: number;
  nextRunLabel: string;
  guardrails: string[];
  sources: ChinaCreativeCollectionSource[];
  candidateCases: ChinaCreativeCandidateCase[];
  analysisResults: ChinaCreativeAnalysisResult[];
  evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts;
  seedCases: ChinaCreativeCandidateCase[];
  publicMetadataCases: ChinaCreativeCandidateCase[];
  authorizedExportCases: ChinaCreativeCandidateCase[];
}

export interface ChinaCreativeAuthorizedExportRow {
  platform: ChinaCreativePlatform;
  title: string;
  url: string;
  category: string;
  metrics: {
    likes?: number;
    collects?: number;
    comments?: number;
    shares?: number;
    views?: number;
  };
  tags: string[];
  durationLabel: string;
  rawSignals: string[];
}

export interface ChinaCreativeAuthorizedExportSummary {
  rowCount: number;
  platforms: ChinaCreativePlatform[];
  topSignals: string[];
  policySummary: string;
  rows: ChinaCreativeAuthorizedExportRow[];
  candidateCases: ChinaCreativeCandidateCase[];
  analysisResults: ChinaCreativeAnalysisResult[];
}

const authorizedExportPolicyLabels = [
  "仅解析用户有权导出的案例元数据",
  "不会登录平台",
  "不会下载原视频",
  "不会复制第三方原文案",
];

export const chinaCreativeCollectionSources: ChinaCreativeCollectionSource[] = [
  {
    id: "douyin-trend-manual-public",
    platform: "douyin",
    label: "抖音公开趋势与巨量创意观察",
    sourceKind: "manual_public_seed",
    entryPoint: "巨量算数 / 抖音指数 / 巨量创意公开趋势与授权导出",
    noLoginRequired: true,
    metadataOnly: true,
    noBulkVideoDownload: true,
    complianceNote: "只采集公开趋势、标题、封面描述、互动信号等元数据；不绕过平台反爬，不下载原视频。",
    suggestedKeywords: ["痛点反差", "产品讲解", "打字机字幕", "大画面素材"],
  },
  {
    id: "xiaohongshu-trend-manual-public",
    platform: "xiaohongshu",
    label: "小红书公开榜单与种草笔记观察",
    sourceKind: "manual_public_seed",
    entryPoint: "小红书灵犀 / 聚光 / 蒲公英公开趋势、千瓜或新红授权导出",
    noLoginRequired: true,
    metadataOnly: true,
    noBulkVideoDownload: true,
    complianceNote: "只采集公开趋势、标题结构、封面标签、互动信号等元数据；不绕过平台反爬，不下载原视频。",
    suggestedKeywords: ["真实体验", "低粉爆款", "封面一句话", "收藏型正文"],
  },
];

const publicCatalogPolicy = "公开元数据模式目录：不存储第三方原视频，不复制第三方原文案，只保存结构化钩子、镜头节奏、视觉密度和合规提醒。";

const chinaCreativePublicPatternCatalog: ChinaCreativePublicPatternCatalogCase[] = [
  {
    id: "skincare_spf_texture_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "skincare_beauty",
    category: "护肤品",
    title: "防晒护肤质地证明短视频公开元数据模式",
    publicSignalLabels: ["质地先行", "肤感反差", "通勤场景", "上脸/手背证明", "低字幕密度"],
    hookObservation: "前三秒先展示质地推开或上脸后的肤感变化，再说怕闷、怕白、怕黏的真实困扰。",
    visualObservation: "防晒乳或质地近景占主画面，讲解角色只辅助指重点，动效绑定到质地、成膜和补涂场景。",
    timelineObservation: "肤感痛点 -> 质地近景 -> 上脸/手背证明 -> 通勤补涂 -> 收藏对照。",
    copyObservation: "文案像真实使用体验，少堆功效词，多讲适合什么肤感和使用场景。",
    complianceFlags: ["不做医疗化表达", "不夸大防晒效果", "不伪造真人反馈", publicCatalogPolicy],
    patternHints: ["质地近景", "场景证明", "低字幕密度", "收藏对照"],
  },
  {
    id: "xiaohongshu_skincare_note_public_v1",
    sourceId: "xiaohongshu-trend-manual-public",
    platform: "xiaohongshu",
    productPatternType: "skincare_beauty",
    category: "护肤品",
    title: "护肤真实体验图文公开元数据模式",
    publicSignalLabels: ["封面一句肤感", "主图留白", "适合人群", "避坑提醒", "收藏型正文"],
    hookObservation: "首屏用产品主图和一句肤感结论，让用户先知道适不适合自己。",
    visualObservation: "封面主图干净，文字控制在一句主标题和两到三个短标签，避免内部制作结构词。",
    timelineObservation: "封面肤感 -> 使用场景 -> 适合/不适合 -> 证明细节 -> 收藏提醒。",
    copyObservation: "正文像朋友分享体验，不写先说结论、痛点、卖点这类制作标签。",
    complianceFlags: ["不承诺绝对效果", "不冒充真实买家反馈", "不复制第三方原文案", publicCatalogPolicy],
    patternHints: ["封面一句话", "真实体验", "适合/不适合", "收藏型正文"],
  },
  {
    id: "software_tool_result_first_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "software_tool",
    category: "软件工具",
    title: "软件工具结果先行短视频公开元数据模式",
    publicSignalLabels: ["结果界面先出", "前后对比", "鼠标路径高亮", "短字幕解释", "右下角口播辅助"],
    hookObservation: "前三秒直接放整理后的结果界面，再切回原始混乱输入。",
    visualObservation: "真实界面或截图占画面 75% 以上，只用局部放大、鼠标路径和圈选解释变化。",
    timelineObservation: "结果界面 -> 原始问题 -> 一键处理 -> 前后对比 -> 适合人群。",
    copyObservation: "文案像朋友演示工具，不说产品丢进来，而说这类问题可以少做哪一步。",
    complianceFlags: ["不伪造平台数据", "不伪造用户隐私界面", "不承诺全自动替代人工审核", publicCatalogPolicy],
    patternHints: ["结果先行", "界面大图", "前后滑动对比", "鼠标路径动效"],
  },
  {
    id: "xiaohongshu_software_tool_result_note_public_v1",
    sourceId: "xiaohongshu-trend-manual-public",
    platform: "xiaohongshu",
    productPatternType: "software_tool",
    category: "软件工具",
    title: "软件工具收藏型图文公开元数据模式",
    publicSignalLabels: ["封面展示结果", "适合人群明确", "步骤少", "限制说明", "收藏理由"],
    hookObservation: "首屏先展示整理后的结果截图，再用一句口语化标题说明适合谁。",
    visualObservation: "封面用一张结果界面 + 一句短标题，不展示内部制作流程标签。",
    timelineObservation: "结果截图 -> 适合谁 -> 解决前后差异 -> 使用边界 -> 收藏对照。",
    copyObservation: "正文用真实工作流口吻说明能省哪一步，并保留限制说明。",
    complianceFlags: ["不伪造客户案例", "不夸大自动化结果", "不复制第三方原文案", publicCatalogPolicy],
    patternHints: ["结果封面", "收藏型结构", "适合/不适合", "真实限制"],
  },
  {
    id: "food_beverage_sensory_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "food_beverage",
    category: "食品饮料",
    title: "食品饮料感官开场短视频公开元数据模式",
    publicSignalLabels: ["开封瞬间", "入口近景", "口感词少", "配料圈选", "场景跟拍"],
    hookObservation: "前三秒先给开封、倒出、入口或质地变化，不先讲参数。",
    visualObservation: "食物或包装占主画面，近景强调质地、声音点和真实食用场景。",
    timelineObservation: "感官瞬间 -> 口味/配料 -> 食用场景 -> 替代理由 -> 轻 CTA。",
    copyObservation: "口语化描述想吃的具体瞬间，避免医疗化、功效化食品表达。",
    complianceFlags: ["不做医疗功效承诺", "不伪造营养数据", "保留配料/口味边界", publicCatalogPolicy],
    patternHints: ["感官先行", "近景快切", "配料证明", "声音点节奏"],
  },
  {
    id: "fashion_lifestyle_fit_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "fashion_lifestyle",
    category: "服饰生活方式",
    title: "服饰上身效果短视频公开元数据模式",
    publicSignalLabels: ["上身先行", "版型对比", "材质近景", "场景搭配", "保存穿搭"],
    hookObservation: "前三秒先看上身或搭配结果，再解释版型和材质。",
    visualObservation: "人物/单品结果占主画面，细节镜头只证明版型、面料或搭配场景。",
    timelineObservation: "上身结果 -> 搭配反差 -> 材质细节 -> 场景切换 -> 收藏搭配。",
    copyObservation: "文案像穿搭建议，不堆形容词，重点说明哪类身材或场景适合。",
    complianceFlags: ["不改变商品版型事实", "不伪造尺码反馈", "不复制第三方穿搭图", publicCatalogPolicy],
    patternHints: ["先看上身", "搭配切换", "材质放大", "收藏穿搭"],
  },
  {
    id: "home_lifestyle_before_after_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "home_lifestyle",
    category: "家居生活",
    title: "家居前后反差短视频公开元数据模式",
    publicSignalLabels: ["前后对比", "使用动作", "空间尺度", "结构细节", "生活改善"],
    hookObservation: "前三秒先定格前后变化，让用户先看到生活变轻松。",
    visualObservation: "空间或产品使用前后占主画面，滑动对比和局部放大服务理解。",
    timelineObservation: "前后反差 -> 使用动作 -> 结构细节 -> 真实空间 -> 收藏理由。",
    copyObservation: "文案聚焦一个生活改善点，不把功能清单全部堆出来。",
    complianceFlags: ["不伪造夸张清洁/收纳结果", "保留空间尺度", "不下载第三方原视频", publicCatalogPolicy],
    patternHints: ["反差先行", "滑动对比", "动作细节", "空间跟拍"],
  },
  {
    id: "knowledge_service_result_preview_public_v1",
    sourceId: "douyin-trend-manual-public",
    platform: "douyin",
    productPatternType: "knowledge_service",
    category: "知识服务",
    title: "知识服务成果预览短视频公开元数据模式",
    publicSignalLabels: ["先看成果", "步骤少", "适合人群", "交付物截图", "领取/收藏"],
    hookObservation: "前三秒先展示学完或领取后能得到的具体成果，而不是先讲课程。",
    visualObservation: "成果截图、模板或交付物占主画面，用少量步骤卡解释方法。",
    timelineObservation: "最终成果 -> 谁适合 -> 三步拆解 -> 证明/限制 -> 领取或收藏。",
    copyObservation: "文案强调可见交付物和适合人群，避免收入承诺或焦虑营销。",
    complianceFlags: ["不承诺收益", "不伪造学员反馈", "不复制第三方课程文案", publicCatalogPolicy],
    patternHints: ["成果先行", "步骤卡", "交付物截图", "适合人群"],
  },
];

const productTypeStructureProfiles: ChinaCreativeProductTypeStructureProfile[] = [
  {
    productPatternType: "skincare_beauty",
    preferredStructureSequence: ["fullscreen-material", "micro-caption", "typewriter-proof", "corner-guide", "save-export"],
    materialFocusRules: ["dominant-product-material", "texture-and-usage-proof", "skin-feel-closeup-first"],
    motionDirectives: ["skin-feel texture closeup before proof text", "keep beauty captions short and sensory"],
  },
  {
    productPatternType: "software_tool",
    preferredStructureSequence: ["fullscreen-material", "typewriter-proof", "micro-caption", "corner-guide", "save-export"],
    materialFocusRules: ["software-result-screen-first", "workflow-before-after-proof", "cursor-path-highlight"],
    motionDirectives: ["show result screen before explanation", "use typewriter proof for bug-to-structured-output transformation"],
  },
  {
    productPatternType: "food_beverage",
    preferredStructureSequence: ["fullscreen-material", "corner-guide", "micro-caption", "typewriter-proof", "save-export"],
    materialFocusRules: ["food-sensory-action-first", "ingredient-closeup-proof", "usage-scene-bite-or-pour"],
    motionDirectives: ["open with pour bite or unboxing action", "let the guide react after the sensory moment"],
  },
  {
    productPatternType: "fashion_lifestyle",
    preferredStructureSequence: ["fullscreen-material", "micro-caption", "corner-guide", "typewriter-proof", "save-export"],
    materialFocusRules: ["fashion-fit-result-first", "material-detail-second", "scenario-styling-proof"],
    motionDirectives: ["show fit result before specs", "use short style captions before proof details"],
  },
  {
    productPatternType: "home_lifestyle",
    preferredStructureSequence: ["fullscreen-material", "typewriter-proof", "corner-guide", "micro-caption", "save-export"],
    materialFocusRules: ["home-before-after-first", "space-scale-proof", "use-action-demonstration"],
    motionDirectives: ["open on before-after contrast", "use proof typing for space or cleanup improvement"],
  },
  {
    productPatternType: "knowledge_service",
    preferredStructureSequence: ["fullscreen-material", "micro-caption", "typewriter-proof", "save-export", "corner-guide"],
    materialFocusRules: ["knowledge-deliverable-preview-first", "steps-condensed-proof", "audience-fit-callout"],
    motionDirectives: ["preview the final deliverable before teaching", "move the guide later so the artifact stays primary"],
  },
  {
    productPatternType: "generic_product",
    preferredStructureSequence: ["fullscreen-material", "typewriter-proof", "corner-guide", "micro-caption", "save-export"],
    materialFocusRules: ["dominant-product-material", "proof-material-before-copy", "low-text-density"],
    motionDirectives: ["start with the clearest material result", "keep generic product proof visible before copy"],
  },
];

function cleanText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function uniqueValues(values: string[], maxCount: number) {
  return Array.from(new Set(values.map(cleanText).filter(Boolean))).slice(0, maxCount);
}

function rankEvidenceLevel(level: ChinaCreativeCandidateCase["evidenceLevel"]) {
  if (level === "authorized-export") return 3;
  if (level === "public-metadata") return 2;
  return 1;
}

function uniqueCandidateCases(candidateCases: ChinaCreativeCandidateCase[]) {
  const byId = new Map<string, ChinaCreativeCandidateCase>();

  for (const candidateCase of candidateCases) {
    const existing = byId.get(candidateCase.id);

    if (!existing || rankEvidenceLevel(candidateCase.evidenceLevel) > rankEvidenceLevel(existing.evidenceLevel)) {
      byId.set(candidateCase.id, candidateCase);
    }
  }

  return Array.from(byId.values());
}

function rankChinaCreativeCandidateCases(candidateCases: ChinaCreativeCandidateCase[]) {
  return [...candidateCases].sort((left, right) => {
    const evidenceDelta = rankEvidenceLevel(right.evidenceLevel) - rankEvidenceLevel(left.evidenceLevel);

    if (evidenceDelta !== 0) {
      return evidenceDelta;
    }

    return right.publicSignalLabels.length - left.publicSignalLabels.length;
  });
}

function countCandidateEvidenceLevels(candidateCases: ChinaCreativeCandidateCase[]): ChinaCreativeEvidenceLevelCounts {
  return candidateCases.reduce<ChinaCreativeEvidenceLevelCounts>(
    (counts, candidateCase) => ({
      ...counts,
      [candidateCase.evidenceLevel]: counts[candidateCase.evidenceLevel] + 1,
    }),
    {
      seed: 0,
      "public-metadata": 0,
      "authorized-export": 0,
    },
  );
}

function resolveStrongestEvidenceLevel(
  evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts,
): ChinaCreativeCandidateCase["evidenceLevel"] {
  if (evidenceLevelCounts["authorized-export"] > 0) return "authorized-export";
  if (evidenceLevelCounts["public-metadata"] > 0) return "public-metadata";
  return "seed";
}

function collectPlaybookSignalCorpus(
  candidateCases: ChinaCreativeCandidateCase[],
  analysisResults: ChinaCreativeAnalysisResult[],
) {
  return uniqueValues(
    [
      ...candidateCases.flatMap((candidateCase) => [
        candidateCase.title,
        candidateCase.category,
        ...candidateCase.publicSignalLabels,
      ]),
      ...analysisResults.flatMap((analysisResult) => [
        analysisResult.hookObservation,
        analysisResult.visualObservation,
        analysisResult.timelineObservation,
        analysisResult.copyObservation,
        ...analysisResult.patternHints,
      ]),
    ],
    18,
  );
}

function resolveTemplateStructureFromSignal(signal: string): ChinaCreativeTemplateStructureStep | null {
  const normalized = signal.toLowerCase();

  if (/save|export|cta|close|收藏|收尾|导出|保存|领取/.test(normalized)) {
    return "save-export";
  }

  if (/typewriter|字幕|短字|少字|打字/.test(normalized)) {
    return "typewriter-proof";
  }

  if (/corner|guide|avatar|讲解|口播|右下/.test(normalized)) {
    return "corner-guide";
  }

  if (/micro|caption|标签|封面|一句|短标/.test(normalized)) {
    return "micro-caption";
  }

  if (/screen|material|result|hero|大图|主图|结果|界面|素材|产品|画面/.test(normalized)) {
    return "fullscreen-material";
  }

  return null;
}

function resolveProductTypeStructureProfile(productPatternType: ProductPatternType): ChinaCreativeProductTypeStructureProfile {
  return (
    productTypeStructureProfiles.find((profile) => profile.productPatternType === productPatternType) ??
    productTypeStructureProfiles[productTypeStructureProfiles.length - 1]
  );
}

function buildTemplateStructureSequence(
  productPatternType: ProductPatternType,
  signals: string[],
): ChinaCreativeTemplateStructureStep[] {
  const productTypeStructureProfile = resolveProductTypeStructureProfile(productPatternType);
  const inferred = signals
    .map(resolveTemplateStructureFromSignal)
    .filter((step): step is ChinaCreativeTemplateStructureStep => Boolean(step));

  return uniqueValues(
    [
      ...productTypeStructureProfile.preferredStructureSequence,
      ...inferred.filter((step) => step !== "save-export"),
      "typewriter-proof",
      "corner-guide",
      "micro-caption",
      "save-export",
    ],
    6,
  ) as ChinaCreativeTemplateStructureStep[];
}

function parseDelimitedLine(line: string) {
  const delimiter = line.includes("\t") ? "\t" : ",";
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const nextCharacter = line[index + 1];

    if (character === "\"" && inQuotes && nextCharacter === "\"") {
      current += "\"";
      index += 1;
      continue;
    }

    if (character === "\"") {
      inQuotes = !inQuotes;
      continue;
    }

    if (character === delimiter && !inQuotes) {
      cells.push(cleanText(current));
      current = "";
      continue;
    }

    current += character;
  }

  cells.push(cleanText(current));

  return cells;
}

function normalizeHeader(header: string) {
  const normalized = header.toLowerCase().replace(/\s+/g, "");

  if (/平台|platform|渠道|channel/.test(normalized)) return "platform";
  if (/标题|title|笔记|作品|视频/.test(normalized)) return "title";
  if (/链接|url|link|地址/.test(normalized)) return "url";
  if (/类目|分类|category/.test(normalized)) return "category";
  if (/点赞|likes?|赞/.test(normalized)) return "likes";
  if (/收藏|collect|favorite/.test(normalized)) return "collects";
  if (/评论|comments?/.test(normalized)) return "comments";
  if (/分享|shares?/.test(normalized)) return "shares";
  if (/播放|观看|曝光|views?|impression/.test(normalized)) return "views";
  if (/标签|话题|tag|keyword|模式|pattern/.test(normalized)) return "tags";
  if (/时长|duration|长度/.test(normalized)) return "duration";

  return normalized;
}

export function detectAuthorizedExportPlatform(value: string): ChinaCreativePlatform | undefined {
  const normalized = value.toLowerCase();

  if (/抖音|douyin|tiktok/.test(normalized)) return "douyin";
  if (/小红书|xiaohongshu|red|xhs/.test(normalized)) return "xiaohongshu";
  if (/视频号|shipinhao/.test(normalized)) return "shipinhao";
  if (/b站|bilibili/.test(normalized)) return "bilibili";
  if (/快手|kuaishou/.test(normalized)) return "kuaishou";

  return undefined;
}

function parseMetric(value: string) {
  const normalized = value.replace(/,/g, "").trim().toLowerCase();
  const numberMatch = normalized.match(/(\d+(?:\.\d+)?)/);

  if (!numberMatch) return undefined;

  const numberValue = Number(numberMatch[1]);

  if (Number.isNaN(numberValue)) return undefined;
  if (/万|w/.test(normalized)) return Math.round(numberValue * 10000);
  if (/千|k/.test(normalized)) return Math.round(numberValue * 1000);

  return Math.round(numberValue);
}

function splitTags(value: string) {
  return uniqueValues(value.split(/[;；,，、|/]/), 6);
}

function getCell(row: Record<string, string>, key: string) {
  return row[key]?.trim() ?? "";
}

function buildAuthorizedSignals(row: ChinaCreativeAuthorizedExportRow) {
  const metricSignals = [
    row.metrics.likes && row.metrics.likes >= 10000 ? "高点赞" : "",
    row.metrics.collects && row.metrics.collects >= 3000 ? "高收藏" : "",
    row.metrics.comments && row.metrics.comments >= 500 ? "评论活跃" : "",
    row.metrics.shares && row.metrics.shares >= 500 ? "分享活跃" : "",
  ];

  const platformSignals =
    row.platform === "douyin"
      ? ["抖音导出", "短视频案例", "前三秒钩子"]
      : row.platform === "xiaohongshu"
        ? ["小红书导出", "图文种草案例", "收藏型标题"]
        : ["国内平台导出"];

  return uniqueValues([...platformSignals, ...metricSignals, ...row.tags], 6);
}

export function parseChinaCreativeAuthorizedExport(
  value: string,
  fallbackCategory = "产品",
): ChinaCreativeAuthorizedExportRow[] {
  const lines = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseDelimitedLine(lines[0]).map(normalizeHeader);

  return lines
    .slice(1)
    .map((line) => {
      const cells = parseDelimitedLine(line);
      const row = headers.reduce<Record<string, string>>((nextRow, header, index) => {
        nextRow[header] = cells[index] ?? "";
        return nextRow;
      }, {});
      const title = getCell(row, "title");
      const platform =
        detectAuthorizedExportPlatform(getCell(row, "platform")) ??
        detectAuthorizedExportPlatform(`${title} ${getCell(row, "url")} ${getCell(row, "tags")}`) ??
        "douyin";
      const tags = splitTags(getCell(row, "tags"));
      const parsedRow: ChinaCreativeAuthorizedExportRow = {
        platform,
        title,
        url: getCell(row, "url"),
        category: getCell(row, "category") || fallbackCategory,
        metrics: {
          likes: parseMetric(getCell(row, "likes")),
          collects: parseMetric(getCell(row, "collects")),
          comments: parseMetric(getCell(row, "comments")),
          shares: parseMetric(getCell(row, "shares")),
          views: parseMetric(getCell(row, "views")),
        },
        tags,
        durationLabel: getCell(row, "duration"),
        rawSignals: tags,
      };

      return {
        ...parsedRow,
        rawSignals: buildAuthorizedSignals(parsedRow),
      };
    })
    .filter((row) => row.title.length > 0);
}

function buildAuthorizedExportSource(platform: ChinaCreativePlatform): ChinaCreativeCollectionSource {
  return {
    id: `${platform}-authorized-export`,
    platform,
    label: platform === "douyin" ? "抖音导出" : platform === "xiaohongshu" ? "小红书导出" : "国内平台授权导出",
    sourceKind: "third_party_export",
    entryPoint: "用户粘贴的授权导出表格",
    noLoginRequired: true,
    metadataOnly: true,
    noBulkVideoDownload: true,
    complianceNote: `${authorizedExportPolicyLabels.join("；")}。`,
    suggestedKeywords: platform === "douyin" ? ["前三秒钩子", "大画面素材", "短字幕"] : ["封面短句", "真实体验", "收藏理由"],
  };
}

function buildAuthorizedCandidateCase(
  row: ChinaCreativeAuthorizedExportRow,
  index: number,
): ChinaCreativeCandidateCase {
  return {
    id: `${row.platform}-authorized-export-${index + 1}`,
    sourceId: `${row.platform}-authorized-export`,
    platform: row.platform,
    title: row.title,
    category: row.category,
    publicSignalLabels: row.rawSignals,
    candidateUrl: row.url || "authorized-export",
    captureStatus: "analysis-ready",
    evidenceLevel: "authorized-export",
    collectedAt: "2026-06-09T00:00:00+08:00",
  };
}

export function buildChinaCreativeAuthorizedExportSummary(
  value: string,
  fallbackCategory = "产品",
): ChinaCreativeAuthorizedExportSummary {
  const rows = parseChinaCreativeAuthorizedExport(value, fallbackCategory);
  const candidateCases = rows.map(buildAuthorizedCandidateCase);
  const analysisResults = candidateCases.map((candidateCase) =>
    buildAnalysisResult(candidateCase, buildAuthorizedExportSource(candidateCase.platform), {
      productCategory: candidateCase.category,
      heroBenefit: candidateCase.title,
      supportingBenefits: [],
      targetPersona: "目标用户",
      usageMoments: candidateCase.publicSignalLabels,
      ingredientAnchors: [],
      proofPoints: candidateCase.publicSignalLabels,
      riskClaims: [],
      visualAnchors: [],
      creativeImportSignals: candidateCase.publicSignalLabels,
      creativeImportCaseTitles: [candidateCase.title],
      creativeImportCandidateCases: [],
      creativeImportAnalysisResults: [],
      ctaTarget: "了解产品",
    }),
  );

  return {
    rowCount: rows.length,
    platforms: Array.from(new Set(rows.map((row) => row.platform))),
    topSignals: uniqueValues(rows.flatMap((row) => row.rawSignals), 8),
    policySummary: authorizedExportPolicyLabels.join("；"),
    rows,
    candidateCases,
    analysisResults,
  };
}

function buildQueryKeywords(truth: DerivedProductTruth) {
  return uniqueValues(
    [
      truth.productCategory,
      truth.heroBenefit,
      truth.targetPersona,
      ...truth.usageMoments,
      ...truth.proofPoints,
      ...truth.visualAnchors,
      ...truth.creativeImportSignals,
      ...truth.creativeImportCaseTitles,
    ],
    6,
  );
}

function buildTruthCorpus(truth: DerivedProductTruth) {
  return [
    truth.productCategory,
    truth.heroBenefit,
    truth.targetPersona,
    ...truth.supportingBenefits,
    ...truth.usageMoments,
    ...truth.proofPoints,
    ...truth.visualAnchors,
    ...truth.creativeImportSignals,
    ...truth.creativeImportCaseTitles,
  ]
    .join(" ")
    .toLowerCase();
}

function detectProductPatternType(truth: DerivedProductTruth): ProductPatternType {
  const corpus = buildTruthCorpus(truth);

  if (/防晒|spf|护肤|乳液|精华|面霜|洁面|面膜|玻尿酸|烟酰胺|肤感/.test(corpus)) {
    return "skincare_beauty";
  }

  if (/saas|软件|工具|bug|工程|开发|自动化|工作台|dashboard|api|插件|浏览器|报错|结构化/.test(corpus)) {
    return "software_tool";
  }

  if (/咖啡|饮料|零食|食品|茶|奶|低脂|蛋白|烘焙|口味|配料|开封|入口/.test(corpus)) {
    return "food_beverage";
  }

  if (/穿搭|服饰|鞋|包|首饰|香氛|家居服|面料|尺码|版型|上身/.test(corpus)) {
    return "fashion_lifestyle";
  }

  if (/家居|收纳|清洁|厨房|卧室|客厅|通勤好物|生活好物|小家电|整理/.test(corpus)) {
    return "home_lifestyle";
  }

  if (/课程|训练营|咨询|知识|学习|模板|资料包|方法论|教程|交付物/.test(corpus)) {
    return "knowledge_service";
  }

  return "generic_product";
}

function buildPublicMetadataCatalogCandidateCases(truth: DerivedProductTruth): ChinaCreativeCandidateCase[] {
  const productPatternType = detectProductPatternType(truth);

  return chinaCreativePublicPatternCatalog
    .filter((catalogCase) => catalogCase.productPatternType === productPatternType)
    .map((catalogCase) => ({
      id: catalogCase.id,
      sourceId: catalogCase.sourceId,
      platform: catalogCase.platform,
      title: catalogCase.title,
      category: catalogCase.category,
      publicSignalLabels: uniqueValues(
        [...catalogCase.publicSignalLabels, truth.productCategory, truth.heroBenefit],
        10,
      ),
      candidateUrl: "domestic-public-metadata-pattern-catalog",
      captureStatus: "analysis-ready" as const,
      evidenceLevel: "public-metadata" as const,
      collectedAt: "2026-06-10T00:00:00+08:00",
    }));
}

function buildPublicMetadataCatalogAnalysisResults(
  candidateCases: ChinaCreativeCandidateCase[],
): ChinaCreativeAnalysisResult[] {
  return candidateCases
    .map((candidateCase) => {
      const catalogCase = chinaCreativePublicPatternCatalog.find((item) => item.id === candidateCase.id);

      if (!catalogCase) {
        return null;
      }

      return {
        candidateId: candidateCase.id,
        hookObservation: catalogCase.hookObservation,
        visualObservation: catalogCase.visualObservation,
        timelineObservation: catalogCase.timelineObservation,
        copyObservation: catalogCase.copyObservation,
        complianceFlags: catalogCase.complianceFlags,
        patternHints: catalogCase.patternHints,
      };
    })
    .filter((analysisResult): analysisResult is ChinaCreativeAnalysisResult => Boolean(analysisResult));
}

function buildCandidateTitle(source: ChinaCreativeCollectionSource, truth: DerivedProductTruth) {
  if (source.platform === "douyin") {
    return `${truth.productCategory} 抖音大画面讲解短视频候选`;
  }

  if (source.platform === "xiaohongshu") {
    return `${truth.productCategory} 小红书口语化图文笔记候选`;
  }

  return `${truth.productCategory} 国内平台素材候选`;
}

function buildPublicSignals(source: ChinaCreativeCollectionSource, truth: DerivedProductTruth) {
  const platformSignals =
    source.platform === "douyin"
      ? ["前三秒强钩子", "素材占大画面", "字幕少但有重点", "动效跟随证明点"]
      : ["封面一句话", "正文像真实体验", "收藏理由自然", "评论问题清晰"];

  return uniqueValues(
    [
      ...platformSignals,
      ...truth.creativeImportSignals,
      ...truth.creativeImportCaseTitles,
      truth.productCategory,
      truth.heroBenefit,
    ],
    8,
  );
}

function buildAnalysisResult(
  candidateCase: ChinaCreativeCandidateCase,
  source: ChinaCreativeCollectionSource,
  truth: DerivedProductTruth,
): ChinaCreativeAnalysisResult {
  const isDouyin = source.platform === "douyin";
  const firstProof = truth.proofPoints[0] ?? truth.heroBenefit;

  return {
    candidateId: candidateCase.id,
    hookObservation: isDouyin
      ? `前三秒先展示「${truth.heroBenefit}」对应的真实困扰，再切产品或界面细节。`
      : `封面先用一句口语化场景句讲「${truth.heroBenefit}」，不出现制作流程标签。`,
    visualObservation: isDouyin
      ? "主素材占据画面大部分区域，讲解角色只在右下角补充说明。"
      : "封面主图保持干净，短标签只服务人群、场景和一个证明点。",
    timelineObservation: isDouyin
      ? "按痛点、产品细节、证据、轻互动四段走，动效绑定圈选、打字机和局部放大。"
      : "按封面、体验、证明、提醒、收藏理由组织，不使用报告式小标题。",
    copyObservation: `文案优先保留「${firstProof}」这类可证明细节，避免堆卖点。`,
    complianceFlags: ["不绕过平台反爬", "不下载原视频", "不复制第三方原文案", "只保存模式和元数据"],
    patternHints: isDouyin
      ? ["大画面素材", "打字机动效", "右下角讲解", "短字幕"]
      : ["口语化标题", "封面短标签", "真实体验正文", "收藏型结尾"],
  };
}

function buildImportedCreativeCandidateCases(truth: DerivedProductTruth): ChinaCreativeCandidateCase[] {
  return truth.creativeImportCandidateCases
    .filter((candidateCase) => candidateCase.evidenceLevel === "authorized-export")
    .map((candidateCase) => ({
      ...candidateCase,
      captureStatus: "analysis-ready" as const,
      evidenceLevel: "authorized-export" as const,
      publicSignalLabels: uniqueValues(
        [...candidateCase.publicSignalLabels, ...truth.creativeImportSignals, ...truth.creativeImportCaseTitles],
        12,
      ),
    }));
}

function buildImportedCreativeAnalysisResults(truth: DerivedProductTruth): ChinaCreativeAnalysisResult[] {
  const importedCandidateIds = new Set(truth.creativeImportCandidateCases.map((candidateCase) => candidateCase.id));

  return truth.creativeImportAnalysisResults.filter((analysisResult) =>
    importedCandidateIds.has(analysisResult.candidateId),
  );
}

export function collectChinaCreativeCandidates(truth: DerivedProductTruth): ChinaCreativeCollectorResult {
  const queryKeywords = buildQueryKeywords(truth);
  const candidateCases = chinaCreativeCollectionSources.map((source): ChinaCreativeCandidateCase => ({
    id: `${source.id}-${truth.productCategory}`,
    sourceId: source.id,
    platform: source.platform,
    title: buildCandidateTitle(source, truth),
    category: truth.productCategory,
    publicSignalLabels: buildPublicSignals(source, truth),
    candidateUrl: source.entryPoint,
    captureStatus: "analysis-ready",
    evidenceLevel: "seed",
    collectedAt: "2026-06-09T00:00:00+08:00",
  }));

  const analysisResults = candidateCases.map((candidateCase) => {
    const source = chinaCreativeCollectionSources.find((item) => item.id === candidateCase.sourceId);

    if (!source) {
      throw new Error(`Missing collection source: ${candidateCase.sourceId}`);
    }

    return buildAnalysisResult(candidateCase, source, truth);
  });
  const importedCandidateCases = buildImportedCreativeCandidateCases(truth);
  const importedAnalysisResults = buildImportedCreativeAnalysisResults(truth);
  const publicMetadataCandidateCases = buildPublicMetadataCatalogCandidateCases(truth);
  const publicMetadataAnalysisResults = buildPublicMetadataCatalogAnalysisResults(publicMetadataCandidateCases);

  return {
    collectionRun: {
      id: `china-creative-seed-${truth.productCategory}`,
      sourceIds: chinaCreativeCollectionSources.map((source) => source.id),
      queryKeywords,
      productCategory: truth.productCategory,
      status: "analysis-ready",
      policySummary: "公开趋势与授权导出元数据优先；不登录、不绕过平台反爬、不下载原视频。",
    },
    candidateCases: rankChinaCreativeCandidateCases(
      uniqueCandidateCases([...candidateCases, ...publicMetadataCandidateCases, ...importedCandidateCases]),
    ),
    analysisResults: [...analysisResults, ...publicMetadataAnalysisResults, ...importedAnalysisResults],
  };
}

export function buildChinaCreativeTemplatePlaybook(
  truth: DerivedProductTruth,
  platform: ChinaCreativePlatform = "douyin",
): ChinaCreativeTemplatePlaybook {
  const collectorSignals = collectChinaCreativeCandidates(truth);
  const productPatternType = detectProductPatternType(truth);
  const platformCandidateCases = collectorSignals.candidateCases.filter(
    (candidateCase) => candidateCase.platform === platform,
  );
  const candidateCases = platformCandidateCases.length > 0 ? platformCandidateCases : collectorSignals.candidateCases;
  const candidateIds = new Set(candidateCases.map((candidateCase) => candidateCase.id));
  const analysisResults = collectorSignals.analysisResults.filter((analysisResult) =>
    candidateIds.has(analysisResult.candidateId),
  );
  const evidenceLevelCounts = countCandidateEvidenceLevels(candidateCases);
  const dominantSignals = collectPlaybookSignalCorpus(candidateCases, analysisResults);
  const productTypeStructureProfile = resolveProductTypeStructureProfile(productPatternType);
  const structureSequence = buildTemplateStructureSequence(productPatternType, dominantSignals);
  const strongestEvidenceLevel = resolveStrongestEvidenceLevel(evidenceLevelCounts);

  return {
    playbookKind: "china_creative_template_playbook",
    playbookId: `${platform}:${productPatternType}:${strongestEvidenceLevel}`,
    platform,
    productPatternType,
    strongestEvidenceLevel,
    evidenceLevelCounts,
    sourceCaseIds: candidateCases.map((candidateCase) => candidateCase.id).slice(0, 8),
    sourceTitles: candidateCases.map((candidateCase) => candidateCase.title).slice(0, 6),
    dominantSignals,
    structureSequence,
    motionDirectives: uniqueValues(
      [
        `structure:${structureSequence.join(" -> ")}`,
        ...productTypeStructureProfile.motionDirectives,
        ...analysisResults.map((analysisResult) => analysisResult.timelineObservation),
        ...analysisResults.flatMap((analysisResult) => analysisResult.patternHints),
      ],
      8,
    ),
    materialFocusRules: uniqueValues(
      [
        ...productTypeStructureProfile.materialFocusRules,
        "low-text-density",
        "guide-avatar-secondary",
      ],
      6,
    ),
    selectionReason:
      strongestEvidenceLevel === "authorized-export"
        ? "authorized-export evidence shapes the video template playbook"
        : strongestEvidenceLevel === "public-metadata"
          ? "public metadata catalog shapes the video template playbook"
          : "seed evidence provides the baseline video template playbook",
  };
}

export function buildChinaCreativeCollectorSummary(truth: DerivedProductTruth): ChinaCreativeCollectorSummary {
  const result = collectChinaCreativeCandidates(truth);
  const seedCases = result.candidateCases.filter((candidateCase) => candidateCase.evidenceLevel === "seed");
  const publicMetadataCases = result.candidateCases.filter(
    (candidateCase) => candidateCase.evidenceLevel === "public-metadata",
  );
  const authorizedExportCases = result.candidateCases.filter(
    (candidateCase) => candidateCase.evidenceLevel === "authorized-export",
  );

  return {
    sourceCount: chinaCreativeCollectionSources.length,
    candidateCount: result.candidateCases.length,
    analysisCount: result.analysisResults.length,
    nextRunLabel: "下一步可接入授权导出或官方趋势 API",
    guardrails: ["无登录", "只采集元数据", "不绕过平台反爬", "不下载原视频"],
    sources: chinaCreativeCollectionSources,
    candidateCases: result.candidateCases,
    analysisResults: result.analysisResults,
    evidenceLevelCounts: countCandidateEvidenceLevels(result.candidateCases),
    seedCases,
    publicMetadataCases,
    authorizedExportCases,
  };
}
