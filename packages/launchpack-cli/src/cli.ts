#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  compileLaunchPack,
  exportLaunchPackJson,
  exportLaunchPackMarkdown,
  type ProductClaimInput,
  type ProductEvidenceInput,
  type ProductMaterialInput,
  type ProductSource,
} from "@launchpack/core";

interface CompileArgs {
  inputPath: string;
  outDir: string;
}

async function main(argv = process.argv.slice(2)) {
  const [command, ...rest] = argv;

  if (!command || command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command !== "compile") {
    throw new Error(`Unknown command "${command}". Expected "compile".`);
  }

  const args = parseCompileArgs(rest);
  const inputPath = path.resolve(args.inputPath);
  const outDir = path.resolve(args.outDir);
  const productSource = await readProductSource(inputPath);
  const launchPack = compileLaunchPack(productSource);

  await mkdir(outDir, { recursive: true });
  await writeFile(
    path.join(outDir, "truth-model.json"),
    JSON.stringify(launchPack.truthModel, null, 2),
  );
  await writeFile(path.join(outDir, "launch-pack.md"), exportLaunchPackMarkdown(launchPack));
  await writeFile(path.join(outDir, "launch-pack.json"), exportLaunchPackJson(launchPack));
  await writeFile(
    path.join(outDir, "review-report.json"),
    JSON.stringify(
      {
        generatedAt: launchPack.generatedAt,
        issueCount: launchPack.reviewIssues.length,
        blockerCount: launchPack.reviewIssues.filter((issue) => issue.severity === "blocker").length,
        issues: launchPack.reviewIssues,
      },
      null,
      2,
    ),
  );

  process.stdout.write(`Launch pack compiled to ${outDir}\n`);
}

function parseCompileArgs(argv: string[]): CompileArgs {
  const inputPath = argv.find((arg) => !arg.startsWith("-"));
  const outFlagIndex = argv.indexOf("--out");
  const outDir = outFlagIndex >= 0 ? argv[outFlagIndex + 1] : undefined;

  if (!inputPath) {
    throw new Error("Missing input path. Example: launchpack compile ./product.json --out ./out");
  }

  if (!outDir || outDir.startsWith("-")) {
    throw new Error("Missing --out directory. Example: launchpack compile ./product.json --out ./out");
  }

  return {
    inputPath,
    outDir,
  };
}

async function readProductSource(inputPath: string): Promise<ProductSource> {
  const raw = await readFile(inputPath, "utf8");
  const extension = path.extname(inputPath).toLowerCase();

  if (extension === ".json") {
    return normalizeJsonInput(JSON.parse(raw), inputPath);
  }

  if (extension === ".md" || extension === ".markdown") {
    return parseMarkdownReadme(raw, inputPath);
  }

  throw new Error("Unsupported input type. Use local .json, .md, or .markdown files.");
}

function normalizeJsonInput(value: unknown, inputPath: string): ProductSource {
  if (!value || typeof value !== "object") {
    throw new Error(`JSON input must be an object: ${inputPath}`);
  }

  const productSource = value as ProductSource;

  if (typeof productSource.name !== "string" || !productSource.name.trim()) {
    throw new Error("JSON input must include a non-empty name field.");
  }

  return productSource;
}

function parseMarkdownReadme(raw: string, inputPath: string): ProductSource {
  const lines = raw.split(/\r?\n/);
  const title = findMarkdownTitle(lines) || path.basename(inputPath, path.extname(inputPath));
  const tagline = findFirstParagraph(lines) || `Launch pack for ${title}`;
  const bullets = lines
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean);
  const material: ProductMaterialInput = {
    id: "readme",
    sourceType: "readme",
    title: path.basename(inputPath),
    content: raw,
  };
  const evidence: ProductEvidenceInput[] = bullets.slice(0, 6).map((bullet, index) => ({
    id: `ev-readme-${index + 1}`,
    sourceId: "readme",
    evidenceType: inferEvidenceType(bullet),
    quote: bullet,
    strength: index < 2 ? "medium" : "low",
  }));
  const claims: ProductClaimInput[] =
    evidence.length > 0
      ? evidence.slice(0, 3).map((item, index) => ({
          id: `claim-readme-${index + 1}`,
          statement: item.quote,
          evidenceIds: [item.id ?? `ev-readme-${index + 1}`],
        }))
      : [
          {
            id: "claim-readme-tagline",
            statement: tagline,
            evidenceIds: [],
          },
        ];

  return {
    id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "readme-launch",
    name: title,
    tagline,
    primaryCta: inferMarkdownCta(raw),
    audiences: ["Developers evaluating a local product README"],
    jobsToBeDone: ["turn README evidence into a reviewable launch pack"],
    painPoints: ["README, website copy, screenshots, and changelog notes can drift before launch."],
    materials: [material],
    evidence,
    claims,
  };
}

function findMarkdownTitle(lines: string[]): string | undefined {
  return lines
    .map((line) => line.trim())
    .find((line) => line.startsWith("# "))
    ?.replace(/^#\s+/, "")
    .trim();
}

function findFirstParagraph(lines: string[]): string | undefined {
  return lines
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith("#") && !line.startsWith("-") && !line.startsWith("*"));
}

function inferEvidenceType(value: string): ProductEvidenceInput["evidenceType"] {
  const normalized = value.toLowerCase();

  if (normalized.includes("screenshot") || normalized.includes("image")) {
    return "screenshot";
  }

  if (normalized.includes("vs") || normalized.includes("compare") || normalized.includes("alternative")) {
    return "comparison";
  }

  if (normalized.includes("changelog") || normalized.includes("release")) {
    return "changelog";
  }

  return "feature";
}

function inferMarkdownCta(raw: string): string {
  const linkMatch = raw.match(/\[([^\]]+)\]\(([^)]+)\)/);

  if (linkMatch?.[1]) {
    return `Open ${linkMatch[1].trim()}`;
  }

  return "Review the local README pack";
}

function printHelp() {
  process.stdout.write(
    [
      "Launch Pack Compiler",
      "",
      "Usage:",
      "  launchpack compile ./product.json --out ./out/bugreplay",
      "  launchpack compile ./README.md --out ./out/readme-launch",
      "",
      "Outputs:",
      "  truth-model.json",
      "  launch-pack.md",
      "  launch-pack.json",
      "  review-report.json",
    ].join("\n"),
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
