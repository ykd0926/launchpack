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
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const exportPage = "src/app/projects/[projectId]/export/page.tsx";
const packageJson = "package.json";

const pageChecks = [
  ["data-export-final-handoff-status", "final handoff status panel marker"],
  ["data-final-handoff-step=\"rendered-video\"", "rendered video step marker"],
  ["data-final-handoff-step=\"publish-ready\"", "publish-ready step marker"],
  ["data-final-handoff-step=\"receipt-writeback\"", "receipt writeback step marker"],
  ["成片已生成", "customer-facing rendered video wording"],
  ["去发布", "customer-facing publish action wording"],
  ["回执已写回", "customer-facing receipt wording"],
  ["videoTask?.mediaReadinessGate.renderedAssetPath", "status reads rendered video path"],
  ["browserAssistedDistributionTask.productionPipeline.readyForDistribution", "status reads distribution readiness"],
  ["latestVideoSubmittedEvent?.publishReceipt?.externalAcknowledgement", "status reads acknowledgement writeback"],
  ["latestVideoAcknowledgementLabel", "status renders latest acknowledgement label"],
  ["latestVideoSubmittedAcknowledgementHref", "status links to acknowledgement fallback"],
];

for (const [expected, note] of pageChecks) {
  assertContains(exportPage, expected, note);
}

for (const unexpected of ["attemptSchema", "connectorSchema", "connectorJob", "credentialStore"]) {
  assertNotContains(exportPage, unexpected, "new platform execution schema");
}

assertContains(packageJson, "\"test:export-final-handoff-status\"", "package script");

console.log("export final handoff status contract verified");
