import type { LaunchAsset, ReviewIssue, TruthModel } from "./types.js";
import { cleanText, stableId } from "./utils.js";

export interface ReviewLaunchPackInput {
  truthModel: TruthModel;
  assets: LaunchAsset[];
}

const weakCtas = new Set(["learn more", "read more", "click here", "start", "try it", "submit"]);

export function reviewLaunchPack({ truthModel, assets }: ReviewLaunchPackInput): ReviewIssue[] {
  const issues: ReviewIssue[] = [];

  for (const claim of truthModel.claims) {
    if (claim.evidenceIds.length === 0) {
      issues.push({
        id: stableId("issue", `missing-evidence-${claim.id}`),
        issueType: "missing_evidence",
        severity: "high",
        targetType: "claim",
        targetId: claim.id,
        message: `Claim has no evidence anchor: ${claim.statement}`,
        suggestion: "Attach a source quote, screenshot, changelog note, or mark the claim weaker before export.",
        status: "open",
      });
    }
  }

  for (const asset of assets) {
    if (asset.assetType !== "faq_page" && asset.sourceEvidenceIds.length === 0) {
      issues.push({
        id: stableId("issue", `asset-missing-evidence-${asset.id}`),
        issueType: "missing_evidence",
        severity: "medium",
        targetType: "asset",
        targetId: asset.id,
        message: `${asset.assetType} does not cite any evidence.`,
        suggestion: "Keep it as a draft until at least one evidence quote supports the asset body.",
        status: "open",
      });
    }

    const normalizedCta = cleanText(asset.cta).toLowerCase();
    if (!normalizedCta || weakCtas.has(normalizedCta)) {
      issues.push({
        id: stableId("issue", `weak-cta-${asset.id}`),
        issueType: "weak_cta",
        severity: "medium",
        targetType: "asset",
        targetId: asset.id,
        message: `${asset.assetType} has a weak or missing CTA.`,
        suggestion: "Use a concrete next action such as opening a demo, installing locally, or reading the generated pack.",
        status: "open",
      });
    }

    if (asset.assetType === "comparison_post" && !hasComparisonEvidence(truthModel, asset)) {
      issues.push({
        id: stableId("issue", `unsupported-comparison-${asset.id}`),
        issueType: "unsupported_comparison",
        severity: "high",
        targetType: "asset",
        targetId: asset.id,
        message: "Comparison post has no comparison evidence.",
        suggestion: "Add a competitor/workflow source URL or comparison quote before publishing comparison language.",
        status: "open",
      });
    }
  }

  for (const competitor of truthModel.competitors) {
    if (!competitor.sourceUrl && competitor.evidenceIds.length === 0) {
      issues.push({
        id: stableId("issue", `unsupported-comparison-${competitor.id}`),
        issueType: "unsupported_comparison",
        severity: "high",
        targetType: "competitor",
        targetId: competitor.id,
        message: `Comparison anchor has no source: ${competitor.name}`,
        suggestion: "Add a source URL or evidence quote, or rewrite the asset as a generic workflow contrast.",
        status: "open",
      });
    }
  }

  for (let index = 0; index < truthModel.claims.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < truthModel.claims.length; nextIndex += 1) {
      const conflict = detectClaimConflict(
        truthModel.claims[index]?.statement ?? "",
        truthModel.claims[nextIndex]?.statement ?? "",
      );

      if (conflict) {
        issues.push({
          id: stableId("issue", `claim-conflict-${truthModel.claims[index]?.id}-${truthModel.claims[nextIndex]?.id}`),
          issueType: "claim_conflict",
          severity: "blocker",
          targetType: "truth_model",
          targetId: truthModel.id,
          message: `Claims appear to conflict: "${truthModel.claims[index]?.statement}" vs "${truthModel.claims[nextIndex]?.statement}".`,
          suggestion: "Resolve the product truth before compiling final launch assets.",
          status: "open",
        });
      }
    }
  }

  return issues;
}

function hasComparisonEvidence(truthModel: TruthModel, asset: LaunchAsset): boolean {
  const comparisonEvidenceIds = new Set([
    ...asset.sourceEvidenceIds,
    ...asStringArray(asset.structure.comparisonEvidenceIds),
  ]);

  if (comparisonEvidenceIds.size === 0) {
    return false;
  }

  const competitorEvidenceIds = new Set(truthModel.competitors.flatMap((competitor) => competitor.evidenceIds));
  const competitorSourceIds = new Set(
    truthModel.sources
      .filter((source) => source.sourceType === "competitor_page")
      .map((source) => source.id),
  );

  return truthModel.evidences.some(
    (evidence) =>
      comparisonEvidenceIds.has(evidence.id) &&
      (evidence.evidenceType === "comparison" ||
        competitorEvidenceIds.has(evidence.id) ||
        competitorSourceIds.has(evidence.sourceId)),
  );
}

function asStringArray(value: string | string[] | undefined): string[] {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function detectClaimConflict(left: string, right: string): boolean {
  const leftNormalized = normalizeClaim(left);
  const rightNormalized = normalizeClaim(right);

  if (!leftNormalized.subject || !rightNormalized.subject) {
    return false;
  }

  const sameSubject =
    leftNormalized.subject.includes(rightNormalized.subject) ||
    rightNormalized.subject.includes(leftNormalized.subject);

  return sameSubject && leftNormalized.polarity !== rightNormalized.polarity;
}

function normalizeClaim(statement: string) {
  const normalized = cleanText(statement).toLowerCase().replace(/[.!,;:]/g, "");
  const negativeMarkers = ["does not require", "doesn't require", "without", "no "];
  const positiveMarkers = ["requires", "require ", "must use", "depends on", "needs "];

  for (const marker of negativeMarkers) {
    if (normalized.includes(marker)) {
      return {
        polarity: "negative" as const,
        subject: normalizeSubject(normalized.slice(normalized.indexOf(marker) + marker.length)),
      };
    }
  }

  for (const marker of positiveMarkers) {
    if (normalized.includes(marker)) {
      return {
        polarity: "positive" as const,
        subject: normalizeSubject(normalized.slice(normalized.indexOf(marker) + marker.length)),
      };
    }
  }

  return {
    polarity: "neutral" as const,
    subject: "",
  };
}

function normalizeSubject(subject: string): string {
  return subject
    .replace(/\b(a|an|the)\b/g, " ")
    .replace(/\b(required|requirement|needed)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
