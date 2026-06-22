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

const collector = "src/lib/china-creative-collector.ts";
const packageJson = "package.json";

const collectorChecks = [
  ["interface ChinaCreativeProductTypeStructureProfile", "product-type structure profile contract"],
  ["productTypeStructureProfiles", "product-type structure profile table"],
  ["function resolveProductTypeStructureProfile", "product-type structure resolver"],
  ["preferredStructureSequence: ChinaCreativeTemplateStructureStep[]", "preferred structure sequence field"],
  ["buildTemplateStructureSequence(productPatternType", "structure builder receives product type"],
  ["resolveProductTypeStructureProfile(productPatternType)", "playbook uses product-type profile"],
  ['productPatternType: "software_tool"', "software-specific playbook profile"],
  ['productPatternType: "food_beverage"', "food-specific playbook profile"],
  ['productPatternType: "fashion_lifestyle"', "fashion-specific playbook profile"],
  ['productPatternType: "home_lifestyle"', "home-specific playbook profile"],
  ['productPatternType: "knowledge_service"', "knowledge-specific playbook profile"],
  ['software-result-screen-first', "software material focus rule"],
  ['food-sensory-action-first', "food material focus rule"],
  ['fashion-fit-result-first', "fashion material focus rule"],
  ['home-before-after-first', "home material focus rule"],
  ['knowledge-deliverable-preview-first', "knowledge material focus rule"],
  ['"fullscreen-material", "typewriter-proof", "micro-caption", "corner-guide", "save-export"', "software sequence differs from skincare"],
  ['"fullscreen-material", "corner-guide", "micro-caption", "typewriter-proof", "save-export"', "food sequence differs from software"],
  ['"fullscreen-material", "micro-caption", "corner-guide", "typewriter-proof", "save-export"', "fashion sequence differs from food"],
  ['"fullscreen-material", "typewriter-proof", "corner-guide", "micro-caption", "save-export"', "home sequence differs from fashion"],
  ['"fullscreen-material", "micro-caption", "typewriter-proof", "save-export", "corner-guide"', "knowledge sequence differs from ecommerce endings"],
];

for (const [expected, note] of collectorChecks) {
  assertContains(collector, expected, note);
}

for (const file of [collector]) {
  assertNotContains(file, "connectorSchema", "connector schema in product-type playbook structure");
  assertNotContains(file, "attemptSchema", "attempt schema in product-type playbook structure");
  assertNotContains(file, "credentialStore", "credential store in product-type playbook structure");
  assertNotContains(file, "downloadRawVideo", "raw video download in product-type playbook structure");
}

assertContains(packageJson, '"test:product-type-playbook-structure"', "package script");

console.log("product-type playbook structure contract verified");
