"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { PlatformMaterialPreview } from "@/lib/platform-material-preview";

interface AnimatedAssetsStudioProps {
  projectId: string;
  projectName: string;
  productCategory: string;
  materialPreview: PlatformMaterialPreview;
  graphicStatus: string;
  videoAssetTitle: string;
  publishHref: string;
  previewHref: string;
  openIssueCount: number;
  xiaohongshuFormats: string[];
  douyinFormats: string[];
  draftOpenLabel: string;
  copyText: string;
  relatedClaims: string[];
  videoScenes: {
    id: string;
    type: string;
    headline: string;
    subtitle: string;
  }[];
}

const productStageFrames = [
  {
    id: "hero-shot",
    label: "商品实拍素材",
    title: "封面主图",
    image: "/generated/product-material-spf-hero-ai.png",
    note: "适合小红书首图，也能作为短视频第一幕。",
  },
  {
    id: "texture-shot",
    label: "质地细节",
    title: "卖点特写",
    image: "/generated/product-material-texture-detail-ai.png",
    note: "用来呈现成分和肤感细节，让卖点更像真实体验。",
  },
  {
    id: "handheld-shot",
    label: "使用场景",
    title: "手持镜头",
    image: "/generated/product-material-handheld-shot-ai.png",
    note: "适合做第二张图或视频转场，增加信任感。",
  },
];

const sceneRhythmCards = [
  {
    id: "hook",
    time: "0-3s",
    title: "先给一个清爽结论",
    note: "开头直接看到「高倍防晒也能轻薄」，先抓住继续看的理由。",
  },
  {
    id: "proof",
    time: "4-16s",
    title: "再看肤感和场景",
    note: "质地、上脸、通勤补涂连续切换，把参数变成真实使用感。",
  },
  {
    id: "conversion",
    time: "17-22s",
    title: "最后提醒收藏",
    note: "用一句口语化收尾承接评论和收藏，方便用户回看。",
  },
];

const guidePoses = [
  {
    id: "point-cover",
    label: "右下角女声讲解员",
    line: "夏天防晒先看上脸会不会闷，清爽感比参数更影响坚持。",
    gesture: "划重点",
    motion: "emphasize",
    image: "/generated/ai-female-guide-character-pose-emphasize-image2-v1.png",
  },
  {
    id: "proof-beat",
    label: "动作 2",
    line: "肤感、补涂和妆前表现一起看，才知道日常好不好用。",
    gesture: "讲使用感",
    motion: "talk",
    image: "/generated/ai-female-guide-character-pose-talk-image2-v1.png",
  },
  {
    id: "publish-ready",
    label: "动作 3",
    line: "如果你也怕泛白闷脸，可以先收藏这支，出门前再对照看。",
    gesture: "点赞收尾",
    motion: "close",
    image: "/generated/ai-female-guide-character-pose-close-image2-v1.png",
  },
];

const platformTabs = [
  {
    id: "xiaohongshu",
    label: "小红书图文",
    badge: "小红书",
    helper: "图文种草首发",
  },
  {
    id: "douyin",
    label: "抖音短视频",
    badge: "抖音",
    helper: "短视频讲解",
  },
];

export function AnimatedAssetsStudio({
  projectId,
  projectName,
  productCategory,
  materialPreview,
  graphicStatus,
  videoAssetTitle,
  publishHref,
  previewHref,
  openIssueCount,
  xiaohongshuFormats,
  douyinFormats,
  draftOpenLabel,
  copyText,
  relatedClaims,
  videoScenes,
}: AnimatedAssetsStudioProps) {
  const [activePlatform, setActivePlatform] = useState(platformTabs[0].id);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [guidePoseIndex, setGuidePoseIndex] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGuidePoseIndex((index) => (index + 1) % guidePoses.length);
      setActiveFrameIndex((index) => (index + 1) % productStageFrames.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, []);

  const activeFrame = productStageFrames[activeFrameIndex];
  const guidePose = guidePoses[guidePoseIndex];
  const activeTab = platformTabs.find((tab) => tab.id === activePlatform) ?? platformTabs[0];
  const isDouyin = activePlatform === "douyin";
  const activePlatformAction = isDouyin
    ? {
        eyebrow: "抖音短视频下一步",
        title: "先看成片，再进分发确认",
        description: "当前短视频脚本、画面节奏和讲解字幕已经生成，建议先检查成片效果，再进入分发确认。",
        primaryLabel: "查看视频成片",
        primaryHref: previewHref,
        secondaryLabel: "进入分发确认",
        secondaryHref: publishHref,
        copyLabel: "复制视频脚本",
        copiedLabel: "已复制视频脚本",
        copyPayload: [
          materialPreview.videoPoster.headline,
          materialPreview.videoPoster.subtitle,
          materialPreview.videoPoster.hookLine,
          ...videoScenes.map((scene, index) => `${index + 1}. ${scene.headline} - ${scene.subtitle}`),
        ].join("\n"),
      }
    : {
        eyebrow: "小红书图文下一步",
        title: "复制图文，进入分发确认",
        description: "当前封面、正文、标签和收藏引导已经组合好，可以复制素材后进入分发确认。",
        primaryLabel: "进入分发确认",
        primaryHref: publishHref,
        copyLabel: "复制图文素材",
        copiedLabel: "已复制图文素材",
        copyPayload: copyText,
      };
  const nextStepCopy = isDouyin
    ? {
        srLabel: "先查看抖音短视频成片",
        prefix: "先查看",
        target: "抖音成片",
        description: "抖音更依赖开头停留和画面节奏，建议先看完整视频预览，再进入分发确认。",
        cta: "看视频 →",
        href: previewHref,
        icon: "🎬",
      }
    : {
        srLabel: "优先确认小红书图文",
        prefix: "优先确认",
        target: "小红书图文",
        description: "小红书适合承接第一波种草，建议先确认图文素材，再进入分发确认。",
        cta: "去确认 →",
        href: publishHref,
        icon: "📣",
      };

  async function copyActivePlatformMaterial() {
    try {
      await writeClientClipboardText(activePlatformAction.copyPayload);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function switchPlatform(platformId: string) {
    setActivePlatform(platformId);
    setCopyState("idle");
  }

  return (
    <section
      data-animated-assets-studio="platform-material-stage"
      className="animate-studio-enter mt-5 grid gap-4 xl:grid-cols-[minmax(0,1fr)_278px] xl:items-start"
    >
      <div
        data-deliverable-strip="above-fold"
        className="surface-card grid gap-3 rounded-[24px] p-3 sm:grid-cols-2 xl:col-span-2 xl:grid-cols-4"
      >
        <button
          type="button"
          data-deliverable-strip-card="xiaohongshu"
          onClick={() => switchPlatform("xiaohongshu")}
          className="rounded-[20px] border border-[#f1dac2] bg-[#fffaf4] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="text-xs font-semibold text-[var(--accent)]">小红书图文成品</span>
          <strong className="mt-2 block text-lg leading-tight text-[var(--ink)]">
            {materialPreview.graphicCards[0]?.title}
          </strong>
          <span className="mt-2 block text-xs leading-5 text-[var(--ink-soft)]">
            封面、标题、正文和标签已组合好
          </span>
        </button>
        <button
          type="button"
          data-deliverable-strip-card="douyin"
          onClick={() => switchPlatform("douyin")}
          className="rounded-[20px] border border-[#d7eee7] bg-[#f4fbf8] p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="text-xs font-semibold text-[var(--signal)]">抖音短视频成品</span>
          <strong className="mt-2 block text-lg leading-tight text-[var(--ink)]">
            {materialPreview.videoPoster.headline}
          </strong>
          <span className="mt-2 block text-xs leading-5 text-[var(--ink-soft)]">
            {materialPreview.videoPoster.durationLabel}，含讲解字幕和三段节奏
          </span>
        </button>
        <button
          type="button"
          data-deliverable-strip-card="comparison"
          onClick={() => switchPlatform("xiaohongshu")}
          className="rounded-[20px] border border-[#f1dac2] bg-white/76 p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="text-xs font-semibold text-[var(--accent)]">对比帖成品</span>
          <strong className="mt-2 block text-lg leading-tight text-[var(--ink)]">普通防晒 VS 我们的防晒</strong>
          <span className="mt-2 block text-xs leading-5 text-[var(--ink-soft)]">
            适合评论区和收藏引导承接
          </span>
        </button>
        <button
          type="button"
          data-deliverable-strip-card="faq"
          onClick={() => switchPlatform("xiaohongshu")}
          className="rounded-[20px] border border-[#d7eee7] bg-white/76 p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="text-xs font-semibold text-[var(--signal)]">FAQ承接页</span>
          <strong className="mt-2 block text-lg leading-tight text-[var(--ink)]">
            {materialPreview.faqQuestions[0] ?? "常见问题已整理"}
          </strong>
          <span className="mt-2 block text-xs leading-5 text-[var(--ink-soft)]">
            补齐用户下单前最容易问的问题
          </span>
        </button>
      </div>

      <div className="order-3 grid gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.88fr)] xl:order-none">
        <article className="surface-card-strong relative overflow-hidden rounded-[28px] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono-ledger text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                动态预览舞台
              </p>
              <h2 className="section-title mt-1 text-[24px]">{projectName} 平台素材实时切换</h2>
            </div>
            <div className="segmented-shell flex rounded-[18px] p-1">
              {platformTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchPlatform(tab.id)}
                  className={`segmented-option rounded-[14px] px-4 py-2 text-sm ${
                    activePlatform === tab.id ? "segmented-option-active" : ""
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div key={activePlatform} className="animate-stage-swap mt-4">
            {activePlatform === "xiaohongshu" ? (
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_190px]">
                <div className="relative min-h-[420px] overflow-hidden rounded-[30px] border border-[var(--border)] bg-[#fffaf3] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                  <Image
                    src={activeFrame.image}
                    alt={`${activeFrame.title}商品素材`}
                    fill
                    sizes="(min-width: 1280px) 54vw, 100vw"
                    className="object-cover"
                  />
                  <span className="product-shimmer" />
                  <div className="absolute left-5 top-5 rounded-full bg-white/82 px-4 py-2 text-xs font-semibold text-[var(--accent)] shadow-lg backdrop-blur">
                    {activeFrame.label} · {productCategory}
                  </div>
                  <div className="absolute bottom-5 left-5 max-w-[62%] rounded-[24px] bg-white/82 p-5 shadow-[0_18px_44px_rgba(97,68,39,0.13)] backdrop-blur">
                    <p className="text-sm font-semibold text-[var(--signal)]">
                      {materialPreview.graphicCards[0]?.proofLabel}
                    </p>
                    <h3 className="mt-2 text-[32px] font-semibold leading-[1.02] tracking-[-0.06em]">
                      {materialPreview.graphicCards[0]?.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
                      {materialPreview.graphicCards[0]?.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3">
                  {productStageFrames.map((frame, index) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setActiveFrameIndex(index)}
                      className={`animate-material-slide rounded-[20px] border p-3 text-left transition-transform hover:-translate-y-1 ${
                        activeFrameIndex === index
                          ? "border-[var(--accent)] bg-[#fff6ec] shadow-[0_16px_34px_rgba(255,107,52,0.13)]"
                          : "border-[var(--border)] bg-white/74"
                      }`}
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <span className="text-xs font-semibold text-[var(--accent)]">{frame.label}</span>
                      <span className="mt-1 block text-base font-semibold">{frame.title}</span>
                      <span className="mt-2 block text-xs leading-5 text-[var(--ink-soft)]">{frame.note}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="relative min-h-[420px] overflow-hidden rounded-[30px] border border-[#1c2534] bg-[linear-gradient(135deg,#111827,#1f9d8b_58%,#ff8b55)] p-5 text-white">
                <div className="absolute inset-0 opacity-36 [background-image:radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.45),transparent_26%),radial-gradient(circle_at_82%_12%,rgba(255,255,255,0.24),transparent_22%)]" />
                <div className="relative z-10 grid min-h-[380px] gap-4 lg:grid-cols-[minmax(0,1fr)_210px]">
                  <div className="flex flex-col justify-between">
                    <div>
                      <span className="rounded-full bg-white/18 px-4 py-2 text-xs font-semibold backdrop-blur">
                        {activeTab.helper}
                      </span>
                      <h3 className="mt-5 max-w-[420px] text-[42px] font-semibold leading-[0.98] tracking-[-0.07em] drop-shadow">
                        {materialPreview.videoPoster.headline}
                      </h3>
                      <p className="mt-4 max-w-[360px] text-base font-semibold leading-7 text-white/86">
                        {materialPreview.videoPoster.subtitle}
                      </p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {videoScenes.slice(0, 3).map((scene, index) => (
                        <div
                          key={scene.id}
                          className="animate-material-slide rounded-[18px] border border-white/18 bg-white/14 p-3 backdrop-blur"
                          style={{ animationDelay: `${index * 90}ms` }}
                        >
                          <p className="text-xs text-white/66">0{index + 1} · {scene.type}</p>
                          <p className="mt-2 text-sm font-semibold leading-tight">{scene.headline}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="relative self-stretch overflow-hidden rounded-[26px] border border-white/22 bg-black/18 p-3">
                    <Image
                      src={activeFrame.image}
                      alt="抖音商品镜头素材"
                      fill
                      sizes="210px"
                      className="rounded-[20px] object-cover opacity-88 mix-blend-screen"
                    />
                    <span className="product-shimmer" />
                    <span className="absolute left-1/2 top-1/2 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/42 text-xl shadow-xl">
                      ▶
                    </span>
                    <span className="absolute bottom-5 right-5 rounded bg-black/48 px-2 py-1 text-xs">
                      {materialPreview.videoPoster.durationLabel}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_178px] lg:items-end">
            <div className="rounded-[24px] border border-[#f1dac2] bg-white/78 p-4 shadow-[0_18px_40px_rgba(97,68,39,0.08)] backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                  用户看到的成片节奏
                </p>
                <span className="rounded-full bg-[#fff6ec] px-3 py-1 text-[11px] font-semibold text-[var(--accent)]">
                  3 段完成
                </span>
              </div>
              <div className="mt-3 grid gap-2">
                {sceneRhythmCards.map((card, index) => (
                  <div
                    key={card.id}
                    data-scene-rhythm-card={card.id}
                    className="animate-material-slide grid grid-cols-[58px_1fr] gap-3 rounded-[18px] bg-[#fffaf4] p-3"
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <span className="inline-flex h-11 items-center justify-center rounded-[14px] bg-white text-xs font-semibold text-[var(--accent)] shadow-sm">
                      {card.time}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold leading-tight">{card.title}</h3>
                      <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{card.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <AnimatedGuideAvatar guidePose={guidePose} variant="inline" />
          </div>
        </article>

        <div className="grid gap-4">
          <article className="surface-card rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <h2 className="section-title text-[21px]">{activeTab.label}</h2>
              <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-white">
                {activeTab.badge}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--success)]">
              ✓ 已就绪，可直接发布
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
              {activePlatform === "xiaohongshu"
                ? `状态：${graphicStatus}。封面、标题、正文和标签已组合为可发布笔记。`
                : `素材来源：${videoAssetTitle}。短视频脚本已按抖音前 3 秒钩子重排。`}
            </p>
            <div
              data-platform-aware-actions={activePlatform}
              className="mt-4 rounded-[20px] border border-[var(--border)] bg-[#fff8ed] p-3"
            >
              <p className="text-xs font-semibold text-[var(--accent)]">{activePlatformAction.eyebrow}</p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--ink)]">{activePlatformAction.title}</h3>
              <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                {activePlatformAction.description}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={copyActivePlatformMaterial}
                  className="inline-flex min-h-12 items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
                >
                  {copyState === "copied"
                    ? activePlatformAction.copiedLabel
                    : copyState === "failed"
                      ? "复制失败，请手动复制"
                      : activePlatformAction.copyLabel}
                </button>
                <Link
                  href={activePlatformAction.primaryHref}
                  className="btn-primary inline-flex min-h-12 items-center justify-center rounded-[14px] px-4 py-2 text-sm font-semibold"
                >
                  {activePlatformAction.primaryLabel} →
                </Link>
                {activePlatformAction.secondaryHref ? (
                  <Link
                    href={activePlatformAction.secondaryHref}
                    className="inline-flex min-h-12 items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5 sm:col-span-2"
                  >
                    {activePlatformAction.secondaryLabel} →
                  </Link>
                ) : null}
              </div>
            </div>
          </article>

          <article className="surface-card rounded-[24px] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">可交付素材</p>
                <h2 className="section-title mt-1 text-[21px]">用户看到的成品预览</h2>
              </div>
              <span className="rounded-full bg-[#effbf6] px-3 py-1 text-xs font-semibold text-[var(--success)]">
                4 类已生成
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <section
                data-deliverable-card="xiaohongshu-note"
                className="animate-material-slide min-h-[190px] overflow-hidden rounded-[22px] border border-[#f1dac2] bg-[#fffaf4] p-3 shadow-[0_16px_32px_rgba(97,68,39,0.08)]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">小红书笔记预览</h3>
                  <span className="rounded-full bg-[var(--accent)] px-2 py-1 text-[10px] font-semibold text-white">
                    小红书
                  </span>
                </div>
                <div className="mt-3 rounded-[18px] bg-gradient-to-br from-[#fff2df] via-[#f9ead9] to-[#e7f0e9] p-3">
                  <p className="text-[11px] font-semibold text-[var(--accent)]">
                    {materialPreview.graphicCards[0]?.proofLabel}
                  </p>
                  <p className="mt-2 text-lg font-semibold leading-tight tracking-[-0.05em]">
                    {materialPreview.graphicCards[0]?.title}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
                    {materialPreview.graphicCards[0]?.subtitle}
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {materialPreview.graphicCards.slice(1, 4).map((card) => (
                    <span key={card.title} className="rounded-[12px] bg-white/80 px-2 py-2 text-[10px] font-semibold leading-4 text-[var(--ink)]">
                      {card.title}
                    </span>
                  ))}
                </div>
              </section>

              <section
                data-deliverable-card="douyin-video"
                className="animate-material-slide relative min-h-[190px] overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#101827,#1f9d8b_58%,#ff8b55)] p-4 text-white shadow-[0_18px_38px_rgba(31,157,139,0.18)]"
                style={{ animationDelay: "80ms" }}
              >
                <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.5),transparent_24%),radial-gradient(circle_at_82%_12%,rgba(255,255,255,0.26),transparent_22%)]" />
                <div className="relative z-10 flex h-full min-h-[160px] flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">抖音成片预览</h3>
                      <span className="rounded bg-black/42 px-2 py-1 text-[10px]">
                        {materialPreview.videoPoster.durationLabel}
                      </span>
                    </div>
                    <p className="mt-4 max-w-[190px] text-xl font-semibold leading-[1.02] tracking-[-0.06em]">
                      {materialPreview.videoPoster.headline}
                    </p>
                    <p className="mt-2 max-w-[170px] text-xs leading-5 text-white/78">
                      {materialPreview.videoPoster.subtitle}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/34 text-lg">
                    ▶
                  </span>
                </div>
              </section>

              <section
                data-deliverable-card="comparison-post"
                className="animate-material-slide rounded-[22px] border border-[#f1dac2] bg-[#fff8ed] p-4"
                style={{ animationDelay: "160ms" }}
              >
                <h3 className="text-sm font-semibold">对比帖预览</h3>
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div className="rounded-[16px] bg-white/82 p-3">
                    <p className="text-[10px] font-semibold text-[var(--ink-soft)]">普通防晒</p>
                    <p className="mt-2 text-xs font-semibold leading-5">{materialPreview.comparisonRows[0]?.before}</p>
                  </div>
                  <span className="text-xl font-black text-[var(--accent)]">VS</span>
                  <div className="rounded-[16px] bg-[#effbf6] p-3">
                    <p className="text-[10px] font-semibold text-[var(--success)]">我们的防晒</p>
                    <p className="mt-2 text-xs font-semibold leading-5">{materialPreview.comparisonRows[0]?.after}</p>
                  </div>
                </div>
                <p className="mt-3 rounded-[14px] bg-white/72 px-3 py-2 text-xs leading-5 text-[var(--ink-soft)]">
                  {materialPreview.comparisonRows[1]?.before} →{" "}
                  <span className="font-semibold text-[var(--ink)]">{materialPreview.comparisonRows[1]?.after}</span>
                </p>
              </section>

              <section
                data-deliverable-card="faq-landing"
                className="animate-material-slide rounded-[22px] border border-[#d9eee6] bg-[#f4fbf8] p-4"
                style={{ animationDelay: "240ms" }}
              >
                <h3 className="text-sm font-semibold">FAQ承接页预览</h3>
                <div className="mt-3 space-y-2">
                  {materialPreview.faqQuestions.slice(0, 3).map((question) => (
                    <p key={question} className="rounded-[14px] bg-white/78 px-3 py-2 text-xs font-semibold leading-5 text-[var(--ink)]">
                      Q · {question}
                    </p>
                  ))}
                </div>
                <p className="mt-3 rounded-full bg-white/72 px-3 py-2 text-center text-[11px] font-semibold text-[var(--signal)]">
                  发布页可直接承接评论区问题
                </p>
              </section>
            </div>
          </article>
        </div>
      </div>

      <aside
        data-next-step-card="platform-recommendation"
        className="surface-card order-2 rounded-[22px] p-4 xl:order-none xl:self-start"
      >
        <p className="section-title text-[24px]">下一步</p>
        <div className="mt-6 flex justify-center">
          <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[#fff1e7] text-5xl text-[var(--accent)]">
            <span className="animate-spark-orbit absolute h-3 w-3 rounded-full bg-[var(--accent)]" />
            {nextStepCopy.icon}
          </div>
        </div>
        <h2 className="hero-title mt-6 text-center text-[30px] leading-[1.06]" aria-label={nextStepCopy.srLabel}>
          {nextStepCopy.prefix}
          <span className="mt-2 block text-[var(--accent)]">{nextStepCopy.target}</span>
        </h2>
        <p className="mt-4 text-center text-sm leading-7 text-[var(--ink-soft)]">
          {nextStepCopy.description}
        </p>

        <Link
          href={nextStepCopy.href}
          className="btn-primary mt-5 inline-flex w-full items-center justify-center rounded-[14px] px-5 py-3 text-lg font-semibold"
        >
          {nextStepCopy.cta}
        </Link>

        <details className="surface-card mt-5 rounded-[16px] p-4">
          <summary className="cursor-pointer text-center text-sm font-semibold text-[var(--ink-soft)]">
            查看准备情况
          </summary>
          <div className="mt-4 space-y-4 text-sm leading-7 text-[var(--ink-soft)]">
            <p>
              当前还有 {openIssueCount} 条需要人工确认的细节；可发布文案已避免夸大承诺。
            </p>
            <p>小红书标准：{xiaohongshuFormats.join(" / ")}</p>
            <p>抖音标准：{douyinFormats.join(" / ")}</p>
            <p>发布方式：先确认内容，再打开对应平台完成发布并记录结果。</p>
            <p>草稿动作：{draftOpenLabel}</p>
            <p className="whitespace-pre-line rounded-[12px] bg-[#fff8ed] p-3">{copyText}</p>
            <div className="space-y-2">
              {relatedClaims.map((claim) => (
                <p key={claim} className="rounded-[12px] bg-[#fff8ed] p-3">
                  {claim}
                </p>
              ))}
            </div>
          </div>
        </details>

        <Link
          href={`/projects/${projectId}/sources`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-[14px] bg-[var(--success)] px-5 py-2.5 text-base font-semibold text-white transition-transform hover:-translate-y-0.5"
        >
          补充产品信息 →
        </Link>
      </aside>
    </section>
  );
}

function AnimatedGuideAvatar({
  guidePose,
  variant = "overlay",
}: {
  guidePose: (typeof guidePoses)[number];
  variant?: "overlay" | "inline";
}) {
  const wrapperClass =
    variant === "inline"
      ? "pointer-events-none relative z-20 mx-auto w-[148px] sm:w-[170px] lg:mx-0"
      : "pointer-events-none absolute bottom-3 right-3 z-20 block w-[148px] sm:bottom-4 sm:right-4 sm:w-[190px]";

  return (
    <div className={wrapperClass}>
      <div className="animate-bubble-pulse mb-2 rounded-[18px] border border-[var(--border)] bg-white/90 px-4 py-3 text-sm font-semibold leading-6 text-[var(--ink)] shadow-xl backdrop-blur">
        <span className="block text-xs text-[var(--accent)]">{guidePose.label} · {guidePose.gesture}</span>
        {guidePose.line}
      </div>
      <div className={`relative ml-auto h-[138px] w-[118px] sm:h-[176px] sm:w-[150px] avatar-motion-${guidePose.motion}`}>
        <span className="avatar-gesture-arc avatar-gesture-arc-one" aria-hidden="true" />
        <span className="avatar-gesture-spark avatar-gesture-spark-one" aria-hidden="true" />
        <Image
          src={guidePose.image}
          alt="右下角女声讲解员"
          width={520}
          height={720}
          className="animate-guide-float relative z-10 h-full w-full object-contain drop-shadow-[0_18px_26px_rgba(97,68,39,0.2)]"
        />
      </div>
    </div>
  );
}
