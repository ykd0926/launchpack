import type { FirstSliceProject } from "./first-slice-project";

export type SalesPackEvidenceBoundary = "evidence" | "inference" | "sample";
export type FirstCustomerSalesPackExportFormat = "markdown" | "json";
export type SalesPackDataSourceStatus =
  | "public_research"
  | "partial_public_research"
  | "needs_public_research";
export type FirstLineTemplateRisk = "low" | "medium" | "high" | "no_data";

type SignalType =
  | "launch_workflow"
  | "asset_requirement"
  | "buyer_intent"
  | "competitor_proof"
  | "positioning_gap"
  | "manual_outreach"
  | "community_feedback";

type ProspectSourceKind = "evidence_backed" | "inference" | "sample_fallback";

interface ResearchRunLike {
  id: string;
  accountCandidates?: Array<{
    id: string;
    platform?: string;
    handle: string;
    url: string;
    confidence?: "high" | "medium" | "low";
    reviewStatus?: "confirmed" | "needs_review" | "rejected";
    matchReasons?: string[];
    sourceIds?: string[];
  }>;
  evidences?: Array<{
    id: string;
    platform?: string;
    sourceUrl: string;
    title: string;
    capturedText: string;
    accountCandidateId?: string;
    canFeedSignals?: boolean;
  }>;
  publicCommentEvidences?: Array<{
    id: string;
    platform?: string;
    sourceUrl: string;
    contextTitle: string;
    excerpt: string;
    canFeedSignals?: boolean;
  }>;
  needSignals?: Array<{
    id: string;
    signalType?: string;
    summary: string;
    confidence?: "high" | "medium" | "low";
    evidenceIds?: string[];
    suggestedUse?: string;
  }>;
  commentDemandSignals?: Array<{
    id: string;
    signalType?: string;
    summary: string;
    confidence?: "high" | "medium" | "low";
    commentEvidenceIds?: string[];
    evidenceIds?: string[];
    suggestedUse?: string;
  }>;
  commentFocusRadar?: {
    opportunityPriorities?: Array<{
      id: string;
      title: string;
      commercialRelevance?: "high" | "medium" | "low";
      evidenceIds?: string[];
      representativeCommentEvidenceIds?: string[];
      whyNow?: string;
      expectedPayoff?: string;
    }>;
  };
  opportunityMap?: {
    topNeeds?: string[];
    evidenceBackedConclusions?: string[];
    commercialOpportunityHypotheses?: Array<{
      id: string;
      title: string;
      summary: string;
      targetNeed: string;
      confidence?: "high" | "medium" | "low";
      evidenceIds?: string[];
      recommendedNextStep?: string;
    }>;
  };
  humanReadableBrief?: {
    sourceCoverageSummary?: string;
    topTakeaways?: string[];
    evidenceLimits?: string[];
  };
}

export interface ProductSalesThesis {
  oneLiner: string;
  targetCustomer: string;
  buyerPain: string;
  paidOutcome: string;
  evidenceBoundary: SalesPackEvidenceBoundary;
}

export interface PublicDemandSignal {
  id: string;
  source: string;
  sourceUrl: string;
  signalType: SignalType;
  publicEvidence: string;
  whyItMatters: string;
  evidenceType: Exclude<SalesPackEvidenceBoundary, "sample">;
  sourceRunId?: string;
  sourceEvidenceIds: string[];
}

export interface IcpTier {
  tier: string;
  description: string;
  whyNow: string;
}

export interface TargetCustomerCandidate {
  id: string;
  name: string;
  publicLink: string;
  productType: string;
  publicTrigger: string;
  whyTheyFit: string;
  suggestedOffer: string;
  confidence: "high" | "medium" | "low";
  evidenceBoundary: SalesPackEvidenceBoundary;
  sourceKind: ProspectSourceKind;
  sourceRunId?: string;
  sourceEvidenceIds: string[];
}

export interface PersonalizedFirstLine {
  prospectName: string;
  publicLink: string;
  message: string;
  sourceEvidenceIds: string[];
}

export interface PackageTier {
  name: "Free Diagnostic" | "Starter" | "Standard";
  priceHypothesis: string;
  deliverables: string[];
  bestFor: string;
}

export interface ObjectionReply {
  objection: string;
  reply: string;
}

export interface SevenDaySprintStep {
  day: number;
  action: string;
  sendCount: number;
  record: string;
  reviewRule: string;
}

export interface FirstCustomerSalesPack {
  generatedAt: string;
  projectId: string;
  projectName: string;
  fixedObject: "First Customer Sales Pack";
  dataSourceStatus: SalesPackDataSourceStatus;
  dataSourceSummary: string;
  nextRequiredAction: string;
  scopeBoundary: string[];
  productSalesThesis: ProductSalesThesis;
  publicDemandSignalScan: PublicDemandSignal[];
  marketTruthModel: {
    productTruth: string[];
    publicSignalTruth: string[];
    evidenceLimits: string[];
  };
  icpAndBuyingTrigger: {
    tiers: IcpTier[];
    buyingTriggers: string[];
    disqualifiers: string[];
  };
  targetCustomerList: TargetCustomerCandidate[];
  personalizedFirstLines: PersonalizedFirstLine[];
  sampleFallback: {
    note: string;
    demandSignals: Array<Omit<PublicDemandSignal, "evidenceType"> & { evidenceType: "sample" }>;
    prospects: TargetCustomerCandidate[];
  };
  externalOfferPage: {
    title: string;
    markdown: string;
  };
  packageAndPricingLadder: PackageTier[];
  objectionReplies: ObjectionReply[];
  nextSevenDaySalesSprint: SevenDaySprintStep[];
  review: {
    publicOnly: boolean;
    noAutomatedOutreach: boolean;
    notGenericCopywriting: boolean;
    dataSourceStatus: SalesPackDataSourceStatus;
    evidenceSignalCount: number;
    inferenceSignalCount: number;
    sampleFallbackProspectCount: number;
    prospectCount: number;
    firstLineCount: number;
    sourceCoverage: {
      runCount: number;
      feedableEvidenceCount: number;
      accountCandidateCount: number;
      needSignalCount: number;
      commentSignalCount: number;
      opportunityCount: number;
      summary: string;
    };
    prospectEvidenceCoverage: {
      evidenceBackedProspects: number;
      inferenceProspects: number;
      sampleFallbackProspects: number;
      coverageRatio: number;
      summary: string;
    };
    firstLineTemplateRisk: FirstLineTemplateRisk;
  };
}

const sampleDemandSignals: FirstCustomerSalesPack["sampleFallback"]["demandSignals"] = [
  {
    id: "sample-ph-launch-assets",
    source: "Sample: Product Hunt Launch Guide",
    sourceUrl: "https://www.producthunt.com/launch",
    signalType: "launch_workflow",
    publicEvidence:
      "Sample only: launch platforms require prepared assets such as tagline, gallery, story, and CTA.",
    whyItMatters:
      "This is a reusable demo signal, not a discovery result for the current project.",
    evidenceType: "sample",
    sourceEvidenceIds: [],
  },
  {
    id: "sample-github-ai-tools",
    source: "Sample: public GitHub AI/SaaS products",
    sourceUrl: "https://github.com/",
    signalType: "competitor_proof",
    publicEvidence:
      "Sample only: many China-built AI/SaaS products use GitHub/docs/community pages as public GTM surfaces.",
    whyItMatters:
      "This shows what a public source can look like before the user runs project-specific research.",
    evidenceType: "sample",
    sourceEvidenceIds: [],
  },
];

const sampleProspects: TargetCustomerCandidate[] = [
  {
    id: "sample-cherry-studio",
    name: "Cherry Studio",
    publicLink: "https://github.com/CherryHQ/cherry-studio",
    productType: "AI productivity client",
    publicTrigger: "Sample only: public GitHub product surface with broad AI productivity positioning.",
    whyTheyFit:
      "Sample only: demonstrates how an AI client might need first-customer segmentation.",
    suggestedOffer:
      "Sample only: turn public product proof into a first sales angle and short manual opener.",
    confidence: "low",
    evidenceBoundary: "sample",
    sourceKind: "sample_fallback",
    sourceEvidenceIds: [],
  },
  {
    id: "sample-teable",
    name: "Teable",
    publicLink: "https://github.com/teableio/teable",
    productType: "No-code database",
    publicTrigger: "Sample only: public alternative positioning around Postgres/Airtable workflows.",
    whyTheyFit:
      "Sample only: demonstrates how comparison positioning can become a sales-pack hypothesis.",
    suggestedOffer:
      "Sample only: compile an Airtable-alternative first-customer sales pack.",
    confidence: "low",
    evidenceBoundary: "sample",
    sourceKind: "sample_fallback",
    sourceEvidenceIds: [],
  },
  {
    id: "sample-chatbox",
    name: "Chatbox",
    publicLink: "https://github.com/chatboxai/chatbox",
    productType: "Cross-platform AI client",
    publicTrigger: "Sample only: public multi-model AI client surface with team/productivity angles.",
    whyTheyFit:
      "Sample only: demonstrates how broad features can be narrowed into a first buyer segment.",
    suggestedOffer:
      "Sample only: identify the first paid segment and write short first lines.",
    confidence: "low",
    evidenceBoundary: "sample",
    sourceKind: "sample_fallback",
    sourceEvidenceIds: [],
  },
];

function normalizeRuns(project: FirstSliceProject): ResearchRunLike[] {
  return Array.isArray(project.personalSignalResearchRuns)
    ? (project.personalSignalResearchRuns as unknown as ResearchRunLike[])
    : [];
}

function isPublicUrl(value: string | undefined) {
  return Boolean(value && /^https:\/\/[^\s]+/i.test(value));
}

function isUsableProspectName(value: string | undefined) {
  const normalized = (value || "").replace(/\s+/g, " ").trim();
  const lower = normalized.toLowerCase();

  if (normalized.length < 2) {
    return false;
  }

  if (
    [
      "unknown",
      "public page",
      "sample",
      "n/a",
      "na",
      "untitled",
      "user supplied public link",
    ].includes(lower)
  ) {
    return false;
  }

  if (
    /https?:\/\//i.test(normalized) ||
    normalized.includes("›") ||
    /\bwww\./i.test(normalized) ||
    /^[a-z0-9.-]+\.(com|cn|ai|io|net|org|dev|app|co)(\s|$)/i.test(normalized)
  ) {
    return false;
  }

  return ![
    /^用户提供的公开链接\s*\d*$/i,
    /^公开链接\s*\d*$/i,
    /^public link\s*\d*$/i,
    /^link\s*\d*$/i,
    /^sample\s*\d*$/i,
  ].some((pattern) => pattern.test(normalized));
}

function truncateText(value: string | undefined, maxLength: number) {
  const normalized = (value || "").replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trim()}…`;
}

function uniqueBy<T>(items: T[], getKey: (item: T) => string) {
  const seen = new Set<string>();
  const uniqueItems: T[] = [];

  for (const item of items) {
    const key = getKey(item);

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    uniqueItems.push(item);
  }

  return uniqueItems;
}

function getRunEvidence(run: ResearchRunLike, evidenceIds: string[] | undefined) {
  const ids = new Set(evidenceIds ?? []);

  return (run.evidences ?? []).filter((evidence) => ids.has(evidence.id));
}

function getFirstPublicEvidence(run: ResearchRunLike, evidenceIds: string[] | undefined) {
  return getRunEvidence(run, evidenceIds).find((evidence) => evidence.canFeedSignals && isPublicUrl(evidence.sourceUrl));
}

function getFirstCommentEvidence(run: ResearchRunLike, commentEvidenceIds: string[] | undefined) {
  const ids = new Set(commentEvidenceIds ?? []);

  return (run.publicCommentEvidences ?? []).find(
    (evidence) => ids.has(evidence.id) && evidence.canFeedSignals && isPublicUrl(evidence.sourceUrl),
  );
}

function mapSignalType(signalType: string | undefined): SignalType {
  if (signalType === "pain_signal" || signalType === "intent_signal") return "buyer_intent";
  if (signalType === "competitor_signal") return "competitor_proof";
  if (signalType === "content_interest") return "asset_requirement";
  if (signalType === "timing_signal") return "launch_workflow";
  if (signalType === "adoption_signal") return "positioning_gap";
  if (signalType === "objection_signal") return "manual_outreach";

  return "community_feedback";
}

function buildDemandSignalsFromResearch(runs: ResearchRunLike[]): PublicDemandSignal[] {
  const signals: PublicDemandSignal[] = [];

  for (const run of runs) {
    for (const signal of run.needSignals ?? []) {
      const evidence = getFirstPublicEvidence(run, signal.evidenceIds);

      if (!evidence) {
        continue;
      }

      signals.push({
        id: `${run.id}_${signal.id}`,
        source: `${evidence.platform ?? "public"}: ${evidence.title}`,
        sourceUrl: evidence.sourceUrl,
        signalType: mapSignalType(signal.signalType),
        publicEvidence: signal.summary,
        whyItMatters:
          signal.suggestedUse ||
          "This public signal should feed ICP, prospect prioritization, and manual first-line generation.",
        evidenceType: "evidence",
        sourceRunId: run.id,
        sourceEvidenceIds: signal.evidenceIds ?? [evidence.id],
      });
    }

    for (const signal of run.commentDemandSignals ?? []) {
      const commentEvidence = getFirstCommentEvidence(run, signal.commentEvidenceIds);
      const sourceEvidence = getFirstPublicEvidence(run, signal.evidenceIds);
      const sourceUrl = commentEvidence?.sourceUrl ?? sourceEvidence?.sourceUrl;

      if (!sourceUrl) {
        continue;
      }

      signals.push({
        id: `${run.id}_${signal.id}`,
        source: commentEvidence
          ? `${commentEvidence.platform ?? "comment"}: ${commentEvidence.contextTitle}`
          : `${sourceEvidence?.platform ?? "public"}: ${sourceEvidence?.title ?? "public evidence"}`,
        sourceUrl,
        signalType: mapSignalType(signal.signalType),
        publicEvidence: signal.summary,
        whyItMatters:
          signal.suggestedUse ||
          "Public comments reveal the words, objections, and triggers that should shape the sales pack.",
        evidenceType: "evidence",
        sourceRunId: run.id,
        sourceEvidenceIds: [
          ...(signal.evidenceIds ?? []),
          ...(signal.commentEvidenceIds ?? []),
        ],
      });
    }

    for (const opportunity of run.opportunityMap?.commercialOpportunityHypotheses ?? []) {
      const evidence = getFirstPublicEvidence(run, opportunity.evidenceIds);

      if (!evidence) {
        continue;
      }

      signals.push({
        id: `${run.id}_${opportunity.id}`,
        source: `${evidence.platform ?? "public"}: ${evidence.title}`,
        sourceUrl: evidence.sourceUrl,
        signalType: "positioning_gap",
        publicEvidence: opportunity.summary,
        whyItMatters:
          opportunity.recommendedNextStep ||
          "This is an opportunity hypothesis derived from public evidence, so it should stay marked as inference.",
        evidenceType: "inference",
        sourceRunId: run.id,
        sourceEvidenceIds: opportunity.evidenceIds ?? [evidence.id],
      });
    }

    for (const opportunity of run.commentFocusRadar?.opportunityPriorities ?? []) {
      const evidence = getFirstPublicEvidence(run, opportunity.evidenceIds);
      const commentEvidence = getFirstCommentEvidence(run, opportunity.representativeCommentEvidenceIds);
      const sourceUrl = commentEvidence?.sourceUrl ?? evidence?.sourceUrl;

      if (!sourceUrl) {
        continue;
      }

      signals.push({
        id: `${run.id}_${opportunity.id}`,
        source: commentEvidence
          ? `${commentEvidence.platform ?? "comment"}: ${commentEvidence.contextTitle}`
          : `${evidence?.platform ?? "public"}: ${evidence?.title ?? "public evidence"}`,
        sourceUrl,
        signalType: "buyer_intent",
        publicEvidence: opportunity.title,
        whyItMatters:
          opportunity.whyNow ||
          opportunity.expectedPayoff ||
          "This priority came from public comments/evidence and should be validated manually.",
        evidenceType: "inference",
        sourceRunId: run.id,
        sourceEvidenceIds: [
          ...(opportunity.evidenceIds ?? []),
          ...(opportunity.representativeCommentEvidenceIds ?? []),
        ],
      });
    }
  }

  return uniqueBy(signals, (signal) => `${signal.sourceUrl}:${signal.publicEvidence}`).slice(0, 24);
}

function inferProductType(text: string) {
  const lower = text.toLowerCase();

  if (lower.includes("feedback") || lower.includes("roadmap")) return "Feedback-to-roadmap SaaS";
  if (lower.includes("launch") || lower.includes("product hunt")) return "Launch/GTM AI tool";
  if (lower.includes("agent") || lower.includes("workflow")) return "AI workflow tool";
  if (lower.includes("database") || lower.includes("sql")) return "Developer/database tool";
  if (lower.includes("form")) return "Form/no-code tool";

  return "AI/SaaS product";
}

function getHostLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "public page";
  }
}

function buildProspectTrigger(
  candidate: NonNullable<ResearchRunLike["accountCandidates"]>[number],
  evidence: NonNullable<ResearchRunLike["evidences"]>[number] | undefined,
) {
  const reason = candidate.matchReasons?.[0];
  const evidenceText = evidence
    ? `${evidence.title}: ${evidence.capturedText}`
    : reason;

  return truncateText(evidenceText || `${candidate.platform ?? "public"} account ${candidate.handle}`, 170);
}

function buildSuggestedOffer(productType: string, publicTrigger: string) {
  if (productType.includes("Feedback")) {
    return "Turn the feedback/roadmap story into a first-customer list, short openers, and a public offer page.";
  }

  if (productType.includes("Launch")) {
    return "Use the public launch surface to build a first buyer segment and manual first-message pack.";
  }

  if (productType.includes("Developer")) {
    return "Create a comparison-led sales pack for developer teams with clear switching triggers.";
  }

  return `Use the public trigger "${truncateText(publicTrigger, 64)}" to test one sharp buyer angle first.`;
}

function buildWhyTheyFit(run: ResearchRunLike, candidateName: string) {
  const topNeed = run.opportunityMap?.topNeeds?.[0];
  const topConclusion = run.opportunityMap?.evidenceBackedConclusions?.[0];
  const topTakeaway = run.humanReadableBrief?.topTakeaways?.[0];

  return truncateText(
    topNeed ||
      topConclusion ||
      topTakeaway ||
      `${candidateName} has public product evidence that can be turned into an evidence-backed first sales motion.`,
    190,
  );
}

function buildProspectsFromResearch(runs: ResearchRunLike[]): TargetCustomerCandidate[] {
  const prospects: TargetCustomerCandidate[] = [];

  for (const run of runs) {
    for (const candidate of run.accountCandidates ?? []) {
      if (
        candidate.reviewStatus === "rejected" ||
        !isPublicUrl(candidate.url) ||
        !isUsableProspectName(candidate.handle)
      ) {
        continue;
      }

      const candidateSourceIds = new Set(candidate.sourceIds ?? []);
      const feedableEvidence = (run.evidences ?? []).filter(
        (item) =>
          (candidateSourceIds.has(item.id) || item.accountCandidateId === candidate.id) &&
          item.canFeedSignals &&
          isPublicUrl(item.sourceUrl),
      );
      const evidence = feedableEvidence[0];
      const sourceEvidenceIds = uniqueBy(feedableEvidence, (item) => item.id).map(
        (item) => item.id,
      );

      if (sourceEvidenceIds.length === 0) {
        continue;
      }

      const publicTrigger = buildProspectTrigger(candidate, evidence);
      const productType = inferProductType(`${candidate.handle} ${publicTrigger}`);
      const confidence =
        candidate.reviewStatus === "confirmed"
          ? "high"
          : candidate.confidence === "high"
            ? "medium"
            : candidate.confidence || "medium";
      const evidenceBoundary =
        candidate.reviewStatus === "confirmed" && sourceEvidenceIds.length > 0 ? "evidence" : "inference";

      prospects.push({
        id: `${run.id}_${candidate.id}`,
        name: candidate.handle,
        publicLink: candidate.url,
        productType,
        publicTrigger,
        whyTheyFit: buildWhyTheyFit(run, candidate.handle),
        suggestedOffer: buildSuggestedOffer(productType, publicTrigger),
        confidence,
        evidenceBoundary,
        sourceKind: evidenceBoundary === "evidence" ? "evidence_backed" : "inference",
        sourceRunId: run.id,
        sourceEvidenceIds,
      });
    }

    const evidenceOnlyProspects = (run.evidences ?? [])
      .filter((evidence) => evidence.canFeedSignals && isPublicUrl(evidence.sourceUrl) && !evidence.accountCandidateId)
      .slice(0, 4)
      .flatMap((evidence): TargetCustomerCandidate[] => {
        const publicTrigger = truncateText(`${evidence.title}: ${evidence.capturedText}`, 170);
        const productType = inferProductType(publicTrigger);
        const name = truncateText(evidence.title.replace(/\s*(GitHub|Product Hunt|README|launch page).*$/i, ""), 42);

        if (!isUsableProspectName(name)) {
          return [];
        }

        return [
          {
            id: `${run.id}_${evidence.id}_prospect`,
            name,
            publicLink: evidence.sourceUrl,
            productType,
            publicTrigger,
            whyTheyFit: buildWhyTheyFit(run, evidence.title),
            suggestedOffer: buildSuggestedOffer(productType, publicTrigger),
            confidence: "medium",
            evidenceBoundary: "inference",
            sourceKind: "inference",
            sourceRunId: run.id,
            sourceEvidenceIds: [evidence.id],
          },
        ];
      });

    prospects.push(...evidenceOnlyProspects);
  }

  return uniqueBy(prospects, (prospect) => prospect.publicLink).slice(0, 50);
}

function buildFirstLines(candidates: TargetCustomerCandidate[]): PersonalizedFirstLine[] {
  const templates = [
    (candidate: TargetCustomerCandidate, trigger: string, source: string) =>
      `${candidate.name}: "${trigger}" stood out on ${source}. Is first-buyer focus the blocker?`,
    (candidate: TargetCustomerCandidate, trigger: string) =>
      `${candidate.name}: "${trigger}" is the public hook. Are you testing one buyer segment yet?`,
    (candidate: TargetCustomerCandidate, trigger: string, source: string) =>
      `${source} shows "${trigger}" for ${candidate.name}. One sharper buyer angle may be enough.`,
    (candidate: TargetCustomerCandidate, trigger: string) =>
      `${candidate.name}: "${trigger}" feels stronger than more launch copy. Worth testing as the first angle?`,
  ];

  return candidates.slice(0, 30).map((candidate, index) => {
    const source = getHostLabel(candidate.publicLink);
    const trigger = truncateText(
      candidate.publicTrigger
        .replace(/^[^:：]{0,48}[:：]\s*/, "")
        .replace(/^Sample only:\s*/i, ""),
      42,
    );
    const message = truncateText(templates[index % templates.length](candidate, trigger, source), 120);

    return {
      prospectName: candidate.name,
      publicLink: candidate.publicLink,
      message,
      sourceEvidenceIds: candidate.sourceEvidenceIds,
    };
  });
}

function getFirstLineTemplateRisk(firstLines: PersonalizedFirstLine[]): FirstLineTemplateRisk {
  if (firstLines.length === 0) {
    return "no_data" satisfies FirstLineTemplateRisk;
  }

  const longLineCount = firstLines.filter((line) => line.message.length > 120).length;
  const uniquePrefixes = new Set(firstLines.map((line) => line.message.slice(0, 16))).size;

  if (longLineCount > 0 || uniquePrefixes <= 1) {
    return "high" satisfies FirstLineTemplateRisk;
  }

  if (uniquePrefixes < Math.ceil(firstLines.length / 2)) {
    return "medium" satisfies FirstLineTemplateRisk;
  }

  return "low" satisfies FirstLineTemplateRisk;
}

function buildProductTruth(project: FirstSliceProject) {
  const claims = Array.isArray(project.claims) ? project.claims : [];
  const topClaims = claims
    .filter((claim) => claim.statement?.trim().length > 0)
    .slice(0, 4)
    .map((claim) => `${claim.statement}（证据：${claim.sourceSummary || claim.evidenceIds?.join(" / ") || "source material"}）`);

  return [
    `${project.name} 的固定链路是 product materials -> truth model -> compile -> review -> export。`,
    `当前固定对象从 ${project.fixedObject} 扩展测试为 First Customer Sales Pack，但仍沿用材料、证据、审核、导出链路。`,
    ...topClaims,
  ];
}

function buildMarketTruth(runs: ResearchRunLike[], project: FirstSliceProject) {
  const conclusions = runs.flatMap((run) => run.opportunityMap?.evidenceBackedConclusions ?? []);
  const topNeeds = runs.flatMap((run) => run.opportunityMap?.topNeeds ?? []);
  const evidenceLimits = runs.flatMap((run) => run.humanReadableBrief?.evidenceLimits ?? []);

  return {
    productTruth: buildProductTruth(project),
    publicSignalTruth:
      conclusions.length > 0 || topNeeds.length > 0
        ? uniqueBy([...conclusions, ...topNeeds], (item) => item).slice(0, 6)
        : [
            "还没有项目级公开研究结果，不能声称已经发现真实客户。",
            "请先运行公开信号研究或导入公开 URL，再生成真实客户列表。",
          ],
    evidenceLimits:
      evidenceLimits.length > 0
        ? uniqueBy(evidenceLimits, (item) => item).slice(0, 5)
        : [
            "公开链接只能证明公开表面和公开需求信号，不能证明购买意向。",
            "无公开研究结果时，样例 fallback 不得冒充真实客户发现。",
            "MVP 不使用私域数据、付费 enrichment 或自动触达。",
          ],
  };
}

function buildExternalOfferPage(project: FirstSliceProject) {
  const title = "Find Your First Real SaaS Customers From Public Web Signals";
  const markdown = [
    `# ${title}`,
    "",
    "For China-built AI/SaaS teams going global: we scan public launch posts, product pages, communities, competitor pages, and founder-visible signals to build a sales-ready First Customer Sales Pack.",
    "",
    "## Who This Is For",
    "",
    "You already have a product, website, README, screenshots, demo, or public launch surface. The problem is not writing one more post. The problem is knowing who to approach first, why they might care, what to say, and what offer to send.",
    "",
    "## What You Get",
    "",
    "- Public demand signals with evidence links",
    "- Evidence-backed prospect candidates",
    "- ICP and buying-trigger diagnosis",
    "- The strongest sales angle to test first",
    "- Personalized first-line messages",
    "- A one-page external offer",
    "- Objection replies for common founder conversations",
    "- A 7-day manual sales sprint",
    "",
    "## Boundary",
    "",
    "We only use public webpages. No CRM, private email, private docs, Slack, private communities, paid databases, or automated mass outreach.",
    "",
    "## Example Input",
    "",
    `${project.name}: ${project.tagline}`,
    "",
    "## CTA",
    "",
    "Send one public product page and I will return a free diagnostic: three public GTM problems and one sharper first sales angle.",
  ].join("\n");

  return {
    title,
    markdown,
  };
}

function buildPackages(): PackageTier[] {
  return [
    {
      name: "Free Diagnostic",
      priceHypothesis: "free",
      bestFor: "A founder deciding whether the public-web sales-pack approach is useful.",
      deliverables: [
        "Inspect one public product page or launch post",
        "Return 3 public GTM problems",
        "Return one better first sales angle",
      ],
    },
    {
      name: "Starter",
      priceHypothesis: "499-999 RMB test price",
      bestFor: "A small team that wants to manually contact the first prospects this week.",
      deliverables: [
        "Project-specific public prospect list",
        "Short personalized first lines",
        "One external offer page",
        "Objection replies and a 7-day sprint",
      ],
    },
    {
      name: "Standard",
      priceHypothesis: "1999-4999 RMB test price",
      bestFor: "A founder preparing a launch, Product Hunt run, or global sales test.",
      deliverables: [
        "Full public demand signal scan",
        "50 prospects and ICP ranking when enough evidence exists",
        "30 personalized first lines",
        "External offer page, follow-up scripts, objections, and weekly review plan",
      ],
    },
  ];
}

function buildObjectionReplies(): ObjectionReply[] {
  return [
    {
      objection: "I can do this with AI myself.",
      reply:
        "Yes, and you should use AI. The gap is not whether AI can write text. The gap is whether you can repeatedly turn public market signals into a prioritized customer list, evidence-backed angle, and sendable sales material without spending days guessing.",
    },
    {
      objection: "We do not need marketing content now.",
      reply:
        "This is not a marketing-content package. It is a first-sales package: who to approach, why them, what to say first, what offer to send, and how to respond.",
    },
    {
      objection: "Not now.",
      reply:
        "Makes sense. If useful, I can still send a free one-page diagnosis: one public signal I noticed, one positioning risk, and one first sales angle I would test.",
    },
    {
      objection: "How much is it?",
      reply:
        "The free diagnostic is free. Starter is a small paid test for a public-evidence prospect list, short first lines, one offer page, and objection replies. Standard expands the public scan, prospect ranking, follow-ups, and weekly review loop.",
    },
    {
      objection: "What exactly do you deliver?",
      reply:
        "You get a structured First Customer Sales Pack: sales thesis, demand signals with links, ICP and buying triggers, prospect list, personalized first lines, one-page offer, pricing ladder, objection replies, and a 7-day manual sprint.",
    },
  ];
}

function buildSevenDaySprint(): SevenDaySprintStep[] {
  return [
    {
      day: 1,
      action: "Pick the highest-confidence evidence-backed prospects and send 5 manual messages only.",
      sendCount: 5,
      record: "Prospect, public evidence link, angle used, message sent, reply status.",
      reviewRule: "Do not automate. Rewrite if the first line could fit any company.",
    },
    {
      day: 2,
      action: "Send 5 more messages with a different public trigger.",
      sendCount: 5,
      record: "Which trigger was used and whether the prospect replied, clicked, or ignored.",
      reviewRule: "Keep the message under one idea: public signal plus diagnostic offer.",
    },
    {
      day: 3,
      action: "Publish one public post showing an anonymized before/after GTM diagnosis.",
      sendCount: 0,
      record: "Post URL, comments, saves, inbound replies, and repeated objections.",
      reviewRule: "The post must show evidence boundaries, not claim private data access.",
    },
    {
      day: 4,
      action: "Follow up with the first 10 prospects using one useful observation, not a bump.",
      sendCount: 10,
      record: "Follow-up line, new observation, and reply result.",
      reviewRule: "If there is no new observation, do not follow up.",
    },
    {
      day: 5,
      action: "Offer 3 free diagnostics to the highest-fit prospects.",
      sendCount: 3,
      record: "Diagnostic accepted/rejected, stated reason, and requested deliverable.",
      reviewRule: "Only offer diagnostics where public evidence is strong enough.",
    },
    {
      day: 6,
      action: "Convert the best diagnostic into a paid Starter Pack offer.",
      sendCount: 1,
      record: "Price hypothesis, scope, objection, and next step.",
      reviewRule: "Do not discount before the buyer confirms the problem.",
    },
    {
      day: 7,
      action: "Review reply rate, diagnostic acceptance, paid interest, and strongest objection.",
      sendCount: 0,
      record: "Reply rate, acceptance rate, paid-interest count, best segment, worst segment.",
      reviewRule: "Feed the result back into the next pack before sending more messages.",
    },
  ];
}

function buildSourceCoverage(runs: ResearchRunLike[]) {
  const feedableEvidenceCount = runs.reduce(
    (count, run) => count + (run.evidences ?? []).filter((evidence) => evidence.canFeedSignals && isPublicUrl(evidence.sourceUrl)).length,
    0,
  );
  const accountCandidateCount = runs.reduce(
    (count, run) => count + (run.accountCandidates ?? []).filter((candidate) => candidate.reviewStatus !== "rejected" && isPublicUrl(candidate.url)).length,
    0,
  );
  const needSignalCount = runs.reduce((count, run) => count + (run.needSignals ?? []).length, 0);
  const commentSignalCount = runs.reduce((count, run) => count + (run.commentDemandSignals ?? []).length, 0);
  const opportunityCount = runs.reduce(
    (count, run) =>
      count +
      (run.opportunityMap?.commercialOpportunityHypotheses ?? []).length +
      (run.commentFocusRadar?.opportunityPriorities ?? []).length,
    0,
  );

  return {
    runCount: runs.length,
    feedableEvidenceCount,
    accountCandidateCount,
    needSignalCount,
    commentSignalCount,
    opportunityCount,
    summary:
      runs.length === 0
        ? "No public-signal research run found."
        : `${runs.length} public research run(s), ${feedableEvidenceCount} feedable evidence item(s), ${accountCandidateCount} public account candidate(s).`,
  };
}

function buildReview(
  dataSourceStatus: SalesPackDataSourceStatus,
  runs: ResearchRunLike[],
  signals: PublicDemandSignal[],
  prospects: TargetCustomerCandidate[],
  firstLines: PersonalizedFirstLine[],
) {
  const sourceCoverage = buildSourceCoverage(runs);
  const evidenceBackedProspects = prospects.filter((prospect) => prospect.evidenceBoundary === "evidence").length;
  const inferenceProspects = prospects.filter((prospect) => prospect.evidenceBoundary === "inference").length;
  const coverageRatio = prospects.length > 0 ? evidenceBackedProspects / prospects.length : 0;

  return {
    publicOnly: true,
    noAutomatedOutreach: true,
    notGenericCopywriting: true,
    dataSourceStatus,
    evidenceSignalCount: signals.filter((signal) => signal.evidenceType === "evidence").length,
    inferenceSignalCount: signals.filter((signal) => signal.evidenceType === "inference").length,
    sampleFallbackProspectCount: sampleProspects.length,
    prospectCount: prospects.length,
    firstLineCount: firstLines.length,
    sourceCoverage,
    prospectEvidenceCoverage: {
      evidenceBackedProspects,
      inferenceProspects,
      sampleFallbackProspects: sampleProspects.length,
      coverageRatio,
      summary:
        prospects.length === 0
          ? "No real prospect is compiled yet; sample fallback is separate and not counted as discovery."
          : `${evidenceBackedProspects}/${prospects.length} prospects have direct evidence-backed status; ${inferenceProspects} need manual validation.`,
    },
    firstLineTemplateRisk: getFirstLineTemplateRisk(firstLines),
  };
}

function buildDataSourceStatus(runs: ResearchRunLike[], signals: PublicDemandSignal[], prospects: TargetCustomerCandidate[]) {
  if (runs.length === 0 || signals.length === 0 || prospects.length === 0) {
    return "needs_public_research" satisfies SalesPackDataSourceStatus;
  }

  const evidenceBackedProspects = prospects.filter(
    (prospect) => prospect.evidenceBoundary === "evidence",
  ).length;

  if (signals.length >= 3 && prospects.length >= 5 && evidenceBackedProspects >= 2) {
    return "public_research" satisfies SalesPackDataSourceStatus;
  }

  return "partial_public_research" satisfies SalesPackDataSourceStatus;
}

export function buildFirstCustomerSalesPack(project: FirstSliceProject): FirstCustomerSalesPack {
  const runs = normalizeRuns(project);
  const researchDemandSignalScan = buildDemandSignalsFromResearch(runs);
  const researchTargetCustomerList = buildProspectsFromResearch(runs);
  const dataSourceStatus = buildDataSourceStatus(runs, researchDemandSignalScan, researchTargetCustomerList);
  const publicDemandSignalScan = researchDemandSignalScan;
  const targetCustomerList =
    dataSourceStatus === "needs_public_research" ? [] : researchTargetCustomerList;
  const personalizedFirstLines =
    dataSourceStatus === "needs_public_research" ? [] : buildFirstLines(targetCustomerList);
  const review = buildReview(dataSourceStatus, runs, publicDemandSignalScan, targetCustomerList, personalizedFirstLines);

  return {
    generatedAt: new Date().toISOString(),
    projectId: project.id,
    projectName: project.name,
    fixedObject: "First Customer Sales Pack",
    dataSourceStatus,
    dataSourceSummary:
      dataSourceStatus === "public_research"
        ? review.sourceCoverage.summary
        : dataSourceStatus === "partial_public_research"
          ? `公开研究已有方向，但未达到 ready 阈值：需要至少 3 条信号、5 个真实客户、2 个 evidence-backed 客户。当前 ${publicDemandSignalScan.length} 条信号、${targetCustomerList.length} 个客户、${review.prospectEvidenceCoverage.evidenceBackedProspects} 个 evidence-backed 客户。`
          : "Evidence insufficient / needs_public_research: 当前没有足够公开研究结果生成真实客户列表。",
    nextRequiredAction:
      dataSourceStatus === "public_research"
        ? "人工复核高优先级客户并发送短开场白。"
        : dataSourceStatus === "partial_public_research"
          ? "继续补充公开证据，直到达到 ready 阈值后再作为可对外销售包使用。"
          : "Needs public research: 先进入公开线索研究页，导入公开产品页、GitHub、Product Hunt、V2EX 或社区 URL。",
    scopeBoundary: [
      "Use public webpages only.",
      "Do not use CRM, email inboxes, calendars, Slack, private docs, private sheets, or paid enrichment.",
      "Do not automate mass outreach or private messages.",
      "Do not turn this into a generic AI copywriting tool.",
      "Keep product materials -> truth model -> compile -> review -> export -> feedback.",
    ],
    productSalesThesis: {
      oneLiner:
        "For China-built AI/SaaS teams trying to get their first global users, this tool turns product materials and public web signals into a sales-ready First Customer Sales Pack.",
      targetCustomer:
        "China-built AI/SaaS/indie products with public product pages, GitHub repos, README files, screenshots, demos, or launch posts.",
      buyerPain:
        "The buyer already has a product and materials, but cannot tell who will buy, what angle to lead with, or how to start the first serious sales conversations.",
      paidOutcome:
        "A founder-ready first sales motion: public demand signals, evidence-backed target list, short personalized openers, one external offer page, objection replies, and a 7-day manual sprint.",
      evidenceBoundary: "inference",
    },
    publicDemandSignalScan,
    marketTruthModel: buildMarketTruth(runs, project),
    icpAndBuyingTrigger: {
      tiers: [
        {
          tier: "ICP Tier 1",
          description:
            "China-built AI/SaaS/indie tools with an English website, GitHub/Product Hunt/public launch surface, visible demo/screenshots, and no obvious first sales motion.",
          whyNow:
            "They have enough public proof to sell, but the first buyer segment and first message are not yet obvious.",
        },
        {
          tier: "ICP Tier 2",
          description:
            "Chinese indie developers preparing Product Hunt, V2EX, Reddit, X, LinkedIn, GitHub, or niche-directory launches.",
          whyNow:
            "Launch preparation forces them to decide tagline, story, screenshots, offer, and follow-up quickly.",
        },
        {
          tier: "ICP Tier 3",
          description:
            "Small product studios selling launch, landing page, template, AI SaaS, or video demo services to other founders.",
          whyNow:
            "They can reuse the pack as a service layer for their own clients.",
        },
      ],
      buyingTriggers: [
        "Just launched or is preparing a public launch.",
        "Has English/product docs but broad or unclear positioning.",
        "Has screenshots/demo but no single CTA.",
        "Has a paid plan but unclear first buyer segment.",
        "Publicly asks for feedback or distribution advice.",
        "Already uses comparison pages or competitor anchors.",
        "Has community traction but not a clear outbound sales motion.",
      ],
      disqualifiers: [
        "No public product link or product surface.",
        "Only an idea with no demo, README, screenshot, or website.",
        "Needs automated outbound, CRM enrichment, or private data mining.",
        "Only wants generic social copy with no fixed output object.",
      ],
    },
    targetCustomerList,
    personalizedFirstLines,
    sampleFallback: {
      note:
        "These examples are demo/sample fallback only. They are never counted as real discovered prospects for the current project.",
      demandSignals: sampleDemandSignals,
      prospects: sampleProspects,
    },
    externalOfferPage: buildExternalOfferPage(project),
    packageAndPricingLadder: buildPackages(),
    objectionReplies: buildObjectionReplies(),
    nextSevenDaySalesSprint: buildSevenDaySprint(),
    review,
  };
}

function markdownList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function buildMarkdown(pack: FirstCustomerSalesPack) {
  const targetCustomerRows =
    pack.targetCustomerList.length > 0
      ? pack.targetCustomerList.map(
          (prospect, index) =>
            `| ${index + 1} | ${prospect.name} | ${prospect.publicLink} | ${prospect.productType} | ${prospect.publicTrigger} | ${prospect.whyTheyFit} | ${prospect.suggestedOffer} | ${prospect.confidence} | ${prospect.evidenceBoundary} | ${prospect.sourceEvidenceIds.join(" / ")} |`,
        )
      : ["| - | No evidence-backed prospects yet | - | - | Run public signal research first | - | - | - | - | - |"];
  const demandSignalRows =
    pack.publicDemandSignalScan.length > 0
      ? pack.publicDemandSignalScan.map(
          (signal, index) =>
            `| ${index + 1} | ${signal.source} | ${signal.sourceUrl} | ${signal.signalType} | ${signal.publicEvidence} | ${signal.whyItMatters} | ${signal.evidenceType} | ${signal.sourceEvidenceIds.join(" / ")} |`,
        )
      : ["| - | No public research result yet | - | - | Run public signal research or import public URLs first | - | - | - |"];
  const firstLines =
    pack.personalizedFirstLines.length > 0
      ? pack.personalizedFirstLines.map(
          (line, index) => `${index + 1}. **${line.prospectName}** - ${line.message}`,
        )
      : ["No personalized first lines yet. Run public signal research first."];

  return [
    `# ${pack.projectName} - First Customer Sales Pack`,
    "",
    `Generated: ${pack.generatedAt}`,
    `Data source status: ${pack.dataSourceStatus}`,
    `Data source summary: ${pack.dataSourceSummary}`,
    `Next required action: ${pack.nextRequiredAction}`,
    "",
    "## Scope Boundary",
    markdownList(pack.scopeBoundary),
    "",
    "## Product Sales Thesis",
    `- One-liner: ${pack.productSalesThesis.oneLiner}`,
    `- Target customer: ${pack.productSalesThesis.targetCustomer}`,
    `- Buyer pain: ${pack.productSalesThesis.buyerPain}`,
    `- Paid outcome: ${pack.productSalesThesis.paidOutcome}`,
    `- Evidence boundary: ${pack.productSalesThesis.evidenceBoundary}`,
    "",
    "## Public Demand Signal Scan",
    "| # | Source | Link | Signal | Evidence | Why It Matters | Boundary | Evidence IDs |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...demandSignalRows,
    "",
    "## ICP And Buying Trigger",
    ...pack.icpAndBuyingTrigger.tiers.flatMap((tier) => [
      `### ${tier.tier}`,
      tier.description,
      "",
      `Why now: ${tier.whyNow}`,
      "",
    ]),
    "### Buying Triggers",
    markdownList(pack.icpAndBuyingTrigger.buyingTriggers),
    "",
    "### Disqualifiers",
    markdownList(pack.icpAndBuyingTrigger.disqualifiers),
    "",
    "## Target Customer List",
    "| # | Prospect | Link | Product Type | Public Trigger | Why They Fit | Suggested Offer | Confidence | Boundary | Evidence IDs |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...targetCustomerRows,
    "",
    "## Personalized First Lines",
    ...firstLines,
    "",
    "## External Offer Page",
    pack.externalOfferPage.markdown,
    "",
    "## Package And Pricing Ladder",
    ...pack.packageAndPricingLadder.flatMap((tier) => [
      `### ${tier.name}`,
      `Price hypothesis: ${tier.priceHypothesis}`,
      "",
      `Best for: ${tier.bestFor}`,
      "",
      markdownList(tier.deliverables),
      "",
    ]),
    "## Objection Replies",
    ...pack.objectionReplies.flatMap((reply) => [
      `### ${reply.objection}`,
      reply.reply,
      "",
    ]),
    "## Next 7-Day Sales Sprint",
    "| Day | Action | Manual Sends | Record | Review Rule |",
    "| --- | --- | --- | --- | --- |",
    ...pack.nextSevenDaySalesSprint.map(
      (step) =>
        `| ${step.day} | ${step.action} | ${step.sendCount} | ${step.record} | ${step.reviewRule} |`,
    ),
    "",
    "## Evidence vs Inference",
    `- Evidence-backed signals: ${pack.review.evidenceSignalCount}`,
    `- Inference signals: ${pack.review.inferenceSignalCount}`,
    `- Evidence-backed prospects: ${pack.review.prospectEvidenceCoverage.evidenceBackedProspects}`,
    `- Inference prospects: ${pack.review.prospectEvidenceCoverage.inferenceProspects}`,
    `- Sample fallback prospects: ${pack.review.sampleFallbackProspectCount}`,
    `- Source coverage: ${pack.review.sourceCoverage.summary}`,
    `- Prospect evidence coverage: ${pack.review.prospectEvidenceCoverage.summary}`,
    `- First-line template risk: ${pack.review.firstLineTemplateRisk}`,
    "- Public-only: yes",
    "- Automated outreach: no",
    "",
    "## Sample Fallback",
    pack.sampleFallback.note,
    "",
    "| Sample | Link | Trigger |",
    "| --- | --- | --- |",
    ...pack.sampleFallback.prospects.map(
      (prospect) => `| ${prospect.name} | ${prospect.publicLink} | ${prospect.publicTrigger} |`,
    ),
  ].join("\n");
}

export function exportFirstCustomerSalesPackArtifact(
  project: FirstSliceProject,
  format: FirstCustomerSalesPackExportFormat,
) {
  const pack = buildFirstCustomerSalesPack(project);

  if (format === "markdown") {
    return {
      fileName: `${project.id}-first-customer-sales-pack.md`,
      mimeType: "text/markdown",
      content: buildMarkdown(pack),
    };
  }

  return {
    fileName: `${project.id}-first-customer-sales-pack.json`,
    mimeType: "application/json",
    content: JSON.stringify(pack, null, 2),
  };
}
