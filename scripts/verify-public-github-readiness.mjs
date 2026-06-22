import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

const MAX_PUBLIC_FILE_BYTES = 1024 * 1024;
const TEXT_EXTENSIONS = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);
const TEXT_BASENAMES = new Set([".gitignore", "LICENSE", "README"]);

const rootPackage = readJson("package.json");
const corePackage = readJson("packages/launchpack-core/package.json");
const cliPackage = readJson("packages/launchpack-cli/package.json");
const readme = readText("README.md");
const readmeZh = readText("README.zh-CN.md");
const gitignore = readText(".gitignore");
const license = readText("LICENSE");
const cliSource = readText("packages/launchpack-cli/src/cli.ts");

assert.match(license, /^MIT License/m, "LICENSE must be MIT");
assert.match(license, /Copyright \(c\) 2026 Yang Kaidi/, "LICENSE must use 2026 Yang Kaidi");

for (const [name, packageJson] of [
  ["root", rootPackage],
  ["core", corePackage],
  ["cli", cliPackage],
]) {
  assert.equal(packageJson.private, true, `${name} package must remain private before npm publish`);
  assert.equal(packageJson.publishConfig, undefined, `${name} package must not add npm publish config yet`);
}

assert.match(cliSource, /from "@launchpack\/core"/, "CLI should import @launchpack/core");
assert.doesNotMatch(cliSource, /\.\.\/\.\.\/launchpack-core\/dist\/index\.js/, "CLI should not import core dist by relative path");
assert.equal(cliPackage.dependencies?.["@launchpack/core"], "file:../launchpack-core", "CLI should keep local file dependency");

for (const content of [readme, readmeZh]) {
  for (const command of [
    /npm\.cmd run setup:launchpack/,
    /npm\.cmd run build:launchpack/,
    /npm\.cmd run demo:launchpack/,
  ]) {
    assert.match(content, command, `Quick Start should include local command: ${command}`);
  }

  assertNpxOnlyAfterPublish(content);
}

for (const ignoredPath of [
  "node_modules/",
  "dist/",
  ".next/",
  ".github/",
  "apps/web/",
  "docs/",
  "examples/bugreplay/output/",
  "packages/personal-signal-research/",
]) {
  assert.match(gitignore, new RegExp(escapeRegExp(ignoredPath)), `.gitignore should ignore ${ignoredPath}`);
}

const publicCandidates = git(["ls-files", "-co", "--exclude-standard", "-z"])
  .split("\0")
  .filter(Boolean);

const privateOperationalPrefixes = [
  ".github/",
  "apps/web/",
  "docs/",
  "packages/personal-signal-research/",
  "scripts/customer-validation/",
];
const privateOperationalHits = publicCandidates.filter((filePath) =>
  privateOperationalPrefixes.some((prefix) => normalizeGitPath(filePath).startsWith(prefix)),
);

assert.deepEqual(
  privateOperationalHits,
  [],
  "internal workspace files, app code, customer-validation drafts, and SMTP helper scripts must stay out of the public GitHub candidate set",
);

const oversized = publicCandidates
  .filter((filePath) => statSync(filePath).isFile())
  .map((filePath) => ({ filePath, size: statSync(filePath).size }))
  .filter(({ size }) => size > MAX_PUBLIC_FILE_BYTES);

assert.deepEqual(
  oversized,
  [],
  `public candidate files should stay below ${MAX_PUBLIC_FILE_BYTES} bytes; move generated assets to ignored paths`,
);

const secretPatterns = [
  /sk-proj-[A-Za-z0-9_-]{20,}/,
  /sk-[A-Za-z0-9_-]{20,}/,
  /OPENAI_API_KEY\s*=\s*[^\s#]+/,
  /api[_-]?key\s*[:=]\s*['"][^'"]+/i,
  /secret\s*[:=]\s*['"][^'"]+/i,
  /password\s*[:=]\s*['"][^'"]+/i,
  /AKIA[0-9A-Z]{16}/,
];
const secretHits = [];

for (const filePath of publicCandidates) {
  if (!isLikelyTextFile(filePath) || !statSync(filePath).isFile()) {
    continue;
  }

  const content = readFileSync(filePath, "utf8");

  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      secretHits.push(`${filePath}: ${pattern}`);
    }
  }
}

assert.deepEqual(secretHits, [], "public candidate files should not contain common secret patterns");

const remotes = git(["remote", "-v"]).trim();
if (remotes.length > 0) {
  assert.match(
    remotes,
    /github\.com[:/]ykd0926\/launchpack(?:\.git)?/,
    "repo remote should point to the chosen public GitHub repository",
  );
}

console.log("public GitHub readiness verified");

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function readText(filePath) {
  return readFileSync(filePath, "utf8");
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function assertNpxOnlyAfterPublish(content) {
  const npxIndex = content.indexOf("npx launchpack");

  if (npxIndex === -1) {
    return;
  }

  const allowedSectionMarkers = [
    "After npm Publish",
    "future npm release",
    "npm 状态",
    "未来发布后",
    "当前还没有发布 npm 包",
  ];
  const markerIndex = Math.max(...allowedSectionMarkers.map((marker) => content.lastIndexOf(marker, npxIndex)));
  assert.ok(
    markerIndex !== -1,
    "`npx launchpack` may only appear in an After npm Publish / future npm release section",
  );
}

function isLikelyTextFile(filePath) {
  const basename = path.basename(filePath);
  return TEXT_BASENAMES.has(basename) || TEXT_EXTENSIONS.has(path.extname(filePath));
}

function normalizeGitPath(filePath) {
  return filePath.replace(/\\/g, "/");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
