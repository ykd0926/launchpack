import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const appRoot = process.cwd();
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";
const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const width = Number(process.env.AI_COLD_START_CAPTURE_WIDTH || 1535);
const height = Number(process.env.AI_COLD_START_CAPTURE_HEIGHT || 1272);

const captureSpecs = [
  {
    id: "ai_page_capture_sources",
    pageId: "sources",
    path: "/projects/ai/sources",
    fileName: "page-sources.png",
    title: "AI冷启动 before source materials screenshot",
    summary:
      "Product screenshot before view: source materials page shows product inputs, source summaries, screenshot candidates, and the raw material state before the platform pack is generated.",
  },
  {
    id: "ai_page_capture_assets",
    pageId: "assets",
    path: "/projects/ai/assets",
    fileName: "page-assets.png",
    title: "AI冷启动 result assets workbench screenshot",
    summary:
      "Product screenshot result view: generated material workbench shows Xiaohongshu copy, Douyin video, comparison card, FAQ handoff, and publish-ready material states.",
  },
  {
    id: "ai_page_capture_export",
    pageId: "export",
    path: "/projects/ai/export",
    fileName: "page-export.png",
    title: "AI冷启动 handoff export screenshot",
    summary:
      "Product screenshot handoff view: export and distribution handoff screen proves submitted-first launch pack review, video-ready assets, and result writeback path.",
  },
];

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(appRoot, relativePath), "utf8"));
}

function writeJson(relativePath, value) {
  writeFileSync(join(appRoot, relativePath), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function toUrl(pathname) {
  return new URL(pathname, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`).toString();
}

function findBrowserExecutable() {
  const candidates = [
    process.env.AI_COLD_START_BROWSER_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);

  const browserPath = candidates.find((candidate) => existsSync(candidate));

  if (!browserPath) {
    throw new Error(
      "No Chrome or Edge executable was found. Set AI_COLD_START_BROWSER_PATH to enable page capture.",
    );
  }

  return browserPath;
}

async function assertLocalPageReachable(targetUrl) {
  const response = await fetch(targetUrl, { method: "GET" });

  if (!response.ok) {
    throw new Error(`${targetUrl} returned ${response.status}`);
  }
}

function capturePage(browserPath, targetUrl, outputPath, userDataDir) {
  mkdirSync(dirname(outputPath), { recursive: true });

  const result = spawnSync(
    browserPath,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${userDataDir}`,
      `--window-size=${width},${height}`,
      "--virtual-time-budget=3000",
      `--screenshot=${outputPath}`,
      targetUrl,
    ],
    {
      encoding: "utf8",
      stdio: "pipe",
    },
  );

  if (result.status !== 0) {
    throw new Error(
      `Browser screenshot failed for ${targetUrl}: ${(result.stderr || result.stdout || "").slice(0, 800)}`,
    );
  }

  if (!existsSync(outputPath)) {
    throw new Error(`Browser did not create screenshot: ${outputPath}`);
  }
}

function updateDogfoodProject(captures) {
  const projects = readJson("data/projects.json");
  const projectIndex = projects.findIndex((project) => project.id === projectId);

  if (projectIndex < 0) {
    throw new Error(`Project not found: ${projectId}`);
  }

  const project = projects[projectIndex];
  const legacyCaptureIds = ["ai_page_capture_home"];
  const legacyCapturePaths = ["public/generated/source-images/ai/page-home.png"];
  const captureIds = new Set([...captures.map((capture) => capture.id), ...legacyCaptureIds]);
  const capturePaths = [...captures.map((capture) => capture.filePath), ...legacyCapturePaths];
  const existingCandidates = Array.isArray(project.screenshotCandidates)
    ? project.screenshotCandidates.filter((candidate) => !capturePaths.includes(candidate))
    : [];

  projects[projectIndex] = {
    ...project,
    name: "AI冷启动分发资产编译器",
    tagline: "上传产品资料，自动生成小红书图文、抖音视频和分发执行包",
    sources: [
      ...(Array.isArray(project.sources)
        ? project.sources.filter((source) => !captureIds.has(source.id))
        : []),
      ...captures.map((capture) => ({
        id: capture.id,
        sourceType: "image",
        title: capture.title,
        summary: capture.summary,
        extractionStatus: "done",
        sourceUrl: capture.sourceUrl,
        filePath: capture.filePath,
      })),
    ],
    screenshotCandidates: [...existingCandidates, ...capturePaths],
  };

  writeJson("data/projects.json", projects);
}

const browserPath = findBrowserExecutable();
const outputDirectory = join(appRoot, "public", "generated", "source-images", projectId);
const profileDirectory = join(appRoot, ".tmp", "page-capture-browser-profile");

rmSync(profileDirectory, { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });
mkdirSync(profileDirectory, { recursive: true });

const captures = [];

for (const spec of captureSpecs) {
  const sourceUrl = toUrl(spec.path);
  const filePath = `public/generated/source-images/${projectId}/${spec.fileName}`;
  const outputPath = resolve(appRoot, filePath);
  const publicPath = `/generated/source-images/${projectId}/${spec.fileName}`;

  await assertLocalPageReachable(sourceUrl);
  capturePage(browserPath, sourceUrl, outputPath, profileDirectory);

  writeJson(`${filePath}.manifest.json`, {
    captureKind: "software_page_screenshot",
    projectId,
    pageId: spec.pageId,
    sourceUrl,
    filePath,
    publicPath,
    capturedAt: new Date().toISOString(),
    viewport: {
      width,
      height,
    },
    browserPath,
  });

  captures.push({
    ...spec,
    sourceUrl,
    filePath,
    publicPath,
  });
}

updateDogfoodProject(captures);

console.log(
  `captured ${captures.length} software dogfood pages for ${projectId}: ${captures
    .map((capture) => capture.publicPath)
    .join(", ")}`,
);
