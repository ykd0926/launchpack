import type { LaunchAsset, LaunchPack, ReviewIssue } from "./types.js";

const assetLabels: Record<LaunchAsset["assetType"], string> = {
  demo_post: "Demo Post",
  comparison_post: "Comparison Post",
  faq_page: "FAQ Page",
};

export function exportLaunchPackJson(pack: LaunchPack): string {
  return JSON.stringify(pack, null, 2);
}

export function exportLaunchPackMarkdown(pack: LaunchPack): string {
  const sections = [
    `# Launch Pack: ${pack.truthModel.project.name}`,
    pack.truthModel.project.tagline ? pack.truthModel.project.tagline : undefined,
    "## Truth Model",
    renderTruthModel(pack),
    ...pack.assets.flatMap((asset) => [`## ${assetLabels[asset.assetType]}`, renderAsset(asset)]),
    "## Review Report",
    renderReviewIssues(pack.reviewIssues),
  ].filter((section): section is string => Boolean(section));

  return `${sections.join("\n\n")}\n`;
}

function renderTruthModel(pack: LaunchPack): string {
  const { truthModel } = pack;
  return [
    `- Product: ${truthModel.project.name}`,
    `- CTA: ${truthModel.project.primaryCta || "Needs confirmation"}`,
    `- Audiences: ${truthModel.audiences.join(", ") || "Needs confirmation"}`,
    `- Claims: ${truthModel.claims.map((claim) => claim.statement).join(" | ") || "Needs confirmation"}`,
    `- Evidence anchors: ${truthModel.evidences.length}`,
  ].join("\n");
}

function renderAsset(asset: LaunchAsset): string {
  return [
    `**Title:** ${asset.title}`,
    "",
    asset.body,
    "",
    `**CTA:** ${asset.cta || "Needs confirmation"}`,
    `**Review status:** ${asset.reviewStatus}`,
    `**Source claims:** ${asset.sourceClaimIds.join(", ") || "None"}`,
    `**Source evidence:** ${asset.sourceEvidenceIds.join(", ") || "None"}`,
  ].join("\n");
}

function renderReviewIssues(issues: ReviewIssue[]): string {
  if (issues.length === 0) {
    return "No review issues found.";
  }

  return issues
    .map(
      (issue) =>
        `- [${issue.severity}] ${issue.issueType} on ${issue.targetType}:${issue.targetId}\n  - ${issue.message}\n  - Fix: ${issue.suggestion}`,
    )
    .join("\n");
}
