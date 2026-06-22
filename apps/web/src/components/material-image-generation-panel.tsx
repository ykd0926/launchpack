"use client";

import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type {
  ProductMaterialGenerationPlan,
  ProductMaterialImageCandidate,
} from "@/lib/product-material-generation-plan";
import type { LaunchDistributionCompilationPlan } from "@/lib/launch-distribution-compilation-plan";

type ProductionBlueprint = LaunchDistributionCompilationPlan["productionBlueprint"];

interface MaterialImageGenerationPanelProps {
  initialPlan: ProductMaterialGenerationPlan;
  productionBlueprint: ProductionBlueprint;
  projectId: string;
}

function getCandidateStatusLabel(candidate: ProductMaterialImageCandidate) {
  if (candidate.status === "generated") {
    return "已生成";
  }

  if (candidate.status === "needs_source_image") {
    return "建议先补真实图片";
  }

  return "可生成";
}

function getGenerationModeLabel(candidate: ProductMaterialImageCandidate) {
  return candidate.generationMode === "reference_image_edit" ? "参考图优化" : "纯提示词生成";
}

export function MaterialImageGenerationPanel({
  initialPlan,
  productionBlueprint: initialProductionBlueprint,
  projectId,
}: MaterialImageGenerationPanelProps) {
  const [plan, setPlan] = useState(initialPlan);
  const [productionBlueprint, setProductionBlueprint] = useState(initialProductionBlueprint);
  const [activeRecipeId, setActiveRecipeId] = useState(initialPlan.candidates[0]?.recipeId ?? "");
  const [status, setStatus] = useState<"idle" | "copying" | "refreshing" | "generating" | "generated" | "failed">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const activeCandidate =
    plan.candidates.find((candidate) => candidate.recipeId === activeRecipeId) ?? plan.candidates[0] ?? null;
  const materialProductionQueue = productionBlueprint.materialProductionQueue;
  const activeQueueJob =
    materialProductionQueue.jobs.find((job) => job.recipeId === activeCandidate?.recipeId) ?? null;
  const pendingCandidateCount = materialProductionQueue.queuedJobCount;

  async function refreshPlan() {
    setStatus("refreshing");
    setMessage("");

    try {
      const response = await fetch(`/api/projects/${projectId}/material-images`);
      const payload = (await response.json()) as {
        plan?: ProductMaterialGenerationPlan;
        productionBlueprint?: ProductionBlueprint;
        error?: string;
      };

      if (!response.ok || !payload.plan) {
        throw new Error(payload.error || "刷新素材图计划失败。");
      }

      setPlan(payload.plan);
      if (payload.productionBlueprint) {
        setProductionBlueprint(payload.productionBlueprint);
      }
      setStatus("idle");
      setMessage("素材图计划已刷新。");
    } catch (error) {
      setStatus("failed");
      setMessage(error instanceof Error ? error.message : "刷新素材图计划失败。");
    }
  }

  async function copyPrompt(candidate: ProductMaterialImageCandidate) {
    setStatus("copying");
    setMessage("");

    try {
      await writeClientClipboardText(candidate.prompt);
      setStatus("idle");
      setMessage("提示词已复制，可以先用内置生图试。");
    } catch {
      setStatus("failed");
      setMessage("复制失败，请展开提示词后手动复制。");
    }
  }

  async function copyBuiltInImagegenPackage(candidate: ProductMaterialImageCandidate) {
    setStatus("copying");
    setMessage("");

    const builtInImagegenPackage = candidate.builtInImagegenPackage;
    const packageText = [
      "Codex 内置生图素材登记包",
      `素材：${candidate.label}`,
      "",
      "1. 复制下面的 prompt，用 Codex 内置图片生成先出图。",
      "",
      builtInImagegenPackage.prompt,
      "",
      "2. 选图前验收：",
      ...builtInImagegenPackage.acceptanceChecklist.map((item, index) => `${index + 1}. ${item}`),
      "",
      "3. 图片生成后放在这个来源路径：",
      builtInImagegenPackage.sourcePathPlaceholder,
      "",
      "4. 运行登记命令，让现有素材包和视频渲染能消费这张图：",
      builtInImagegenPackage.registerCommand,
    ].join("\n");

    try {
      await writeClientClipboardText(packageText);
      setStatus("idle");
      setMessage("已复制 Codex 内置生图登记包：先生成图片，再运行登记命令写入素材包。");
    } catch {
      setStatus("failed");
      setMessage("复制失败，请展开提示词和登记命令后手动复制。");
    }
  }

  async function generateCandidate(candidate: ProductMaterialImageCandidate) {
    setStatus("generating");
    setMessage("正在生成素材图，这一步会消耗外部生图额度。");

    try {
      const response = await fetch(`/api/projects/${projectId}/material-images`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          confirmCost: true,
          recipeId: candidate.recipeId,
        }),
      });
      const payload = (await response.json()) as {
        asset?: {
          publicPath: string;
        };
        error?: string;
        plan?: ProductMaterialGenerationPlan;
        productionBlueprint?: ProductionBlueprint;
        status?: string;
      };

      if (!response.ok || !payload.asset) {
        throw new Error(payload.error || "素材图生成失败。");
      }

      if (payload.plan) {
        setPlan(payload.plan);
      }
      if (payload.productionBlueprint) {
        setProductionBlueprint(payload.productionBlueprint);
      }

      setStatus("generated");
      setMessage(`已生成：${payload.asset.publicPath}`);
    } catch (error) {
      setStatus("failed");
      setMessage(error instanceof Error ? error.message : "素材图生成失败。");
    }
  }

  async function generateAllCandidates() {
    if (pendingCandidateCount === 0) {
      setStatus("idle");
      setMessage("整套素材图已经生成，可以刷新后查看视频预览。");
      return;
    }

    const confirmed = window.confirm(
      `会一次生成 ${pendingCandidateCount} 张素材图，并消耗外部生图额度。建议先确认产品类型和参考图都正确。`,
    );

    if (!confirmed) {
      return;
    }

    setStatus("generating");
    setMessage("正在按已确认产品类型生成整套素材图，生成后会自动刷新素材状态。");

    try {
      const response = await fetch(`/api/projects/${projectId}/material-images`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          confirmCost: true,
          batch: true,
          recipeIds: materialProductionQueue.queuedRecipeIds,
        }),
      });
      const payload = (await response.json()) as {
        assets?: Array<{
          publicPath: string;
        }>;
        error?: string;
        plan?: ProductMaterialGenerationPlan;
        productionBlueprint?: ProductionBlueprint;
        status?: string;
      };

      if (!response.ok || !payload.assets) {
        throw new Error(payload.error || "整套素材图生成失败。");
      }

      if (payload.plan) {
        setPlan(payload.plan);
      }
      if (payload.productionBlueprint) {
        setProductionBlueprint(payload.productionBlueprint);
      }

      setStatus("generated");
      setMessage(`已生成 ${payload.assets.length} 张素材图。刷新素材状态后，视频模板会优先使用这些图片。`);
    } catch (error) {
      setStatus("failed");
      setMessage(error instanceof Error ? error.message : "整套素材图生成失败。");
    }
  }

  return (
    <section
      data-material-image-generation-plan="assets"
      data-material-production-queue={materialProductionQueue.queueKind}
      className="mt-3 grid gap-3 rounded-[28px] border border-[#ffd8c6] bg-white/78 p-4 shadow-[0_18px_45px_rgba(255,103,47,0.08)] xl:grid-cols-[0.82fr_1.18fr]"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          AI Material Image Plan
        </p>
        <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">按产品类型生成素材图</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
          先用内置生图或复制提示词生成；需要兜底时，再用 {plan.generatorPreference.fallbackModel} 生成并写入素材包。
        </p>
        <div className="mt-3 rounded-[20px] bg-[#fff6ed] px-4 py-3 text-xs leading-6 text-[var(--ink-soft)]">
          {plan.generatorPreference.note}
        </div>
        <div
          data-built-in-imagegen-workflow="codex-first"
          data-built-in-imagegen-package={activeCandidate?.builtInImagegenPackage.packageKind ?? "none"}
          className="mt-3 rounded-[20px] border border-[#ffd8c6] bg-[#fffaf4] px-4 py-3 text-xs leading-6 text-[var(--ink-soft)]"
        >
          <p className="font-semibold text-[var(--ink)]">先用 Codex 内置生图</p>
          <p className="mt-1">
            复制当前素材提示词后，用 Codex 内置生图生成方向稿；选中图片后运行登记脚本，把它登记到素材包，
            再刷新素材状态进入视频重渲染。
          </p>
          {activeCandidate ? (
            <code className="mt-2 block overflow-auto rounded-[12px] bg-[#11181d] px-3 py-2 text-[11px] text-white/85">
              {activeCandidate.builtInImagegenPackage.registerCommand}
            </code>
          ) : null}
        </div>
        <div className="mt-3 rounded-[20px] border border-[#ffe0ca] bg-white/82 px-4 py-3 text-xs leading-6 text-[var(--ink-soft)]">
          <p className="font-semibold text-[var(--ink)]">素材生产队列</p>
          <p className="mt-1">
            待生成 {materialProductionQueue.queuedJobCount} / {materialProductionQueue.totalJobCount} 张，
            下一张：{materialProductionQueue.nextRecipeId ?? "已完成"}。
          </p>
          <p className="mt-1 text-[var(--accent)]">{materialProductionQueue.nextActionLabel}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPlan}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#f1d4bd] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
          >
            {status === "refreshing" ? "刷新中..." : "刷新素材状态"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeCandidate) {
                void copyBuiltInImagegenPackage(activeCandidate);
              }
            }}
            disabled={!activeCandidate || status === "copying"}
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-white shadow-[0_14px_26px_rgba(255,91,48,0.2)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#d5c7bb] disabled:shadow-none"
          >
            {status === "copying" ? "复制中..." : "复制 Codex 生图包"}
          </button>
          <button
            type="button"
            onClick={generateAllCandidates}
            disabled={status === "generating" || pendingCandidateCount === 0}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#f1d4bd] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:text-[#b8a79a]"
          >
            {status === "generating" ? "API 生成中..." : "API 兜底生成"}
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        <div className="grid gap-2 lg:grid-cols-3">
          {plan.candidates.map((candidate) => (
            <button
              key={candidate.recipeId}
              type="button"
              onClick={() => setActiveRecipeId(candidate.recipeId)}
              className={`rounded-[20px] border px-3 py-3 text-left transition-transform hover:-translate-y-0.5 ${
                activeCandidate?.recipeId === candidate.recipeId
                  ? "border-[var(--accent)] bg-[#fff2e8]"
                  : "border-[#f0ddcb] bg-white"
              }`}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                {candidate.targetAspectRatio} · {candidate.targetPlatform}
              </span>
              <span className="mt-2 block text-sm font-semibold text-[var(--ink)]">{candidate.label}</span>
              <span className="mt-1 block text-xs text-[var(--ink-soft)]">
                {getCandidateStatusLabel(candidate)} · {getGenerationModeLabel(candidate)}
              </span>
              <span className="mt-2 block rounded-[12px] bg-[#fff8f1] px-2 py-1 text-[11px] leading-4 text-[var(--ink-soft)]">
                服务视频画面：
                {materialProductionQueue.jobs.find((job) => job.recipeId === candidate.recipeId)?.videoSlotUse
                  .templateSlotLabel ?? "素材包核心画面"}
              </span>
            </button>
          ))}
        </div>

        {activeCandidate ? (
          <article className="rounded-[24px] border border-[#f0ddcb] bg-[#fffaf4] p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs font-semibold text-[var(--ink-soft)]">当前素材图</p>
                <h3 className="mt-1 text-lg font-semibold text-[var(--ink)]">{activeCandidate.label}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{activeCandidate.visualRole}</p>
                {activeQueueJob ? (
                  <div className="mt-3 rounded-[18px] border border-[#ffe0ca] bg-[#fff8f1] px-3 py-3 text-xs leading-6 text-[var(--ink-soft)]">
                    <p className="font-semibold text-[var(--ink)]">服务视频画面</p>
                    <p className="mt-1">{activeQueueJob.videoSlotUse.scenePurpose}</p>
                    <p className="mt-1 text-[var(--accent)]">{activeQueueJob.videoSlotUse.motionUse}</p>
                  </div>
                ) : null}
                <div
                  data-material-visual-system-panel={activeCandidate.materialVisualSystem.visualSystemId}
                  className="mt-3 rounded-[20px] border border-[#ffe0ca] bg-white/85 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#fff0e5] px-3 py-1 text-[11px] font-semibold text-[var(--accent)]">
                      AI 生成依据
                    </span>
                    <span className="rounded-full bg-[#f4fbf8] px-3 py-1 text-[11px] font-semibold text-[var(--success)]">
                      {activeCandidate.materialVisualSystem.productTypeLabel}
                    </span>
                    <span className="rounded-full bg-[var(--paper)] px-3 py-1 text-[11px] font-semibold text-[var(--ink-soft)]">
                      {activeCandidate.materialVisualSystem.visualSystemId}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs leading-5 text-[var(--ink-soft)] md:grid-cols-2">
                    <p className="rounded-[14px] bg-[#fff8f1] px-3 py-2">
                      <span className="block font-semibold text-[var(--ink)]">怎么拍</span>
                      {activeCandidate.materialVisualSystem.shotLanguage}
                    </p>
                    <p className="rounded-[14px] bg-[#fff8f1] px-3 py-2">
                      <span className="block font-semibold text-[var(--ink)]">怎么构图</span>
                      {activeCandidate.materialVisualSystem.compositionCue}
                    </p>
                    <p className="rounded-[14px] bg-[#fff8f1] px-3 py-2">
                      <span className="block font-semibold text-[var(--ink)]">保留什么</span>
                      {activeCandidate.materialVisualSystem.sourceImagePolicy}
                    </p>
                    <div className="rounded-[14px] bg-[#fff8f1] px-3 py-2">
                      <span className="block font-semibold text-[var(--ink)]">不要生成</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {activeCandidate.materialVisualSystem.negativePromptRules.map((rule) => (
                          <span key={rule} className="rounded-full bg-white px-2 py-1">
                            {rule}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyPrompt(activeCandidate)}
                  className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#f1d4bd] bg-white px-4 text-sm font-semibold text-[var(--ink)]"
                >
                  {status === "copying" ? "复制中..." : "复制生图提示词"}
                </button>
                <button
                  type="button"
                  onClick={() => generateCandidate(activeCandidate)}
                  className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-white shadow-[0_14px_26px_rgba(255,91,48,0.2)]"
                >
                  {status === "generating" ? "生成中..." : "用 API 生成这张"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[18px] bg-white px-4 py-3">
                <p className="text-xs font-semibold text-[var(--ink-soft)]">参考用户素材</p>
                <div className="mt-2 space-y-2 text-xs leading-5 text-[var(--ink-soft)]">
                  {activeCandidate.sourceHints.map((source) => (
                    <p key={source.id} className="rounded-[14px] bg-[var(--paper)] px-3 py-2">
                      <span className="font-semibold text-[var(--ink)]">{source.label}</span>
                      <span className="block truncate">{source.value}</span>
                    </p>
                  ))}
                </div>
                <div className="mt-3 rounded-[16px] bg-[#fff6ed] px-3 py-3">
                  <p className="text-xs font-semibold text-[var(--accent)]">
                    {getGenerationModeLabel(activeCandidate)}
                  </p>
                  <div className="mt-2 space-y-2 text-xs leading-5 text-[var(--ink-soft)]">
                    {activeCandidate.referenceImages.length > 0 ? (
                      activeCandidate.referenceImages.map((reference) => (
                        <p key={reference.id} className="rounded-[12px] bg-white px-3 py-2">
                          <span className="font-semibold text-[var(--ink)]">{reference.label}</span>
                          <span className="block truncate">
                            {reference.usableForImageEdit ? "可用于编辑" : "暂不可编辑"} ·{" "}
                            {reference.publicPath || reference.localPath}
                          </span>
                        </p>
                      ))
                    ) : (
                      <p>当前没有可用参考图，会先按提示词生成示意图。</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[18px] bg-white px-4 py-3">
                <p className="text-xs font-semibold text-[var(--ink-soft)]">安全边界</p>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{activeCandidate.safetyBoundary}</p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-[var(--accent)]">查看完整提示词</summary>
                  <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-[14px] bg-[#11181d] p-3 text-xs leading-5 text-white/82">
                    {activeCandidate.prompt}
                  </pre>
                </details>
              </div>
            </div>

            {activeCandidate.generatedPublicPath ? (
              <div className="mt-4 rounded-[20px] border border-[#d8eadf] bg-[#f4fbf8] p-3">
                <p className="text-sm font-semibold text-[var(--success)]">已生成素材图</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeCandidate.generatedPublicPath}
                  alt={activeCandidate.label}
                  className="mt-3 max-h-[360px] w-full rounded-[18px] object-contain"
                />
              </div>
            ) : null}

            {message ? (
              <p
                className={`mt-4 rounded-[16px] px-4 py-3 text-sm leading-6 ${
                  status === "failed" ? "bg-[#fff1ef] text-[#b7462f]" : "bg-[#fff6ed] text-[var(--ink-soft)]"
                }`}
              >
                {message}
              </p>
            ) : null}
          </article>
        ) : null}
      </div>
    </section>
  );
}
