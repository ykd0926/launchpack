import { normalizeProductSource } from "./normalize.js";
import { reviewLaunchPack } from "./review.js";
import type { LaunchAsset, LaunchPack, ProductSource, TruthModel } from "./types.js";
import { firstOr, stableId, unique } from "./utils.js";

export function compileLaunchPack(source: ProductSource | TruthModel): LaunchPack {
  const truthModel = isTruthModel(source) ? source : normalizeProductSource(source);
  const assets = [
    compileDemoPost(truthModel),
    compileComparisonPost(truthModel),
    compileFaqPage(truthModel),
  ];
  const reviewIssues = reviewLaunchPack({ truthModel, assets });
  const assetsWithReview = assets.map((asset) => ({
    ...asset,
    reviewStatus: reviewIssues.some((issue) => issue.targetType === "asset" && issue.targetId === asset.id)
      ? ("issue" as const)
      : ("approved" as const),
  }));

  return {
    generatedAt: truthModel.generatedAt,
    truthModel,
    assets: assetsWithReview,
    reviewIssues,
    exportFormats: ["markdown", "json"],
  };
}

export function compileDemoPost(truthModel: TruthModel): LaunchAsset {
  const claim = truthModel.claims[0];
  const claimEvidence = evidenceForClaim(truthModel, claim?.evidenceIds ?? []);
  const proofLine = claimEvidence[0]?.quote ?? "Proof needed before publishing.";
  const painPoint = firstOr(truthModel.painPoints, "The old workflow hides the context needed to trust the result.");
  const job = firstOr(truthModel.jobsToBeDone, "prepare a launch-ready product explanation");
  const cta = truthModel.project.primaryCta;

  return {
    id: `${truthModel.project.id}:demo_post`,
    assetType: "demo_post",
    title: `${truthModel.project.name}: before and after`,
    body: [
      `Before: ${painPoint}`,
      `After: ${(claim?.statement ?? truthModel.project.tagline) || truthModel.project.name}`,
      `Proof: ${proofLine}`,
      `Use it when you need to ${job}.`,
    ].join("\n"),
    cta,
    targetChannel: "developer_community",
    sourceClaimIds: claim ? [claim.id] : [],
    sourceEvidenceIds: claimEvidence.map((evidence) => evidence.id),
    structure: {
      before: painPoint,
      after: claim?.statement ?? truthModel.project.tagline,
      proof: proofLine,
      cta,
    },
    reviewStatus: "pending",
  };
}

export function compileComparisonPost(truthModel: TruthModel): LaunchAsset {
  const competitor = truthModel.competitors[0];
  const claim = truthModel.claims[0];
  const comparisonEvidence = comparisonEvidenceFor(truthModel, competitor);
  const claimEvidence = evidenceForClaim(truthModel, claim?.evidenceIds ?? []);
  const comparisonEvidenceIds = unique(comparisonEvidence.map((evidence) => evidence.id));
  const productEvidenceIds = unique(claimEvidence.map((evidence) => evidence.id));
  const comparisonAnchor = competitor?.name ?? "the current manual launch prep workflow";
  const productProofLine = claimEvidence[0]?.quote ?? "Product proof needed before publishing.";
  const comparisonProofLine =
    comparisonEvidence[0]?.quote ??
    "Comparison evidence needed before publishing.";

  return {
    id: `${truthModel.project.id}:comparison_post`,
    assetType: "comparison_post",
    title: `${truthModel.project.name} vs. ${comparisonAnchor}`,
    body: [
      `Current anchor: ${comparisonAnchor}.`,
      `What changes: ${asSentence((claim?.statement ?? truthModel.project.tagline) || truthModel.project.name)}`,
      `Product proof: ${productProofLine}`,
      `Comparison proof: ${comparisonProofLine}`,
      `Boundary: this comparison is limited to the evidence listed in the launch pack.`,
      competitor?.note ? `Note: ${competitor.note}` : "Note: add a source-backed comparison before making stronger claims.",
    ].join("\n"),
    cta: truthModel.project.primaryCta,
    targetChannel: "product_launch",
    sourceClaimIds: claim ? [claim.id] : [],
    sourceEvidenceIds: comparisonEvidenceIds,
    structure: {
      comparisonAnchor,
      productClaim: claim?.statement ?? truthModel.project.tagline,
      productProof: productProofLine,
      comparisonProof: comparisonProofLine,
      productEvidenceIds,
      comparisonEvidenceIds,
      boundary: "No absolute superiority claim without comparison evidence.",
    },
    reviewStatus: "pending",
  };
}

export function compileFaqPage(truthModel: TruthModel): LaunchAsset {
  const claim = truthModel.claims[0];
  const audience = firstOr(truthModel.audiences, "teams preparing a product launch");
  const objection = firstOr(truthModel.objections, "What proof supports this?");
  const evidence = findEvidenceForObjection(truthModel, objection) ?? evidenceForClaim(truthModel, claim?.evidenceIds ?? [])[0];
  const answerProof = evidence?.quote ?? "The current source pack needs a stronger evidence anchor.";

  return {
    id: `${truthModel.project.id}:faq_page`,
    assetType: "faq_page",
    title: `${truthModel.project.name} FAQ`,
    body: [
      `Q: Who is this for?\nA: ${audience}.`,
      `Q: What job does it help with?\nA: ${firstOr(
        truthModel.jobsToBeDone,
        "turn product materials into a reviewable launch pack",
      )}.`,
      `Q: ${objection}\nA: ${answerProof}`,
      `Q: What should readers do next?\nA: ${truthModel.project.primaryCta || "Confirm the CTA before publishing."}`,
    ].join("\n\n"),
    cta: truthModel.project.primaryCta,
    targetChannel: "website",
    sourceClaimIds: claim ? [claim.id] : [],
    sourceEvidenceIds: evidence ? [evidence.id] : [],
    structure: {
      questions: [
        "Who is this for?",
        "What job does it help with?",
        objection,
        "What should readers do next?",
      ],
    },
    reviewStatus: "pending",
  };
}

function evidenceForClaim(truthModel: TruthModel, evidenceIds: string[]) {
  return evidenceForIds(truthModel, evidenceIds);
}

function evidenceForIds(truthModel: TruthModel, evidenceIds: string[]) {
  const requested = new Set(evidenceIds);
  return truthModel.evidences.filter((evidence) => requested.has(evidence.id));
}

function comparisonEvidenceFor(truthModel: TruthModel, competitor: TruthModel["competitors"][number] | undefined) {
  const competitorEvidenceIds = new Set(competitor?.evidenceIds ?? []);
  const competitorSourceIds = new Set(
    truthModel.sources
      .filter((source) => source.sourceType === "competitor_page")
      .map((source) => source.id),
  );

  return truthModel.evidences.filter(
    (evidence) =>
      competitorEvidenceIds.has(evidence.id) ||
      evidence.evidenceType === "comparison" ||
      competitorSourceIds.has(evidence.sourceId),
  );
}

function isTruthModel(source: ProductSource | TruthModel): source is TruthModel {
  return "project" in source && Array.isArray(source.claims) && Array.isArray(source.evidences);
}

function asSentence(value: string): string {
  return /[.!?]$/.test(value) ? value : `${value}.`;
}

function findEvidenceForObjection(truthModel: TruthModel, objection: string) {
  const normalizedObjection = objection.toLowerCase();

  if (!/(private|privacy|upload|customer|revenue|third-party|service)/.test(normalizedObjection)) {
    return undefined;
  }

  return (
    truthModel.evidences.find((evidence) =>
      /(private|does not claim|third-party|revenue|customer|upload)/i.test(evidence.quote),
    ) ?? truthModel.evidences.find((evidence) => /local/i.test(evidence.quote))
  );
}
