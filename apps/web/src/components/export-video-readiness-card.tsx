import type { ExportVideoReadinessSummary } from "@/lib/export-video-readiness";

interface ExportVideoReadinessCardProps {
  summary: ExportVideoReadinessSummary;
}

function getToneClass(tone: "ready" | "warning") {
  return tone === "ready"
    ? "border-[#bde9da] bg-[#f2fbf7] text-[#1b7b62]"
    : "border-[#f2d49c] bg-[#fff7e8] text-[#946b16]";
}

export function ExportVideoReadinessCard({ summary }: ExportVideoReadinessCardProps) {
  return (
    <article
      data-export-video-readiness="summary"
      data-video-template-family={summary.template.templateFamily}
      data-material-layout-profile={summary.materialLayoutProfile}
      data-material-generation-readiness={summary.materialGenerationReadiness.readinessKind}
      data-scene-assembly-count={summary.sceneAssemblyCount}
      className="surface-card overflow-hidden rounded-[22px] p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">视频成片准备度</p>
          <h2 className="mt-2 section-title text-2xl">
            {summary.readyForVideoHandoff ? "视频可以进入分发确认" : "视频还需要补齐素材"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
            {summary.materialReadinessLabel}。当前视频会按模板和素材角色组织画面，建议发布前先看一遍成片节奏。
          </p>
          <p className="mt-2 text-xs font-semibold text-[var(--ink-soft)]">
            分发前检查：产品类型、视频模板、素材图使用、画面布局
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-[#ffd7c2] bg-[#fff4ec] px-3 py-1 text-xs font-semibold text-[var(--signal)]">
          {summary.template.templateFamily}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {summary.readinessItems.map((item) => (
          <div key={item.label} className={`rounded-[18px] border px-4 py-3 ${getToneClass(item.tone)}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-75">{item.label}</p>
            <p className="mt-2 text-sm font-semibold leading-6">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[18px] border border-[#bde9da] bg-[#f2fbf7] px-4 py-3 text-sm text-[#1b7b62]">
        <span className="font-semibold">场景装配</span>
        <span className="ml-2">{summary.sceneAssemblyReadinessLabel}</span>
      </div>

      <div className="mt-4 rounded-[18px] border border-[#ffe0ca] bg-[#fff8f1] px-4 py-3 text-sm text-[var(--ink-soft)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="font-semibold text-[var(--ink)]">生成素材就绪</span>
            <span className="ml-2">{summary.manifestCoverageLabel}</span>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            {summary.materialGenerationReadiness.fallbackMaterialCount === 0 ? "可进入模板渲染" : "建议继续补图"}
          </span>
        </div>
        <p className="mt-2 leading-6">{summary.materialGenerationReadiness.nextAction}</p>
      </div>

      <div className="mt-4 grid gap-2 rounded-[18px] bg-[#fffaf4] p-4 text-sm text-[var(--ink-soft)] sm:grid-cols-3">
        <p>
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">生成图</span>
          <span className="mt-1 block text-base font-semibold text-[var(--ink)]">
            {summary.materialSourceCounts.generated_material_image}
          </span>
        </p>
        <p>
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">用户图</span>
          <span className="mt-1 block text-base font-semibold text-[var(--ink)]">
            {summary.materialSourceCounts.uploaded_reference_image}
          </span>
        </p>
        <p>
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">示例图</span>
          <span className="mt-1 block text-base font-semibold text-[var(--ink)]">
            {summary.materialSourceCounts.demo_fallback_image}
          </span>
        </p>
      </div>
    </article>
  );
}
