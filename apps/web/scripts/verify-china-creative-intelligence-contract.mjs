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

const intelligenceFile = "src/lib/china-creative-intelligence.ts";

const intelligenceChecks = [
  ["export type ChinaCreativePlatform", "domestic platform enum"],
  ['"douyin"', "Douyin platform seed"],
  ['"xiaohongshu"', "Xiaohongshu platform seed"],
  ["ChinaCreativeIntelligenceCase", "creative intelligence case contract"],
  ["performanceSignals", "performance signal model"],
  ["copyPattern", "copy pattern model"],
  ["visualPattern", "visual pattern model"],
  ["videoTimelinePattern", "video timeline pattern model"],
  ["complianceGuards", "China platform compliance guards"],
  ["sourcePolicy", "source policy metadata"],
  ["不存储第三方原视频", "no raw third-party video storage policy"],
  ["selectChinaCreativePattern", "creative pattern selector"],
];

for (const [expected, note] of intelligenceChecks) {
  assertContains(intelligenceFile, expected, note);
}

const wiringChecks = [
  ["selectChinaCreativePattern", "copy compiler consumes China creative intelligence"],
  ["selectedCreativePattern", "selected pattern is visible to copy logic"],
  ["hookFormula", "hook formula drives output"],
  ["subtitleDensity", "subtitle density drives Douyin script"],
];

for (const [expected, note] of wiringChecks) {
  assertContains("src/lib/platform-viral-copy.ts", expected, note);
}

const assetsPageChecks = [
  ["selectChinaCreativePattern", "assets page selects domestic creative patterns"],
  ['data-china-creative-intelligence="assets"', "assets page renders intelligence evidence panel"],
  ["国内爆款模式依据", "China-first evidence panel heading"],
  ["抖音", "Douyin evidence label"],
  ["小红书", "Xiaohongshu evidence label"],
];

for (const [expected, note] of assetsPageChecks) {
  assertContains("src/app/projects/[projectId]/assets/page.tsx", expected, note);
}

console.log("china creative intelligence contract verified");
