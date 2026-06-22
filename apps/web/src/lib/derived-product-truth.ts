import type {
  Claim,
  Evidence,
  FirstSliceProject,
  SourceItem,
} from "./first-slice-project";
import type { ChinaCreativeAnalysisResult, ChinaCreativeCandidateCase } from "./china-creative-collector";

export interface DerivedProductTruth {
  productCategory: string;
  heroBenefit: string;
  supportingBenefits: string[];
  targetPersona: string;
  usageMoments: string[];
  ingredientAnchors: string[];
  proofPoints: string[];
  riskClaims: string[];
  visualAnchors: string[];
  creativeImportSignals: string[];
  creativeImportCaseTitles: string[];
  creativeImportCandidateCases: ChinaCreativeCandidateCase[];
  creativeImportAnalysisResults: ChinaCreativeAnalysisResult[];
  ctaTarget: string;
}

function normalizeLine(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function uniqueLines(values: string[], maxCount: number) {
  return Array.from(
    new Set(values.map(normalizeLine).filter((value) => value.length > 0)),
  ).slice(0, maxCount);
}

function splitSentences(value: string) {
  return value
    .split(/[。！？!?;\n]/)
    .map((part) => normalizeLine(part))
    .filter((part) => part.length >= 4);
}

function rankClaims(claims: Claim[]) {
  return [...claims]
    .filter((claim) => claim.statement.trim().length > 0)
    .sort((left, right) => right.confidenceScore - left.confidenceScore);
}

function inferProductCategory(project: FirstSliceProject) {
  const corpus = [
    project.name,
    project.tagline,
    ...project.sources.map((source) => `${source.title} ${source.summary}`),
  ]
    .join(" ")
    .toLowerCase();

  if (/防晒|spf|乳液|面霜|精华|洁面|面膜|护肤/.test(corpus)) {
    return "护肤品";
  }

  if (/香水|香氛|护发|洗发|沐浴/.test(corpus)) {
    return "消费品";
  }

  if (/saas|工具|软件|bug|工程|开发/.test(corpus)) {
    return "软件工具";
  }

  return "产品";
}

function buildIngredientAnchors(sources: SourceItem[], evidences: Evidence[]) {
  const keywordMatches = sources.flatMap((source) => {
    const text = `${source.title} ${source.summary}`;
    const matches = text.match(
      /(烟酰胺|玻尿酸|神经酰胺|维C|维生素C|胜肽|积雪草|B5|角鲨烷|益生菌|胶原|配方|成分|机制)/gi,
    );

    return matches ?? [];
  });

  const evidenceSnippets = evidences
    .slice(0, 2)
    .flatMap((evidence) => splitSentences(evidence.quoteText).slice(0, 1));

  return uniqueLines([...keywordMatches, ...evidenceSnippets], 3);
}

function buildProofPoints(claims: Claim[], evidences: Evidence[]) {
  const claimProofs = rankClaims(claims)
    .filter((claim) => claim.claimStatus === "reviewed" || claim.claimStatus === "approved")
    .map((claim) => claim.statement);
  const evidenceProofs = evidences.flatMap((evidence) =>
    splitSentences(evidence.quoteText).slice(0, 1),
  );

  return uniqueLines([...claimProofs, ...evidenceProofs], 4);
}

function buildRiskClaims(claims: Claim[]) {
  return uniqueLines(
    claims
      .filter((claim) => claim.claimStatus === "weak" || claim.confidenceScore < 0.55)
      .map((claim) => claim.statement),
    3,
  );
}

function buildVisualAnchors(project: FirstSliceProject) {
  const sourceAnchors = project.sources
    .filter((source) => source.sourceType === "image" || source.title.includes("图") || source.title.includes("截图"))
    .map((source) => source.title);

  return uniqueLines([...project.screenshotCandidates, ...sourceAnchors], 4);
}

function buildUsageMoments(project: FirstSliceProject) {
  const audience = project.audienceProfiles[0];
  const sourceMoments = project.sources.flatMap((source) => splitSentences(source.summary).slice(0, 1));

  return uniqueLines(
    [
      audience?.jobToBeDone ?? "",
      ...(audience?.painPoints ?? []),
      ...sourceMoments,
    ],
    3,
  );
}

function buildCreativeImportSignals(project: FirstSliceProject) {
  return uniqueLines(
    (project.creativeImports ?? []).flatMap((creativeImport) => [
      ...creativeImport.topSignals,
      ...creativeImport.candidateCases.flatMap((candidateCase) => candidateCase.publicSignalLabels),
      ...creativeImport.analysisResults.flatMap((analysisResult) => analysisResult.patternHints),
    ]),
    12,
  );
}

function buildCreativeImportCaseTitles(project: FirstSliceProject) {
  return uniqueLines(
    (project.creativeImports ?? []).flatMap((creativeImport) =>
      creativeImport.candidateCases.map((candidateCase) => candidateCase.title),
    ),
    6,
  );
}

function buildCreativeImportCandidateCases(project: FirstSliceProject): ChinaCreativeCandidateCase[] {
  return (project.creativeImports ?? [])
    .flatMap((creativeImport) => creativeImport.candidateCases)
    .filter((candidateCase) => Boolean(candidateCase?.id && candidateCase.platform))
    .slice(0, 40);
}

function buildCreativeImportAnalysisResults(project: FirstSliceProject): ChinaCreativeAnalysisResult[] {
  return (project.creativeImports ?? [])
    .flatMap((creativeImport) => creativeImport.analysisResults)
    .filter((analysisResult) => Boolean(analysisResult?.candidateId))
    .slice(0, 40);
}

export function deriveProductTruth(project: FirstSliceProject): DerivedProductTruth {
  const rankedClaims = rankClaims(project.claims);
  const heroBenefit = rankedClaims[0]?.statement.trim() || project.tagline.trim() || project.name.trim();
  const supportingBenefits = uniqueLines(
    rankedClaims.slice(1).map((claim) => claim.statement),
    3,
  );
  const audience = project.audienceProfiles[0];
  const targetPersona = audience?.name.trim() || "目标用户";
  const ingredientAnchors = buildIngredientAnchors(project.sources, project.evidences);
  const proofPoints = buildProofPoints(project.claims, project.evidences);
  const riskClaims = buildRiskClaims(project.claims);
  const visualAnchors = buildVisualAnchors(project);
  const usageMoments = buildUsageMoments(project);
  const creativeImportSignals = buildCreativeImportSignals(project);
  const creativeImportCaseTitles = buildCreativeImportCaseTitles(project);
  const creativeImportCandidateCases = buildCreativeImportCandidateCases(project);
  const creativeImportAnalysisResults = buildCreativeImportAnalysisResults(project);

  return {
    productCategory: inferProductCategory(project),
    heroBenefit,
    supportingBenefits:
      supportingBenefits.length > 0 ? supportingBenefits : uniqueLines([project.tagline], 1),
    targetPersona,
    usageMoments,
    ingredientAnchors:
      ingredientAnchors.length > 0 ? ingredientAnchors : uniqueLines(proofPoints, 2),
    proofPoints,
    riskClaims,
    visualAnchors,
    creativeImportSignals,
    creativeImportCaseTitles,
    creativeImportCandidateCases,
    creativeImportAnalysisResults,
    ctaTarget: project.primaryCta.trim() || `了解${project.name}`,
  };
}
