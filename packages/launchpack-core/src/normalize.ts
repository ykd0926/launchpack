import type {
  Claim,
  CompetitorAnchor,
  Evidence,
  ProductSource,
  ScreenshotCandidate,
  SourceItem,
  TruthModel,
} from "./types.js";
import { cleanList, cleanText, stableId, unique } from "./utils.js";

export interface NormalizeOptions {
  generatedAt?: string;
}

export function normalizeProductSource(
  source: ProductSource,
  options: NormalizeOptions = {},
): TruthModel {
  const projectName = cleanText(source.name) || "Untitled product";
  const projectId = cleanText(source.id) || stableId("project", projectName);
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const explicitMaterials = Array.isArray(source.materials) ? source.materials : [];
  const sources: SourceItem[] = explicitMaterials
    .map((material, index) => {
      const title = cleanText(material.title) || material.sourceType;
      return {
        id: cleanText(material.id) || stableId("source", `${material.sourceType}-${title}`, index),
        sourceType: material.sourceType,
        title,
        sourceUrl: cleanText(material.sourceUrl) || undefined,
        content: cleanText(material.content),
        locator: cleanText(material.locator) || undefined,
      };
    })
    .filter((material) => material.content || material.sourceUrl || material.title);

  addTextSource(sources, "readme", "README", source.readme);
  addTextSource(sources, "website", "Website copy", source.websiteCopy);
  addTextSource(sources, "changelog", "Changelog", source.changelog);

  const fallbackSourceId = sources[0]?.id ?? stableId("source", projectName);
  if (sources.length === 0) {
    sources.push({
      id: fallbackSourceId,
      sourceType: "founder_note",
      title: "Structured input",
      content: cleanText(source.tagline),
    });
  }

  const evidences: Evidence[] = (source.evidence ?? [])
    .map((evidence, index) => ({
      id: cleanText(evidence.id) || stableId("evidence", evidence.quote, index),
      sourceId: cleanText(evidence.sourceId) || fallbackSourceId,
      evidenceType: evidence.evidenceType,
      quote: cleanText(evidence.quote),
      locator: cleanText(evidence.locator) || undefined,
      strength: evidence.strength ?? "medium",
    }))
    .filter((evidence) => evidence.quote);

  const evidenceIds = new Set(evidences.map((evidence) => evidence.id));
  const claims: Claim[] = (source.claims ?? [])
    .map((claim, index) => {
      const linkedEvidenceIds = unique(
        (claim.evidenceIds ?? []).map(cleanText).filter((id) => evidenceIds.has(id)),
      );

      const status = linkedEvidenceIds.length > 0 ? ("reviewed" as const) : ("weak" as const);

      return {
        id: cleanText(claim.id) || stableId("claim", claim.statement, index),
        statement: cleanText(claim.statement),
        status,
        evidenceIds: linkedEvidenceIds,
        sourceSummary: cleanText(claim.sourceSummary) || undefined,
        audience: cleanText(claim.audience) || undefined,
      };
    })
    .filter((claim) => claim.statement);

  const tagline = cleanText(source.tagline);
  if (claims.length === 0 && tagline) {
    claims.push({
      id: stableId("claim", tagline),
      statement: tagline,
      status: "weak",
      evidenceIds: [],
    });
  }

  const screenshots: ScreenshotCandidate[] = (source.screenshots ?? [])
    .map((screenshot, index) => ({
      id: cleanText(screenshot.id) || stableId("screenshot", screenshot.title, index),
      title: cleanText(screenshot.title),
      description: cleanText(screenshot.description),
      filePath: cleanText(screenshot.filePath) || undefined,
      sourceUrl: cleanText(screenshot.sourceUrl) || undefined,
      evidenceIds: unique((screenshot.evidenceIds ?? []).map(cleanText).filter((id) => evidenceIds.has(id))),
    }))
    .filter((screenshot) => screenshot.title);

  const competitors: CompetitorAnchor[] = (source.competitors ?? [])
    .map((competitor, index) => ({
      id: cleanText(competitor.id) || stableId("competitor", competitor.name, index),
      name: cleanText(competitor.name),
      sourceUrl: cleanText(competitor.sourceUrl) || undefined,
      note: cleanText(competitor.note) || undefined,
      evidenceIds: unique((competitor.evidenceIds ?? []).map(cleanText).filter((id) => evidenceIds.has(id))),
    }))
    .filter((competitor) => competitor.name);

  const assumptions = buildAssumptions(source, claims.length, evidences.length, competitors.length);

  return {
    id: `${projectId}:truth-model`,
    generatedAt,
    project: {
      id: projectId,
      name: projectName,
      tagline: cleanText(source.tagline),
      productUrl: cleanText(source.productUrl) || undefined,
      primaryCta: cleanText(source.primaryCta),
    },
    audiences: cleanList(source.audiences),
    jobsToBeDone: cleanList(source.jobsToBeDone),
    painPoints: cleanList(source.painPoints),
    objections: cleanList(source.objections),
    sources,
    claims,
    evidences,
    screenshots,
    competitors,
    assumptions,
  };
}

function addTextSource(
  sources: SourceItem[],
  sourceType: SourceItem["sourceType"],
  title: string,
  content: unknown,
) {
  const normalizedContent = cleanText(content);

  if (!normalizedContent) {
    return;
  }

  sources.push({
    id: stableId("source", `${sourceType}-${title}`, sources.length),
    sourceType,
    title,
    content: normalizedContent,
  });
}

function buildAssumptions(
  source: ProductSource,
  claimCount: number,
  evidenceCount: number,
  competitorCount: number,
) {
  const assumptions: string[] = [];

  if (claimCount === 0) {
    assumptions.push("No explicit claims were provided; generated assets should stay conservative.");
  }

  if (evidenceCount === 0) {
    assumptions.push("No evidence anchors were provided; review should block strong proof language.");
  }

  if (competitorCount === 0) {
    assumptions.push("No competitor or workflow anchor was provided; comparison output needs manual review.");
  }

  if (!cleanText(source.primaryCta)) {
    assumptions.push("No primary CTA was provided; export should keep CTA language provisional.");
  }

  return assumptions;
}
