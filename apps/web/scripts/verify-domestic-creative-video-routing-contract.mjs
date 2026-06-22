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

const avatarVideo = "src/lib/avatar-explainer-video.ts";
const videoPackageRoute = "src/app/api/projects/[projectId]/video-package/route.ts";
const packageJson = "package.json";

const avatarChecks = [
  ["selectChinaCreativePattern", "video compiler selects a domestic creative pattern"],
  ["SelectedChinaCreativePattern", "video compiler carries the selected China pattern type"],
  ["domesticCreativePattern: SelectedChinaCreativePattern", "render package exposes selected domestic pattern"],
  ["domesticCreativePattern: selectedChinaCreativePattern", "render package writes selected domestic pattern"],
  ["domesticPatternCaseId", "per-scene directives preserve the source pattern case id"],
  ["domesticVisualCue", "per-scene directives carry visual guidance from domestic pattern"],
  ["domesticTimelineBeat", "per-scene directives carry timeline beat from domestic pattern"],
  ["domesticSubtitleDensity", "per-scene directives carry subtitle density from domestic pattern"],
  ["selectedChinaCreativePattern.visualPattern.motionCue", "scene instructions consume domestic visual cues"],
  ["selectedChinaCreativePattern.videoTimelinePattern.firstThreeSeconds", "hook timing consumes domestic timeline"],
  ["selectedChinaCreativePattern.videoTimelinePattern.subtitleDensity", "render text density consumes domestic subtitle density"],
  ["selectedChinaCreativePattern.complianceGuards", "render spec carries domestic compliance guards"],
];

for (const [expected, note] of avatarChecks) {
  assertContains(avatarVideo, expected, note);
}

const packageChecks = [
  ["domesticCreativePattern: video.renderPackage.domesticCreativePattern", "download package includes selected domestic creative pattern"],
  ['"国内爆款模式"', "package summary exposes domestic pattern evidence"],
];

for (const [expected, note] of packageChecks) {
  assertContains(videoPackageRoute, expected, note);
}

for (const file of [avatarVideo, videoPackageRoute]) {
  assertNotContains(file, "connector schema", "connector schema copy");
  assertNotContains(file, "attempt schema", "attempt schema copy");
  assertNotContains(file, "credentialStore", "credential storage");
}

assertContains(packageJson, '"test:domestic-creative-video-routing"', "package script");

console.log("domestic creative video routing contract verified");
