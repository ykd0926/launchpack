import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const readme = await readFile("README.md", "utf8");
const gitignore = await readFile(".gitignore", "utf8");

assert.equal(packageJson.private, true, "root package must stay private");
assert.equal(packageJson.type, "module", "root package should use ESM scripts");

for (const scriptName of [
  "lint",
  "build",
  "test",
  "demo:launchpack",
  "setup:launchpack",
  "lint:launchpack",
  "build:launchpack",
  "test:launchpack",
]) {
  assert.ok(packageJson.scripts?.[scriptName], `missing root script: ${scriptName}`);
}

assert.match(
  packageJson.scripts["demo:launchpack"],
  /packages\/launchpack-cli\/dist\/cli\.js compile \.\/examples\/bugreplay\/product\.json --out \.\/examples\/bugreplay\/output/,
  "demo script should compile the safe BugReplay fixture",
);

assert.match(
  readme,
  /Turn your README, website copy, and screenshots into an evidence-backed launch pack\./,
  "README should expose the open-source positioning line",
);
assert.match(readme, /local CLI\/SDK preview/, "README should identify this as a local preview");
assert.match(readme, /packages\/launchpack-core/, "README should link the core package");
assert.match(readme, /packages\/launchpack-cli/, "README should link the CLI package");
assert.match(readme, /examples\/bugreplay/, "README should link the safe demo");

for (const command of [
  /npm\.cmd run setup:launchpack/,
  /npm\.cmd run build:launchpack/,
  /npm\.cmd run demo:launchpack/,
]) {
  assert.match(readme, command, `README should include local command: ${command}`);
}

for (const ignoredPath of ["node_modules/", "dist/", ".next/", "examples/bugreplay/output/"]) {
  assert.match(gitignore, new RegExp(escapeRegExp(ignoredPath)), `.gitignore should ignore ${ignoredPath}`);
}

for (const boundaryTerm of [
  /CRM/i,
  /lead scraping/i,
  /auto-posting/i,
  /cold DM automation/i,
  /contact-list enrichment/i,
  /generic AI writer/i,
]) {
  assert.match(readme, boundaryTerm, `README should name the forbidden boundary: ${boundaryTerm}`);
}

for (const forbiddenPromise of [
  /supports?\s+(?:.*\s)?CRM/i,
  /supports?\s+(?:.*\s)?lead scraping/i,
  /supports?\s+(?:.*\s)?auto-posting/i,
  /supports?\s+(?:.*\s)?cold DM/i,
  /supports?\s+(?:.*\s)?contact-list enrichment/i,
  /automates?\s+(?:.*\s)?outreach/i,
  /provides?\s+(?:.*\s)?customer lists?/i,
  /browser publishing\s+automation/i,
  /social-platform automation\s+feature/i,
]) {
  assert.doesNotMatch(readme, forbiddenPromise, `README should not promise forbidden capability: ${forbiddenPromise}`);
}

console.log("open-source root entry verified");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
