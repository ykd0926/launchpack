import assert from "node:assert/strict";

import {
  compileLaunchPack,
  exportLaunchPackJson,
  exportLaunchPackMarkdown,
  normalizeProductSource,
} from "../dist/index.js";

const safeBugReplaySource = {
  id: "bugreplay",
  name: "BugReplay",
  tagline: "Replay browser bug reports from local product materials.",
  productUrl: "https://example.com/bugreplay",
  primaryCta: "Open the local demo",
  audiences: ["Indie developers", "Small SaaS teams"],
  jobsToBeDone: ["Turn vague browser bug reports into reproducible steps"],
  painPoints: [
    "Bug reports often arrive as screenshots without console context.",
    "Maintainers lose time asking for reproduction details.",
  ],
  objections: ["Will this send private bug reports to a third-party inbox?"],
  materials: [
    {
      id: "source-readme",
      sourceType: "readme",
      title: "README",
      content:
        "BugReplay stores a local replay packet with console logs, network breadcrumbs, and reproduction steps.",
    },
    {
      id: "source-screenshot",
      sourceType: "screenshot",
      title: "Replay timeline screenshot",
      content: "Screenshot shows console log and step timeline side by side.",
    },
  ],
  evidence: [
    {
      id: "ev-replay-packet",
      sourceId: "source-readme",
      evidenceType: "feature",
      quote:
        "Stores a local replay packet with console logs, network breadcrumbs, and reproduction steps.",
      strength: "high",
    },
    {
      id: "ev-private-local",
      sourceId: "source-readme",
      evidenceType: "feature",
      quote: "Runs locally; no customer, revenue, or real user case is claimed.",
      strength: "medium",
    },
    {
      id: "ev-screenshot-timeline",
      sourceId: "source-screenshot",
      evidenceType: "screenshot",
      quote: "Console log and step timeline are visible side by side.",
      strength: "medium",
    },
    {
      id: "ev-manual-thread",
      sourceId: "source-readme",
      evidenceType: "comparison",
      quote: "Manual screenshot threads lose console and network context.",
      strength: "medium",
    },
  ],
  claims: [
    {
      id: "claim-replay-packet",
      statement:
        "BugReplay turns a vague screenshot report into a local replay packet with logs and steps.",
      evidenceIds: ["ev-replay-packet", "ev-screenshot-timeline"],
    },
    {
      id: "claim-private-local",
      statement: "BugReplay keeps the demo local and does not claim real customer results.",
      evidenceIds: ["ev-private-local"],
    },
  ],
  competitors: [
    {
      id: "manual-screenshot-thread",
      name: "Manual screenshot thread",
      sourceUrl: "https://example.com/manual-screenshot-thread",
      evidenceIds: ["ev-manual-thread"],
      note: "Used as a workflow anchor, not as a named real customer or revenue claim.",
    },
  ],
  screenshots: [
    {
      id: "screenshot-timeline",
      title: "Replay timeline",
      description: "Local timeline with logs and reproduction steps.",
      evidenceIds: ["ev-screenshot-timeline"],
    },
  ],
};

const truthModel = normalizeProductSource(safeBugReplaySource);

assert.equal(truthModel.project.name, "BugReplay");
assert.equal(truthModel.claims.length, 2);
assert.ok(
  truthModel.claims.every((claim) => claim.status === "reviewed"),
  "claims with evidence should be reviewed",
);
assert.ok(
  truthModel.evidences.some((evidence) => evidence.id === "ev-replay-packet"),
  "normalize should preserve evidence anchors",
);

const pack = compileLaunchPack(safeBugReplaySource);

assert.deepEqual(
  pack.assets.map((asset) => asset.assetType),
  ["demo_post", "comparison_post", "faq_page"],
);
assert.ok(
  pack.assets.find((asset) => asset.assetType === "demo_post")?.body.includes("BugReplay"),
  "demo post should be product-specific",
);
assert.equal(
  pack.reviewIssues.filter((issue) => issue.severity === "blocker").length,
  0,
  "safe fixture should not produce blocker issues",
);

const riskyPack = compileLaunchPack({
  id: "risky-tool",
  name: "RiskyTool",
  tagline: "A launch helper with thin proof.",
  primaryCta: "Learn more",
  claims: [
    {
      id: "claim-no-extension",
      statement: "No browser extension required.",
    },
    {
      id: "claim-requires-extension",
      statement: "Requires a browser extension.",
    },
  ],
  competitors: [
    {
      id: "legacy-workflow",
      name: "Legacy workflow",
    },
  ],
});

const issueTypes = new Set(riskyPack.reviewIssues.map((issue) => issue.issueType));
assert.ok(issueTypes.has("missing_evidence"), "review should flag unsupported claims");
assert.ok(issueTypes.has("weak_cta"), "review should flag weak CTAs");
assert.ok(issueTypes.has("claim_conflict"), "review should flag conflicting claims");
assert.ok(
  issueTypes.has("unsupported_comparison"),
  "review should flag comparisons without source or comparison evidence",
);

const productEvidenceOnlyPack = compileLaunchPack({
  id: "product-proof-only",
  name: "ProductProofOnly",
  tagline: "Compile product materials into a reviewable launch pack.",
  primaryCta: "Open the local demo",
  materials: [
    {
      id: "readme",
      sourceType: "readme",
      title: "README",
      content: "The compiler creates truth models from local product materials.",
    },
  ],
  evidence: [
    {
      id: "ev-product-proof",
      sourceId: "readme",
      evidenceType: "feature",
      quote: "The compiler creates truth models from local product materials.",
      strength: "high",
    },
  ],
  claims: [
    {
      id: "claim-product-proof",
      statement: "ProductProofOnly creates truth models from local product materials.",
      evidenceIds: ["ev-product-proof"],
    },
  ],
});

const productEvidenceOnlyComparison = productEvidenceOnlyPack.assets.find(
  (asset) => asset.assetType === "comparison_post",
);
assert.equal(
  productEvidenceOnlyComparison?.reviewStatus,
  "issue",
  "comparison post should not be approved by product evidence alone",
);
assert.ok(
  productEvidenceOnlyPack.reviewIssues.some(
    (issue) =>
      issue.issueType === "unsupported_comparison" &&
      issue.targetType === "asset" &&
      issue.targetId === productEvidenceOnlyComparison?.id,
  ),
  "product evidence without comparison evidence should produce unsupported_comparison",
);

const comparisonEvidencePack = compileLaunchPack(safeBugReplaySource);
const comparisonAsset = comparisonEvidencePack.assets.find((asset) => asset.assetType === "comparison_post");
assert.equal(
  comparisonAsset?.reviewStatus,
  "approved",
  "comparison post should be approved when competitor/workflow evidence is present",
);

const markdown = exportLaunchPackMarkdown(pack);
assert.match(markdown, /# Launch Pack: BugReplay/);
assert.match(markdown, /## Demo Post/);
assert.match(markdown, /## Review Report/);

const exportedJson = JSON.parse(exportLaunchPackJson(pack));
assert.equal(exportedJson.truthModel.project.name, "BugReplay");
assert.equal(exportedJson.assets.length, 3);
