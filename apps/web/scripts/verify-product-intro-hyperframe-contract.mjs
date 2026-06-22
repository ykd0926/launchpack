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
    throw new Error(`${file} should not expose ${note}: ${unexpected}`);
  }
}

const checks = [
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "export function buildProductIntroHyperframeHtml",
    note: "product intro HyperFrames HTML generator",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: 'data-composition-id="product-intro-hyperframe"',
    note: "stable product intro composition id",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: 'data-preview-style="product-intro-hyperframe-v1"',
    note: "product intro visual style marker",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "const durationSeconds = 18",
    note: "short homepage intro duration",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: 'data-duration="${durationSeconds}"',
    note: "composition duration follows intro duration constant",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "scene-upload",
    note: "upload materials scene",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "scene-understand",
    note: "product understanding scene",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "scene-pack",
    note: "platform material pack scene",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "scene-distribute",
    note: "distribution confirmation scene",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "ResizeObserver",
    note: "responsive iframe preview scaling",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: 'data-motion-cut="product-led-v2"',
    note: "refined product-led video treatment marker",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "hero-product-shot",
    note: "realistic product hero visual layer",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "phone-story-preview",
    note: "mobile social post preview",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "video-storyboard-preview",
    note: "short-video storyboard preview",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "replay-control",
    note: "visible playback affordance for the intro",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: "scene-progress",
    note: "timeline progress indicator",
  },
  {
    file: "src/lib/product-intro-hyperframe.ts",
    expected: 'window.__timelines["product-intro-hyperframe"]',
    note: "HyperFrames timeline registration",
  },
  {
    file: "src/components/product-intro-hyperframe.tsx",
    expected: 'data-product-intro-hyperframe="homepage"',
    note: "homepage intro component marker",
  },
  {
    file: "src/components/product-intro-hyperframe.tsx",
    expected: "srcDoc={previewDocument}",
    note: "iframe renders generated composition",
  },
  {
    file: "src/components/product-intro-hyperframe.tsx",
    expected: "overflow: hidden;",
    note: "iframe document prevents internal scrollbars",
  },
  {
    file: "src/components/product-intro-hyperframe.tsx",
    expected: 'scrolling="no"',
    note: "iframe disables visual scroll chrome",
  },
];

for (const check of checks) {
  assertContains(check.file, check.expected, check.note);
}

const bannedTerms = [
  ["Truth Model", "internal truth-model term"],
  ["publishReceipt", "internal publish receipt field"],
  ["submitted", "internal submitted state"],
  ["Render Package", "internal render package wording"],
  ["composition HTML", "internal composition implementation detail"],
  ["connector", "connector/backend automation wording"],
  ["产品丢进来", "maker-facing casual wording"],
];

for (const [unexpected, note] of bannedTerms) {
  assertNotContains("src/lib/product-intro-hyperframe.ts", unexpected, note);
  assertNotContains("src/components/product-intro-hyperframe.tsx", unexpected, note);
}

assertNotContains(
  "src/app/page.tsx",
  "ProductIntroHyperframe",
  "old homepage intro module below the selected design mock",
);
assertNotContains(
  "src/app/page.tsx",
  "buildProductIntroHyperframeHtml",
  "old homepage intro HTML builder below the selected design mock",
);

console.log("product intro HyperFrame contract verified");
