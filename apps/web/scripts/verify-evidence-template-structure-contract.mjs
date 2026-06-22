import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  const fullPath = join(root, path);

  if (!existsSync(fullPath)) {
    throw new Error(`${path} does not exist`);
  }

  return readFileSync(fullPath, "utf8");
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not introduce ${note}: ${unexpected}`);
  }
}

function assertFunctionOrder(file, functionName, earlier, later, note) {
  const content = read(file);
  const start = content.indexOf(`function ${functionName}`);

  if (start === -1) {
    throw new Error(`${file} is missing function ${functionName}`);
  }

  const end = content.indexOf("\n}\n\nfunction", start);
  const body = content.slice(start, end === -1 ? undefined : end);
  const earlierIndex = body.indexOf(earlier);
  const laterIndex = body.indexOf(later);

  if (earlierIndex === -1 || laterIndex === -1 || earlierIndex > laterIndex) {
    throw new Error(`${file} has wrong ${note}: expected ${earlier} before ${later}`);
  }
}

const composition = "src/lib/avatar-explainer-composition.ts";
const packageJson = "package.json";

const checks = [
  ["interface EvidenceTemplateStructurePlanStep", "scene-level evidence template structure plan"],
  ["function buildEvidenceTemplateStructurePlan", "domestic evidence beats compile into scene structure"],
  ["evidenceTemplateStructurePlan", "timeline metadata carries evidence template structure plan"],
  ["data-evidence-template-structure-plan", "root exposes evidence template structure sequence"],
  ["data-evidence-template-structure", "scene exposes its evidence template structure"],
  ["evidence-structure-fullscreen-material", "large-material evidence structure"],
  ["evidence-structure-typewriter-proof", "typewriter evidence structure"],
  ["evidence-structure-corner-guide", "right-bottom guide evidence structure"],
  ["evidence-structure-micro-caption", "short-caption evidence structure"],
  ["evidence-structure-save-export", "save/export closing evidence structure"],
  ['sceneType === "hook"', "hook scene keeps fullscreen material structure before keyword matching"],
  ['sceneType === "cta"', "cta scene owns save/export structure before keyword matching"],
  ['return "fullscreen-material";', "hook-safe fullscreen material fallback"],
  ['return "save-export";', "cta-safe save/export fallback"],
  ["applyEvidenceTemplateStructure", "runtime applies evidence structure classes to scenes"],
  [".evidence-structure-fullscreen-material", "fullscreen material CSS hook"],
  [".evidence-structure-typewriter-proof", "typewriter proof CSS hook"],
  [".evidence-structure-corner-guide", "corner guide CSS hook"],
  [".evidence-structure-micro-caption", "micro-caption CSS hook"],
  [".evidence-structure-save-export", "save/export CSS hook"],
  [".evidence-structure-save-export .single-focus-caption", "save/export caption safe-zone override"],
  ["bottom: 246px !important", "save/export caption stays above mobile action safe zone"],
];

for (const [expected, note] of checks) {
  assertContains(composition, expected, note);
}

assertNotContains(composition, "connectorSchema", "connector schema in evidence template structure");
assertNotContains(composition, "attemptSchema", "attempt schema in evidence template structure");
assertNotContains(composition, "credentialStore", "credential store in evidence template structure");
assertFunctionOrder(
  composition,
  "resolveEvidenceStructureId",
  'sceneType === "hook"',
  "/抖音|导出|收藏|save|export|close|cta/i",
  "hook scene keyword precedence",
);
assertFunctionOrder(
  composition,
  "resolveEvidenceStructureId",
  'sceneType === "cta"',
  "/抖音|导出|收藏|save|export|close|cta/i",
  "cta scene keyword precedence",
);
assertContains(packageJson, '"test:evidence-template-structure"', "package script");

console.log("evidence template structure contract verified");
