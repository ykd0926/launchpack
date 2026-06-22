import type { DerivedProductTruth } from "./derived-product-truth";
import {
  collectChinaCreativeCandidates,
  type ChinaCreativeEvidenceLevelCounts,
} from "./china-creative-collector";

export type ChinaCreativePlatform =
  | "douyin"
  | "xiaohongshu"
  | "shipinhao"
  | "bilibili"
  | "kuaishou";

export interface ChinaCreativeSourcePolicy {
  sourceType: "official_insight" | "third_party_trend" | "user_reference" | "manual_seed";
  sourceName: string;
  permissionNote: string;
  storagePolicy: string;
}

export interface ChinaCreativeCopyPattern {
  hookFormula: string;
  titleStyle: string;
  tone: "口语种草" | "轻吐槽" | "真实体验" | "避坑提醒";
  ctaStyle: string;
}

export interface ChinaCreativeVisualPattern {
  coverLayout: string;
  productRatio: string;
  subtitleDensity: "low" | "medium" | "high";
  motionCue: string;
}

export interface ChinaCreativeVideoTimelinePattern {
  firstThreeSeconds: string;
  middleBeats: string[];
  endingBeat: string;
  subtitleDensity: "low" | "medium" | "high";
}

export interface ChinaCreativeIntelligenceCase {
  id: string;
  platform: ChinaCreativePlatform;
  category: string;
  caseSummary: string;
  sourcePolicy: ChinaCreativeSourcePolicy;
  performanceSignals: string[];
  copyPattern: ChinaCreativeCopyPattern;
  visualPattern: ChinaCreativeVisualPattern;
  videoTimelinePattern: ChinaCreativeVideoTimelinePattern;
  complianceGuards: string[];
}

export interface ChinaCreativePatternEvidenceSummary {
  evidenceKind: "china_creative_pattern_evidence_summary";
  seedCaseId: string;
  strongestEvidenceLevel: "seed" | "public-metadata" | "authorized-export";
  candidateCount: number;
  analysisCount: number;
  sourceIds: string[];
  evidenceLevels: Array<"seed" | "public-metadata" | "authorized-export">;
  evidenceLevelCounts: ChinaCreativeEvidenceLevelCounts;
  isSeedOnly: boolean;
}

export interface SelectedChinaCreativePattern {
  platform: ChinaCreativePlatform;
  caseId: string;
  caseSummary: string;
  selectedReason: string;
  evidenceSummary: ChinaCreativePatternEvidenceSummary;
  performanceSignals: string[];
  copyPattern: ChinaCreativeCopyPattern;
  visualPattern: ChinaCreativeVisualPattern;
  videoTimelinePattern: ChinaCreativeVideoTimelinePattern;
  complianceGuards: string[];
}

export const chinaCreativeIntelligenceSeed: ChinaCreativeIntelligenceCase[] = [
  {
    id: "douyin_spf_light_texture_seed_v1",
    platform: "douyin",
    category: "护肤品",
    caseSummary: "抖音防晒种草短视频：大画面产品细节 + 前三秒痛点反差 + 真人口播收藏提醒。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内防晒短视频人工拆解样本",
      permissionNote: "仅保存结构化模式，不复用第三方画面、音乐、人声或完整文案。",
      storagePolicy: "不存储第三方原视频，只保存钩子、镜头节奏、字幕密度和合规提醒。",
    },
    performanceSignals: ["前三秒痛点反差", "大幅产品露出", "低字幕密度", "收藏理由清晰"],
    copyPattern: {
      hookFormula: "先说一个真实痛点，再给出产品细节反差",
      titleStyle: "短句 + 具体人群 + 场景",
      tone: "轻吐槽",
      ctaStyle: "先收藏，下一次选同类产品时对比",
    },
    visualPattern: {
      coverLayout: "产品占画面 60% 以上，人物讲解位固定右下角，重点用圈选和打字机标注",
      productRatio: "60%+",
      subtitleDensity: "low",
      motionCue: "镜头推近产品细节，动效只指向卖点或证明点",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "痛点反差开场：怕闷、怕白、怕黏，立刻切产品细节",
      middleBeats: ["质地近景", "上脸或手持证明", "通勤/补涂场景", "对比卡片"],
      endingBeat: "用收藏理由收尾，不做硬广式购买催促",
      subtitleDensity: "low",
    },
    complianceGuards: ["避免绝对化效果承诺", "避免医疗化表达", "防晒功效需保留真实证据边界"],
  },
  {
    id: "xiaohongshu_spf_note_seed_v1",
    platform: "xiaohongshu",
    category: "护肤品",
    caseSummary: "小红书种草图文：封面一句话痛点 + 真实体验正文 + 收藏型结尾。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内小红书低粉爆款笔记人工拆解样本",
      permissionNote: "只抽象标题结构、封面构图、正文语气和互动触发点。",
      storagePolicy: "不存储第三方原视频或原图，不复制原笔记正文。",
    },
    performanceSignals: ["封面痛点明确", "标题口语化", "正文像真实体验", "收藏/评论触发自然"],
    copyPattern: {
      hookFormula: "日常困扰 + 真实使用感 + 适合谁",
      titleStyle: "像朋友推荐，不写报告式结论",
      tone: "真实体验",
      ctaStyle: "先收藏，按自己的场景对照",
    },
    visualPattern: {
      coverLayout: "一张主图 + 2 到 3 个短标签，避免堆满卖点",
      productRatio: "45%-65%",
      subtitleDensity: "medium",
      motionCue: "封面主卖点、正文卡片和对比卡保持同一视觉关键词",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "图文首屏直接给痛点和产品图，不出现制作过程",
      middleBeats: ["体验描述", "适合人群", "证明细节", "避坑提醒"],
      endingBeat: "收藏型 CTA，鼓励下次购买前对比",
      subtitleDensity: "medium",
    },
    complianceGuards: ["避免一生必买等夸大词", "避免虚假种草语气", "标注体验边界"],
  },
  {
    id: "douyin_software_tool_result_seed_v1",
    platform: "douyin",
    category: "软件工具",
    caseSummary: "抖音软件工具短视频：结果界面先出 + 前后对比 + 鼠标路径高亮。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内软件工具演示短视频人工拆解样本",
      permissionNote: "只保存结构化镜头和交互节奏，不复用第三方界面、账号数据或原文案。",
      storagePolicy: "不存储第三方原视频，只保存结果先行、界面放大、前后对比等模式。",
    },
    performanceSignals: ["结果界面先出", "前后对比", "鼠标路径高亮", "短字幕", "适合人群明确"],
    copyPattern: {
      hookFormula: "先展示整理后的结果，再说明原来卡在哪一步",
      titleStyle: "具体工作流 + 节省动作",
      tone: "真实体验",
      ctaStyle: "先试一个真实流程，不做全自动承诺",
    },
    visualPattern: {
      coverLayout: "结果截图或界面占画面 70% 以上，右下角讲解角色只做辅助",
      productRatio: "70%+",
      subtitleDensity: "low",
      motionCue: "鼠标路径、局部放大、前后滑动对比都绑定到结果变化",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "直接展示结果界面，再切原始混乱输入",
      middleBeats: ["原始问题", "一键处理动作", "前后对比", "适合/不适合人群"],
      endingBeat: "用真实工作流试用理由收尾",
      subtitleDensity: "low",
    },
    complianceGuards: ["不伪造客户数据", "不承诺完全替代人工审核", "不泄露真实工单或隐私信息"],
  },
  {
    id: "douyin_food_beverage_sensory_seed_v1",
    platform: "douyin",
    category: "食品饮料",
    caseSummary: "抖音食品饮料短视频：开封/入口感官先行 + 配料证明 + 日常场景。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内食品饮料感官短视频人工拆解样本",
      permissionNote: "只保存镜头顺序、口感表达和合规边界，不复制第三方画面或文案。",
      storagePolicy: "不存储第三方原视频，只保存感官开场、配料圈选和食用场景模式。",
    },
    performanceSignals: ["开封瞬间", "入口近景", "配料圈选", "声音点节奏", "场景跟拍"],
    copyPattern: {
      hookFormula: "先给想尝的瞬间，再说口味或配料理由",
      titleStyle: "口感短句 + 场景",
      tone: "口语种草",
      ctaStyle: "先收藏，下次不知道吃什么再看",
    },
    visualPattern: {
      coverLayout: "包装、食物或饮品近景占主画面，文字只保留一个口感钩子",
      productRatio: "65%+",
      subtitleDensity: "low",
      motionCue: "近景快切、倒出/入口动作和配料圈选跟随节奏点",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "开封、倒出、入口或质地变化先出现",
      middleBeats: ["口感细节", "配料证明", "早餐/办公室/运动后场景", "替代理由"],
      endingBeat: "用轻收藏或下次尝试理由收尾",
      subtitleDensity: "low",
    },
    complianceGuards: ["不做医疗功效承诺", "不伪造营养数据", "不夸大减脂或健康效果"],
  },
  {
    id: "douyin_fashion_fit_check_seed_v1",
    platform: "douyin",
    category: "服饰生活方式",
    caseSummary: "抖音服饰短视频：上身效果先行 + 材质细节 + 搭配场景。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内服饰穿搭短视频人工拆解样本",
      permissionNote: "只保存上身、搭配、材质等结构化模式，不复用第三方穿搭图。",
      storagePolicy: "不存储第三方原视频，只保存上身结果、版型对比和收藏穿搭结构。",
    },
    performanceSignals: ["上身先行", "版型对比", "材质近景", "搭配切换", "保存穿搭"],
    copyPattern: {
      hookFormula: "先看穿上后的效果，再解释适合什么场景",
      titleStyle: "场景 + 版型/风格",
      tone: "真实体验",
      ctaStyle: "先收藏，搭配前对照",
    },
    visualPattern: {
      coverLayout: "上身或搭配结果占主画面，材质细节作为第二镜头证明",
      productRatio: "60%+",
      subtitleDensity: "low",
      motionCue: "穿搭切换、材质放大和斜向分屏服务版型判断",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "直接给上身效果或搭配结果",
      middleBeats: ["不好搭/好搭反差", "材质细节", "通勤/周末场景", "适合人群"],
      endingBeat: "收成可保存的搭配理由",
      subtitleDensity: "low",
    },
    complianceGuards: ["不改变商品版型事实", "不伪造尺码反馈", "不冒充真实买家秀"],
  },
  {
    id: "douyin_home_before_after_seed_v1",
    platform: "douyin",
    category: "家居生活",
    caseSummary: "抖音家居生活短视频：前后反差先行 + 使用动作 + 空间证明。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内家居生活好物短视频人工拆解样本",
      permissionNote: "只抽象前后对比、空间尺度和动作细节，不复用第三方画面。",
      storagePolicy: "不存储第三方原视频，只保存反差、动作和空间场景结构。",
    },
    performanceSignals: ["前后对比", "使用动作", "空间尺度", "结构细节", "生活改善"],
    copyPattern: {
      hookFormula: "先看到变化，再解释它省掉什么麻烦",
      titleStyle: "生活困扰 + 前后变化",
      tone: "轻吐槽",
      ctaStyle: "先收藏，整理或采购前对比",
    },
    visualPattern: {
      coverLayout: "前后变化或使用动作占主画面，滑动对比比文字更重要",
      productRatio: "65%+",
      subtitleDensity: "low",
      motionCue: "滑动对比、局部放大和手持跟拍解释使用动作",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "先定格前后变化或生活困扰反差",
      middleBeats: ["使用动作", "结构细节", "真实空间", "适合/不适合场景"],
      endingBeat: "用生活改善的收藏理由收尾",
      subtitleDensity: "low",
    },
    complianceGuards: ["不伪造夸张效果", "不隐藏空间尺度", "不做无法证明的耐用承诺"],
  },
  {
    id: "douyin_knowledge_result_preview_seed_v1",
    platform: "douyin",
    category: "知识服务",
    caseSummary: "抖音知识服务短视频：成果预览先行 + 少量步骤 + 适合人群。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内知识服务成果预览短视频人工拆解样本",
      permissionNote: "只保存交付物展示和步骤节奏，不复用第三方课程内容。",
      storagePolicy: "不存储第三方原视频，只保存成果先行、步骤卡和适合人群模式。",
    },
    performanceSignals: ["先看成果", "步骤少", "交付物截图", "适合人群", "领取/收藏"],
    copyPattern: {
      hookFormula: "先展示最后能得到什么，再讲三步怎么用",
      titleStyle: "成果 + 适合人群",
      tone: "口语种草",
      ctaStyle: "先领取/收藏，不做收益承诺",
    },
    visualPattern: {
      coverLayout: "成果截图或模板占主画面，步骤卡只保留三条以内",
      productRatio: "70%+",
      subtitleDensity: "medium",
      motionCue: "成果截图推近、步骤卡依次显影、适合人群标签轻量出现",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "先展示学完或领取后的可见成果",
      middleBeats: ["谁适合", "三步拆解", "证明/限制", "领取方式"],
      endingBeat: "用可交付成果和收藏理由收尾",
      subtitleDensity: "medium",
    },
    complianceGuards: ["不承诺收益", "不制造焦虑", "不伪造学员反馈"],
  },
  {
    id: "douyin_generic_product_seed_v1",
    platform: "douyin",
    category: "通用产品",
    caseSummary: "抖音通用产品介绍：问题先行，画面占主导，口播只解释一个关键理由。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内产品讲解短视频人工拆解样本",
      permissionNote: "用于非护肤产品的兜底结构，不引用海外平台案例。",
      storagePolicy: "不存储第三方原视频，只保存结构化创意模式。",
    },
    performanceSignals: ["问题开头", "单点证明", "字幕短", "画面动作服务理解"],
    copyPattern: {
      hookFormula: "先说用户卡住的问题，再给一个可验证细节",
      titleStyle: "问题句 + 解决细节",
      tone: "口语种草",
      ctaStyle: "先收藏或先试用，不强迫转化",
    },
    visualPattern: {
      coverLayout: "产品或界面素材占大画面，讲解角色只做辅助",
      productRatio: "65%+",
      subtitleDensity: "low",
      motionCue: "打字机、圈选、进度条都绑定到一个解释点",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "先展示用户会遇到的具体问题",
      middleBeats: ["产品细节", "使用场景", "证据点", "对比反差"],
      endingBeat: "给出下一步动作和收藏理由",
      subtitleDensity: "low",
    },
    complianceGuards: ["不夸大结果", "不冒充用户真实反馈", "不使用未经证实的数据"],
  },
  {
    id: "xiaohongshu_generic_product_seed_v1",
    platform: "xiaohongshu",
    category: "通用产品",
    caseSummary: "小红书通用图文：封面先给可感知收益，正文按真实体验拆解。",
    sourcePolicy: {
      sourceType: "manual_seed",
      sourceName: "国内小红书产品笔记人工拆解样本",
      permissionNote: "用于非护肤产品兜底，不存账号数据和个人信息。",
      storagePolicy: "不存储第三方原视频或原图，只保存模式标签。",
    },
    performanceSignals: ["封面利益清晰", "正文口语化", "适合人群明确", "风险提醒降低虚假感"],
    copyPattern: {
      hookFormula: "具体收益 + 谁适合 + 一个真实提醒",
      titleStyle: "生活化标题，不使用内部结构标签",
      tone: "真实体验",
      ctaStyle: "收藏后对照自己的需求",
    },
    visualPattern: {
      coverLayout: "主图 + 结果短句 + 一个提醒标签",
      productRatio: "50%+",
      subtitleDensity: "medium",
      motionCue: "卡片切换跟随正文段落，不做无意义闪光",
    },
    videoTimelinePattern: {
      firstThreeSeconds: "首屏给收益和适合人群",
      middleBeats: ["使用体验", "证据点", "适合/不适合", "下一步"],
      endingBeat: "用收藏和评论问题收尾",
      subtitleDensity: "medium",
    },
    complianceGuards: ["避免绝对化词", "避免制造焦虑", "避免无法证明的对比"],
  },
];

function scoreCase(creativeCase: ChinaCreativeIntelligenceCase, truth: DerivedProductTruth, platform: ChinaCreativePlatform) {
  let score = creativeCase.platform === platform ? 10 : -20;

  if (doesCaseCategoryMatchTruth(creativeCase.category, truth)) {
    score += 8;
  }

  if (creativeCase.category === "通用产品") {
    score += 2;
  }

  const joinedTruth = [
    truth.productCategory,
    truth.heroBenefit,
    truth.targetPersona,
    ...truth.usageMoments,
    ...truth.proofPoints,
  ].join(" ");

  for (const signal of creativeCase.performanceSignals) {
    if (joinedTruth.includes(signal.slice(0, 2))) {
      score += 1;
    }
  }

  return score;
}

function uniqueSignals(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function countCandidateEvidenceLevels(candidateCases: ChinaCreativeCollectorCandidate[]): ChinaCreativeEvidenceLevelCounts {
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

function doesCaseCategoryMatchTruth(category: string, truth: DerivedProductTruth) {
  if (category === truth.productCategory) {
    return true;
  }

  const corpus = buildTruthCorpus(truth);

  if (category === "护肤品") return /防晒|spf|护肤|乳液|精华|面霜|洁面|面膜|玻尿酸|烟酰胺|肤感/.test(corpus);
  if (category === "软件工具") return /saas|软件|工具|bug|工程|开发|自动化|工作台|dashboard|api|插件|浏览器|报错|结构化/.test(corpus);
  if (category === "食品饮料") return /咖啡|饮料|零食|食品|茶|奶|低脂|蛋白|烘焙|口味|配料|开封|入口/.test(corpus);
  if (category === "服饰生活方式") return /穿搭|服饰|鞋|包|首饰|香氛|家居服|面料|尺码|版型|上身/.test(corpus);
  if (category === "家居生活") return /家居|收纳|清洁|厨房|卧室|客厅|通勤好物|生活好物|小家电|整理/.test(corpus);
  if (category === "知识服务") return /课程|训练营|咨询|知识|学习|模板|资料包|方法论|教程|交付物/.test(corpus);

  return false;
}

function rankEvidenceLevel(level: ChinaCreativePatternEvidenceSummary["strongestEvidenceLevel"]) {
  if (level === "authorized-export") return 3;
  if (level === "public-metadata") return 2;
  return 1;
}

type ChinaCreativeCollectorSignals = ReturnType<typeof collectChinaCreativeCandidates>;
type ChinaCreativeCollectorCandidate = ChinaCreativeCollectorSignals["candidateCases"][number];
type ChinaCreativeCollectorAnalysis = ChinaCreativeCollectorSignals["analysisResults"][number];

function selectEvidenceDominantCandidate(
  collectorSignals: ChinaCreativeCollectorSignals,
  platform: ChinaCreativePlatform,
) {
  return (
    collectorSignals.candidateCases
      .filter((candidateCase) => candidateCase.platform === platform)
      .sort((left, right) => {
        const evidenceDelta = rankEvidenceLevel(right.evidenceLevel) - rankEvidenceLevel(left.evidenceLevel);

        if (evidenceDelta !== 0) {
          return evidenceDelta;
        }

        return right.publicSignalLabels.length - left.publicSignalLabels.length;
      })[0] ?? null
  );
}

function buildEvidenceBackedSelectedPattern({
  categoryMatched,
  dominantAnalysis,
  dominantEvidenceCase,
  evidenceSummary,
  platform,
  selectedCase,
}: {
  categoryMatched: boolean;
  dominantAnalysis: ChinaCreativeCollectorAnalysis | null;
  dominantEvidenceCase: ChinaCreativeCollectorCandidate;
  evidenceSummary: ChinaCreativePatternEvidenceSummary;
  platform: ChinaCreativePlatform;
  selectedCase: ChinaCreativeIntelligenceCase;
}): SelectedChinaCreativePattern {
  return {
    platform,
    caseId: dominantEvidenceCase.id,
    caseSummary: dominantEvidenceCase.title || selectedCase.caseSummary,
    selectedReason:
      dominantEvidenceCase.evidenceLevel === "authorized-export"
        ? `已按授权导出案例重排${platform === "douyin" ? "抖音" : "小红书"}模板`
        : categoryMatched
          ? `已按${selectedCase.category}公开元数据重排国内平台模式`
          : `已按${platform === "douyin" ? "抖音" : "小红书"}公开元数据重排通用模式`,
    evidenceSummary,
    performanceSignals: uniqueSignals(
      [
        ...dominantEvidenceCase.publicSignalLabels,
        ...(dominantAnalysis?.patternHints ?? []),
        ...selectedCase.performanceSignals,
      ],
      8,
    ),
    copyPattern: {
      ...selectedCase.copyPattern,
      hookFormula: dominantAnalysis?.copyObservation ?? selectedCase.copyPattern.hookFormula,
    },
    visualPattern: {
      ...selectedCase.visualPattern,
      coverLayout: dominantAnalysis?.visualObservation ?? selectedCase.visualPattern.coverLayout,
      motionCue: dominantAnalysis?.visualObservation ?? selectedCase.visualPattern.motionCue,
    },
    videoTimelinePattern: {
      ...selectedCase.videoTimelinePattern,
      firstThreeSeconds: dominantAnalysis?.hookObservation ?? selectedCase.videoTimelinePattern.firstThreeSeconds,
      middleBeats: uniqueSignals(
        [...(dominantAnalysis?.patternHints ?? []), ...dominantEvidenceCase.publicSignalLabels],
        5,
      ),
      endingBeat: dominantAnalysis?.copyObservation ?? selectedCase.videoTimelinePattern.endingBeat,
    },
    complianceGuards: uniqueSignals(
      [...selectedCase.complianceGuards, ...(dominantAnalysis?.complianceFlags ?? [])],
      8,
    ),
  };
}

function buildChinaCreativePatternEvidenceSummary(
  selectedCase: ChinaCreativeIntelligenceCase,
  collectorSignals: ReturnType<typeof collectChinaCreativeCandidates>,
  platform: ChinaCreativePlatform,
): ChinaCreativePatternEvidenceSummary {
  const candidateCases = collectorSignals.candidateCases.filter((candidateCase) => candidateCase.platform === platform);
  const candidateIds = new Set(candidateCases.map((candidateCase) => candidateCase.id));
  const analysisResults = collectorSignals.analysisResults.filter((analysisResult) =>
    candidateIds.has(analysisResult.candidateId),
  );
  const evidenceLevels = uniqueSignals(["seed", ...candidateCases.map((candidateCase) => candidateCase.evidenceLevel)], 4) as
    ChinaCreativePatternEvidenceSummary["evidenceLevels"];
  const strongestEvidenceLevel = evidenceLevels.reduce<ChinaCreativePatternEvidenceSummary["strongestEvidenceLevel"]>(
    (strongestLevel, evidenceLevel) =>
      rankEvidenceLevel(evidenceLevel) > rankEvidenceLevel(strongestLevel) ? evidenceLevel : strongestLevel,
    "seed",
  );

  return {
    evidenceKind: "china_creative_pattern_evidence_summary",
    seedCaseId: selectedCase.id,
    strongestEvidenceLevel,
    candidateCount: candidateCases.length,
    analysisCount: analysisResults.length,
    sourceIds: uniqueSignals([`seed:${selectedCase.id}`, ...candidateCases.map((candidateCase) => candidateCase.sourceId)], 8),
    evidenceLevels,
    evidenceLevelCounts: countCandidateEvidenceLevels(candidateCases),
    isSeedOnly: strongestEvidenceLevel === "seed",
  };
}

export function selectChinaCreativePattern(
  truth: DerivedProductTruth,
  platform: ChinaCreativePlatform,
): SelectedChinaCreativePattern {
  const selectedCase =
    chinaCreativeIntelligenceSeed
      .filter((creativeCase) => creativeCase.platform === platform)
      .sort((a, b) => scoreCase(b, truth, platform) - scoreCase(a, truth, platform))[0] ??
    chinaCreativeIntelligenceSeed.find((creativeCase) => creativeCase.platform === platform) ??
    chinaCreativeIntelligenceSeed[0];

  const categoryMatched = doesCaseCategoryMatchTruth(selectedCase.category, truth);
  const collectorSignals = collectChinaCreativeCandidates(truth);
  const dominantEvidenceCase = selectEvidenceDominantCandidate(collectorSignals, platform);
  const dominantAnalysis =
    collectorSignals.analysisResults.find((analysisResult) => analysisResult.candidateId === dominantEvidenceCase?.id) ??
    null;
  const evidenceSummary = buildChinaCreativePatternEvidenceSummary(selectedCase, collectorSignals, platform);
  const collectorPerformanceSignals = collectorSignals.candidateCases
    .filter((candidateCase) => candidateCase.platform === platform)
    .flatMap((candidateCase) => candidateCase.publicSignalLabels);

  if (dominantEvidenceCase && rankEvidenceLevel(dominantEvidenceCase.evidenceLevel) > rankEvidenceLevel("seed")) {
    return buildEvidenceBackedSelectedPattern({
      categoryMatched,
      dominantAnalysis,
      dominantEvidenceCase,
      evidenceSummary,
      platform,
      selectedCase,
    });
  }

  return {
    platform,
    caseId: selectedCase.id,
    caseSummary: selectedCase.caseSummary,
    selectedReason: categoryMatched
      ? `匹配${truth.productCategory}的国内平台模式`
      : `使用${platform === "douyin" ? "抖音" : "小红书"}通用国内平台模式`,
    evidenceSummary: buildChinaCreativePatternEvidenceSummary(selectedCase, collectorSignals, platform),
    performanceSignals: uniqueSignals([...selectedCase.performanceSignals, ...collectorPerformanceSignals], 6),
    copyPattern: selectedCase.copyPattern,
    visualPattern: selectedCase.visualPattern,
    videoTimelinePattern: selectedCase.videoTimelinePattern,
    complianceGuards: selectedCase.complianceGuards,
  };
}
