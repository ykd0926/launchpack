import type { DerivedProductTruth } from "./derived-product-truth";
import type { AssetOutput } from "./first-slice-project";
import { selectChinaCreativePattern } from "./china-creative-intelligence";

export interface XiaohongshuViralCopyCard {
  title: string;
  subtitle: string;
  proofLabel: "真实体验" | "使用感" | "成分亮点" | "选购提醒";
}

export interface XiaohongshuViralCopy {
  title: string;
  coverTitle: string;
  openingLine: string;
  body: string[];
  cta: string;
  tags: string[];
  cards: XiaohongshuViralCopyCard[];
}

export interface DouyinViralScript {
  headline: string;
  subtitle: string;
  hookLine: string;
  sceneBeats: string[];
  cta: string;
}

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).slice(0, maxCount);
}

function compactText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

const internalSoftwareCopyPattern =
  /\b(product materials|truth model|launch distribution pack|launch pack|publishReceipt|submitted)\b/iu;

export function normalizeSoftwareCustomerFacingLine(value: string, fallback: string) {
  const normalized = compactText(value);

  if (!normalized || internalSoftwareCopyPattern.test(normalized)) {
    return fallback;
  }

  return normalized;
}

function firstLine(values: string[], fallback: string) {
  return values.find((value) => value.trim().length > 0)?.trim() ?? fallback;
}

function getCreativeImportSignalProfile(derivedTruth: DerivedProductTruth) {
  const creativeImportSignals = [
    ...derivedTruth.creativeImportSignals,
    ...derivedTruth.creativeImportCaseTitles,
  ];
  const joinedSignals = creativeImportSignals.join(" ");

  return {
    creativeImportSignals,
    hasHookCue: /前三秒钩子|前三秒|强钩子/.test(joinedSignals),
    hasLargeMaterialCue: /大画面素材|素材占画面|主素材/.test(joinedSignals),
    hasTypingCue: /打字机字幕|打字机|短字幕/.test(joinedSignals),
    hasCollectCue: /收藏型标题|高收藏|收藏理由|收藏/.test(joinedSignals),
    importedSignalLabel: firstLine(creativeImportSignals, "参考节奏"),
  };
}

function toHashtag(value: string) {
  const compacted = value.replace(/[^\p{L}\p{N}]+/gu, "").slice(0, 14);

  return compacted ? `#${compacted}` : "";
}

const sensitiveClaimPatterns = [
  { pattern: /SPF|PA\+/iu, sourceNeedles: [/SPF|PA\+/iu] },
  { pattern: /高倍防晒|防晒值|防晒指数/iu, sourceNeedles: [/高倍|SPF|PA\+|防晒值|防晒指数/iu, /防晒/iu] },
  { pattern: /防晒/iu, sourceNeedles: [/防晒|SPF|PA\+/iu] },
  { pattern: /玻尿酸|透明质酸/iu, sourceNeedles: [/玻尿酸|透明质酸/iu] },
  { pattern: /烟酰胺/iu, sourceNeedles: [/烟酰胺/iu] },
  { pattern: /神经酰胺/iu, sourceNeedles: [/神经酰胺/iu] },
  { pattern: /维生素|维C|B5/iu, sourceNeedles: [/维生素|维C|B5/iu] },
  { pattern: /油皮/iu, sourceNeedles: [/油皮/iu] },
  { pattern: /混合皮/iu, sourceNeedles: [/混合皮/iu] },
  { pattern: /敏感肌/iu, sourceNeedles: [/敏感肌/iu] },
  { pattern: /妆前/iu, sourceNeedles: [/妆前/iu] },
  { pattern: /泛白/iu, sourceNeedles: [/泛白/iu] },
  { pattern: /搓泥/iu, sourceNeedles: [/搓泥/iu] },
  { pattern: /闷脸|闷痘/iu, sourceNeedles: [/闷脸|闷痘|闷|厚重|黏/iu] },
  { pattern: /拔干/iu, sourceNeedles: [/拔干/iu] },
  { pattern: /补涂/iu, sourceNeedles: [/补涂/iu] },
];

export function buildSourceBackedClaimGuard(derivedTruth: DerivedProductTruth) {
  const sourceCorpus = uniqueLines(
    [
      derivedTruth.heroBenefit,
      ...derivedTruth.supportingBenefits,
      derivedTruth.targetPersona,
      ...derivedTruth.usageMoments,
      ...derivedTruth.ingredientAnchors,
      ...derivedTruth.proofPoints,
      ...derivedTruth.riskClaims,
      ...derivedTruth.visualAnchors,
    ],
    40,
  ).join(" ");

  const isSourceBacked = (value: string) => {
    const compacted = compactText(value);
    const matchedPatterns = sensitiveClaimPatterns.filter((rule) => rule.pattern.test(compacted));

    if (matchedPatterns.length === 0) {
      return true;
    }

    return matchedPatterns.every((rule) => rule.sourceNeedles.every((needle) => needle.test(sourceCorpus)));
  };

  return {
    isSourceBacked,
    allowOrFallback(value: string, fallback: string) {
      return isSourceBacked(value) ? compactText(value) : compactText(fallback);
    },
  };
}

export function sanitizeUnsupportedClaim(
  value: string,
  fallback: string,
  sourceBackedClaimGuard: ReturnType<typeof buildSourceBackedClaimGuard>,
) {
  return sourceBackedClaimGuard.allowOrFallback(value, fallback);
}

function getCopyInputs(derivedTruth: DerivedProductTruth, asset?: AssetOutput) {
  const heroBenefit = derivedTruth.heroBenefit || asset?.title || derivedTruth.productCategory;
  const painPoint = firstLine(
    derivedTruth.usageMoments.slice(1),
    `${derivedTruth.targetPersona}还没有快速判断${derivedTruth.productCategory}是否适合自己`,
  );
  const scene = firstLine(
    derivedTruth.usageMoments,
    `${derivedTruth.targetPersona}第一次看到${derivedTruth.productCategory}时`,
  );
  const proof = firstLine(
    derivedTruth.proofPoints,
    firstLine(derivedTruth.supportingBenefits, "主卖点和日常使用感都比较清楚"),
  );
  const contrast = firstLine(
    derivedTruth.riskClaims,
    `不要只看${derivedTruth.productCategory}功能清单，还是要看上脸肤感和日常场景`,
  );

  return {
    heroBenefit,
    painPoint,
    scene,
    proof,
    contrast,
    ctaTarget: derivedTruth.ctaTarget || asset?.cta || "了解产品详情",
  };
}

function normalizeMeaningKey(value: string) {
  return compactText(value).replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
}

function pickDistinctProofLine(
  derivedTruth: DerivedProductTruth,
  blockedLines: string[],
  fallback: string,
) {
  const blockedKeys = new Set(blockedLines.map(normalizeMeaningKey).filter(Boolean));
  const candidates = uniqueLines(
    [
      ...derivedTruth.proofPoints,
      ...derivedTruth.supportingBenefits,
      ...derivedTruth.ingredientAnchors,
      ...derivedTruth.usageMoments,
      fallback,
    ],
    12,
  );
  const distinctLine = candidates.find((candidate) => {
    const key = normalizeMeaningKey(candidate);

    return key.length > 0 && !blockedKeys.has(key);
  });

  return compactText(distinctLine ?? fallback);
}

function buildAudienceReadySceneBeats(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  scene: string,
  proof: string,
  ctaTarget: string,
  creativeSignalProfile: ReturnType<typeof getCreativeImportSignalProfile>,
) {
  const sourceBackedClaimGuard = buildSourceBackedClaimGuard(derivedTruth);
  const sceneText = compactText(scene);
  const proofLine = pickDistinctProofLine(derivedTruth, [derivedTruth.heroBenefit, sceneText], proof);
  const detailLine = pickDistinctProofLine(
    derivedTruth,
    [derivedTruth.heroBenefit, sceneText, proofLine],
    derivedTruth.supportingBenefits[0] ?? proofLine,
  );
  const openingBeat =
    derivedTruth.productCategory === "护肤品"
      ? "开头直接看上脸肤感，厚不厚、黏不黏，3 秒内就能判断。"
      : `开头直接看${sceneText}，先让人知道它解决的是哪一刻。`;
  const materialBeat = creativeSignalProfile.hasLargeMaterialCue
    ? derivedTruth.productCategory === "护肤品"
      ? "瓶身、质地和上脸画面放大出现，别让参数抢走注意力。"
      : `${projectName}的结果画面先放大出现，别让流程说明抢走注意力。`
    : `中段切到${sceneText}，用真实使用瞬间把场景讲清楚。`;
  const proofBeat = creativeSignalProfile.hasTypingCue
    ? `屏幕上只敲一句短字幕：${proofLine}`
    : `再看一个能落地的细节：${proofLine}`;
  const detailBeat =
    detailLine === proofLine
      ? `最后给一个记得住的理由：${compactText(ctaTarget)}。`
      : `最后补一个判断点：${detailLine}`;
  const skincareNoun = sourceBackedClaimGuard.allowOrFallback("防晒", derivedTruth.productCategory);
  const saveBeat =
    derivedTruth.productCategory === "护肤品"
      ? `如果你也怕夏天${skincareNoun}闷脸，先收藏，出门前再对照。`
      : "如果这个场景像你，先收藏，需要时再回来对照。";

  return uniqueLines([openingBeat, materialBeat, proofBeat, detailBeat, saveBeat], 4);
}

export function buildPlatformViralTags(derivedTruth: DerivedProductTruth) {
  if (derivedTruth.productCategory === "护肤品") {
    const sourceBackedClaimGuard = buildSourceBackedClaimGuard(derivedTruth);

    return uniqueLines(
      [
        toHashtag(sanitizeUnsupportedClaim("防晒", derivedTruth.productCategory, sourceBackedClaimGuard)),
        toHashtag(sanitizeUnsupportedClaim("夏日防晒", "夏日护肤", sourceBackedClaimGuard)),
        toHashtag(sanitizeUnsupportedClaim("油皮防晒", "通勤好物", sourceBackedClaimGuard)),
        "#通勤好物",
        toHashtag(sanitizeUnsupportedClaim("清爽防晒", "清爽使用感", sourceBackedClaimGuard)),
      ],
      5,
    );
  }

  if (derivedTruth.productCategory === "软件工具") {
    return uniqueLines(["#AI工具", "#产品冷启动", "#内容运营", "#小红书运营", "#抖音运营"], 5);
  }

  return uniqueLines(
    [
      toHashtag(derivedTruth.productCategory),
      toHashtag(derivedTruth.targetPersona),
      "#真实体验",
      "#日常好物",
      "#使用感分享",
    ],
    5,
  );
}

function buildCustomerFacingXiaohongshuCopy(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  graphicAsset?: AssetOutput,
) {
  const { heroBenefit, painPoint, proof, ctaTarget } = getCopyInputs(derivedTruth, graphicAsset);
  const selectedCreativePattern = selectChinaCreativePattern(derivedTruth, "xiaohongshu");
  const creativeSignalProfile = getCreativeImportSignalProfile(derivedTruth);
  const hookFormula = selectedCreativePattern.copyPattern.hookFormula;
  const startsFromPain = hookFormula.includes("痛点") || hookFormula.includes("困扰");
  const sourceBackedClaimGuard = buildSourceBackedClaimGuard(derivedTruth);

  if (derivedTruth.productCategory === "软件工具") {
    const safeHero = normalizeSoftwareCustomerFacingLine(heroBenefit, "产品资料变成平台素材包");
    const safePain = normalizeSoftwareCustomerFacingLine(painPoint, "冷启动不知道该发什么内容");
    const safeProof = normalizeSoftwareCustomerFacingLine(
      proof,
      "可以生成小红书图文、抖音视频和发布清单",
    );

    return {
      title: `${projectName}，适合产品冷启动前先看一眼`,
      coverTitle: "产品资料\n变成平台素材包",
      openingLine: `如果你也经常卡在“${safePain}”，可以先看它最后能产出什么。`,
      body: [
        `它更像一个上新前的素材工作台，重点不是替你写几句话，而是把${safeHero}。`,
        `我会先看结果：图文、短视频、对比内容和发布清单能不能一次串起来。`,
        `目前能确认的是：${safeProof}，适合创业团队、独立开发者和产品负责人先做冷启动测试。`,
        startsFromPain
          ? "先从最卡的内容起步问题看起，再决定要不要补更多产品资料。"
          : "先看生成后的成品和发布清单，再判断它是否适合自己的产品节奏。",
        "如果你正在准备新品上架或第一波内容，可以先收藏，等要发之前对照试一遍。",
      ],
      cta: "想把产品资料整理成可发布素材，可以先从一份产品介绍或截图开始试。",
      cards: [
        { title: "素材包结果", subtitle: "图文、视频、清单一起看", proofLabel: "真实体验" as const },
        { title: "冷启动适用", subtitle: "适合上新前先搭内容", proofLabel: "使用感" as const },
        { title: "发布前确认", subtitle: "先预览，再去平台发布", proofLabel: "成分亮点" as const },
        { title: "人工边界清楚", subtitle: "外部提交仍需确认", proofLabel: "选购提醒" as const },
      ],
    };
  }

  if (derivedTruth.productCategory === "护肤品") {
    const skincareNoun = sanitizeUnsupportedClaim("防晒", derivedTruth.productCategory, sourceBackedClaimGuard);
    const coverBenefit = sanitizeUnsupportedClaim("清爽高倍防晒", "清爽使用感", sourceBackedClaimGuard);
    const coverScenario = sanitizeUnsupportedClaim("通勤不怕闷", "日常用起来轻松", sourceBackedClaimGuard);
    const openingLine = sanitizeUnsupportedClaim(
      "夏天真的很难接受那种一上脸就厚、黏、泛白的防晒。",
      `夏天真的很难接受那种一上脸就有负担的${skincareNoun}。`,
      sourceBackedClaimGuard,
    );
    const routineDetail = sanitizeUnsupportedClaim(
      "日常通勤、补涂和妆前用起来都更容易坚持",
      "日常通勤和使用细节都更容易坚持",
      sourceBackedClaimGuard,
    );

    return {
      title: creativeSignalProfile.hasCollectCue
        ? `这支通勤${skincareNoun}，我会先收藏起来慢慢对比`
        : `夏天通勤${skincareNoun}，我现在更愿意用清爽这一支`,
      coverTitle: `${coverBenefit}\n${coverScenario}`,
      openingLine,
      body: [
        `这支${projectName}给我的第一感觉是更适合日常，主打${heroBenefit}，不是只看参数。`,
        `我会更推荐给${derivedTruth.targetPersona}，尤其是平时很怕${painPoint}的人。`,
        `我更在意的是${proof}，${routineDetail}。`,
        creativeSignalProfile.hasCollectCue
          ? "我会先把它适合谁、为什么值得留着对比讲清楚。"
          : "我会尽量只讲自己能感知到的使用细节，不把话说满。",
        startsFromPain
          ? "我会先看它有没有解决日常最烦的那一下，再看肤感和使用细节。"
          : "我会先看真实使用感，再判断它适不适合日常长期用。",
        `如果你也想找一支每天愿意涂的${skincareNoun}，可以先收藏起来，出门前对照看。`,
      ],
      cta: ctaTarget === "立即体验" ? "感兴趣可以点进来看看，先从日常通勤这支开始试。" : ctaTarget,
      cards: [
        {
          title: sanitizeUnsupportedClaim("清爽高倍防晒", "清爽使用感", sourceBackedClaimGuard),
          subtitle: sanitizeUnsupportedClaim("通勤和户外都能用", "日常使用更轻松", sourceBackedClaimGuard),
          proofLabel: "真实体验" as const,
        },
        {
          title: sanitizeUnsupportedClaim("夏天不想闷脸", "夏天用起来轻松", sourceBackedClaimGuard),
          subtitle: sanitizeUnsupportedClaim("油皮混合皮友好", "日常肤感友好", sourceBackedClaimGuard),
          proofLabel: "使用感" as const,
        },
        {
          title: sanitizeUnsupportedClaim("玻尿酸保湿", "水润使用感", sourceBackedClaimGuard),
          subtitle: sanitizeUnsupportedClaim("少一点拔干感", "少一点负担感", sourceBackedClaimGuard),
          proofLabel: "成分亮点" as const,
        },
        {
          title: sanitizeUnsupportedClaim("妆前更友好", "上脸更自然", sourceBackedClaimGuard),
          subtitle: sanitizeUnsupportedClaim("减少泛白搓泥", "减少使用顾虑", sourceBackedClaimGuard),
          proofLabel: "选购提醒" as const,
        },
      ],
    };
  }

  return {
    title: creativeSignalProfile.hasCollectCue
      ? `${projectName}这类产品，建议先收藏再慢慢对比`
      : `${projectName}用下来，最明显的是${heroBenefit}`,
    coverTitle: `${projectName}\n真实体验`,
    openingLine: `我一开始在意的其实不是参数，而是${painPoint}。`,
    body: [
      `用下来更明显的是${heroBenefit}，这点和${derivedTruth.targetPersona}的日常需求比较贴近。`,
      `如果你也经常遇到${painPoint}，可以先看它是不是解决了这个具体场景。`,
      "我会先看它到底省了哪一步，而不是只看别人怎么夸。",
      startsFromPain
        ? "我会先看它有没有解决日常卡住的问题，再看真实体验是否稳定。"
        : "我会先看真实体验是否稳定，再判断它是不是适合自己。",
      `目前能确认的依据是${proof}，其他夸张说法我会先保留。`,
      "这篇先按真实体验整理，适合收藏后再对照自己的使用场景判断。",
    ],
    cta: ctaTarget,
    cards: [
      { title: "真实体验", subtitle: derivedTruth.targetPersona, proofLabel: "真实体验" as const },
      { title: "适合日常", subtitle: painPoint, proofLabel: "使用感" as const },
      { title: "真实细节", subtitle: proof, proofLabel: "成分亮点" as const },
      { title: "先别冲动", subtitle: "适合自己的场景再入手", proofLabel: "选购提醒" as const },
    ],
  };
}

export function buildXiaohongshuViralCopy(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  graphicAsset?: AssetOutput,
): XiaohongshuViralCopy {
  const customerFacingCopy = buildCustomerFacingXiaohongshuCopy(projectName, derivedTruth, graphicAsset);
  const tags = buildPlatformViralTags(derivedTruth);

  // 用户可见文案必须是口语化成品；结构仍来自产品真相层，但不把内部拆解标签露出。
  const title = customerFacingCopy.title;
  const coverTitle = customerFacingCopy.coverTitle;
  const openingLine = customerFacingCopy.openingLine;
  const body = customerFacingCopy.body;
  const cta = customerFacingCopy.cta;

  return {
    title,
    coverTitle,
    openingLine,
    body,
    cta,
    tags,
    cards: customerFacingCopy.cards,
  };
}

export function buildDouyinViralScript(
  projectName: string,
  derivedTruth: DerivedProductTruth,
  videoAsset?: AssetOutput,
): DouyinViralScript {
  const { heroBenefit, painPoint, scene, proof, ctaTarget } = getCopyInputs(derivedTruth, videoAsset);
  const selectedCreativePattern = selectChinaCreativePattern(derivedTruth, "douyin");
  const creativeSignalProfile = getCreativeImportSignalProfile(derivedTruth);
  const hookFormula = selectedCreativePattern.copyPattern.hookFormula;
  const subtitleDensity = selectedCreativePattern.videoTimelinePattern.subtitleDensity;
  const startsFromPain =
    creativeSignalProfile.hasHookCue || hookFormula.includes("痛点") || hookFormula.includes("问题");
  const compactSubtitle = subtitleDensity === "low";
  const sourceBackedClaimGuard = buildSourceBackedClaimGuard(derivedTruth);
  const skincareNoun = sanitizeUnsupportedClaim("防晒", derivedTruth.productCategory, sourceBackedClaimGuard);
  const isSoftwareTool = derivedTruth.productCategory === "软件工具";
  const softwareHookPromise = normalizeSoftwareCustomerFacingLine(
    heroBenefit,
    "一段产品资料直接变成平台素材包",
  );
  const shortHero = compactText(
    isSoftwareTool ? softwareHookPromise : heroBenefit,
  );
  const shortPain = compactText(
    isSoftwareTool ? normalizeSoftwareCustomerFacingLine(painPoint, "冷启动内容不知道怎么发") : painPoint,
  );
  const hookLine =
    isSoftwareTool
      ? startsFromPain
        ? `先别划走，3秒看懂${softwareHookPromise}`
        : `等一下，先看它最后能产出什么：${shortHero}`
      : derivedTruth.productCategory === "护肤品"
      ? startsFromPain
        ? `先别划走，3秒看懂这支${skincareNoun}为什么值得收藏：${shortHero}`
        : `等一下，这支${skincareNoun}我会先看${shortHero}`
      : startsFromPain
        ? `先别划走，3秒看懂它为什么能解决${shortPain}：${shortHero}`
        : `等一下，这个产品先看${shortHero}`;

  return {
    headline: isSoftwareTool
      ? "别只看功能，先看它能产出什么"
      : derivedTruth.productCategory === "护肤品"
        ? `夏天${skincareNoun}别只看参数`
        : "别只看参数，先看真实场景",
    subtitle:
      isSoftwareTool
        ? "产品资料到平台素材包"
        : derivedTruth.productCategory === "护肤品"
        ? compactSubtitle
          ? "清爽、轻薄、愿意每天涂"
          : "轻薄、清爽、愿意每天涂才重要"
        : compactSubtitle
          ? compactText(proof)
          : `${shortPain} 到 ${compactText(proof)}`,
    hookLine,
    sceneBeats: buildAudienceReadySceneBeats(
      projectName,
      derivedTruth,
      scene,
      proof,
      selectedCreativePattern.videoTimelinePattern.endingBeat || ctaTarget,
      creativeSignalProfile,
    ),
    cta: isSoftwareTool
      ? `如果你也在为产品冷启动内容发愁，可以先收藏，下一次上新前对照试试。`
      : `想找一支日常愿意用的${projectName}，可以先收藏再慢慢看。`,
  };
}
