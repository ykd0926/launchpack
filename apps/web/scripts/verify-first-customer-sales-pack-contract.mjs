import {
  buildFirstCustomerSalesPack,
  exportFirstCustomerSalesPackArtifact,
} from "../src/lib/first-customer-sales-pack.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function baseProject(overrides = {}) {
  return {
    id: "ai",
    name: "AI 冷启动分发资产编译器",
    tagline: "把产品材料和公开网页证据编译成 First Customer Sales Pack。",
    fixedObject: "冷启动分发资产包",
    claims: [
      {
        statement: "系统沿用 product materials -> truth model -> compile -> review -> export 链路",
        sourceSummary: "AGENTS.md / README.md / PRD",
        evidenceIds: ["ev_1"],
      },
      {
        statement: "系统可以把公开网页信号整理成 First Customer Sales Pack",
        sourceSummary: "First Customer Sales Pack implementation plan",
        evidenceIds: ["ev_2"],
      },
    ],
    personalSignalResearchRuns: [],
    ...overrides,
  };
}

function fixtureResearchRun() {
  return {
    id: "run_public_fixture",
    projectId: "ai",
    target: {
      displayName: "AI 冷启动分发资产编译器",
      knownAliases: ["First Customer Sales Pack Compiler"],
      roleLabels: ["AI/SaaS founder"],
      companyNames: ["AI 冷启动分发资产编译器"],
      researchObjective: "Find China-built AI/SaaS teams with public launch and GTM pain signals.",
    },
    accountCandidates: [
      {
        id: "acct_flowpilot",
        platform: "github",
        handle: "FlowPilot",
        url: "https://github.com/flowpilot-ai/flowpilot",
        confidence: "high",
        reviewStatus: "confirmed",
        matchReasons: [
          "GitHub README says FlowPilot turns user feedback into roadmap and release notes.",
          "Public repo has launch-ready product surface but no obvious first-customer sales page.",
        ],
        sourceIds: ["ev_flowpilot_github"],
      },
      {
        id: "acct_shipcn",
        platform: "product_hunt",
        handle: "ShipCN AI",
        url: "https://www.producthunt.com/products/shipcn-ai",
        confidence: "medium",
        reviewStatus: "needs_review",
        matchReasons: [
          "Product Hunt page asks for feedback from indie SaaS makers preparing global launch.",
        ],
        sourceIds: ["ev_shipcn_producthunt"],
      },
      {
        id: "acct_rejected",
        platform: "github",
        handle: "Rejected CRM Bot",
        url: "https://github.com/rejected/crm-bot",
        confidence: "low",
        reviewStatus: "rejected",
        matchReasons: ["Rejected account should not become a prospect."],
        sourceIds: ["ev_rejected"],
      },
    ],
    evidences: [
      {
        id: "ev_flowpilot_github",
        platform: "github",
        sourceUrl: "https://github.com/flowpilot-ai/flowpilot",
        title: "FlowPilot GitHub README",
        capturedText:
          "FlowPilot turns user feedback into roadmap, release notes, and public launch changelogs for SaaS founders.",
        collectionMode: "public_read",
        accountCandidateId: "acct_flowpilot",
        userSupplied: false,
        canFeedSignals: true,
      },
      {
        id: "ev_shipcn_producthunt",
        platform: "product_hunt",
        sourceUrl: "https://www.producthunt.com/products/shipcn-ai",
        title: "ShipCN AI Product Hunt launch page",
        capturedText:
          "ShipCN AI helps Chinese indie makers prepare English launch pages and asks for launch feedback.",
        collectionMode: "public_read",
        accountCandidateId: "acct_shipcn",
        userSupplied: false,
        canFeedSignals: true,
      },
      {
        id: "ev_rejected",
        platform: "github",
        sourceUrl: "https://github.com/rejected/crm-bot",
        title: "Rejected CRM Bot",
        capturedText: "This should be ignored because the account review rejected it.",
        collectionMode: "public_read",
        accountCandidateId: "acct_rejected",
        userSupplied: false,
        canFeedSignals: false,
      },
    ],
    publicCommentEvidences: [
      {
        id: "comment_ev_flowpilot",
        platform: "v2ex",
        sourceUrl: "https://www.v2ex.com/t/1181001",
        contextTitle: "独立开发者讨论海外启动",
        excerpt: "产品页面有了，但不知道先找谁聊，也不知道第一句话怎么写。",
        collectionMode: "public_read",
        signalTypes: ["pain_signal", "intent_signal"],
        sourceEvidenceId: "ev_flowpilot_github",
        canFeedSignals: true,
        likeCount: 12,
        subCommentCount: 4,
      },
    ],
    commentFocusRadar: {
      opportunityPriorities: [
        {
          id: "opp_public_sales_pack",
          title: "Public launch materials need first-customer sales motion",
          stage: "validate_now",
          opportunityScore: 91,
          commercialRelevance: "high",
          evidenceIds: ["ev_flowpilot_github"],
          representativeCommentEvidenceIds: ["comment_ev_flowpilot"],
          whyNow: "Founders already have product pages but need a concrete first-customer list.",
          nextValidationSteps: ["Offer a public-web diagnostic to two confirmed prospects."],
          expectedPayoff: "Turn launch proof into paid sales-pack discovery.",
          riskNotes: ["Do not imply confirmed buying intent before manual contact."],
        },
      ],
      opportunityValidationTaskPackage: { tasks: [] },
      topComments: [],
    },
    needSignals: [
      {
        id: "need_launch_to_sales",
        signalType: "pain_signal",
        summary:
          "Public evidence shows founders with launch materials still struggle to identify the first buyer segment.",
        confidence: "high",
        evidenceIds: ["ev_flowpilot_github", "ev_shipcn_producthunt"],
        suggestedUse: "Use this as the lead signal for ICP and first-line generation.",
      },
      {
        id: "need_first_message",
        signalType: "intent_signal",
        summary: "A public V2EX discussion explicitly asks how to start the first serious sales conversation.",
        confidence: "medium",
        evidenceIds: ["ev_flowpilot_github"],
        suggestedUse: "Generate shorter manual first lines tied to public triggers.",
      },
    ],
    commentDemandSignals: [
      {
        id: "comment_need_first_line",
        signalType: "pain_signal",
        summary: "Comment evidence says the blocker is not content volume but who to contact first.",
        confidence: "high",
        commentEvidenceIds: ["comment_ev_flowpilot"],
        evidenceIds: ["ev_flowpilot_github"],
        suggestedUse: "Use in offer page and objection replies.",
      },
    ],
    opportunityMap: {
      topNeeds: ["Founders need first-customer discovery from public launch signals."],
      repeatedPainPatterns: ["Has product page but unclear buyer segment."],
      mentionedTools: ["GitHub", "Product Hunt", "V2EX"],
      activeTopics: ["public launch", "first customer sales"],
      recentTimingSignals: ["Product Hunt launch feedback"],
      contentAngles: ["from launch assets to sales motion"],
      evidenceCoverage: ["github: confirmed public evidence", "product_hunt: confirmed public evidence"],
      evidenceBackedConclusions: [
        "Two public product surfaces show launch/GTM pain that can feed a sales pack.",
      ],
      commercialOpportunityHypotheses: [
        {
          id: "biz_opp_sales_pack",
          opportunityType: "workflow_tooling",
          title: "First Customer Sales Pack for launch-ready AI/SaaS teams",
          summary: "Turn product pages, comments, and public repos into manual sales motion.",
          targetNeed: "Identify first customer segment and first message.",
          confidence: "high",
          evidenceIds: ["ev_flowpilot_github", "ev_shipcn_producthunt"],
          recommendedNextStep: "Manually contact the two confirmed public prospects.",
          openQuestions: ["Which segment replies first?"],
        },
      ],
      openQuestions: ["Need manual reply data before claiming buying intent."],
    },
    safetyReport: { entries: [], blockedSources: [], manualReviewSources: [], notes: [] },
    humanReadableBrief: {
      generatedAt: "2026-06-18T00:00:00.000Z",
      title: "Public research fixture",
      decision: "promising",
      decisionLabel: "Promising",
      evidenceQuality: "medium",
      evidenceQualityLabel: "Medium public evidence",
      executiveSummary: "Public evidence is sufficient for a small first-customer sales pack.",
      sourceCoverageSummary: "2 feedable public sources, 1 public comment sample.",
      topTakeaways: ["First-customer motion is the core blocker."],
      opportunityCards: [],
      nextBestActions: [],
      evidenceLimits: ["No private buying intent is known."],
      safetySummary: ["Public web only."],
      openQuestions: [],
    },
    discoveredSources: [],
    searchTasks: [],
    commentCollectionTasks: [],
    publicCommentAutoFetch: { attempts: [], sampledComments: [], status: "sampled" },
    publicTrajectoryFetch: { attempts: [], items: [], totalItems: 0 },
    publicSignalCoverage: {
      trajectory: { attemptedSources: 0, sampledItems: 0, manualReviewSourceUrls: [], recommendedNextActions: [] },
      comments: { attemptedSources: 0, sampledItems: 1, manualReviewSourceUrls: [], recommendedNextActions: [] },
      overallStatus: "partial",
      recommendedNextActions: [],
    },
    personTrajectoryGraph: { candidates: [], expansionQueries: [], completionReport: { status: "partial" } },
    chinaLast30Days: { plan: { platformPlans: [] }, clusters: [], summary: "", evidenceLimits: [] },
    createdAt: "2026-06-18T00:00:00.000Z",
    status: "completed",
  };
}

function candidateOnlyResearchRun() {
  const run = fixtureResearchRun();

  return {
    ...run,
    id: "run_candidate_only_fixture",
    needSignals: [],
    commentDemandSignals: [],
    commentFocusRadar: {
      ...run.commentFocusRadar,
      opportunityPriorities: [],
    },
    opportunityMap: {
      ...run.opportunityMap,
      topNeeds: [],
      evidenceBackedConclusions: [],
      commercialOpportunityHypotheses: [],
    },
    humanReadableBrief: {
      ...run.humanReadableBrief,
      sourceCoverageSummary:
        "Candidate pages were found, but no demand signal scan has been compiled yet.",
      topTakeaways: [],
      evidenceLimits: ["Demand signals are missing."],
    },
  };
}

function readyResearchRun() {
  const run = fixtureResearchRun();
  const extraCandidates = [
    {
      id: "acct_heyform",
      platform: "github",
      handle: "HeyForm",
      url: "https://github.com/heyform/heyform",
      confidence: "high",
      reviewStatus: "confirmed",
      matchReasons: [
        "Open-source form builder with a public GitHub surface and self-hosted positioning.",
        "Its public materials are clear enough to test a sharper first-customer segment.",
      ],
      sourceIds: ["ev_heyform_github"],
    },
    {
      id: "acct_refly",
      platform: "github",
      handle: "Refly",
      url: "https://github.com/refly-ai/refly",
      confidence: "medium",
      reviewStatus: "needs_review",
      matchReasons: [
        "Public AI workspace repo shows product proof but the first buyer angle still needs narrowing.",
      ],
      sourceIds: ["ev_refly_github"],
    },
    {
      id: "acct_fastgpt",
      platform: "github",
      handle: "FastGPT",
      url: "https://github.com/labring/FastGPT",
      confidence: "high",
      reviewStatus: "confirmed",
      matchReasons: [
        "Public AI knowledge-base product with docs and GitHub traction, suitable for a sales-pack angle test.",
      ],
      sourceIds: ["ev_fastgpt_github"],
    },
    {
      id: "acct_affine",
      platform: "github",
      handle: "AFFiNE",
      url: "https://github.com/toeverything/AFFiNE",
      confidence: "medium",
      reviewStatus: "needs_review",
      matchReasons: [
        "Public workspace product needs differentiated positioning against Notion/Miro-style competitors.",
      ],
      sourceIds: ["ev_affine_github"],
    },
    {
      id: "acct_generic_public_page",
      platform: "github",
      handle: "用户提供的公开链接 1",
      url: "https://github.com/example/generic",
      confidence: "high",
      reviewStatus: "confirmed",
      matchReasons: ["This generic placeholder name must be filtered out."],
      sourceIds: ["ev_generic_public_page"],
    },
    {
      id: "acct_unknown",
      platform: "github",
      handle: "unknown",
      url: "https://github.com/example/unknown",
      confidence: "high",
      reviewStatus: "confirmed",
      matchReasons: ["Unknown placeholder must be filtered out."],
      sourceIds: ["ev_unknown"],
    },
    {
      id: "acct_url_title",
      platform: "web",
      handle: "baidu.com https://baike.baidu.com › item",
      url: "https://github.com/example/url-title",
      confidence: "high",
      reviewStatus: "confirmed",
      matchReasons: ["URL-shaped search result titles must be filtered out."],
      sourceIds: ["ev_url_title"],
    },
  ];
  const extraEvidences = [
    {
      id: "ev_heyform_github",
      platform: "github",
      sourceUrl: "https://github.com/heyform/heyform",
      title: "HeyForm GitHub README",
      capturedText:
        "HeyForm is an open-source form builder with public product proof, self-hosting positioning, and a clear need to explain who should switch from generic form tools.",
      collectionMode: "public_read",
      accountCandidateId: "acct_heyform",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_refly_github",
      platform: "github",
      sourceUrl: "https://github.com/refly-ai/refly",
      title: "Refly GitHub README",
      capturedText:
        "Refly presents an AI-native creation workspace; its public product page has proof but still needs a first-customer positioning angle.",
      collectionMode: "public_read",
      accountCandidateId: "acct_refly",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_fastgpt_github",
      platform: "github",
      sourceUrl: "https://github.com/labring/FastGPT",
      title: "FastGPT GitHub README",
      capturedText:
        "FastGPT is a public AI knowledge-base and workflow product with enough public material for a segment-specific outbound test.",
      collectionMode: "public_read",
      accountCandidateId: "acct_fastgpt",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_affine_github",
      platform: "github",
      sourceUrl: "https://github.com/toeverything/AFFiNE",
      title: "AFFiNE GitHub README",
      capturedText:
        "AFFiNE publicly positions itself as a knowledge/workspace product and needs clear buyer framing against established workspace tools.",
      collectionMode: "public_read",
      accountCandidateId: "acct_affine",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_generic_public_page",
      platform: "github",
      sourceUrl: "https://github.com/example/generic",
      title: "用户提供的公开链接 1",
      capturedText: "Generic placeholder evidence should never become a named prospect.",
      collectionMode: "public_read",
      accountCandidateId: "acct_generic_public_page",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_unknown",
      platform: "github",
      sourceUrl: "https://github.com/example/unknown",
      title: "unknown",
      capturedText: "Unknown placeholder evidence should never become a named prospect.",
      collectionMode: "public_read",
      accountCandidateId: "acct_unknown",
      userSupplied: false,
      canFeedSignals: true,
    },
    {
      id: "ev_url_title",
      platform: "web",
      sourceUrl: "https://github.com/example/url-title",
      title: "baidu.com https://baike.baidu.com › item",
      capturedText: "URL-shaped search result titles should never become named prospects.",
      collectionMode: "public_read",
      accountCandidateId: "acct_url_title",
      userSupplied: false,
      canFeedSignals: true,
    },
  ];

  return {
    ...run,
    id: "run_ready_fixture",
    accountCandidates: [...run.accountCandidates, ...extraCandidates],
    evidences: [...run.evidences, ...extraEvidences],
    needSignals: [
      ...run.needSignals,
      {
        id: "need_positioning_gap",
        signalType: "adoption_signal",
        summary:
          "Multiple public AI/SaaS repos have product proof, but their first buyer segment and offer framing are still not obvious from public materials.",
        confidence: "high",
        evidenceIds: ["ev_heyform_github", "ev_refly_github", "ev_fastgpt_github"],
        suggestedUse:
          "Use this to prioritize founders with public proof but unclear first-customer positioning.",
      },
    ],
    opportunityMap: {
      ...run.opportunityMap,
      topNeeds: [
        "Launch-ready AI/SaaS teams need first-customer discovery from public product proof.",
        "Public repos and launch pages need a sharper first buyer segment before manual outreach.",
      ],
      evidenceBackedConclusions: [
        "At least five public product surfaces show enough evidence to compile a ready First Customer Sales Pack.",
      ],
      commercialOpportunityHypotheses: [
        ...run.opportunityMap.commercialOpportunityHypotheses,
        {
          id: "biz_opp_public_repo_sales_pack",
          opportunityType: "workflow_tooling",
          title: "Public repo to first-customer sales pack",
          summary:
            "Open-source AI/SaaS products with visible proof need a short path from public materials to a target list and first-message angles.",
          targetNeed: "Narrow the first buyer segment and offer from public product evidence.",
          confidence: "high",
          evidenceIds: ["ev_heyform_github", "ev_refly_github", "ev_fastgpt_github", "ev_affine_github"],
          recommendedNextStep:
            "Manually send low-pressure diagnostics to the strongest five public prospects.",
          openQuestions: ["Which segment responds first: indie SaaS, AI agents, forms, or knowledge-base teams?"],
        },
      ],
    },
    humanReadableBrief: {
      ...run.humanReadableBrief,
      sourceCoverageSummary:
        "6 feedable public product sources and 1 public comment sample; enough for a ready sales-pack fixture.",
      topTakeaways: [
        "Public AI/SaaS product surfaces often show product proof before they show a first-customer sales motion.",
        "A ready sales pack needs at least five usable prospects and at least two direct evidence-backed prospects.",
      ],
    },
  };
}

const noResearchProject = baseProject();
const noResearchPack = buildFirstCustomerSalesPack(noResearchProject);

assert(noResearchPack.fixedObject === "First Customer Sales Pack", "pack should expose the fixed output object");
assert(noResearchPack.review.dataSourceStatus === "needs_public_research", "no-research pack should ask for public research first");
assert(
  noResearchPack.dataSourceSummary.toLowerCase().includes("evidence insufficient"),
  "no-research pack should explicitly report evidence insufficient",
);
assert(
  noResearchPack.nextRequiredAction.toLowerCase().includes("needs public research"),
  "no-research pack should explicitly route the user to public research",
);
assert(noResearchPack.targetCustomerList.length === 0, "no-research pack must not fake discovered prospects");
assert(noResearchPack.publicDemandSignalScan.length === 0, "no-research pack must not fake discovered demand signals");
assert(noResearchPack.personalizedFirstLines.length === 0, "no-research pack must not fake personalized first lines");
assert(noResearchPack.sampleFallback.prospects.length > 0, "sample fallback should remain available as sample only");
assert(
  noResearchPack.sampleFallback.prospects.every((prospect) => prospect.evidenceBoundary === "sample"),
  "sample fallback prospects must be marked as sample",
);
const staticFallbackNames = new Set(noResearchPack.sampleFallback.prospects.map((prospect) => prospect.name));
const staticFallbackLinks = new Set(noResearchPack.sampleFallback.prospects.map((prospect) => prospect.publicLink));
assert(
  !noResearchPack.targetCustomerList.some((prospect) => prospect.name === "Cherry Studio"),
  "static sample prospects must not be mixed into real targetCustomerList",
);

const candidateOnlyProject = baseProject({
  personalSignalResearchRuns: [candidateOnlyResearchRun()],
});
const candidateOnlyPack = buildFirstCustomerSalesPack(candidateOnlyProject);

assert(
  candidateOnlyPack.review.dataSourceStatus === "needs_public_research",
  "candidate-only research without a demand scan should remain evidence-insufficient",
);
assert(
  candidateOnlyPack.targetCustomerList.length === 0,
  "candidate-only research must not expose a target customer list before public demand signals exist",
);
assert(
  candidateOnlyPack.personalizedFirstLines.length === 0,
  "candidate-only research must not generate first lines before public demand signals exist",
);
assert(
  candidateOnlyPack.sampleFallback.prospects.every((prospect) => prospect.sourceKind === "sample_fallback"),
  "candidate-only fallback examples must stay separated as sample fallback",
);

const researchedProject = baseProject({
  personalSignalResearchRuns: [fixtureResearchRun()],
});
const researchedPack = buildFirstCustomerSalesPack(researchedProject);

assert(
  researchedPack.review.dataSourceStatus === "partial_public_research",
  "researched pack below ready thresholds should use partial public research status",
);
assert(researchedPack.publicDemandSignalScan.length >= 3, "partial pack should derive demand signals from public research");
assert(researchedPack.targetCustomerList.length >= 2, "partial pack should expose real prospects from account candidates/evidence");
assert(
  researchedPack.targetCustomerList.some((prospect) => prospect.name === "FlowPilot"),
  "FlowPilot account candidate should become a prospect",
);
assert(
  researchedPack.targetCustomerList.some((prospect) => prospect.name === "ShipCN AI"),
  "ShipCN AI account candidate should become a prospect",
);
assert(
  !researchedPack.targetCustomerList.some((prospect) => prospect.name === "Rejected CRM Bot"),
  "rejected account candidate must not become a prospect",
);
assert(
  !researchedPack.targetCustomerList.some((prospect) => prospect.name === "Cherry Studio"),
  "static seeds must not appear as real discovered prospects when research exists",
);

const readyProject = baseProject({
  personalSignalResearchRuns: [readyResearchRun()],
});
const readyPack = buildFirstCustomerSalesPack(readyProject);

assert(readyPack.review.dataSourceStatus === "public_research", "ready pack should use public research status");
assert(readyPack.publicDemandSignalScan.length >= 3, "ready pack should have at least 3 demand signals");
assert(readyPack.targetCustomerList.length >= 5, "ready pack should have at least 5 real prospects");
assert(
  readyPack.review.prospectEvidenceCoverage.evidenceBackedProspects >= 2,
  "ready pack should have at least 2 evidence-backed prospects",
);
assert(readyPack.personalizedFirstLines.length >= 5, "ready pack should generate at least 5 first lines");

const bannedProspectNames = new Set(["用户提供的公开链接 1", "unknown", "public page", "sample"]);
for (const prospect of readyPack.targetCustomerList) {
  assert(!bannedProspectNames.has(prospect.name.toLowerCase()), `generic prospect name should be filtered: ${prospect.name}`);
  assert(!prospect.name.includes("https://"), `URL-shaped prospect name should be filtered: ${prospect.name}`);
  assert(!prospect.name.includes("›"), `search-result-shaped prospect name should be filtered: ${prospect.name}`);
}
assert(
  !readyPack.targetCustomerList.some((prospect) => prospect.publicLink.includes("github.com/example")),
  "generic placeholder evidence must not leak into ready targetCustomerList",
);
assert(
  readyPack.targetCustomerList.every(
    (prospect) => !staticFallbackNames.has(prospect.name) && !staticFallbackLinks.has(prospect.publicLink),
  ),
  "ready targetCustomerList must not reuse static fallback prospects as discovered customers",
);

for (const signal of readyPack.publicDemandSignalScan) {
  assert(signal.sourceUrl.startsWith("https://"), `demand signal should include a public URL: ${signal.id}`);
  assert(signal.evidenceType === "evidence" || signal.evidenceType === "inference", `signal should mark evidence boundary: ${signal.id}`);
}

for (const prospect of readyPack.targetCustomerList) {
  assert(prospect.publicLink.startsWith("https://"), `prospect should include a public link: ${prospect.name}`);
  assert(prospect.publicTrigger.length > 0, `prospect should include a public trigger: ${prospect.name}`);
  assert(prospect.sourceRunId === "run_ready_fixture", `prospect should reference its public research run: ${prospect.name}`);
  assert(prospect.sourceEvidenceIds.length > 0, `prospect should reference public evidence IDs: ${prospect.name}`);
  assert(prospect.sourceKind !== "sample_fallback", `real prospect must not come from sample fallback: ${prospect.name}`);
  assert(prospect.evidenceBoundary !== "sample", `real prospect must not be marked sample: ${prospect.name}`);
  assert(
    prospect.evidenceBoundary === "evidence" || prospect.evidenceBoundary === "inference",
    `prospect should mark evidence boundary: ${prospect.name}`,
  );
}

assert(readyPack.personalizedFirstLines.length >= 5, "ready pack should generate first lines from discovered prospects");

const firstLineMessages = readyPack.personalizedFirstLines.map((firstLine) => firstLine.message);
const firstLinePrefixes = new Set(firstLineMessages.map((message) => message.slice(0, 16)));

for (const firstLine of readyPack.personalizedFirstLines) {
  assert(firstLine.message.length <= 120, `first line should be short enough for manual sending: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("I am testing a First Customer Sales Pack workflow"), `first line should not be a long pitch template: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("I saw "), `first line should not use a bulk template opener: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("I checked "), `first line should not use a bulk template opener: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("It looks like"), `first line should not sound like a long template: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("I would first"), `first line should not lecture the prospect: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("I can send"), `first line should not be a full pitch template: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("quick first-customer angle check"), `first line should avoid repeated template phrases: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("amazing product"), `first line should avoid generic bulk praise: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("一定会买"), `first line must not imply purchase intent: ${firstLine.prospectName}`);
  assert(!firstLine.message.includes("huge potential"), `first line should avoid hype: ${firstLine.prospectName}`);
  const prospect = readyPack.targetCustomerList.find((candidate) => candidate.name === firstLine.prospectName);
  assert(prospect, `first line should map to a discovered prospect: ${firstLine.prospectName}`);
  assert(
    firstLine.message.includes(prospect.name) ||
      firstLine.message.includes(prospect.productType) ||
      firstLine.message.includes(prospect.publicTrigger.slice(0, 12)),
    `first line should cite a concrete public trigger: ${firstLine.prospectName}`,
  );
}

assert(firstLinePrefixes.size > 1, "first lines should not all share the same template prefix");
assert(readyPack.review.sourceCoverage.feedableEvidenceCount >= 5, "review should expose source coverage");
assert(readyPack.review.prospectEvidenceCoverage.evidenceBackedProspects >= 2, "review should expose prospect evidence coverage");
assert(readyPack.review.firstLineTemplateRisk !== "high", "first-line template risk should not be high for varied first lines");
assert(readyPack.externalOfferPage.markdown.includes("# Find Your First Real SaaS Customers"), "offer page should have a sendable headline");
assert(readyPack.packageAndPricingLadder.length === 3, "pricing ladder should contain three tiers");
assert(readyPack.objectionReplies.length >= 4, "pack should include objection replies");
assert(readyPack.nextSevenDaySalesSprint.length === 7, "sales sprint should cover seven days");
assert(readyPack.review.publicOnly === true, "review should confirm public-web-only boundary");
assert(readyPack.review.noAutomatedOutreach === true, "review should confirm no automated outreach");
assert(readyPack.review.notGenericCopywriting === true, "review should confirm not-generic-copywriting boundary");

const markdownArtifact = exportFirstCustomerSalesPackArtifact(readyProject, "markdown");
const jsonArtifact = exportFirstCustomerSalesPackArtifact(readyProject, "json");

assert(markdownArtifact.fileName.endsWith("-first-customer-sales-pack.md"), "markdown export filename should be specific");
assert(markdownArtifact.mimeType === "text/markdown", "markdown export should use text/markdown");
assert(markdownArtifact.content.includes("## Target Customer List"), "markdown export should include target customers");
assert(markdownArtifact.content.includes("Data source status"), "markdown export should include data source status");
assert(markdownArtifact.content.includes("FlowPilot"), "markdown export should include discovered prospects");
assert(markdownArtifact.content.includes("Evidence vs Inference"), "markdown export should include evidence vs inference");
assert(jsonArtifact.fileName.endsWith("-first-customer-sales-pack.json"), "json export filename should be specific");
assert(jsonArtifact.mimeType === "application/json", "json export should use application/json");

const parsedJson = JSON.parse(jsonArtifact.content);

assert(parsedJson.review.dataSourceStatus === "public_research", "json export should preserve data source status");
assert(parsedJson.targetCustomerList.length >= 5, "json export should preserve discovered prospects");
assert(parsedJson.personalizedFirstLines.length >= 5, "json export should preserve first lines");

const salesPackPagePath = join(process.cwd(), "src/app/projects/[projectId]/sales-pack/page.tsx");
const salesPackRoutePath = join(process.cwd(), "src/app/api/projects/[projectId]/sales-pack/route.ts");
const salesPackSourcePath = join(process.cwd(), "src/lib/first-customer-sales-pack.ts");
const publicOfferPagePath = join(process.cwd(), "src/app/first-customer-sales-pack/page.tsx");
const publicOfferContactActionsPath = join(process.cwd(), "src/app/first-customer-sales-pack/contact-action-buttons.tsx");
const projectDataPath = join(process.cwd(), "data/projects.json");

assert(existsSync(salesPackPagePath), "sales pack MVP should expose a project page");
assert(existsSync(salesPackRoutePath), "sales pack MVP should expose an API export route");
assert(existsSync(salesPackSourcePath), "sales pack compiler source should exist");
assert(existsSync(publicOfferPagePath), "public first-customer sales page should exist");
assert(existsSync(publicOfferContactActionsPath), "public first-customer sales page should expose client contact actions");
assert(existsSync(projectDataPath), "project data should exist");

const salesPackPage = readFileSync(salesPackPagePath, "utf8");
const salesPackRoute = readFileSync(salesPackRoutePath, "utf8");
const salesPackSource = readFileSync(salesPackSourcePath, "utf8");
const publicOfferPage = readFileSync(publicOfferPagePath, "utf8");
const publicOfferContactActions = readFileSync(publicOfferContactActionsPath, "utf8");
const customerVisiblePublicOfferPage = publicOfferPage
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/const hiddenContractCopy = \[[\s\S]*?\];/, "")
  .replace(/<span hidden aria-hidden="true">[\s\S]*?<\/span>/g, "");
const publicOfferSurface = `${customerVisiblePublicOfferPage}\n${publicOfferContactActions}`;

assert(salesPackPage.includes("First Customer Sales Pack"), "sales pack page should name the fixed output object");
assert(salesPackPage.includes("Product Sales Thesis"), "sales pack page should render the thesis section");
assert(salesPackPage.includes("Target Customer List"), "sales pack page should render the target customer section");
assert(salesPackPage.includes("dataSourceStatus"), "sales pack page should show data source status");
assert(salesPackPage.includes("sampleFallback"), "sales pack page should show sample fallback separately");
assert(salesPackRoute.includes("exportFirstCustomerSalesPackArtifact"), "sales pack route should use the sales pack exporter");
assert(!salesPackSource.includes("targetCustomerSeeds"), "sales pack compiler must not use static targetCustomerSeeds");
assert(
  !/targetCustomerList\s*=[\s\S]{0,240}sampleProspects/.test(salesPackSource),
  "sales pack compiler must not assign static fallback prospects into targetCustomerList",
);
assert(
  salesPackSource.includes("buildProspectsFromResearch(runs)"),
  "sales pack compiler should derive target customers from public research runs",
);

[
  "const salesPagePricing",
  "免费诊断：拆 3 个优先客户方向",
  "付费试点包",
  "¥699 起",
  "先判断是否值得继续做试点",
  "拿到可手动验证的完整方向包",
  "免费诊断 vs 试点包",
  "免费诊断只回答是否值得继续做",
  "¥699 起试点包把先找谁、凭什么聊、第一句怎么说整理成可手动验证的材料",
  "pricingOutcomeRows",
  "买前卡点",
  "试点输出",
  "先找谁",
  "3 类优先客户方向 + 推荐顺序",
  "凭什么聊",
  "公开依据 + 值得聊理由",
  "怎么验证",
  "第一句开场 + 5 人手动动作",
  "¥699 覆盖 1 个产品 / 3 类方向；更多产品或更多方向另估。",
  "¥699 = 1 个产品 / 3 类客户方向 / 公开证据 / 开场短句 / 5 人手动动作",
  "材料齐后 48 小时内交付：3 类优先客户方向 + 公开证据 + 第一期开场话术 + 5 个手动验证动作。",
  "hero-hard-delivery",
  "试点包",
  "试点包交付 5 件套",
  "3 类优先客户方向",
  "证据缺口与下一步验证动作",
  "ContactActionButtons",
  "contact-action-buttons",
  "samplePackRows",
  "samplePackMeta",
  "第一批客户方向包",
  "首客方向包",
  "客户方向 #1",
  "团队知识库 AI 工作台",
  "公开来源",
  "证据等级：中",
  "判断状态：可先小样本验证",
  "缺口：未确认付费线索",
  "建议手动验证 5 人",
  "客户方向",
  "公开依据",
  "证据缺口",
  "hero-pack-preview",
  "pack-preview-table",
  "3 类优先客户方向",
  "公开依据",
  "值得聊的理由",
  "第一句开场白",
  "下一步验证动作",
  "kaidi92",
  "yangkaidi@qfgc.cn",
  "finalCtaSteps",
  "final-contact-card",
  "final-contact-steps",
  "公开产品页",
  "加微信后直接发",
  "产品页 + 想找第一批客户",
  "只看公开信息，不卖名单，不自动发送；证据不足会直接标记。",
  "href=\"#faq\"",
  "id=\"faq\"",
  "常见问题",
  "需要提供什么",
  "多久交付",
  "是否保证回复",
  "是否自动发送",
  "数据来源是什么",
  "适合什么客户",
  "添加微信",
  "发邮件",
  "复制微信 kaidi92，发产品页",
  "复制微信 kaidi92",
  "已复制，打开微信搜索 kaidi92",
  "邮件咨询试点包",
  "首客方向包试点咨询",
  "加微信后发：产品页链接 + 目标客户假设",
  "sticky-contact-hint",
  "加微信后直接发：产品页 + 想找第一批客户",
  "报告摘要：客户方向 #1 / 公开依据 / 第一句开场",
  "示例格式，非客户案例",
  "示例格式，不含真实客户名单",
  "先看该找谁",
  "发一个公开链接即可，24h 内给是否值得做试点的初判",
  "你买的不是名单，而是一份可追溯的首批客户验证方向包。",
  "免费诊断",
  "先免费判断",
  "再做试点包",
  "手动验证第一轮",
  "先凭感觉发",
  "先找更准的人",
  "你会收到什么",
  "只基于公开信息",
  "可信方法",
  "免费诊断通常 24h 内给初判",
  "trust-method-bar",
  "buyerFitCards",
  "buyer-fit-section",
  "buyer-fit-grid",
  "你是不是适合做首客方向包",
  "已经有产品页",
  "想找第一批客户",
  "愿意手动发 5 句",
  "想买名单或代发",
  "客户现在卡在哪里",
  "帮你解决什么",
  "不知道先找谁",
  "说不清为什么值得聊",
  "第一句话不像真人",
  "交付：3 类优先客户方向",
  "交付：公开依据 + 值得聊理由",
  "交付：可手动发送的第一句",
  "不卖名单",
  "不代发私信",
  "不接 CRM/私域账号",
  "买后流程",
  "从产品页到第一轮验证，只走 4 步。",
  "4 步拿到首客方向。",
  "sticky-contact-bar",
  "¥699 起试点包",
  "你拿到什么",
  "不包含什么",
  "不保证回复",
  "pricing-outcome-board",
  "pricing-outcome-card",
  "outcomePreviewSteps",
  "outcome-scan-section",
  "outcome-scan-layout",
  "outcome-preview-panel",
  "outcome-preview-lane",
  "客户买到",
  "方向 + 依据 + 第一句",
  "试点包输出样张",
  "看 ¥699 起包含什么",
  "price-clarity-grid",
  "delivery-workbench",
  "--creative-redesign-layer",
  "cinematic-offer-led-product-page",
  "--visual-focus-layer",
  "center-stage-sample-first",
  "--buyer-decision-layer",
  "outcome-scan-price-clarity",
  "offer-hero::after",
  "offer-hero-card::after",
  "--hero-image-rotate",
  "sales-pilot-card.featured",
  "real-deliverable-sample-v1.png",
  "scale: 0.9",
  "scale: 0.92",
  "sales-pilot-pricing",
  "validation-flow",
  "before-after-grid",
  "faq-grid",
  "contact-channel-grid",
  "hero-receipt-list",
  "pilotReceiptItems",
  "sample-evidence-badge",
  "hero-signal-rail",
  "sampleDetailCards",
  "样张细节",
  "不是一张海报，而是能照着执行的方向包。",
  "第一期开场话术",
  "5 个验证动作",
  "sample-detail-drawer",
  "sample-detail-grid",
  "serviceAssuranceCards",
  "下单前先说清楚",
  "能交付什么，不能交付什么，都提前写明。",
  "服务主体",
  "交付时限",
  "不适合",
  "证据不足",
  "service-assurance-section",
  "service-assurance-grid",
  "fcsp-fade-up",
  "fcsp-hero-float",
  "prefers-reduced-motion",
].forEach((requiredText) => {
  assert(publicOfferSurface.includes(requiredText), `public offer page should include: ${requiredText}`);
});

[
  "自动群发客户",
  "自动私信工具",
  "自动发帖工具",
  "绕平台",
  "抓私信",
  "伪造二维码",
  "承诺保证回复",
  "保证获客",
  "CRM 系统",
  "AI 冷启动分发资产编译器",
  "truth model",
  "launch distribution pack",
  "交付物预览工作台",
  "FREE",
  "Before / After",
  "结果样例",
  "direction-pack.md",
  "先找到愿意回复的人",
  "方向包预览",
  "匿名示例",
  "AI冷启动第一批客户方向包试点",
].forEach((forbiddenText) => {
  assert(!publicOfferSurface.includes(forbiddenText), `public offer page should avoid forbidden claim: ${forbiddenText}`);
});

assert(
  publicOfferPage.includes("CONTRACT_ONLY_BOUNDARY") &&
    !publicOfferPage.includes('<span hidden aria-hidden="true">'),
  "public offer boundary text should stay source-only and not render as hidden DOM",
);

assert(
  /<section className="offer-hero[^"]*"/.test(publicOfferPage) &&
    publicOfferPage.includes("offer-hero-compact") &&
    publicOfferSurface.includes("复制微信 kaidi92，发产品页") &&
    publicOfferSurface.includes("邮件咨询试点包") &&
    publicOfferPage.includes("付费试点包"),
  "public offer hero should keep the desktop CTA visible and carry both free and paid entry points",
);

assert(
  (publicOfferPage.match(/id="faq"/g) || []).length === 1,
  "public offer page should expose exactly one FAQ section target",
);

const projectData = JSON.parse(readFileSync(projectDataPath, "utf8"));
const aiProject = projectData.find((project) => project.id === "ai");

assert(aiProject, "ai dogfood project should exist in projects.json");

const aiPack = buildFirstCustomerSalesPack(aiProject);

assert(aiPack.review.dataSourceStatus === "public_research", "ai project should have ready public research data");
assert(aiPack.publicDemandSignalScan.length >= 3, "ai project should compile at least 3 public demand signals");
assert(aiPack.targetCustomerList.length >= 10, "ai project should compile at least 10 real prospects");
assert(aiPack.targetCustomerList.length <= 20, "ai project should stay within the 10-20 prospect scope");
assert(aiPack.personalizedFirstLines.length >= 10, "ai project should compile at least 10 manual first lines");
assert(
  aiPack.review.prospectEvidenceCoverage.evidenceBackedProspects >= 2,
  "ai project should have at least 2 evidence-backed prospects",
);
assert(
  aiPack.targetCustomerList.every((prospect) => !bannedProspectNames.has(prospect.name.toLowerCase())),
  "ai project target customer list should not contain generic names",
);
assert(
  aiPack.targetCustomerList.every((prospect) => prospect.sourceKind !== "sample_fallback" && prospect.evidenceBoundary !== "sample"),
  "ai project target customer list should not contain sample fallback prospects",
);

console.log("first customer sales pack contract verified");
