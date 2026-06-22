import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import type { AvatarExplainerTemplateRenderSpec, AvatarExplainerVideo } from "@/lib/avatar-explainer-video";
import { getExportBundle, getProject } from "@/lib/first-slice-project";
import {
  buildVideoRenderArtifactManifest,
  type VideoRenderProductionBlueprint,
} from "@/lib/video-render-artifact-manifest";

export const runtime = "nodejs";

const execFileAsync = promisify(execFile);
const RENDER_TIMEOUT_MS = 300_000;
const FFMPEG_BINARY_NAME = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
const FFPROBE_BINARY_NAME = process.platform === "win32" ? "ffprobe.exe" : "ffprobe";
const FFPROBE_INSTALLER_PACKAGE_NAME = "@ffprobe-installer/ffprobe";
const RENDERER_BINARY_SHIM_DIR_NAME = "ai-cold-start-renderer-bin";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJsonForScript(value: unknown) {
  return JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
}

function toSafeAssetName(value: string) {
  return value.trim().replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/-+/g, "-");
}

function quoteCmdArg(value: string) {
  if (!/[\s&()^|<>]/.test(value)) {
    return value;
  }

  return `"${value.replace(/"/g, '""')}"`;
}

function absolutizePublicAssetPaths(html: string, origin: string) {
  const baseUrl = origin.replace(/\/$/, "");

  return html
    .replaceAll('src="/generated/', `src="${baseUrl}/generated/`)
    .replaceAll("src='/generated/", `src='${baseUrl}/generated/`)
    .replaceAll('href="/generated/', `href="${baseUrl}/generated/`)
    .replaceAll("href='/generated/", `href='${baseUrl}/generated/`)
    .replaceAll("url('/generated/", `url('${baseUrl}/generated/`)
    .replaceAll('url("/generated/', `url("${baseUrl}/generated/`);
}

function validateTemplateRenderSpec(video: AvatarExplainerVideo) {
  const templateRenderSpec = video.renderPackage.templateRenderSpec;

  if (templateRenderSpec.specKind !== "template_render_spec") {
    return {
      ok: false,
      reason: "template_render_spec_missing",
    };
  }

  if (templateRenderSpec.sceneDirectives.length !== video.scenes.length) {
    return {
      ok: false,
      reason: "scene_directive_count_mismatch",
    };
  }

  if (templateRenderSpec.hyperframesHandoff.recommendedRenderer !== "hyperframes_html_video") {
    return {
      ok: false,
      reason: "unsupported_renderer_handoff",
    };
  }

  const incompleteDirective = templateRenderSpec.sceneDirectives.find(
    (directive) =>
      !directive.visualMode ||
      !directive.motionPrimitive ||
      !directive.frameComposition ||
      !directive.transition ||
      !directive.distributionUse,
  );

  if (incompleteDirective) {
    return {
      ok: false,
      reason: `scene_directive_incomplete:${incompleteDirective.sceneId}`,
    };
  }

  return {
    ok: true,
    reason: "ready",
  };
}

function summarizeTemplateRenderSpec(templateRenderSpec: AvatarExplainerTemplateRenderSpec) {
  const motionPrimitiveCount = new Set(
    templateRenderSpec.sceneDirectives.map((directive) => directive.motionPrimitive),
  ).size;

  return {
    specKind: templateRenderSpec.specKind,
    productType: templateRenderSpec.productType,
    productTypeLabel: templateRenderSpec.productTypeLabel,
    templateFamily: templateRenderSpec.templateFamily,
    templateLabel: templateRenderSpec.templateLabel,
    sceneDirectiveCount: templateRenderSpec.sceneDirectives.length,
    motionPrimitiveCount,
  };
}

function summarizeStrategyVideoStructure(video: AvatarExplainerVideo) {
  return {
    strategyStructureId: video.renderPackage.strategyVideoStructure.structureId,
    strategyId: video.renderPackage.strategyVideoStructure.strategyId,
    productType: video.renderPackage.strategyVideoStructure.productType,
    openingVisualRule: video.renderPackage.strategyVideoStructure.openingVisualRule,
    primaryMaterialRule: video.renderPackage.strategyVideoStructure.primaryMaterialRule,
    sceneBlueprintCount: video.renderPackage.strategyVideoStructure.sceneBlueprints.length,
  };
}

function buildRendererTemplateManifest(
  video: AvatarExplainerVideo,
  origin: string,
  productionBlueprint: VideoRenderProductionBlueprint,
) {
  const templateRenderSpec = video.renderPackage.templateRenderSpec;
  const templateRenderSpecSummary = summarizeTemplateRenderSpec(templateRenderSpec);

  return {
    manifestKind: "hyperframes_template_render_manifest",
    origin,
    compositionId: video.renderPackage.compositionId,
    targetRatio: video.renderPackage.targetRatio,
    durationSeconds: video.renderPackage.durationSeconds,
    templateRenderSpecSummary,
    strategyVideoStructure: video.renderPackage.strategyVideoStructure,
    productionBlueprint,
    sceneDirectives: templateRenderSpec.sceneDirectives.map((directive) => ({
      sceneId: directive.sceneId,
      sceneIndex: directive.sceneIndex,
      startSeconds: directive.sceneStartSeconds,
      durationSeconds: directive.sceneDurationSeconds,
      visualMode: directive.visualMode,
      motionPrimitive: directive.motionPrimitive,
      frameComposition: directive.frameComposition,
      transition: directive.transition,
      materialRole: directive.materialRole,
      materialPublicPath: directive.materialPublicPath,
      textDensity: directive.textDensity,
      avatarGesture: directive.avatarGesture,
    })),
    hyperframesHandoff: templateRenderSpec.hyperframesHandoff,
  };
}

function buildRenderIndexHtml(
  projectName: string,
  video: AvatarExplainerVideo,
  origin: string,
  productionBlueprint: VideoRenderProductionBlueprint,
) {
  const compositionHtml = absolutizePublicAssetPaths(video.renderPackage.compositionHtml, origin);
  const templateRenderSpec = video.renderPackage.templateRenderSpec;
  const strategyVideoStructure = video.renderPackage.strategyVideoStructure;
  const rendererTemplateManifest = buildRendererTemplateManifest(video, origin, productionBlueprint);

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(projectName)} · MP4 成片渲染</title>
    <style>
      html,
      body {
        margin: 0;
        width: 100%;
        min-height: 100%;
        background: #070b0f;
      }

      body {
        display: grid;
        place-items: center;
      }
    </style>
  </head>
  <body
    data-render-spec-kind="${escapeHtml(video.renderPackage.templateRenderSpec.specKind)}"
    data-template-family="${escapeHtml(video.renderPackage.templateRenderSpec.templateFamily)}"
    data-strategy-video-structure="${escapeHtml(strategyVideoStructure.structureId)}"
    data-production-blueprint="${escapeHtml(productionBlueprint.blueprintKind)}"
    data-production-blueprint-readiness="${escapeHtml(productionBlueprint.readinessLevel)}"
  >
    <script>
      window.__AI_COLD_START_RENDERING = true;
      window.__AI_COLD_START_TEMPLATE_RENDER_SPEC = ${escapeJsonForScript(templateRenderSpec)};
      window.__AI_COLD_START_STRATEGY_VIDEO_STRUCTURE = ${escapeJsonForScript(strategyVideoStructure)};
      window.__AI_COLD_START_PRODUCTION_BLUEPRINT = ${escapeJsonForScript(productionBlueprint)};
      window.__AI_COLD_START_RENDER_MANIFEST = ${escapeJsonForScript(rendererTemplateManifest)};
    </script>
    ${compositionHtml}
  </body>
</html>`;
}

async function fileExists(filePath: string) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function firstExisting(paths: Array<string | undefined | null>) {
  for (const candidate of paths) {
    if (candidate && (await fileExists(candidate))) {
      return candidate;
    }
  }

  return null;
}

async function resolvePlaywrightChromiumPath() {
  const explicitBrowserPath = await firstExisting([
    process.env.HYPERFRAMES_BROWSER_PATH,
    process.env.PRODUCER_HEADLESS_SHELL_PATH,
    process.env.PLAYWRIGHT_CHROMIUM_PATH,
    process.env.CHROME_PATH,
  ]);

  if (explicitBrowserPath) {
    return explicitBrowserPath;
  }

  const localAppData = process.env.LOCALAPPDATA;

  if (!localAppData || process.platform !== "win32") {
    return null;
  }

  const playwrightRoot = path.join(localAppData, "ms-playwright");
  let entries: Array<{ isDirectory(): boolean; name: string }>;

  try {
    entries = await readdir(playwrightRoot, { withFileTypes: true });
  } catch {
    return null;
  }

  const chromiumDirs = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("chromium-"))
    .map((entry) => entry.name)
    .sort((left, right) => {
      const leftVersion = Number(left.replace("chromium-", ""));
      const rightVersion = Number(right.replace("chromium-", ""));

      return rightVersion - leftVersion;
    });

  for (const chromiumDir of chromiumDirs) {
    const chromiumRoot = path.join(playwrightRoot, chromiumDir);
    const browserPath = await firstExisting([
      path.join(chromiumRoot, "chrome-win64", "chrome.exe"),
      path.join(chromiumRoot, "chrome-win", "chrome.exe"),
    ]);

    if (browserPath) {
      return browserPath;
    }
  }

  return null;
}

async function prepareRendererBinary(sourcePath: string, binaryName: string) {
  const shimDir = path.join(tmpdir(), RENDERER_BINARY_SHIM_DIR_NAME);
  const shimPath = path.join(shimDir, binaryName);

  if (path.resolve(sourcePath).toLowerCase() === path.resolve(shimPath).toLowerCase()) {
    return sourcePath;
  }

  await mkdir(shimDir, { recursive: true });
  await copyFile(sourcePath, shimPath);

  return shimPath;
}

async function resolveFfmpegPath() {
  const explicitFfmpegPath = await firstExisting([
    process.env.HYPERFRAMES_FFMPEG_PATH,
    process.env.FFMPEG_PATH,
  ]);

  if (explicitFfmpegPath) {
    return prepareRendererBinary(explicitFfmpegPath, FFMPEG_BINARY_NAME);
  }

  const localStaticFfmpegPath = await firstExisting([
    path.join(process.cwd(), "node_modules", "ffmpeg-static", FFMPEG_BINARY_NAME),
  ]);

  if (localStaticFfmpegPath) {
    return prepareRendererBinary(localStaticFfmpegPath, FFMPEG_BINARY_NAME);
  }

  return null;
}

function getFfprobeInstallerBinaryPackageName() {
  const arch = process.arch === "x64" || process.arch === "ia32" ? process.arch : null;

  return arch ? `${process.platform}-${arch}` : null;
}

async function resolveFfprobePath() {
  const explicitFfprobePath = await firstExisting([
    process.env.HYPERFRAMES_FFPROBE_PATH,
    process.env.FFPROBE_PATH,
  ]);

  if (explicitFfprobePath) {
    return explicitFfprobePath;
  }

  const installerBinaryPackageName = getFfprobeInstallerBinaryPackageName();
  const [ffprobeInstallerScope] = FFPROBE_INSTALLER_PACKAGE_NAME.split("/");
  const installerFfprobePath = installerBinaryPackageName
    ? path.join(
        process.cwd(),
        "node_modules",
        ffprobeInstallerScope,
        installerBinaryPackageName,
        FFPROBE_BINARY_NAME,
      )
    : null;

  if (installerFfprobePath && (await fileExists(installerFfprobePath))) {
    return prepareRendererBinary(installerFfprobePath, FFPROBE_BINARY_NAME);
  }

  const localStaticFfprobePath = await firstExisting([
    path.join(process.cwd(), "node_modules", "ffprobe-static", FFPROBE_BINARY_NAME),
  ]);

  return localStaticFfprobePath ? prepareRendererBinary(localStaticFfprobePath, FFPROBE_BINARY_NAME) : null;
}

async function resolveLocalRendererEnv() {
  const browserPath = await resolvePlaywrightChromiumPath();
  const ffmpegPath = await resolveFfmpegPath();
  const ffprobePath = await resolveFfprobePath();
  const pathPrefix = [ffmpegPath, ffprobePath]
    .filter((binaryPath): binaryPath is string => Boolean(binaryPath))
    .map((binaryPath) => path.dirname(binaryPath))
    .filter((binaryDir, index, binaryDirs) => binaryDirs.indexOf(binaryDir) === index)
    .join(path.delimiter);
  const env = {
    ...process.env,
    npm_config_yes: "true",
    ...(browserPath
      ? {
          HYPERFRAMES_BROWSER_PATH: process.env.HYPERFRAMES_BROWSER_PATH ?? browserPath,
          PRODUCER_HEADLESS_SHELL_PATH: process.env.PRODUCER_HEADLESS_SHELL_PATH ?? browserPath,
        }
      : {}),
    ...(ffprobePath
      ? {
          HYPERFRAMES_FFPROBE_PATH: process.env.HYPERFRAMES_FFPROBE_PATH ?? ffprobePath,
          FFPROBE_PATH: process.env.FFPROBE_PATH ?? ffprobePath,
        }
      : {}),
    PATH: pathPrefix ? `${pathPrefix}${path.delimiter}${process.env.PATH ?? ""}` : process.env.PATH,
  };

  return {
    browserPath,
    env,
    ffmpegPath,
    ffprobePath,
  };
}

async function runHyperframes(args: string[], cwd: string, env: NodeJS.ProcessEnv) {
  if (process.platform === "win32") {
    return execFileAsync(
      process.env.ComSpec ?? "cmd.exe",
      ["/d", "/s", "/c", ["npx", ...args].map(quoteCmdArg).join(" ")],
      {
        cwd,
        timeout: RENDER_TIMEOUT_MS,
        windowsHide: true,
        env,
      },
    );
  }

  return execFileAsync("npx", args, {
    cwd,
    timeout: RENDER_TIMEOUT_MS,
    windowsHide: true,
    env,
  });
}

async function readPayload(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const payload = await readPayload(request);
  const preflightProject = getProject(projectId);
  const preflightBundle = getExportBundle(projectId);

  if (!preflightProject || !preflightBundle) {
    return Response.json({ error: "Project not found." }, { status: 404 });
  }

  const preflightVideo = preflightBundle.compiledObjects.avatarExplainerVideo;
  const preflightTemplateRenderSpecSummary = summarizeTemplateRenderSpec(preflightVideo.renderPackage.templateRenderSpec);
  const preflightStrategyVideoStructureSummary = summarizeStrategyVideoStructure(preflightVideo);

  if (payload.confirmRender !== true) {
    return Response.json(
      {
        error: "生成 MP4 成片需要启动本地渲染器，请确认后再继续。",
        status: "needs_render_confirmation",
        templateRenderSpecSummary: preflightTemplateRenderSpecSummary,
        strategyVideoStructureSummary: preflightStrategyVideoStructureSummary,
      },
      { status: 400 },
    );
  }

  const project = getProject(projectId);
  const bundle = getExportBundle(projectId);

  if (!project || !bundle) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  const requestUrl = new URL(request.url);
  const video = bundle.compiledObjects.avatarExplainerVideo;
  const productionBlueprint = bundle.compiledObjects.launchCompilationPlan.productionBlueprint;
  const templateRenderSpecGate = validateTemplateRenderSpec(video);
  const templateRenderSpecSummary = summarizeTemplateRenderSpec(video.renderPackage.templateRenderSpec);
  const strategyVideoStructureSummary = summarizeStrategyVideoStructure(video);

  if (!templateRenderSpecGate.ok) {
    return Response.json(
      {
        error: "视频模板渲染规格不完整，请先重新生成平台素材包。",
        status: "template_render_spec_incomplete",
        templateRenderSpecGate,
        templateRenderSpecSummary,
        strategyVideoStructureSummary,
        sceneDirectiveCount: video.renderPackage.templateRenderSpec.sceneDirectives.length,
        motionPrimitiveCount: templateRenderSpecSummary.motionPrimitiveCount,
      },
      { status: 409 },
    );
  }

  const runId = randomUUID().slice(0, 8);
  const safeProjectId = toSafeAssetName(project.id);
  const renderRoot = path.join(process.cwd(), "public", "generated", "video-renders", safeProjectId);
  const renderWorkDir = path.join(renderRoot, `render-${runId}`);
  const outputName = `${safeProjectId}-douyin-avatar-${runId}.mp4`;
  const manifestName = `${safeProjectId}-douyin-avatar-${runId}.manifest.json`;
  const outputFilePath = path.join(renderRoot, outputName);
  const manifestFilePath = path.join(renderRoot, manifestName);
  const publicVideoPath = `/generated/video-renders/${safeProjectId}/${outputName}`;
  const manifestPublicPath = `/generated/video-renders/${safeProjectId}/${manifestName}`;
  const indexHtml = buildRenderIndexHtml(
    project.name,
    video,
    requestUrl.origin,
    productionBlueprint,
  );

  await mkdir(renderWorkDir, { recursive: true });
  await writeFile(path.join(renderWorkDir, "index.html"), indexHtml, "utf8");

  const rendererEnv = await resolveLocalRendererEnv();

  try {
    await runHyperframes(["hyperframes", "lint"], renderWorkDir, rendererEnv.env);
    await runHyperframes(
      [
        "hyperframes",
        "render",
        "--output",
        outputFilePath,
        "--quality",
        "draft",
        "--workers",
        "1",
      ],
      renderWorkDir,
      rendererEnv.env,
    );
  } catch (error) {
    const failure = error as { message?: string; stdout?: string; stderr?: string };

    return Response.json(
      {
        error: "本地 MP4 渲染器暂时不可用，请先确认浏览器和转码工具。",
        status: "needs_renderer",
        renderCommand: "npx hyperframes render --quality draft --workers 1",
        rendererWorkDir: renderWorkDir,
        templateRenderSpecSummary,
        strategyVideoStructureSummary,
        sceneDirectiveCount: video.renderPackage.templateRenderSpec.sceneDirectives.length,
        motionPrimitiveCount: templateRenderSpecSummary.motionPrimitiveCount,
        rendererEnvironment: {
          browser: rendererEnv.browserPath ? "available" : "missing",
          ffmpeg: rendererEnv.ffmpegPath ? "available" : "missing",
          ffprobe: rendererEnv.ffprobePath ? "available" : "missing",
        },
        detail: [failure.message, failure.stdout, failure.stderr].filter(Boolean).join("\n").slice(0, 4000),
      },
      { status: 428 },
    );
  }

  if (!(await fileExists(outputFilePath))) {
    return Response.json(
      {
        error: "渲染命令已结束，但没有找到 MP4 文件。",
        status: "render_output_missing",
        rendererWorkDir: renderWorkDir,
        templateRenderSpecSummary,
        strategyVideoStructureSummary,
        sceneDirectiveCount: video.renderPackage.templateRenderSpec.sceneDirectives.length,
        motionPrimitiveCount: templateRenderSpecSummary.motionPrimitiveCount,
      },
      { status: 502 },
    );
  }

  const generatedAt = new Date().toISOString();
  let renderArtifactManifest = buildVideoRenderArtifactManifest({
    fileName: outputName,
    generatedAt,
    manifestPublicPath,
    productionBlueprint,
    projectId: project.id,
    publicPath: publicVideoPath,
    video,
  });

  await writeFile(manifestFilePath, JSON.stringify(renderArtifactManifest, null, 2), "utf8");

  const refreshedBundle = getExportBundle(projectId);
  const refreshedProductionBlueprint =
    refreshedBundle?.compiledObjects.launchCompilationPlan.productionBlueprint ?? productionBlueprint;

  renderArtifactManifest = buildVideoRenderArtifactManifest({
    fileName: outputName,
    generatedAt,
    manifestPublicPath,
    productionBlueprint: refreshedProductionBlueprint,
    projectId: project.id,
    publicPath: publicVideoPath,
    video,
  });

  await writeFile(manifestFilePath, JSON.stringify(renderArtifactManifest, null, 2), "utf8");

  return Response.json({
    status: "rendered",
    assetPath: publicVideoPath,
    fileName: outputName,
    manifestPublicPath,
    renderFingerprint: renderArtifactManifest.renderFingerprint,
    productionBlueprint: renderArtifactManifest.productionBlueprint,
    productionBlueprintFingerprint: renderArtifactManifest.productionBlueprintFingerprint,
    mimeType: "video/mp4",
    rendererWorkDir: renderWorkDir,
    templateRenderSpecSummary,
    strategyVideoStructureSummary,
    sceneDirectiveCount: video.renderPackage.templateRenderSpec.sceneDirectives.length,
    motionPrimitiveCount: templateRenderSpecSummary.motionPrimitiveCount,
  });
}
