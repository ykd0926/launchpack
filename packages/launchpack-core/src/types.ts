export type ProductSourceType =
  | "website"
  | "readme"
  | "markdown"
  | "screenshot"
  | "changelog"
  | "founder_note"
  | "competitor_page"
  | "review";

export type EvidenceType =
  | "feature"
  | "metric"
  | "testimonial"
  | "screenshot"
  | "comparison"
  | "pricing"
  | "changelog"
  | "note";

export type EvidenceStrength = "low" | "medium" | "high";
export type ClaimStatus = "weak" | "reviewed";
export type LaunchAssetType = "demo_post" | "comparison_post" | "faq_page";
export type ReviewIssueType =
  | "missing_evidence"
  | "weak_cta"
  | "claim_conflict"
  | "unsupported_comparison";
export type ReviewSeverity = "low" | "medium" | "high" | "blocker";
export type ReviewStatus = "pending" | "issue" | "approved";

export interface ProductMaterialInput {
  id?: string;
  sourceType: ProductSourceType;
  title?: string;
  sourceUrl?: string;
  content?: string;
  locator?: string;
}

export interface ProductEvidenceInput {
  id?: string;
  sourceId?: string;
  evidenceType: EvidenceType;
  quote: string;
  locator?: string;
  strength?: EvidenceStrength;
}

export interface ProductClaimInput {
  id?: string;
  statement: string;
  evidenceIds?: string[];
  sourceSummary?: string;
  audience?: string;
}

export interface ProductScreenshotInput {
  id?: string;
  title: string;
  description?: string;
  filePath?: string;
  sourceUrl?: string;
  evidenceIds?: string[];
}

export interface ProductCompetitorInput {
  id?: string;
  name: string;
  sourceUrl?: string;
  note?: string;
  evidenceIds?: string[];
}

export interface ProductSource {
  id?: string;
  name: string;
  tagline?: string;
  productUrl?: string;
  primaryCta?: string;
  audiences?: string[];
  jobsToBeDone?: string[];
  painPoints?: string[];
  objections?: string[];
  materials?: ProductMaterialInput[];
  claims?: ProductClaimInput[];
  evidence?: ProductEvidenceInput[];
  screenshots?: ProductScreenshotInput[];
  competitors?: ProductCompetitorInput[];
  readme?: string;
  websiteCopy?: string;
  changelog?: string;
}

export interface SourceItem {
  id: string;
  sourceType: ProductSourceType;
  title: string;
  sourceUrl?: string;
  content: string;
  locator?: string;
}

export interface Evidence {
  id: string;
  sourceId: string;
  evidenceType: EvidenceType;
  quote: string;
  locator?: string;
  strength: EvidenceStrength;
}

export interface Claim {
  id: string;
  statement: string;
  status: ClaimStatus;
  evidenceIds: string[];
  sourceSummary?: string;
  audience?: string;
}

export interface ScreenshotCandidate {
  id: string;
  title: string;
  description: string;
  filePath?: string;
  sourceUrl?: string;
  evidenceIds: string[];
}

export interface CompetitorAnchor {
  id: string;
  name: string;
  sourceUrl?: string;
  note?: string;
  evidenceIds: string[];
}

export interface TruthModel {
  id: string;
  generatedAt: string;
  project: {
    id: string;
    name: string;
    tagline: string;
    productUrl?: string;
    primaryCta: string;
  };
  audiences: string[];
  jobsToBeDone: string[];
  painPoints: string[];
  objections: string[];
  sources: SourceItem[];
  claims: Claim[];
  evidences: Evidence[];
  screenshots: ScreenshotCandidate[];
  competitors: CompetitorAnchor[];
  assumptions: string[];
}

export interface LaunchAsset {
  id: string;
  assetType: LaunchAssetType;
  title: string;
  body: string;
  cta: string;
  targetChannel: "developer_community" | "website" | "product_launch";
  sourceClaimIds: string[];
  sourceEvidenceIds: string[];
  structure: Record<string, string | string[]>;
  reviewStatus: ReviewStatus;
}

export interface ReviewIssue {
  id: string;
  issueType: ReviewIssueType;
  severity: ReviewSeverity;
  targetType: "truth_model" | "claim" | "asset" | "competitor";
  targetId: string;
  message: string;
  suggestion: string;
  status: "open" | "resolved" | "ignored";
}

export interface LaunchPack {
  generatedAt: string;
  truthModel: TruthModel;
  assets: LaunchAsset[];
  reviewIssues: ReviewIssue[];
  exportFormats: Array<"markdown" | "json">;
}
