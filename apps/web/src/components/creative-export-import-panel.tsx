"use client";

import { startTransition, useDeferredValue, useState } from "react";
import { useRouter } from "next/navigation";

import {
  buildChinaCreativeAuthorizedExportSummary,
  parseChinaCreativeAuthorizedExport,
} from "@/lib/china-creative-collector";

interface CreativeExportImportPanelProps {
  projectId: string;
  productCategory: string;
  initialImportCount: number;
}

function buildSampleExport(productCategory: string) {
  return [
    "平台,标题,链接,类目,点赞,收藏,评论,标签,时长",
    `抖音,3 秒看懂${productCategory}为什么能被收藏,https://example.com/douyin-case,${productCategory},2.1万,5600,831,前三秒钩子;大画面素材;打字机字幕,38s`,
    `小红书,最近爱用的${productCategory}真的有点香,https://example.com/xhs-case,${productCategory},8600,1.2万,426,真实体验;封面短句;收藏理由,图文`,
  ].join("\n");
}

export function CreativeExportImportPanel({
  projectId,
  productCategory,
  initialImportCount,
}: CreativeExportImportPanelProps) {
  const router = useRouter();
  const [rawExport, setRawExport] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedImportCount, setSavedImportCount] = useState(initialImportCount);
  const [saveMessage, setSaveMessage] = useState("");
  const deferredRawExport = useDeferredValue(rawExport);
  const parsedRows = parseChinaCreativeAuthorizedExport(deferredRawExport, productCategory);
  const summary = buildChinaCreativeAuthorizedExportSummary(deferredRawExport, productCategory);
  const hasRows = parsedRows.length > 0;

  function handleFillSample() {
    startTransition(() => {
      setRawExport(buildSampleExport(productCategory));
    });
  }

  async function handleSaveImport() {
    if (!hasRows || saveState === "saving") {
      return;
    }

    setSaveState("saving");
    setSaveMessage("");

    try {
      const response = await fetch(`/api/projects/${projectId}/creative-imports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rawExportText: rawExport,
          sourceLabel: "授权导出的国内爆款案例表",
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        creativeImports?: unknown[];
      };

      if (!response.ok) {
        throw new Error(payload.error || "保存失败，请检查表格内容。");
      }

      setSavedImportCount(payload.creativeImports?.length ?? savedImportCount + 1);
      setSaveState("saved");
      setSaveMessage("已保存到项目，后续素材会参考这些案例模式。");
      router.refresh();
    } catch (error) {
      setSaveState("error");
      setSaveMessage(error instanceof Error ? error.message : "保存失败，请稍后再试。");
    }
  }

  return (
    <section
      data-china-creative-authorized-export="assets"
      className="mt-3 grid gap-3 rounded-[28px] border border-[#f2d5be] bg-[#fffaf3] p-4 shadow-[0_18px_42px_rgba(255,108,48,0.08)] xl:grid-cols-[0.95fr_1.05fr]"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Authorized Export</p>
        <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">粘贴授权导出的榜单/案例表</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
          适合从巨量创意、千瓜、新红或团队自己的案例表里复制元数据。这里只在浏览器本地解析，
          不会登录平台、不会下载原视频，也不会复制第三方原文案。
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white px-3 py-1 font-semibold text-[var(--accent)]">仅解析用户有权导出的案例元数据</span>
          <span className="rounded-full bg-white px-3 py-1 text-[var(--ink-soft)]">不会登录平台</span>
          <span className="rounded-full bg-white px-3 py-1 text-[var(--ink-soft)]">不会下载原视频</span>
          <span className="rounded-full bg-white px-3 py-1 text-[var(--ink-soft)]">已保存案例 {savedImportCount}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleFillSample}
            className="inline-flex rounded-full border border-[#f0c9ad] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:bg-[#fff4e8]"
          >
            填入示例表格
          </button>
          <button
            type="button"
            onClick={handleSaveImport}
            disabled={!hasRows || saveState === "saving"}
            className="inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(255,104,48,0.2)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saveState === "saving" ? "保存中..." : "保存到项目"}
          </button>
        </div>
        {saveMessage ? (
          <p className={`mt-3 text-sm ${saveState === "error" ? "text-[#d0442e]" : "text-[var(--success)]"}`}>
            {saveMessage}
          </p>
        ) : null}
      </div>

      <div className="rounded-[24px] bg-white p-3 ring-1 ring-[#f2decb]">
        <textarea
          value={rawExport}
          onChange={(event) => {
            const nextValue = event.target.value;
            startTransition(() => {
              setRawExport(nextValue);
            });
          }}
          placeholder="平台,标题,链接,类目,点赞,收藏,评论,标签&#10;抖音,夏天防晒别只看倍数,https://...,护肤品,1.8万,4300,520,前三秒钩子;大画面素材"
          className="min-h-[132px] w-full resize-none rounded-[18px] border border-[#f0dfcf] bg-[#fffaf5] px-4 py-3 text-sm leading-6 text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-soft)]/54 focus:border-[var(--accent)]"
        />

        <div className="mt-3 rounded-[18px] bg-[#f7f0e8] p-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--ink)]">解析预览</h3>
            <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
              {hasRows ? `${summary.rowCount} 条候选` : "等待粘贴"}
            </span>
          </div>

          {hasRows ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {summary.topSignals.slice(0, 5).map((signal) => (
                  <span key={signal} className="rounded-full bg-white px-2.5 py-1 text-[11px] text-[var(--ink-soft)]">
                    {signal}
                  </span>
                ))}
              </div>
              <div className="mt-3 space-y-2">
                {summary.rows.slice(0, 3).map((row) => (
                  <div key={`${row.platform}-${row.title}`} className="rounded-[14px] bg-white px-3 py-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="line-clamp-1 text-sm font-semibold text-[var(--ink)]">{row.title}</p>
                      <span className="shrink-0 rounded-full bg-[#fff2e8] px-2 py-0.5 text-[11px] text-[var(--accent)]">
                        {row.platform === "douyin" ? "抖音" : row.platform === "xiaohongshu" ? "小红书" : "国内平台"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-soft)]">{row.rawSignals.slice(0, 3).join(" / ")}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
              粘贴后会自动识别抖音、小红书等平台，并提取标题、互动指标和标签作为素材生成参考。
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
