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

const seedFile = "src/lib/first-slice-project.ts";

const ecommerceSeedChecks = [
  ["夏日清透防晒乳", "ecommerce demo project name"],
  ["SPF50+ PA++++", "sunscreen proof point"],
  ["油皮和混合皮通勤用户", "ecommerce audience"],
  ["高倍防晒也能轻薄成膜", "hero ecommerce claim"],
  ["玻尿酸保湿配方", "ingredient proof claim"],
  ["普通厚重防晒", "ecommerce comparison anchor"],
  ["产品主图", "ecommerce visual source"],
  ["立即体验", "ecommerce CTA"],
];

for (const [expected, note] of ecommerceSeedChecks) {
  assertContains(seedFile, expected, note);
}

assertNotContains(seedFile, "自动把 bug 报告整理成结构化问题单", "old BugReplay hero claim");
assertNotContains(seedFile, "前端团队与 QA 团队", "old software audience");
assertNotContains(seedFile, "问题单时间线截图", "old software visual source");

assertContains("data/projects.json", "[]", "reset persisted project list for seed rebuild");

console.log("ecommerce demo contract verified");
