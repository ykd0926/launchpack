import type { AvatarExplainerVideo } from "./avatar-explainer-video";
import type { DerivedProductTruth } from "./derived-product-truth";
import type { AssetOutput, FirstSliceProject } from "./first-slice-project";
import {
  buildDouyinViralScript,
  buildPlatformViralTags,
  buildXiaohongshuViralCopy,
  type XiaohongshuViralCopy,
} from "./platform-viral-copy";
import {
  buildConfirmedProductCreativeRoute,
  buildProductCreativeRoute,
  type ProductCreativeRoute,
} from "./product-creative-router";

export interface PlatformMaterialPreviewCard {
  title: string;
  subtitle: string;
  proofLabel: string;
  tone: "warm" | "mint" | "sky" | "cream";
}

export interface PlatformMaterialVideoPoster {
  headline: string;
  subtitle: string;
  hookLine: string;
  durationLabel: string;
  sceneCountLabel: string;
}

export interface PlatformMaterialPreview {
  creativeRoute: ProductCreativeRoute;
  graphicCards: PlatformMaterialPreviewCard[];
  videoPoster: PlatformMaterialVideoPoster;
  comparisonRows: {
    before: string;
    after: string;
  }[];
  faqQuestions: string[];
  tags: string[];
  copyText: string;
}

const tones: PlatformMaterialPreviewCard["tone"][] = ["warm", "mint", "sky", "cream"];

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function compactText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function findAsset(assetOutputs: AssetOutput[], channel: string, fallbackType: AssetOutput["assetType"]) {
  return (
    assetOutputs.find((asset) => asset.targetChannel === channel) ??
    assetOutputs.find((asset) => asset.assetType === fallbackType) ??
    assetOutputs[0]
  );
}

function buildGraphicCards(xiaohongshuCopy: XiaohongshuViralCopy) {
  return xiaohongshuCopy.cards.map<PlatformMaterialPreviewCard>((card, index) => ({
    title: compactText(card.title),
    subtitle: compactText(card.subtitle),
    proofLabel: card.proofLabel,
    tone: tones[index % tones.length],
  }));
}

function buildVideoPoster(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  videoAsset: AssetOutput | undefined,
  video: AvatarExplainerVideo,
) {
  const douyinScript = buildDouyinViralScript(projectName, derivedTruth, videoAsset);

  return {
    headline: compactText(douyinScript.headline),
    subtitle: compactText(douyinScript.subtitle),
    hookLine: compactText(douyinScript.hookLine || video.hookLine || derivedTruth.heroBenefit),
    durationLabel: `${video.durationSeconds}s`,
    sceneCountLabel: `${video.scenes.length} 幕`,
  };
}

function buildComparisonRows(creativeRoute: ProductCreativeRoute, derivedTruth: DerivedProductTruth) {
  const heroBenefit = compactText(derivedTruth.heroBenefit || "核心卖点");
  const proofPoint = compactText(derivedTruth.proofPoints[0] || derivedTruth.supportingBenefits[0] || "真实细节");

  switch (creativeRoute.productType) {
    case "software_tool":
      return [
        {
          before: "原始 bug 报告散在聊天、截图和日志里",
          after: `${heroBenefit}，变成结构化工单`,
        },
        {
          before: "复现步骤要靠人工来回追问",
          after: `${proofPoint}，关键信息先对齐`,
        },
        {
          before: "产品、研发、测试各看一份材料",
          after: "同一条证据链直接推进修复",
        },
      ];
    case "food_beverage":
      return [
        {
          before: "只看包装，很难想象味道",
          after: "开袋/入口瞬间先让人想尝",
        },
        {
          before: "配料卖点写太满没人看",
          after: `${proofPoint}，用近景细节说服`,
        },
        {
          before: "不知道什么时候吃最合适",
          after: `${derivedTruth.targetPersona}的真实场景更具体`,
        },
      ];
    case "fashion_lifestyle":
      return [
        {
          before: "单看平铺图，不知道穿上效果",
          after: "上身效果先出现，版型一眼能判断",
        },
        {
          before: "材质和细节被长文盖住",
          after: `${proofPoint}，用局部特写放大`,
        },
        {
          before: "买前还要自己想搭配",
          after: "直接给可收藏的搭配参考",
        },
      ];
    case "home_lifestyle":
      return [
        {
          before: "看参数很难知道家里用不用得上",
          after: "使用前后反差先说明价值",
        },
        {
          before: "功能点散在详情页里",
          after: `${proofPoint}，用动作细节讲清楚`,
        },
        {
          before: "不知道放在哪里最合适",
          after: `${derivedTruth.targetPersona}的生活场景直接代入`,
        },
      ];
    case "knowledge_service":
      return [
        {
          before: "先讲方法论，用户不知道值不值",
          after: "学完能拿到什么先展示出来",
        },
        {
          before: "课程/资料卖点太抽象",
          after: `${proofPoint}，拆成可见成果`,
        },
        {
          before: "不知道自己适不适合",
          after: "适合人群和使用边界先说清",
        },
      ];
    default:
      return [
        {
          before: "普通厚重防晒容易闷黏泛白",
          after: "清爽成膜，日常通勤更愿意涂",
        },
        {
          before: "中午补涂容易黏手",
          after: "补涂也更轻松",
        },
        {
          before: "妆前容易搓泥泛白",
          after: "妆前更自然",
        },
      ];
  }
}

function buildFaqQuestions(
  assetOutputs: AssetOutput[],
  derivedTruth: DerivedProductTruth,
  creativeRoute: ProductCreativeRoute,
) {
  const faqAsset = assetOutputs.find((asset) => asset.assetType === "faq_page");
  const parsedQuestions = (faqAsset?.body ?? [])
    .map((line) => line.match(/Q\d*\.?\s*([^？?]+[？?]?)/)?.[1] ?? "")
    .filter(Boolean);

  const routeQuestions: Record<ProductCreativeRoute["productType"], string[]> = {
    skincare_beauty: [
      `${derivedTruth.targetPersona}适合用吗？`,
      "妆前使用会搓泥吗？",
      "户外需要多久补涂一次？",
      "敏感肌可以先怎么试？",
    ],
    software_tool: [
      "原始 bug 报告能直接整理吗？",
      "截图和日志能一起识别吗？",
      "结构化工单可以给研发直接看吗？",
      "团队已有流程还能保留吗？",
    ],
    food_beverage: [
      "口味会不会太甜或太腻？",
      "配料表里最该看什么？",
      "什么时候吃更合适？",
      "开袋/入口瞬间和实物一致吗？",
    ],
    fashion_lifestyle: [
      "上身效果和尺码怎么判断？",
      "材质会不会显廉价？",
      "适合什么场景搭配？",
      "日常通勤会不会难驾驭？",
    ],
    home_lifestyle: [
      "家里小空间能放得下吗？",
      "使用前后差别明显吗？",
      "清洁和收纳麻烦吗？",
      "适合租房还是长期家用？",
    ],
    knowledge_service: [
      "学完能拿到什么结果？",
      "零基础可以跟上吗？",
      "适合谁、不适合谁？",
      "多久能看到第一次成果？",
    ],
    generic_product: [
      `${derivedTruth.targetPersona}适合用吗？`,
      "核心卖点是真的吗？",
      "和普通选择有什么区别？",
      "第一次使用要注意什么？",
    ],
  };

  return uniqueLines(
    [
      ...parsedQuestions,
      ...routeQuestions[creativeRoute.productType],
    ],
    4,
  );
}

export function buildPlatformMaterialPreview(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  assetOutputs: AssetOutput[],
  avatarExplainerVideo: AvatarExplainerVideo,
  projectContext?: {
    creativeRouteOverride?: FirstSliceProject["creativeRouteOverride"];
  },
): PlatformMaterialPreview {
  const graphicAsset = findAsset(assetOutputs, "小红书", "free_asset_post");
  const videoAsset = findAsset(assetOutputs, "抖音", "demo_post");
  const creativeRoute = projectContext?.creativeRouteOverride
    ? buildConfirmedProductCreativeRoute(
        { creativeRouteOverride: projectContext.creativeRouteOverride },
        derivedTruth,
      )
    : buildProductCreativeRoute(derivedTruth);
  const xiaohongshuCopy = buildXiaohongshuViralCopy(projectName, derivedTruth, graphicAsset);
  const tags = buildPlatformViralTags(derivedTruth);

  return {
    creativeRoute,
    graphicCards: buildGraphicCards(xiaohongshuCopy),
    videoPoster: buildVideoPoster(projectName, derivedTruth, videoAsset, avatarExplainerVideo),
    comparisonRows: buildComparisonRows(creativeRoute, derivedTruth),
    faqQuestions: buildFaqQuestions(assetOutputs, derivedTruth, creativeRoute),
    tags,
    copyText: [
      xiaohongshuCopy.title,
      "",
      xiaohongshuCopy.openingLine,
      "",
      ...xiaohongshuCopy.body,
      "",
      xiaohongshuCopy.cta,
      "",
      tags.join(" "),
    ].join("\n"),
  };
}
