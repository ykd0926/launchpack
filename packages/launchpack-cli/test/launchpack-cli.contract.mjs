import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const packageDir = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const cliPath = path.join(packageDir, "dist", "cli.js");
const tmpRoot = await mkdtemp(path.join(tmpdir(), "launchpack-cli-"));

try {
  const jsonInput = path.join(tmpRoot, "product.json");
  const jsonOut = path.join(tmpRoot, "json-out");

  await writeFile(
    jsonInput,
    JSON.stringify(
      {
        id: "bugreplay",
        name: "BugReplay",
        tagline: "Replay browser bug reports from local product materials.",
        productUrl: "https://example.com/bugreplay",
        primaryCta: "Open the local demo",
        audiences: ["Indie developers"],
        painPoints: ["Bug reports arrive without console context."],
        materials: [
          {
            id: "readme",
            sourceType: "readme",
            title: "README",
            content: "Local replay packets include console logs and reproduction steps.",
          },
        ],
        evidence: [
          {
            id: "ev-readme",
            sourceId: "readme",
            evidenceType: "feature",
            quote: "Local replay packets include console logs and reproduction steps.",
            strength: "high",
          },
        ],
        claims: [
          {
            id: "claim-readme",
            statement: "BugReplay creates local replay packets with logs and reproduction steps.",
            evidenceIds: ["ev-readme"],
          },
        ],
      },
      null,
      2,
    ),
  );

  await execFileAsync(process.execPath, [cliPath, "compile", jsonInput, "--out", jsonOut], {
    cwd: packageDir,
  });

  const truthModelJson = JSON.parse(await readFile(path.join(jsonOut, "truth-model.json"), "utf8"));
  const launchPackMarkdown = await readFile(path.join(jsonOut, "launch-pack.md"), "utf8");
  const launchPackJson = JSON.parse(await readFile(path.join(jsonOut, "launch-pack.json"), "utf8"));
  const reviewReportJson = JSON.parse(await readFile(path.join(jsonOut, "review-report.json"), "utf8"));

  assert.equal(truthModelJson.project.name, "BugReplay");
  assert.match(launchPackMarkdown, /Launch Pack: BugReplay/);
  assert.equal(launchPackJson.assets.length, 3);
  assert.ok(Array.isArray(reviewReportJson.issues));

  const markdownInput = path.join(tmpRoot, "README.md");
  const markdownOut = path.join(tmpRoot, "markdown-out");

  await writeFile(
    markdownInput,
    [
      "# ReadmeLaunch",
      "",
      "Turn README proof into a small launch pack.",
      "",
      "## Evidence",
      "- Captures the product promise, setup flow, and changelog notes from local markdown.",
      "- Exports reviewable markdown and JSON without posting anywhere.",
    ].join("\n"),
  );

  await execFileAsync(process.execPath, [cliPath, "compile", markdownInput, "--out", markdownOut], {
    cwd: packageDir,
  });

  const markdownTruth = JSON.parse(await readFile(path.join(markdownOut, "truth-model.json"), "utf8"));
  const markdownPack = await readFile(path.join(markdownOut, "launch-pack.md"), "utf8");

  assert.equal(markdownTruth.project.name, "ReadmeLaunch");
  assert.match(markdownPack, /ReadmeLaunch/);

  const combinedOutput = `${launchPackMarkdown}\n${JSON.stringify(launchPackJson)}\n${markdownPack}`;
  assert.doesNotMatch(combinedOutput, /smtp|lead scrape|auto-post|contact list/i);
} finally {
  await rm(tmpRoot, { recursive: true, force: true });
}
