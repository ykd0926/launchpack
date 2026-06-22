"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { PlatformMaterialPreview } from "@/lib/platform-material-preview";

type AvatarMotion = "enter" | "talk" | "emphasize" | "pause" | "close";

interface ExportMaterialPreviewStageProps {
  projectName: string;
  productCategory: string;
  materialPreview: PlatformMaterialPreview;
  viralGraphicTitle: string;
  viralGraphicBody: string[];
  viralGraphicCta: string;
  videoTitle: string;
  videoDurationSeconds: number;
  videoScenes: {
    id: string;
    type: string;
    headline: string;
    subtitle: string;
    voiceover: string;
    avatarMotion: AvatarMotion;
  }[];
}

const exportPreviewModes = [
  {
    id: "xiaohongshu",
    label: "小红书图文",
    helper: "图文发布页",
  },
  {
    id: "douyin",
    label: "抖音视频",
    helper: "短视频发布页",
  },
];

const productMaterialShots = [
  {
    id: "cover",
    label: "商品发布预览",
    image: "/generated/product-material-spf-hero-ai.png",
  },
  {
    id: "handheld",
    label: "真实手持素材",
    image: "/generated/product-material-handheld-shot-ai.png",
  },
  {
    id: "texture",
    label: "质地细节素材",
    image: "/generated/product-material-texture-detail-ai.png",
  },
];

const guideBaseImage = "/generated/ai-female-guide-character-pose-talk-image2-v1.png";

const guidePoseImages: Record<AvatarMotion, { src: string; label: string }> = {
  enter: {
    src: "/generated/ai-female-guide-character-pose-enter-image2-v1.png",
    label: "开场",
  },
  talk: {
    src: "/generated/ai-female-guide-character-pose-talk-image2-v1.png",
    label: "讲解",
  },
  emphasize: {
    src: "/generated/ai-female-guide-character-pose-emphasize-image2-v1.png",
    label: "重点",
  },
  pause: {
    src: "/generated/ai-female-guide-character-pose-pause-image2-v1.png",
    label: "思考",
  },
  close: {
    src: "/generated/ai-female-guide-character-pose-close-image2-v1.png",
    label: "收尾",
  },
};

function getPreferredNarrationVoice() {
  if (!("speechSynthesis" in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  const zhVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("zh"));
  const shortVideoVoicePatterns = [
    /xiaoxiao/i,
    /xiaoyi/i,
    /xiaobei/i,
    /xiaohan/i,
    /yaoyao/i,
    /tingting/i,
    /mei/i,
    /female/i,
    /mandarin/i,
    /普通话/,
    /中文/,
    /女/,
  ];

  return (
    zhVoices.find((voice) =>
      shortVideoVoicePatterns.some((pattern) => pattern.test(`${voice.name} ${voice.lang}`)),
    ) ??
    zhVoices[0] ??
    null
  );
}

export function ExportMaterialPreviewStage({
  projectName,
  productCategory,
  materialPreview,
  viralGraphicTitle,
  viralGraphicBody,
  viralGraphicCta,
  videoTitle,
  videoDurationSeconds,
  videoScenes,
}: ExportMaterialPreviewStageProps) {
  const [activePreviewMode, setActivePreviewMode] = useState(exportPreviewModes[0].id);
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  const [isNarrating, setIsNarrating] = useState(false);
  const [currentNarrationIndex, setCurrentNarrationIndex] = useState(0);
  const narrationTimerRef = useRef<number | null>(null);
  const narrationActiveRef = useRef(false);

  const narrationSegments =
    videoScenes.length > 0
      ? videoScenes.map((scene, index) => ({
          id: scene.id,
          stepLabel: `${String(index + 1).padStart(2, "0")}`,
          headline: scene.headline,
          subtitle: scene.subtitle || scene.headline,
          voiceover: scene.voiceover || scene.subtitle || scene.headline,
          avatarMotion: scene.avatarMotion || "talk",
        }))
      : [
          {
            id: "fallback-narration",
            stepLabel: "01",
            headline: videoTitle,
            subtitle: materialPreview.videoPoster.subtitle,
            voiceover: `${videoTitle}。${materialPreview.videoPoster.subtitle}`,
            avatarMotion: "talk" as AvatarMotion,
          },
        ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveShotIndex((index) => (index + 1) % productMaterialShots.length);
    }, 3400);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      narrationActiveRef.current = false;

      if (narrationTimerRef.current !== null) {
        window.clearTimeout(narrationTimerRef.current);
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      return;
    }

    const refreshVoices = () => {
      window.speechSynthesis.getVoices();
    };

    refreshVoices();
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);

    return () => window.speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
  }, []);

  const activeShot = productMaterialShots[activeShotIndex];
  const customerFacingBadge = productCategory === "护肤品" ? "年度爱用" : "真实体验";
  const activeNarration = narrationSegments[currentNarrationIndex] ?? narrationSegments[0];
  const activeAvatarMotion = isNarrating
    ? activeNarration.avatarMotion
    : activePreviewMode === "douyin"
      ? "emphasize"
      : "enter";
  const activeGuidePoseImage = guidePoseImages[activeAvatarMotion] ?? {
    src: guideBaseImage,
    label: "默认讲解",
  };
  const activeMotionLabel =
    {
      enter: "打个招呼",
      talk: "自然讲解",
      emphasize: "划重点",
      pause: "想一想",
      close: "点赞收尾",
    }[activeAvatarMotion] ?? "自然讲解";
  const guideLine = isNarrating
    ? activeNarration.voiceover
    : activePreviewMode === "xiaohongshu"
      ? "夏天怕闷脸的人，可以先看这支上脸是不是够清爽。"
      : "先看厚重泛白的反差，再看这支日常用起来轻不轻松。";

  function clearNarrationTimer() {
    if (narrationTimerRef.current !== null) {
      window.clearTimeout(narrationTimerRef.current);
      narrationTimerRef.current = null;
    }
  }

  function stopNarration() {
    narrationActiveRef.current = false;
    setIsNarrating(false);
    clearNarrationTimer();

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function scheduleNarrationFallback(index: number) {
    clearNarrationTimer();

    const segment = narrationSegments[index];
    const durationMs = Math.max(1800, Math.min(4200, segment.voiceover.length * 105));

    narrationTimerRef.current = window.setTimeout(() => {
      if (!narrationActiveRef.current) {
        return;
      }

      playNarrationAt(index + 1);
    }, durationMs);
  }

  function playNarrationAt(index: number) {
    if (index >= narrationSegments.length) {
      stopNarration();
      setCurrentNarrationIndex(0);
      return;
    }

    const segment = narrationSegments[index];

    setCurrentNarrationIndex(index);
    setActivePreviewMode("douyin");
    clearNarrationTimer();

    if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
      window.speechSynthesis.cancel();

      const utterance = new window.SpeechSynthesisUtterance(segment.voiceover);
      const preferredVoice = getPreferredNarrationVoice();

      utterance.lang = "zh-CN";
      utterance.rate = 1.12;
      utterance.pitch = 1.18;
      utterance.volume = 1;

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onend = () => {
        if (!narrationActiveRef.current) {
          return;
        }

        narrationTimerRef.current = window.setTimeout(() => playNarrationAt(index + 1), 260);
      };
      utterance.onerror = () => scheduleNarrationFallback(index);

      window.speechSynthesis.speak(utterance);
      return;
    }

    scheduleNarrationFallback(index);
  }

  function toggleNarration() {
    if (isNarrating) {
      stopNarration();
      return;
    }

    narrationActiveRef.current = true;
    setIsNarrating(true);
    playNarrationAt(0);
  }

  return (
    <section
      data-export-animated-stage="publish-preview"
      className="flex flex-col items-center px-4 py-4 sm:px-5 lg:border-r lg:border-[var(--border)] lg:px-6"
    >
      <div className="segmented-shell grid w-full max-w-[456px] grid-cols-2 rounded-[14px] p-0.5">
        {exportPreviewModes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => {
              if (mode.id !== "douyin") {
                stopNarration();
              }

              setActivePreviewMode(mode.id);
            }}
            className={`segmented-option rounded-[12px] px-5 py-3 text-lg ${
              activePreviewMode === mode.id ? "segmented-option-active" : ""
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div key={activePreviewMode} className="animate-stage-swap relative mt-5 w-full max-w-[360px] sm:max-w-[508px]">
        {activePreviewMode === "xiaohongshu" ? (
          <XiaohongshuPhonePreview
            projectName={projectName}
            productCategory={productCategory}
            activeShot={activeShot}
            materialPreview={materialPreview}
            customerFacingBadge={customerFacingBadge}
            viralGraphicTitle={viralGraphicTitle}
            viralGraphicBody={viralGraphicBody}
            viralGraphicCta={viralGraphicCta}
          />
        ) : (
          <DouyinPhonePreview
            projectName={projectName}
            activeShot={activeShot}
            materialPreview={materialPreview}
            videoTitle={videoTitle}
            videoDurationSeconds={videoDurationSeconds}
            videoScenes={videoScenes}
            currentNarrationIndex={currentNarrationIndex}
            isNarrating={isNarrating}
          />
        )}

        <div
          data-avatar-narration="export-guide"
          className="pointer-events-auto absolute -bottom-4 -right-4 z-20 w-[208px] sm:-right-14 sm:bottom-0 sm:w-[244px]"
        >
          <div className="animate-bubble-pulse mb-2 rounded-[20px] border border-[var(--border)] bg-white/94 p-3 text-xs font-semibold leading-5 text-[var(--ink)] shadow-xl backdrop-blur sm:p-4 sm:text-sm sm:leading-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--accent)]">女声口播 · 右下角讲解员</span>
              <span className="flex h-5 items-end gap-0.5" aria-hidden="true">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`animate-voice-wave block w-1 rounded-full bg-[var(--accent)] ${
                      isNarrating ? "opacity-100" : "opacity-35"
                    }`}
                    style={{ animationDelay: `${bar * 110}ms` }}
                  />
                ))}
              </span>
            </div>
            <p className="mt-2 line-clamp-2">{guideLine}</p>
            <div className="mt-3 rounded-[14px] bg-[#fff7ef] px-3 py-2 text-[11px] font-medium leading-5 text-[var(--ink-soft)]">
              <span className="mb-1 block font-semibold text-[var(--signal)]">讲解字幕</span>
              {activeNarration.stepLabel} · {activeNarration.subtitle}
            </div>
            <button
              type="button"
              aria-pressed={isNarrating}
              onClick={toggleNarration}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(255,91,44,0.24)] transition hover:-translate-y-0.5 hover:bg-[#ea4e1e]"
            >
              <span>{isNarrating ? "暂停讲解" : "播放讲解"}</span>
              <span aria-hidden="true">{isNarrating ? "Ⅱ" : "▶"}</span>
            </button>
          </div>
          <div className={`relative ml-auto h-[130px] w-[112px] sm:h-[166px] sm:w-[142px] avatar-motion-${activeAvatarMotion}`}>
            <span className="avatar-gesture-arc avatar-gesture-arc-one" aria-hidden="true" />
            <span className="avatar-gesture-arc avatar-gesture-arc-two" aria-hidden="true" />
            <span className="avatar-gesture-spark avatar-gesture-spark-one" aria-hidden="true" />
            <span className="avatar-gesture-spark avatar-gesture-spark-two" aria-hidden="true" />
            <span className="absolute -left-6 top-6 z-20 rounded-full border border-[var(--border)] bg-white/88 px-2.5 py-1 text-[10px] font-semibold text-[var(--accent)] shadow-[0_10px_20px_rgba(97,68,39,0.12)]">
              {activeMotionLabel} · {activeGuidePoseImage.label}
            </span>
            <span className="absolute right-1 top-8 z-0 h-11 w-11 rounded-full bg-[#ffb38d]/30 blur-xl" />
            <Image
              src={activeGuidePoseImage.src}
              alt={`右下角女声讲解员 - ${activeGuidePoseImage.label}`}
              width={520}
              height={720}
              className="animate-guide-float relative z-10 h-full w-full object-contain drop-shadow-[0_18px_26px_rgba(97,68,39,0.2)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function XiaohongshuPhonePreview({
  projectName,
  productCategory,
  activeShot,
  materialPreview,
  customerFacingBadge,
  viralGraphicTitle,
  viralGraphicBody,
  viralGraphicCta,
}: {
  projectName: string;
  productCategory: string;
  activeShot: (typeof productMaterialShots)[number];
  materialPreview: PlatformMaterialPreview;
  customerFacingBadge: string;
  viralGraphicTitle: string;
  viralGraphicBody: string[];
  viralGraphicCta: string;
}) {
  return (
    <div className="mx-auto overflow-hidden rounded-[54px] border-[9px] border-[#171717] bg-white shadow-[0_28px_60px_rgba(16,33,43,0.2)]">
      <div className="relative h-8 bg-[#171717]">
        <span className="absolute left-1/2 top-0 h-7 w-40 -translate-x-1/2 rounded-b-3xl bg-[#050505]" />
      </div>
      <div className="flex items-center justify-between border-b border-[#e8ded3] px-6 py-4">
        <span className="text-2xl text-[var(--ink-soft)]">‹</span>
        <span className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#d9c7ae] text-xs font-semibold">
            AI
          </span>
          <span className="text-base font-semibold">{projectName} 研究所</span>
        </span>
        <span className="rounded-full border border-[#ff5b79] px-4 py-1 text-sm font-semibold text-[#ff496d]">
          关注
        </span>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden bg-[#f8ead9]">
        <Image src={activeShot.image} alt={activeShot.label} fill sizes="508px" className="object-cover" />
        <span className="product-shimmer" />
        <div className="absolute right-5 top-5 rounded-full bg-white/82 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          {activeShot.label} · {productCategory}
        </div>
        <div className="absolute bottom-5 left-5 max-w-[68%] rounded-[24px] bg-white/84 p-4 shadow-[0_18px_44px_rgba(97,68,39,0.13)] backdrop-blur">
          <p className="text-sm font-semibold text-[var(--signal)]">{customerFacingBadge}</p>
          <h2 className="mt-2 text-[30px] font-semibold leading-[1.05] tracking-[-0.06em]">
            {materialPreview.graphicCards[0]?.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{materialPreview.graphicCards[0]?.subtitle}</p>
        </div>
      </div>

      <div className="space-y-3 px-6 py-5">
        <div className="flex justify-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#ff496d]" />
          <span className="h-2 w-2 rounded-full bg-[#ddd5cd]" />
          <span className="h-2 w-2 rounded-full bg-[#ddd5cd]" />
        </div>
        <h1 className="section-title text-[17px] leading-7">{viralGraphicTitle}</h1>
        <div className="space-y-2 text-[15px] leading-8 text-[var(--ink)]">
          {viralGraphicBody.slice(0, 3).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="text-sm leading-7 text-[var(--ink-soft)]">{materialPreview.tags.join(" ")}</p>
        <div className="rounded-xl bg-[#f6efe6] p-4 text-sm leading-7">
          <span className="mr-2 rounded bg-[var(--success)] px-2 py-1 text-xs font-semibold text-white">1</span>
          {viralGraphicCta}
        </div>
      </div>
    </div>
  );
}

function DouyinPhonePreview({
  projectName,
  activeShot,
  materialPreview,
  videoDurationSeconds,
  videoScenes,
  currentNarrationIndex,
  isNarrating,
}: {
  projectName: string;
  activeShot: (typeof productMaterialShots)[number];
  materialPreview: PlatformMaterialPreview;
  videoTitle: string;
  videoDurationSeconds: number;
  videoScenes: ExportMaterialPreviewStageProps["videoScenes"];
  currentNarrationIndex: number;
  isNarrating: boolean;
}) {
  const activeCue = videoScenes[currentNarrationIndex]?.subtitle ?? videoScenes[0]?.subtitle ?? materialPreview.videoPoster.hookLine;

  return (
    <div className="mx-auto overflow-hidden rounded-[54px] border-[9px] border-[#171717] bg-[#111827] text-white shadow-[0_28px_60px_rgba(16,33,43,0.25)]">
      <div className="relative h-8 bg-[#171717]">
        <span className="absolute left-1/2 top-0 h-7 w-40 -translate-x-1/2 rounded-b-3xl bg-[#050505]" />
      </div>
      <div className="relative min-h-[650px] overflow-hidden">
        <Image src={activeShot.image} alt={activeShot.label} fill sizes="508px" className="object-cover opacity-82" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,24,39,0.05),rgba(17,24,39,0.38)_56%,rgba(17,24,39,0.88))]" />
        <span className="product-shimmer" />
        <span className="absolute left-1/2 top-[42%] inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/42 text-2xl shadow-xl">
          ▶
        </span>
        <div className="absolute left-6 right-6 top-6 flex items-center justify-between">
          <span className="rounded-full bg-white/16 px-4 py-2 text-sm font-semibold backdrop-blur">抖音视频</span>
          <span className="rounded bg-black/40 px-2 py-1 text-xs">{videoDurationSeconds}s</span>
        </div>
        <div className="absolute bottom-6 left-6 right-6">
          <p className="text-sm text-white/72">@{projectName} 研究所</p>
          <h2 className="mt-3 text-[32px] font-semibold leading-[1.03] tracking-[-0.06em]">
            {materialPreview.videoPoster.headline}
          </h2>
          <p className="mt-3 max-w-[78%] text-base font-semibold leading-7 text-white/86">
            {materialPreview.videoPoster.subtitle}
          </p>
          <p className="mt-4 inline-flex rounded-full bg-white/18 px-4 py-2 text-sm font-semibold backdrop-blur">
            {activeCue}
          </p>
          <div className="mt-3 grid gap-2">
            {videoScenes.slice(0, 2).map((scene, index) => (
              <p
                key={scene.id}
                className={`rounded-[14px] px-3 py-2 text-xs leading-5 transition ${
                  isNarrating && currentNarrationIndex === index
                    ? "bg-white text-[#111827] shadow-[0_10px_24px_rgba(255,255,255,0.18)]"
                    : "bg-black/28"
                }`}
              >
                0{index + 1} · {scene.subtitle}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
