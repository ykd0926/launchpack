"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { FirstSliceProject } from "@/lib/first-slice-project";
import {
  buildProductIntakeInsights,
  type ProductIntakeInsightItem,
} from "@/lib/product-intake-insights";

interface SourceEditorProps {
  project: FirstSliceProject;
}

type ImportTarget = "website" | "readme" | "comparison";
type ImportRequestTarget = ImportTarget | "batch" | "dismiss-all";
type ImportDraft = FirstSliceProject["sourceImportDrafts"][number];
type SourcePayload = {
  websiteUrl: string;
  websiteSummary: string;
  readmeUrl: string;
  readmeSummary: string;
  founderNote: string;
  comparisonName: string;
  comparisonUrl: string;
  comparisonSummary: string;
  screenshotCandidates: string;
};

const importTargets: ImportTarget[] = ["website", "readme", "comparison"];

const importTargetLabels: Record<ImportTarget, string> = {
  website: "商品详情页",
  readme: "产品介绍",
  comparison: "竞品资料",
};

const fileImportInputClassName =
  "sr-only";

const importActionClassName =
  "inline-flex min-w-[132px] items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-60";

const importUploadClassName =
  "relative inline-flex min-w-[132px] cursor-pointer items-center justify-center rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]";

function getSourceSummary(project: FirstSliceProject, sourceType: FirstSliceProject["sources"][number]["sourceType"]) {
  return project.sources.find((source) => source.sourceType === sourceType)?.summary ?? "";
}

function getSourceUrl(project: FirstSliceProject, sourceType: FirstSliceProject["sources"][number]["sourceType"]) {
  const sourceUrl = project.sources.find((source) => source.sourceType === sourceType)?.sourceUrl ?? "";

  return sourceUrl === "manual-input" ? "" : sourceUrl;
}

function getAnchorUrl(project: FirstSliceProject) {
  const sourceUrl = project.competitorAnchors[0]?.sourceUrl ?? "";

  return sourceUrl === "manual-input" ? "" : sourceUrl;
}

function getImportDraftState(project: FirstSliceProject): Partial<Record<ImportTarget, ImportDraft>> {
  return project.sourceImportDrafts.reduce<Partial<Record<ImportTarget, ImportDraft>>>((drafts, draft) => {
    drafts[draft.target] = draft;
    return drafts;
  }, {});
}

function mergeLineIntoList(value: string, nextItem: string) {
  const items = value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

  return Array.from(new Set([nextItem, ...items])).join("\n");
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
      {children}
    </label>
  );
}

function ImportDraftPanel({
  label,
  draft,
  onApply,
  onDismiss,
}: {
  label: string;
  draft: ImportDraft;
  onApply: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="mt-3 rounded-[18px] border border-[var(--signal)]/25 bg-[var(--signal)]/8 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">待确认资料</p>
          <h3 className="mt-2 text-sm font-semibold text-[var(--ink)]">{label}</h3>
          <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
            {draft.mode === "url" ? `来源 URL：${draft.sourceLabel}` : `来源文件：${draft.sourceLabel}`}
          </p>
          <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">确认后会进入当前资料，保存后即可用于生成素材包。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center justify-center rounded-[12px] bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            确认使用
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center justify-center rounded-[12px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
          >
            忽略这条
          </button>
        </div>
      </div>

      {draft.title ? (
        <div className="mt-4 rounded-[14px] border border-[var(--border)] bg-white/85 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">识别标题</p>
          <p className="mt-2 text-sm font-semibold text-[var(--ink)]">{draft.title}</p>
        </div>
      ) : null}

      <div className="mt-4 rounded-[14px] border border-[var(--border)] bg-white/85 px-4 py-3">
        <p className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">识别摘要</p>
        <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{draft.summary}</p>
      </div>
    </div>
  );
}

function DraftPendingHint({ label }: { label: string }) {
  return (
    <div className="mt-3 rounded-[14px] border border-[var(--signal)]/20 bg-[var(--signal)]/8 px-4 py-3 text-xs leading-6 text-[var(--signal)]">
      已读取新的 {label} 内容，请先在上方确认，再决定是否保存资料。
    </div>
  );
}

function InsightPill({ entry }: { entry: ProductIntakeInsightItem }) {
  const tone =
    entry.status === "ready"
      ? "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]"
      : entry.status === "draft"
        ? "border-[var(--signal)]/25 bg-[var(--signal)]/10 text-[var(--signal)]"
        : "border-[var(--accent)]/20 bg-[var(--accent)]/8 text-[var(--accent)]";

  return (
    <div className={`rounded-[16px] border px-4 py-3 ${tone}`}>
      <p className="text-xs font-semibold">{entry.label}</p>
      <p className="mt-1 text-sm leading-6 text-[var(--ink)]">{entry.value}</p>
    </div>
  );
}

export function SourceEditor({ project }: SourceEditorProps) {
  const router = useRouter();
  const comparisonAnchor = project.competitorAnchors[0];

  const [websiteUrl, setWebsiteUrl] = useState(getSourceUrl(project, "website"));
  const [websiteSummary, setWebsiteSummary] = useState(getSourceSummary(project, "website"));
  const [readmeUrl, setReadmeUrl] = useState(getSourceUrl(project, "readme"));
  const [readmeSummary, setReadmeSummary] = useState(getSourceSummary(project, "readme"));
  const [founderNote, setFounderNote] = useState(getSourceSummary(project, "founder_note"));
  const [comparisonName, setComparisonName] = useState(comparisonAnchor?.name ?? "");
  const [comparisonUrl, setComparisonUrl] = useState(getAnchorUrl(project));
  const [comparisonSummary, setComparisonSummary] = useState(
    getSourceSummary(project, "competitor_page"),
  );
  const [screenshotCandidates, setScreenshotCandidates] = useState(
    project.screenshotCandidates.join("\n"),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [importingTarget, setImportingTarget] = useState<ImportRequestTarget | null>(null);
  const [importDrafts, setImportDrafts] = useState<Partial<Record<ImportTarget, ImportDraft>>>(
    getImportDraftState(project),
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const intakeInsights = buildProductIntakeInsights(project);

  const pendingImportDraftEntries = importTargets.flatMap((target) => {
    const draft = importDrafts[target];

    return draft ? [{ target, draft }] : [];
  });
  const materialReadinessItems = [
    { label: "已确认资料", value: `${project.sources.length} 份` },
    { label: "待确认资料", value: `${pendingImportDraftEntries.length} 条` },
    { label: "将生成", value: "小红书图文 + 抖音视频" },
  ];

  const batchImportInputs = [
    { target: "website" as const, url: websiteUrl.trim() },
    { target: "readme" as const, url: readmeUrl.trim() },
    { target: "comparison" as const, url: comparisonUrl.trim() },
  ].filter((item) => item.url.length > 0);

  function getCurrentSourcePayload(): SourcePayload {
    return {
      websiteUrl,
      websiteSummary,
      readmeUrl,
      readmeSummary,
      founderNote,
      comparisonName,
      comparisonUrl,
      comparisonSummary,
      screenshotCandidates,
    };
  }

  function syncSourceStateFromPayload(payload: SourcePayload) {
    setWebsiteUrl(payload.websiteUrl);
    setWebsiteSummary(payload.websiteSummary);
    setReadmeUrl(payload.readmeUrl);
    setReadmeSummary(payload.readmeSummary);
    setFounderNote(payload.founderNote);
    setComparisonName(payload.comparisonName);
    setComparisonUrl(payload.comparisonUrl);
    setComparisonSummary(payload.comparisonSummary);
    setScreenshotCandidates(payload.screenshotCandidates);
  }

  function applyImportDraftToPayload(payload: SourcePayload, target: ImportTarget) {
    const draft = importDrafts[target];

    if (!draft) {
      return payload;
    }

    const nextPayload = { ...payload };

    if (draft.sourceType === "image") {
      const imageReference = draft.filePath || draft.url || draft.sourceLabel;

      if (imageReference) {
        nextPayload.screenshotCandidates = mergeLineIntoList(nextPayload.screenshotCandidates, imageReference);
      }

      return nextPayload;
    }

    if (target === "website") {
      if (draft.mode === "url" && draft.url) {
        nextPayload.websiteUrl = draft.url;
      }

      nextPayload.websiteSummary = draft.summary;
    }

    if (target === "readme") {
      if (draft.mode === "url" && draft.url) {
        nextPayload.readmeUrl = draft.url;
      }

      nextPayload.readmeSummary = draft.summary;
    }

    if (target === "comparison") {
      if (draft.mode === "url" && draft.url) {
        nextPayload.comparisonUrl = draft.url;
      }

      nextPayload.comparisonName = draft.title || nextPayload.comparisonName;
      nextPayload.comparisonSummary = draft.summary;
    }

    return nextPayload;
  }

  function applyImportDraftsToPayload(payload: SourcePayload) {
    return pendingImportDraftEntries.reduce(
      (nextPayload, entry) => applyImportDraftToPayload(nextPayload, entry.target),
      payload,
    );
  }

  function applyImportDraft(target: ImportTarget, options?: { silent?: boolean }) {
    const draft = importDrafts[target];

    if (!draft) {
      return;
    }

    syncSourceStateFromPayload(applyImportDraftToPayload(getCurrentSourcePayload(), target));

    if (!options?.silent) {
      setImportMessage("这条资料已确认到当前内容里。点击“保存资料”后，就会用于生成素材包。");
    }
  }

  async function requestDismissImportDraft(target: ImportTarget) {
    const response = await fetch(`/api/projects/${project.id}/sources/import?target=${target}`, {
      method: "DELETE",
    });

    const payload = (await response.json()) as {
      error?: string;
      project?: FirstSliceProject;
    };

    if (!response.ok || !payload.project) {
      throw new Error(payload.error || "忽略这条资料失败。");
    }

    return payload.project;
  }

  async function requestDismissImportDrafts(targets: ImportTarget[]) {
    const response = await fetch(`/api/projects/${project.id}/sources/import`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        targets,
      }),
    });

    const payload = (await response.json()) as {
      error?: string;
      project?: FirstSliceProject;
    };

    if (!response.ok || !payload.project) {
      throw new Error(payload.error || "批量忽略资料失败。");
    }

    return payload.project;
  }

  async function dismissImportDraft(target: ImportTarget) {
    setImportError(null);
    setImportMessage(null);

    try {
      const nextProject = await requestDismissImportDraft(target);

      setImportDrafts(getImportDraftState(nextProject));
      setImportMessage("这条资料已忽略，不会用于当前素材包。");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "忽略这条资料失败。");
    }
  }

  function applyAllImportDrafts() {
    if (pendingImportDraftEntries.length === 0) {
      return;
    }

    setImportError(null);
    setImportMessage(null);

    syncSourceStateFromPayload(applyImportDraftsToPayload(getCurrentSourcePayload()));

    setImportMessage(
      `已确认 ${pendingImportDraftEntries.length} 条资料。点击“保存资料”后，就会用于生成素材包。`,
    );
  }

  async function dismissAllImportDrafts() {
    if (pendingImportDraftEntries.length === 0) {
      return;
    }

    setImportingTarget("dismiss-all");
    setImportError(null);
    setImportMessage(null);

    try {
      const nextProject = await requestDismissImportDrafts(
        pendingImportDraftEntries.map((entry) => entry.target),
      );

      setImportDrafts(getImportDraftState(nextProject));
      setImportMessage(`已忽略 ${pendingImportDraftEntries.length} 条资料。`);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "批量忽略资料失败。");
    } finally {
      setImportingTarget(null);
    }
  }

  async function handleFileImport(target: ImportTarget, file: File | null) {
    if (!file) {
      return;
    }

    setImportingTarget(target);
    setImportError(null);
    setImportMessage(null);

    try {
      const formData = new FormData();
      formData.set("target", target);
      formData.set("file", file);

      const response = await fetch(`/api/projects/${project.id}/sources/import`, {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        imported?: ImportDraft;
        project?: FirstSliceProject;
      };

      if (!response.ok || !payload.imported || !payload.project) {
        throw new Error(payload.error || "导入文件失败。");
      }

      setImportDrafts(getImportDraftState(payload.project));

      setImportMessage(
        payload.imported.sourceType === "image"
          ? "已保存商品图片。确认后会作为素材图和视频主视觉的参考图。"
          : "已读取本地文件。请先确认摘要，再决定是否用于素材包。",
      );
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "导入文件失败。");
    } finally {
      setImportingTarget(null);
    }
  }

  async function handleImport(target: ImportTarget) {
    const url =
      target === "website" ? websiteUrl : target === "readme" ? readmeUrl : comparisonUrl;

    setImportingTarget(target);
    setImportError(null);
    setImportMessage(null);

    try {
      const response = await fetch(`/api/projects/${project.id}/sources/import`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target,
          url,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        imported?: ImportDraft;
        project?: FirstSliceProject;
      };

      if (!response.ok || !payload.imported || !payload.project) {
        throw new Error(payload.error || "抓取来源失败。");
      }

      setImportDrafts(getImportDraftState(payload.project));

      setImportMessage("已读取链接内容。请先确认摘要，再决定是否用于素材包。");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "抓取来源失败。");
    } finally {
      setImportingTarget(null);
    }
  }

  async function handleBatchImport() {
    if (batchImportInputs.length === 0) {
      setImportError("请先填写至少一个链接，再一键读取。");
      setImportMessage(null);
      return;
    }

    setImportingTarget("batch");
    setImportError(null);
    setImportMessage(null);

    try {
      const response = await fetch(`/api/projects/${project.id}/sources/import`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imports: batchImportInputs,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        imported?: ImportDraft[];
        project?: FirstSliceProject;
      };

      if (!response.ok || !payload.imported || !payload.project) {
        throw new Error(payload.error || "一键读取链接失败。");
      }

      setImportDrafts(getImportDraftState(payload.project));
      setImportMessage(`已读取 ${payload.imported.length} 条链接内容。请先确认摘要，再决定是否用于素材包。`);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "一键读取链接失败。");
    } finally {
      setImportingTarget(null);
    }
  }

  async function saveSources(sourcePayload: SourcePayload, options?: { redirectToAssets?: boolean }) {
    setIsSaving(true);
    setImportError(null);
    setSaveError(null);
    setSaveMessage(null);

    try {
      const response = await fetch(`/api/projects/${project.id}/sources`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sourcePayload),
      });

      const responsePayload = (await response.json()) as { error?: string; project?: FirstSliceProject };

      if (!response.ok || !responsePayload.project) {
        throw new Error(responsePayload.error || "保存资料失败。");
      }

      setImportDrafts(getImportDraftState(responsePayload.project));
      setSaveMessage("资料已保存，接下来可以生成或更新平台素材包。");
      router.refresh();

      if (options?.redirectToAssets) {
        router.push(`/projects/${project.id}/assets`);
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "保存资料失败。");
    } finally {
      setIsSaving(false);
    }
  }

  async function reviewAndGeneratePack() {
    const nextPayload = applyImportDraftsToPayload(getCurrentSourcePayload());

    syncSourceStateFromPayload(nextPayload);
    await saveSources(nextPayload, { redirectToAssets: true });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await saveSources(getCurrentSourcePayload());
  }

  return (
    <form className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]" onSubmit={handleSubmit}>
      <section
        data-source-review-fast-lane="draft-review"
        className="panel xl:col-span-2 rounded-[28px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
              资料确认
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[var(--ink)]">
              {pendingImportDraftEntries.length > 0
                ? `确认 ${pendingImportDraftEntries.length} 条新资料，生成平台素材包`
                : "资料已准备好，可以生成平台素材包"}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
              {pendingImportDraftEntries.length > 0
                ? "我们已经从上传/链接里读到新内容。确认后会更新产品分析，并进入素材包工作台。"
                : "当前资料已经可用于生成小红书图文和抖音视频；也可以继续在下方补充资料。"}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {materialReadinessItems.map((item) => (
                <div key={item.label} className="rounded-[18px] border border-[var(--border)] bg-white/72 px-4 py-3">
                  <p className="text-xs text-[var(--ink-soft)]">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--ink)]">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:min-w-[260px]">
            <button
              type="button"
              onClick={reviewAndGeneratePack}
              disabled={isSaving || importingTarget !== null}
              className="inline-flex items-center justify-center rounded-[18px] bg-[var(--accent)] px-6 py-4 text-base font-semibold text-white shadow-[0_18px_45px_rgba(255,88,38,0.22)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "正在保存并生成..."
                : pendingImportDraftEntries.length > 0
                  ? "确认资料，生成素材包"
                  : "开始生成素材包"}
            </button>
            <p className="text-center text-xs leading-6 text-[var(--ink-soft)]">
              确认后会保存当前资料，并进入素材包工作台。你仍然可以在下方逐项编辑。
            </p>
          </div>
        </div>
      </section>

      <section
        data-product-intake-insights="sources"
        className="panel xl:col-span-2 rounded-[28px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
              产品理解快照
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[var(--ink)]">已理解的产品重点</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
              {intakeInsights.summaryLine}
            </p>
          </div>
          <div className="rounded-[20px] border border-[var(--border)] bg-white/75 px-5 py-4 text-sm text-[var(--ink)]">
            <span className="block text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">准备度</span>
            <span className="mt-2 block text-xl font-semibold text-[var(--accent)]">
              {intakeInsights.readiness.label}
            </span>
            <span className="mt-1 block text-xs leading-6 text-[var(--ink-soft)]">
              {intakeInsights.readiness.readyCount} 个信息点可用，{intakeInsights.readiness.missingCount} 个建议补充
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">适合先讲给谁听</h3>
            <div className="mt-3 grid gap-3">
              {intakeInsights.customerSignals.slice(0, 4).map((entry) => (
                <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">可以支撑的细节</h3>
            <div className="mt-3 grid gap-3">
              {(intakeInsights.proofSignals.length > 0
                ? intakeInsights.proofSignals.slice(0, 4)
                : [intakeInsights.sourceCoverage[0], intakeInsights.sourceCoverage[1]]
              ).map((entry) => (
                <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">还建议补充</h3>
            <div className="mt-3 grid gap-3">
              {(intakeInsights.missingInputs.length > 0
                ? intakeInsights.missingInputs
                : [{ label: "下一步", value: "可以直接生成平台素材包", status: "ready" as const }]
              )
                .slice(0, 4)
                .map((entry) => (
                  <InsightPill key={`${entry.label}-${entry.value}`} entry={entry} />
                ))}
            </div>
          </div>
        </div>

        <p className="mt-5 rounded-[18px] bg-[var(--paper)] px-4 py-3 text-sm leading-7 text-[var(--ink-soft)]">
          保存后会把这些产品重点用于生成小红书图文和抖音讲解视频。
        </p>
      </section>

      <article className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="border-b border-[var(--border)] pb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">继续补充资料</p>
          <h2 className="mt-2 text-2xl font-semibold">让素材更准确的产品信息</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
            需要更精确时，可以继续补充官网、产品介绍、用户反馈和竞品信息。
          </p>
        </div>

        <div className="mt-5 rounded-[20px] border border-[var(--border)] bg-white/80 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">一键读取链接</p>
              <p className="mt-2 text-sm leading-7 text-[var(--ink)]">
                一次抓取已填写的 {batchImportInputs.map((item) => importTargetLabels[item.target]).join("、") || "URL"}，统一生成可审核草稿。
              </p>
            </div>
            <button
              type="button"
              onClick={handleBatchImport}
              disabled={importingTarget !== null || batchImportInputs.length === 0}
              className={importActionClassName}
            >
              {importingTarget === "batch" ? "正在读取..." : "读取已填写链接"}
            </button>
          </div>
        </div>

        {pendingImportDraftEntries.length > 0 ? (
          <div className="mt-5 rounded-[24px] border border-[var(--signal)]/25 bg-[var(--signal)]/8 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">待确认资料</p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                  当前有 {pendingImportDraftEntries.length} 条新资料等待确认
                </h3>
                <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                  先确认可信摘要，再统一点击“保存资料”，这样生成素材时会使用最新内容。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={applyAllImportDrafts}
                  disabled={importingTarget !== null}
                  className="inline-flex items-center justify-center rounded-[12px] bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  确认全部资料
                </button>
                <button
                  type="button"
                  onClick={dismissAllImportDrafts}
                  disabled={importingTarget !== null}
                  className="inline-flex items-center justify-center rounded-[12px] border border-[var(--border)] bg-white px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {importingTarget === "dismiss-all" ? "正在忽略..." : "忽略全部"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3">
              {pendingImportDraftEntries.map(({ target, draft }) => (
                <ImportDraftPanel
                  key={target}
                  label={`${importTargetLabels[target]}来源建议`}
                  draft={draft}
                  onApply={() => applyImportDraft(target)}
                  onDismiss={() => dismissImportDraft(target)}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5">
          <div>
            <FieldLabel>官网 URL</FieldLabel>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                value={websiteUrl}
                onChange={(event) => setWebsiteUrl(event.target.value)}
                placeholder="https://your-product.com"
                className="w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => handleImport("website")}
                disabled={importingTarget !== null || !websiteUrl.trim()}
                className={importActionClassName}
              >
                {importingTarget === "website" ? "正在抓取..." : "抓取官网摘要"}
              </button>
              <label
                className={`${importUploadClassName} ${importingTarget !== null ? "pointer-events-none opacity-60" : ""}`}
              >
                <input
                  type="file"
                  accept=".md,.markdown,.txt,.html,.htm,.json,text/*,application/json"
                  className={fileImportInputClassName}
                  disabled={importingTarget !== null}
                  onChange={(event) => {
                    handleFileImport("website", event.target.files?.[0] ?? null);
                    event.currentTarget.value = "";
                  }}
                />
                {importingTarget === "website" ? "正在导入..." : "导入本地文件"}
              </label>
            </div>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">支持 md、txt、html、json 等 300KB 以内的文本文件。</p>
            {importDrafts.website ? (
              <DraftPendingHint label="官网来源" />
            ) : null}
          </div>

          <div>
            <FieldLabel>官网摘要</FieldLabel>
            <textarea
              rows={4}
              value={websiteSummary}
              onChange={(event) => setWebsiteSummary(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <FieldLabel>README URL</FieldLabel>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                value={readmeUrl}
                onChange={(event) => setReadmeUrl(event.target.value)}
                placeholder="https://github.com/owner/repo#readme 或原始 markdown 链接"
                className="w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => handleImport("readme")}
                disabled={importingTarget !== null || !readmeUrl.trim()}
                className={importActionClassName}
              >
                {importingTarget === "readme" ? "正在抓取..." : "抓取 README"}
              </button>
              <label
                className={`${importUploadClassName} ${importingTarget !== null ? "pointer-events-none opacity-60" : ""}`}
              >
                <input
                  type="file"
                  accept=".md,.markdown,.txt,.html,.htm,.json,text/*,application/json"
                  className={fileImportInputClassName}
                  disabled={importingTarget !== null}
                  onChange={(event) => {
                    handleFileImport("readme", event.target.files?.[0] ?? null);
                    event.currentTarget.value = "";
                  }}
                />
                {importingTarget === "readme" ? "正在导入..." : "导入本地文件"}
              </label>
            </div>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">本地 README、产品 brief 或原始 markdown 都可以先导入成摘要。</p>
            {importDrafts.readme ? (
              <DraftPendingHint label="README 来源" />
            ) : null}
          </div>

          <div>
            <FieldLabel>README 摘要</FieldLabel>
            <textarea
              rows={4}
              value={readmeSummary}
              onChange={(event) => setReadmeSummary(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <FieldLabel>创始人备注</FieldLabel>
            <textarea
              rows={4}
              value={founderNote}
              onChange={(event) => setFounderNote(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </article>

      <article className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="border-b border-[var(--border)] pb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">补充来源</p>
          <h2 className="mt-2 text-2xl font-semibold">截图候选与对比锚点</h2>
        </div>

        <div className="mt-5 grid gap-5">
          <div>
            <FieldLabel>截图候选</FieldLabel>
            <textarea
              rows={4}
              value={screenshotCandidates}
              onChange={(event) => setScreenshotCandidates(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <FieldLabel>对比页 URL</FieldLabel>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                value={comparisonUrl}
                onChange={(event) => setComparisonUrl(event.target.value)}
                placeholder="https://competitor.example.com"
                className="w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => handleImport("comparison")}
                disabled={importingTarget !== null || !comparisonUrl.trim()}
                className={importActionClassName}
              >
                {importingTarget === "comparison" ? "正在抓取..." : "抓取对比页"}
              </button>
              <label
                className={`${importUploadClassName} ${importingTarget !== null ? "pointer-events-none opacity-60" : ""}`}
              >
                <input
                  type="file"
                  accept=".md,.markdown,.txt,.html,.htm,.json,text/*,application/json"
                  className={fileImportInputClassName}
                  disabled={importingTarget !== null}
                  onChange={(event) => {
                    handleFileImport("comparison", event.target.files?.[0] ?? null);
                    event.currentTarget.value = "";
                  }}
                />
                {importingTarget === "comparison" ? "正在导入..." : "导入本地文件"}
              </label>
            </div>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">如果没有公开竞品页，也可以先上传对比笔记、手工调研或 markdown 草稿。</p>
            {importDrafts.comparison ? (
              <DraftPendingHint label="对比来源" />
            ) : null}
          </div>

          <div>
            <FieldLabel>对比对象</FieldLabel>
            <input
              value={comparisonName}
              onChange={(event) => setComparisonName(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <FieldLabel>对比备注</FieldLabel>
            <textarea
              rows={4}
              value={comparisonSummary}
              onChange={(event) => setComparisonSummary(event.target.value)}
              className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          {importError ? (
            <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
              {importError}
            </div>
          ) : null}

          {importMessage ? (
            <div className="rounded-[16px] border border-[var(--signal)]/20 bg-[var(--signal)]/10 px-4 py-3 text-sm text-[var(--signal)]">
              {importMessage}
            </div>
          ) : null}

          {saveError ? (
            <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
              {saveError}
            </div>
          ) : null}

          {saveMessage ? (
            <div className="rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
              {saveMessage}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
              保存后当前项目的 source items、相关 evidence 引文、截图候选和对比锚点都会同步到最新值。
            </p>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "正在保存资料..." : "保存资料"}
            </button>
          </div>
        </div>
      </article>
    </form>
  );
}
