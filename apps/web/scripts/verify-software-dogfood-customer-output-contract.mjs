import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const appRoot = process.cwd();
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";
const renderRoot = join(appRoot, "public", "generated", "video-renders", projectId);

function assertFile(path, note) {
  if (!existsSync(path)) {
    throw new Error(`${note} does not exist: ${path}`);
  }
}

function latestRenderHtml() {
  assertFile(renderRoot, "dogfood video render directory");

  const renderDirs = readdirSync(renderRoot)
    .filter((name) => name.startsWith("render-"))
    .map((name) => {
      const fullPath = join(renderRoot, name);
      return {
        name,
        fullPath,
        mtimeMs: statSync(fullPath).mtimeMs,
      };
    })
    .filter((entry) => existsSync(join(entry.fullPath, "index.html")))
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  if (renderDirs.length === 0) {
    throw new Error(`No render-* directory with index.html found for ${projectId}`);
  }

  const htmlPath = join(renderDirs[0].fullPath, "index.html");

  return {
    htmlPath,
    html: readFileSync(htmlPath, "utf8"),
  };
}

function extractVisibleSceneHtml(html) {
  const start = html.indexOf('<section class="sf-scene');
  const end = html.indexOf("<script", start);

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Could not isolate visible short-video scene markup");
  }

  return html.slice(start, end);
}

function assertNotMatches(value, pattern, note) {
  if (pattern.test(value)) {
    throw new Error(`${note}: matched ${pattern}`);
  }
}

function assertContains(value, expected, note) {
  if (!value.includes(expected)) {
    throw new Error(`${note}: missing ${expected}`);
  }
}

const packageJson = JSON.parse(readFileSync(join(appRoot, "package.json"), "utf8"));

if (
  packageJson.scripts?.["test:software-dogfood-customer-output"] !==
  "node scripts/verify-software-dogfood-customer-output-contract.mjs"
) {
  throw new Error("package.json must expose test:software-dogfood-customer-output");
}

const { htmlPath, html } = latestRenderHtml();
const visibleSceneHtml = extractVisibleSceneHtml(html);

const blockedVisiblePatterns = [
  [/\bproduct materials\b/i, "internal product-materials pipeline term in visible dogfood video"],
  [/\btruth model\b/i, "internal truth-model pipeline term in visible dogfood video"],
  [/\blaunch distribution pack\b/i, "internal launch-pack term in visible dogfood video"],
  [/\bpublishReceipt\b/i, "internal publishReceipt field in visible dogfood video"],
  [/\bsubmitted\b/i, "internal submitted state in visible dogfood video"],
  [/data-proof-label=["'][^"']*\blaunch\b/i, "visible proof cutaway leaks launch label"],
  [/<strong>[^<]*\blaunch\b[^<]*<\/strong>/i, "visible proof stack leaks launch label"],
  [/data-proof-label=["'][^"']*\btruth\b/i, "visible proof cutaway leaks truth label"],
  [/<strong>[^<]*\btruth\b[^<]*<\/strong>/i, "visible proof stack leaks truth label"],
];

for (const [pattern, note] of blockedVisiblePatterns) {
  assertNotMatches(visibleSceneHtml, pattern, `${note} in ${htmlPath}`);
}

assertContains(
  visibleSceneHtml,
  "/generated/material-images/ai/software-result-screen.png",
  "visible dogfood video should use generated software result material",
);
assertContains(
  visibleSceneHtml,
  "/generated/material-images/ai/software-before-after.png",
  "visible dogfood video should use generated software before/after material",
);
assertContains(
  visibleSceneHtml,
  "/generated/material-images/ai/software-proof-card.png",
  "visible dogfood video should use generated software proof material",
);
assertContains(
  visibleSceneHtml,
  "内容冷启动时，先用AI冷启动分发资产编译器生成一套可发布素材。",
  "close scene should use terminal-user-facing dogfood CTA",
);

console.log("software dogfood customer output contract verified");
