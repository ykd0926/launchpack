import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  return readFileSync(join(root, path), "utf8");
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
    throw new Error(`${file} still contains ${note}: ${unexpected}`);
  }
}

const contractChecks = [
  {
    file: "src/lib/derived-product-truth.ts",
    expected: "export interface DerivedProductTruth",
    note: "derived truth contract",
  },
  {
    file: "src/lib/derived-product-truth.ts",
    expected: "export function deriveProductTruth",
    note: "derived truth compiler",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "export interface AvatarExplainerVideo",
    note: "avatar explainer contract",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "export interface AvatarExplainerProductionAudio",
    note: "production narration audio contract",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "export function buildAvatarExplainerVideo",
    note: "avatar explainer compiler",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "buildShortVideoHookLine",
    note: "short-video hook compaction",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "buildConsumerViralScenes",
    note: "consumer viral scene compiler",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "consumerHookLine",
    note: "consumer-facing hook line",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "humanizedTtsScript",
    note: "humanized TTS script metadata",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "voiceActingDirection",
    note: "voice acting direction metadata",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "isSunscreenProduct",
    note: "category-aware narration fallback",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "compactVideoLabel",
    note: "caption density control",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "productionAudio: AvatarExplainerProductionAudio",
    note: "render package production audio asset wiring",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: 'provider: "volcengine-doubao"',
    note: "recommended Chinese short-video TTS provider",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: 'voiceType: "BV700_streaming"',
    note: "recommended Doubao short-video voice type",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: 'encoding: "mp3"',
    note: "deliverable narration audio encoding",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: 'previewFallback: "browser-speech-synthesis"',
    note: "browser voice remains preview fallback only",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "先别划走",
    note: "customer-facing short-video opening",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "怕厚、怕白、怕黏",
    note: "compact customer subtitle",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: 'type: "hook"',
    note: "hook scene type",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: "compiledObjects:",
    note: "compiled object export bundle section",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: "avatarExplainerVideo",
    note: "avatar explainer export bundle wiring",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: "derivedTruth",
    note: "derived truth export bundle wiring",
  },
  {
    file: "src/app/projects/[projectId]/assets/page.tsx",
    expected: "avatarExplainerVideo",
    note: "assets page compiled video consumption",
  },
  {
    file: "src/app/projects/[projectId]/export/page.tsx",
    expected: "avatarExplainerVideo",
    note: "export page compiled video consumption",
  },
];

for (const check of contractChecks) {
  assertContains(check.file, check.expected, check.note);
}

const avatarVideoBannedTerms = [
  ["资料进来，素材包出去", "producer-facing workflow hook"],
  ["把产品资料放进来", "producer-facing workflow narration"],
  ["AI 素材演示片", "tool-demo title in consumer video"],
  ["证据资料仍在补充中", "operator evidence-gap headline in customer video"],
  ["证据资料待补充", "operator evidence-gap subtitle in customer video"],
  ["这条视频已经可以给出结构", "producer-facing structure explanation"],
  ["已经拿到这些依据", "operator evidence-source wording"],
  ["先把用户真正卡住的问题讲清楚", "producer-facing pain-point instruction"],
  ["真正的机制，不是堆很多说法", "producer-facing mechanism explanation"],
  ["如果你夏天也怕防晒厚重，这支可以先看完", "old long hook narration"],
  ["怕的就是：", "old long pain-point subtitle prefix"],
  ["更值得看的是：", "old long mechanism subtitle prefix"],
];

for (const [unexpected, note] of avatarVideoBannedTerms) {
  assertNotContains("src/lib/avatar-explainer-video.ts", unexpected, note);
}

assertNotContains(
  "src/lib/avatar-explainer-video.ts",
  'voiceType: "BV700_V2_streaming"',
  "V1-incompatible Doubao 2.0 voice default",
);

console.log("avatar explainer compiler contract verified");
