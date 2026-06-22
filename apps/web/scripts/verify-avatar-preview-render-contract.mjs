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
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "export function buildAvatarExplainerCompositionHtml",
    note: "composition html generator",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: 'data-composition-id="avatar-explainer-preview"',
    note: "hyperframes-compatible composition id",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: 'data-preview-style="douyin-single-focus-cut-v4"',
    note: "douyin single-focus preview style marker",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: 'data-preview-style="douyin-ai-tool-demo-v1"',
    note: "douyin AI tool demo preview style marker",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: 'kind: "ai-tool-demo-v1"',
    note: "AI tool demo timeline payload",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "source-window",
    note: "material intake software window scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "side-terminal",
    note: "AI tool demo terminal proof scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "gsap.timeline({ paused: true",
    note: "HyperFrames-controlled GSAP timeline",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "window.__timelineMeta",
    note: "debug metadata separated from render timeline",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "window.__AI_COLD_START_RENDERING = true",
    note: "render mode keeps timeline paused for HyperFrames",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "queue-board",
    note: "distribution confirmation queue scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "receipt-card",
    note: "result writeback visual card",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "consumerHookLine",
    note: "consumer-facing script replaces AI tool demo hook",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "activeScenes",
    note: "render output uses selected consumer scenes",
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
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "single-focus-cut-v4",
    note: "single-focus timeline payload",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/product-material-spf-hero-ai.png",
    note: "real product hero visual in video cut",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/product-material-texture-detail-ai.png",
    note: "real product texture visual in video cut",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/product-material-handheld-shot-ai.png",
    note: "real product handheld visual in video cut",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "scene-texture-test",
    note: "consumer texture test scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "scene-compare-proof",
    note: "consumer comparison scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "scene-save-cue",
    note: "consumer save cue scene",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "guide-bubble",
    note: "animated guide character speech bubble",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "不闷不黏",
    note: "short consumer-facing visual copy",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "怕闷脸的先收藏",
    note: "consumer-facing save CTA",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/ai-female-guide-character-pose-enter-image2-v1.png",
    note: "generated female guide character entry pose asset",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/ai-female-guide-character-pose-talk-image2-v1.png",
    note: "generated female guide character talking pose asset",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/ai-female-guide-character-pose-emphasize-image2-v1.png",
    note: "generated female guide character emphasis pose asset",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/ai-female-guide-character-pose-pause-image2-v1.png",
    note: "generated female guide character pause pose asset",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "/generated/ai-female-guide-character-pose-close-image2-v1.png",
    note: "generated female guide character close pose asset",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "guide-pose-emphasize",
    note: "multi-pose guide timeline animation",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "single-focus-cut-v4",
    note: "single-focus cut timeline payload",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "scene-atmosphere",
    note: "scene-specific dynamic background layer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-opening",
    note: "opening hook background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-texture",
    note: "texture scene background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-proof",
    note: "proof scene background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-compare",
    note: "comparison scene background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-routine",
    note: "routine scene background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "atmosphere-save",
    note: "save cue scene background treatment",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "cut-flash",
    note: "short-video flash transition layer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "lens-sweep",
    note: "short-video lens sweep motion layer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "sticker-pop",
    note: "short-video sticker burst motion layer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "impact-burst",
    note: "scene transition impact burst layer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "camera-push",
    note: "product camera push motion class",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "parallax-drift",
    note: "foreground parallax drift motion class",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "full-frame-material",
    note: "full-frame material-first scene layout",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "hero-material-stage",
    note: "dominant material stage occupying most of the frame",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "typewriter-line",
    note: "typewriter headline attention cue",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "typing-cursor",
    note: "blinking typing cursor",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "material-progress",
    note: "large material progress motion cue",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "focus-zoom-window",
    note: "localized focus zoom overlay",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "annotation-pin",
    note: "small material annotation pin",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "image-safe-contain",
    note: "full-frame images are shown without unsafe cropping",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "minimal-copy-overlay",
    note: "short copy overlay avoids stacked text blocks",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "subtitle-safe-zone",
    note: "bottom subtitle keeps a reserved safe zone",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "visual-diversity-system",
    note: "scene visual diversity system marker",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "kinetic-ruler",
    note: "opening kinetic progress ruler mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "macro-scan-band",
    note: "texture macro scan mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "sketch-proof-path",
    note: "proof hand-drawn annotation mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "swipe-reveal-divider",
    note: "comparison swipe reveal mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "flow-scroll-path",
    note: "routine flow-scroll mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "receipt-burst",
    note: "save cue receipt burst mechanism",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "semantic-effect-system",
    note: "semantic effect system marker",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "truth-bound-callout",
    note: "effects explain truth-model content",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "effect-anchor",
    note: "effects visually anchor to material details",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "problem-benefit-bridge",
    note: "opening links problem to benefit",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "texture-truth-callout",
    note: "texture scan is tied to hero benefit",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "proof-anchor-callout",
    note: "proof path explains trusted proof",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "compare-difference-callout",
    note: "comparison effect explains differences",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "scenario-step-callout",
    note: "flow nodes explain usage scenarios",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "cta-reason-callout",
    note: "receipt burst explains final action reason",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "buildSceneVisibilityCss",
    note: "single-timeline scene visibility css",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "compactVisualLabel",
    note: "short-video visual text density control",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "slice(0, 4)",
    note: "reduced storyboard card count",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "duration: 3",
    note: "faster short-video pacing",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "--stage-scale",
    note: "responsive fixed-stage preview scale",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "syncPreviewScale",
    note: "iframe preview resize scale synchronizer",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "width: 1080px",
    note: "fixed vertical video stage width",
  },
  {
    file: "src/lib/avatar-explainer-composition.ts",
    expected: "height: 1920px",
    note: "fixed vertical video stage height",
  },
  {
    file: "src/lib/avatar-explainer-video.ts",
    expected: "compositionHtml",
    note: "render package composition html field",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "srcDoc={previewDocument}",
    note: "video preview page renders composition html in iframe preview document",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: 'data-video-preview-surface="avatar-explainer"',
    note: "video preview page exposes dedicated preview surface",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "avatarExplainerVideo",
    note: "video preview page reads compiled object",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "getCompositionDurationSeconds",
    note: "video preview duration label follows composition duration",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "VideoPreviewDeliveryActions",
    note: "video preview page exposes delivery actions",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "productionAudio={avatarExplainerVideo.renderPackage.productionAudio}",
    note: "video preview passes production narration audio status",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "VideoPublishReadinessSummary",
    note: "video preview page exposes publish readiness summary",
  },
  {
    file: "src/app/projects/[projectId]/video-preview/page.tsx",
    expected: "VideoSceneReviewPanel",
    note: "video preview page exposes interactive scene review",
  },
  {
    file: "src/components/video-publish-readiness-summary.tsx",
    expected: 'data-video-publish-readiness="summary"',
    note: "publish readiness summary marker",
  },
  {
    file: "src/components/video-publish-readiness-summary.tsx",
    expected: "成片完成度",
    note: "customer-facing video readiness heading",
  },
  {
    file: "src/components/video-publish-readiness-summary.tsx",
    expected: "去确认分发",
    note: "readiness handoff to distribution confirmation",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-video-delivery-actions="douyin-avatar-explainer"',
    note: "video delivery action marker",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-video-production-audio="volcengine-doubao"',
    note: "production audio handoff marker",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-video-package-card="html-deliverable"',
    note: "downloadable finished-video package marker",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-video-package-download="html"',
    note: "downloadable finished-video package action",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "/video-package",
    note: "video delivery page can request a finished-video package",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "下载成片制作包",
    note: "customer-facing finished-video package action label",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-video-render-card="mp4"',
    note: "mp4 render card marker",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "生成 MP4 成片",
    note: "customer-facing mp4 render action label",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "/video-render",
    note: "video delivery page can request local mp4 rendering",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "confirmRender: true",
    note: "mp4 rendering requires explicit confirmation",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-production-audio-asset-card="final-narration"',
    note: "final narration deliverable card marker",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-production-audio-checklist="ready"',
    note: "production narration readiness checklist",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: 'data-production-audio-download="mp3"',
    note: "generated MP3 download affordance",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "正式口播资产",
    note: "customer-facing final narration asset label",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "生成前检查",
    note: "pre-generation checklist label",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "MP3 成品下载",
    note: "download label for generated audio",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "临时试听不作为最终成片音频",
    note: "browser speech is not final delivery audio",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "productionAudio.previewFallback",
    note: "browser voice is labelled as preview fallback",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "productionAudio.voiceLabel",
    note: "recommended narration voice is visible",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "/api/projects/",
    note: "delivery page can request production narration generation",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "confirmCost: true",
    note: "production narration generation requires explicit cost confirmation",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "VOLCENGINE_TTS_APP_ID",
    note: "Volcengine AppID env gate",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "VOLCENGINE_TTS_ACCESS_TOKEN",
    note: "Volcengine access token env gate",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "https://openspeech.bytedance.com/api/v1/tts",
    note: "Volcengine HTTP TTS endpoint",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "Authorization",
    note: "Volcengine bearer-token header",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "base64",
    note: "Volcengine base64 audio decode path",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "writeFile",
    note: "generated narration audio is saved as a media asset",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "OPENAI_API_KEY",
    note: "OpenAI TTS fallback credential gate",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "gpt-4o-mini-tts",
    note: "OpenAI humanized TTS fallback model",
  },
  {
    file: "src/app/api/projects/[projectId]/video-narration/route.ts",
    expected: "providerUsed",
    note: "generated narration reports selected provider",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "OpenAI 备用",
    note: "UI explains OpenAI fallback path",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "机械临时试听",
    note: "browser speech is clearly labelled as mechanical preview",
  },
  {
    file: "src/app/api/projects/[projectId]/video-package/route.ts",
    expected: "buildStandaloneVideoPackageHtml",
    note: "standalone finished-video package builder",
  },
  {
    file: "src/app/api/projects/[projectId]/video-package/route.ts",
    expected: "成片制作包",
    note: "customer-facing package title",
  },
  {
    file: "src/app/api/projects/[projectId]/video-package/route.ts",
    expected: "video-package-manifest",
    note: "portable package manifest",
  },
  {
    file: "src/app/api/projects/[projectId]/video-package/route.ts",
    expected: "compositionHtml",
    note: "compiled video composition is included in the package",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "hyperframes render",
    note: "local HyperFrames mp4 render command",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "confirmRender",
    note: "render endpoint requires explicit confirmation",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: ".mp4",
    note: "render endpoint returns mp4 asset path",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "needs_renderer",
    note: "render endpoint reports missing renderer environment clearly",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "writeFile",
    note: "render endpoint writes renderer-ready index html",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "resolveLocalRendererEnv",
    note: "render endpoint resolves local browser and encoder environment",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "prepareRendererBinary",
    note: "render endpoint copies renderer binaries to a stable path before execution",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "ai-cold-start-renderer-bin",
    note: "render endpoint avoids Unicode workspace paths for renderer binaries",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "ffmpeg-static",
    note: "render endpoint can use full local ffmpeg for mp4 encoding",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "@ffprobe-installer/ffprobe",
    note: "render endpoint can use reproducible local ffprobe for media probing",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "resolveFfprobePath",
    note: "render endpoint resolves local ffprobe path",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "FFPROBE_PATH",
    note: "render endpoint injects ffprobe path for HyperFrames",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "HYPERFRAMES_BROWSER_PATH",
    note: "render endpoint can inject a discovered browser path",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "PRODUCER_HEADLESS_SHELL_PATH",
    note: "render endpoint supports HyperFrames browser env fallback",
  },
  {
    file: "src/app/api/projects/[projectId]/video-render/route.ts",
    expected: "rendererEnvironment",
    note: "render endpoint reports renderer diagnostics on failure",
  },
  {
    file: "package.json",
    expected: "\"ffmpeg-static\"",
    note: "web app declares reproducible local ffmpeg dependency",
  },
  {
    file: "package.json",
    expected: "\"@ffprobe-installer/ffprobe\"",
    note: "web app declares reproducible local ffprobe dependency",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "成片已准备",
    note: "customer-facing video delivery heading",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "复制口播文案",
    note: "copy finished video script action",
  },
  {
    file: "src/components/video-preview-delivery-actions.tsx",
    expected: "进入分发确认",
    note: "handoff to distribution confirmation",
  },
  {
    file: "src/lib/client-clipboard.ts",
    expected: 'document.execCommand("copy")',
    note: "clipboard fallback for restricted browser environments",
  },
  {
    file: "src/components/video-scene-review-panel.tsx",
    expected: 'data-video-scene-review="delivery-check"',
    note: "interactive scene review marker",
  },
  {
    file: "src/components/video-scene-review-panel.tsx",
    expected: "成片节奏",
    note: "customer-facing scene review heading",
  },
  {
    file: "src/components/video-scene-review-panel.tsx",
    expected: "复制这一幕",
    note: "copy active scene action",
  },
  {
    file: "src/app/projects/[projectId]/assets/page.tsx",
    expected: "/video-preview",
    note: "assets page preview link",
  },
  {
    file: "src/app/projects/[projectId]/export/page.tsx",
    expected: "/video-preview",
    note: "export page preview link",
  },
];

for (const check of contractChecks) {
  assertContains(check.file, check.expected, check.note);
}

assertNotContains(
  "src/lib/avatar-explainer-composition.ts",
  "animation: scene-cycle",
  "shared scene animation that causes card overlap",
);

assertNotContains(
  "src/lib/avatar-explainer-composition.ts",
  "animation-delay: 4s",
  "delayed full-duration scene animation that causes card overlap",
);

const compositionBannedTerms = [
  ["夏日防晒实测", "producer-facing browser/video header"],
  ["今天试这支", "producer-facing product test setup"],
  ["判断方法", "analysis/instruction scene heading"],
  ["适合谁", "analysis card label inside customer video"],
  ["真实场景", "producer-facing scene category label"],
  ["产品主图全屏", "production instruction in customer video"],
  ["把产品资料丢进去", "producer-facing upload hook"],
  ["产品资料导入", "producer-facing ingest label"],
  ["AI 先读资料", "producer-facing compilation explanation"],
  ["Truth Model", "internal truth-model label"],
  ["platform.compiler", "internal compiler label"],
  ["materials</span>", "internal materials pipeline label"],
  ["truth model</span>", "internal truth-model pipeline label"],
  ["launch pack</span>", "internal launch-pack pipeline label"],
  ["Publish Queue", "internal publish queue label"],
  ["submitted", "internal submitted state"],
  ["publishReceipt", "internal receipt field"],
  ["feedback events", "internal feedback event stream"],
  ["Launch Distribution Pack", "internal distribution-pack label"],
  ["素材包可分发", "operator distribution state in customer video"],
  ["生成结果画廊", "producer-facing generated gallery label"],
];

for (const [unexpected, note] of compositionBannedTerms) {
  assertNotContains("src/lib/avatar-explainer-composition.ts", unexpected, note);
}

const previewPageBannedTerms = [
  ["操作证明", "producer-facing preview explanation"],
  ["AI 编译过程", "producer-facing preview explanation"],
  ["素材是怎么被做出来", "producer-facing making-of explanation"],
  ["Render Package", "internal render package section"],
  ["composition HTML", "internal composition implementation detail"],
  ["原始编译分镜", "internal storyboard heading"],
  ["HyperFrames", "internal renderer implementation detail"],
];

for (const [unexpected, note] of previewPageBannedTerms) {
  assertNotContains("src/app/projects/[projectId]/video-preview/page.tsx", unexpected, note);
  assertNotContains("src/components/video-preview-delivery-actions.tsx", unexpected, note);
  assertNotContains("src/components/video-publish-readiness-summary.tsx", unexpected, note);
  assertNotContains("src/components/video-scene-review-panel.tsx", unexpected, note);
}

console.log("avatar preview render contract verified");
