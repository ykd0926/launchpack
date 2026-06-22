"use client";

import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";

interface VideoSceneReviewItem {
  id: string;
  sceneTypeLabel: string;
  headline: string;
  subtitle: string;
  voiceover: string;
  startSeconds: number;
  endSeconds: number;
}

interface VideoSceneReviewPanelProps {
  scenes: VideoSceneReviewItem[];
}

const reviewChecklist = [
  "开头 3 秒能看懂结果",
  "字幕短，看一眼能懂",
  "每一幕都有真实操作感",
  "结尾能说明结果如何回流",
];

export function VideoSceneReviewPanel({ scenes }: VideoSceneReviewPanelProps) {
  const [activeSceneId, setActiveSceneId] = useState(scenes[0]?.id ?? "");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const activeScene = scenes.find((scene) => scene.id === activeSceneId) ?? scenes[0];

  async function copyActiveScene() {
    if (!activeScene) {
      return;
    }

    try {
      await writeClientClipboardText(
        [
          `${activeScene.sceneTypeLabel}｜${activeScene.startSeconds}s-${activeScene.endSeconds}s`,
          activeScene.headline,
          `口播：${activeScene.voiceover}`,
          `字幕：${activeScene.subtitle}`,
        ].join("\n"),
      );
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  if (!activeScene) {
    return null;
  }

  return (
    <article data-video-scene-review="delivery-check" className="surface-card rounded-[24px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">成片节奏</p>
          <h2 className="mt-2 text-2xl font-semibold">每一幕会这样呈现</h2>
        </div>
        <span className="rounded-full bg-[#fff4eb] px-3 py-1 text-sm font-semibold text-[var(--accent)]">
          共 {scenes.length} 段
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {scenes.map((scene, index) => {
          const isActive = scene.id === activeScene.id;

          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => {
                setActiveSceneId(scene.id);
                setCopyState("idle");
              }}
              className={`rounded-[18px] border px-4 py-3 text-left transition ${
                isActive
                  ? "border-[var(--accent)] bg-[#fff4eb] shadow-[0_12px_28px_rgba(255,105,48,0.12)]"
                  : "border-[var(--border)] bg-white/76 hover:-translate-y-0.5"
              }`}
            >
              <span className="text-xs font-semibold text-[var(--accent)]">
                {String(index + 1).padStart(2, "0")} · {scene.startSeconds}s-{scene.endSeconds}s
              </span>
              <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">{scene.sceneTypeLabel}</span>
            </button>
          );
        })}
      </div>

      <section className="mt-5 rounded-[22px] border border-[var(--border)] bg-white/82 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[var(--accent)]">
              {activeScene.sceneTypeLabel} · {activeScene.startSeconds}s-{activeScene.endSeconds}s
            </p>
            <h3 className="mt-2 text-xl font-semibold leading-8">{activeScene.headline}</h3>
          </div>
          <button
            type="button"
            onClick={copyActiveScene}
            className="btn-secondary inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold"
          >
            {copyState === "copied" ? "已复制这一幕" : copyState === "failed" ? "复制失败" : "复制这一幕"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-[18px] bg-[#fff8ef] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">口播</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{activeScene.voiceover}</p>
          </div>
          <div className="rounded-[18px] bg-[#f4fbf8] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#188f75]">字幕</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{activeScene.subtitle}</p>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {reviewChecklist.map((item) => (
          <div key={item} className="flex items-center gap-2 rounded-[16px] bg-white/72 px-4 py-3 text-sm text-[var(--ink-soft)]">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--success)] text-xs text-white">
              ✓
            </span>
            {item}
          </div>
        ))}
      </div>
    </article>
  );
}
