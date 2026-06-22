"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  buildMediaCrawlerImportGuide,
  type AccountReviewStatus,
  type NeedSignalType,
  type SignalResearchRun,
} from "@/lib/personal-signal-research";

import type { FirstSliceProject } from "@/lib/first-slice-project";

interface PersonalSignalResearchPanelProps {
  project: FirstSliceProject;
}

type FormState = {
  displayName: string;
  knownAliases: string;
  roleLabels: string;
  companyNames: string;
  seedAccounts: string;
  seedUrls: string;
  publicComments: string;
  mediaCrawlerComments: string;
  publicTrajectorySnapshots: string;
  researchDepth: "standard_public" | "deep_public";
  researchObjective: string;
};

const reviewStatusLabels: Record<AccountReviewStatus, string> = {
  confirmed: "已确认",
  needs_review: "待复核",
  rejected: "已排除",
};

const signalTypeLabels: Record<NeedSignalType, string> = {
  pain_signal: "痛点信号",
  intent_signal: "意图信号",
  competitor_signal: "竞品信号",
  content_interest: "内容兴趣",
  timing_signal: "时机信号",
  adoption_signal: "采用信号",
  objection_signal: "顾虑信号",
};

const candidateTone: Record<AccountReviewStatus, string> = {
  confirmed: "border-[var(--success)]/30 bg-[var(--success)]/8 text-[var(--success)]",
  needs_review: "border-[var(--signal)]/30 bg-[var(--signal)]/8 text-[var(--signal)]",
  rejected: "border-[var(--border)] bg-white/75 text-[var(--ink-soft)]",
};

function splitLines(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
      {children}
    </label>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <FieldLabel>{label}</FieldLabel>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[14px] border border-[var(--border)] bg-white/85 px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)]"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <FieldLabel>{label}</FieldLabel>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-[14px] border border-[var(--border)] bg-white/85 px-4 py-3 text-sm leading-6 outline-none transition-colors focus:border-[var(--accent)]"
      />
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-white/60 px-4 py-6 text-sm leading-7 text-[var(--ink-soft)]">
      {children}
    </div>
  );
}

export function PersonalSignalResearchPanel({ project }: PersonalSignalResearchPanelProps) {
  const router = useRouter();
  const initialRun = useMemo(
    () => project.personalSignalResearchRuns[0] ?? null,
    [project.personalSignalResearchRuns],
  );
  const [currentRun, setCurrentRun] = useState<SignalResearchRun | null>(initialRun);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    displayName: "",
    knownAliases: "",
    roleLabels: "创始人\n负责人",
    companyNames: project.name,
    seedAccounts: "",
    seedUrls: "",
    publicComments: "",
    mediaCrawlerComments: "",
    publicTrajectorySnapshots: "",
    researchDepth: "deep_public",
    researchObjective: "自动发现公开网络里的账号、内容、访谈和需求线索。",
  });

  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  const mediaCrawlerGuide = useMemo(
    () =>
      buildMediaCrawlerImportGuide({
        projectId: project.id,
        displayName: form.displayName || project.name,
        knownAliases: splitLines(form.knownAliases),
        roleLabels: splitLines(form.roleLabels),
        companyNames: splitLines(form.companyNames),
        seedAccounts: [],
        seedUrls: splitLines(form.seedUrls),
        researchObjective: form.researchObjective,
      }),
    [
      form.companyNames,
      form.displayName,
      form.knownAliases,
      form.researchObjective,
      form.roleLabels,
      form.seedUrls,
      project.id,
      project.name,
    ],
  );

  function fillMediaCrawlerImportTemplate() {
    updateForm("mediaCrawlerComments", mediaCrawlerGuide.pasteBackTemplate);
  }

  async function submitResearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const response = await fetch(`/api/projects/${project.id}/signals/research`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        displayName: form.displayName,
        knownAliases: splitLines(form.knownAliases),
        roleLabels: splitLines(form.roleLabels),
        companyNames: splitLines(form.companyNames),
        seedAccounts: form.seedAccounts,
        seedUrls: splitLines(form.seedUrls),
        publicComments: form.publicComments,
        mediaCrawlerComments: form.mediaCrawlerComments,
        publicTrajectorySnapshots: form.publicTrajectorySnapshots,
        researchDepth: form.researchDepth,
        researchObjective: form.researchObjective,
      }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      setError("研究任务创建失败，请检查目标姓名、种子账号或公开链接。");
      return;
    }

    const payload = (await response.json()) as { run: SignalResearchRun };
    setCurrentRun(payload.run);
    router.refresh();
  }

  async function updateCandidateReview(accountCandidateId: string, reviewStatus: AccountReviewStatus) {
    if (!currentRun) {
      return;
    }

    setReviewingId(accountCandidateId);
    setError(null);

    const response = await fetch(`/api/projects/${project.id}/signals/review`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        runId: currentRun.id,
        accountCandidateId,
        reviewStatus,
      }),
    });

    setReviewingId(null);

    if (!response.ok) {
      setError("账号复核结果保存失败。");
      return;
    }

    const payload = (await response.json()) as { run: SignalResearchRun };
    setCurrentRun(payload.run);
    router.refresh();
  }

  const feedableEvidenceIds = new Set(
    currentRun?.evidences.filter((evidence) => evidence.canFeedSignals).map((evidence) => evidence.id) ?? [],
  );

  return (
    <div className="grid gap-5">
      <section
        data-personal-signal-research="target-setup"
        className="panel rounded-[24px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Target setup
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">目标与公开种子</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
            只填人名/主体也会先做公开网络检索；种子账号和公开链接用于提高命中率。
          </p>
        </div>

        <form onSubmit={submitResearch} className="mt-5 grid gap-4 lg:grid-cols-2">
          <TextInput
            label="目标姓名"
            value={form.displayName}
            onChange={(value) => updateForm("displayName", value)}
            placeholder="例如：某某创始人"
          />
          <TextInput
            label="公司/项目"
            value={form.companyNames}
            onChange={(value) => updateForm("companyNames", value)}
            placeholder="每行一个公司或项目"
          />
          <TextArea
            label="别名/昵称"
            value={form.knownAliases}
            onChange={(value) => updateForm("knownAliases", value)}
            placeholder="每行一个可公开验证的昵称"
          />
          <TextArea
            label="角色线索"
            value={form.roleLabels}
            onChange={(value) => updateForm("roleLabels", value)}
            placeholder="创始人 / 增长负责人 / 产品负责人"
          />
          <TextArea
            label="种子账号"
            value={form.seedAccounts}
            onChange={(value) => updateForm("seedAccounts", value)}
            placeholder="可选，例如：douyin:影视飓风&#10;bilibili:影视飓风"
          />
          <TextArea
            label="公开种子链接"
            value={form.seedUrls}
            onChange={(value) => updateForm("seedUrls", value)}
            placeholder="可选，每行一个公开 URL"
          />
          <div className="lg:col-span-2">
            <TextArea
              label="抖音可见视频链接/页面快照"
              value={form.publicTrajectorySnapshots}
              onChange={(value) => updateForm("publicTrajectorySnapshots", value)}
              placeholder="可选：粘贴抖音主页可见公开视频链接、分享链接、modal_id 或复制到的页面可见文本"
              rows={4}
            />
            <div className="mt-2 rounded-[14px] border border-[var(--border)] bg-white/75 p-3 text-xs leading-6 text-[var(--ink-soft)]">
              <p className="font-semibold text-[var(--ink)]">抖音定位链接</p>
              <p>
                主页链接复制浏览器地址栏里的 https://www.douyin.com/user/...，用于定位账号和自动补齐作品。
                视频链接复制 https://www.douyin.com/video/...，用于抓取单条作品评论。
                主页链接用 creator，视频链接用 detail。
              </p>
            </div>
          </div>
          <div className="lg:col-span-2">
            <TextArea
              label="公开评论样本"
              value={form.publicComments}
              onChange={(value) => updateForm("publicComments", value)}
              placeholder="可选，每行一条：bilibili | https://www.bilibili.com/video/... | 想知道这个流程普通团队能不能复用"
              rows={4}
            />
          </div>
          <div className="lg:col-span-2">
            <TextArea
              label="MediaCrawler 导出"
              value={form.mediaCrawlerComments}
              onChange={(value) => updateForm("mediaCrawlerComments", value)}
              placeholder="可选：粘贴 MediaCrawler 导出的 JSON/CSV 评论数据，支持 comment_content、note_url、aweme_id 等字段"
              rows={5}
            />
            <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
              仅导入评论文本、来源链接和上下文标题；昵称、用户 ID、主页等身份字段不会进入线索库。
            </p>
            <div
              data-personal-signal-research="media-crawler-guide"
              className="mt-3 rounded-[16px] border border-[var(--border)] bg-white/85 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold">MediaCrawler 本机运行指引</h3>
                  <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
                    当前关键词：{mediaCrawlerGuide.subjectQuery}。在用户本机运行 MediaCrawler，导出后粘贴到上方输入区。
                  </p>
                </div>
                <button
                  type="button"
                  data-personal-signal-research="media-crawler-template-button"
                  onClick={fillMediaCrawlerImportTemplate}
                  className="w-fit rounded-[12px] border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-2 text-xs font-semibold text-[var(--accent)]"
                >
                  填入导入模板
                </button>
              </div>
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--ink)]">安装与配置</p>
                  <pre className="mt-2 whitespace-pre-wrap break-all rounded-[12px] border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs leading-6 text-[var(--ink-soft)]">
                    {mediaCrawlerGuide.setupCommands.join("\n")}
                  </pre>
                  <ul className="mt-2 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                    {mediaCrawlerGuide.configChecklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div data-personal-signal-research="media-crawler-local-commands">
                  <p className="text-xs font-semibold text-[var(--ink)]">平台命令</p>
                  <div className="mt-2 grid gap-2">
                    {mediaCrawlerGuide.platformPlans.map((plan) => (
                      <article key={plan.platform} className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {plan.label}
                          </span>
                          <span className="text-xs text-[var(--ink-soft)]">{plan.query}</span>
                        </div>
                        <pre className="mt-2 whitespace-pre-wrap break-all text-xs leading-6 text-[var(--ink-soft)]">
                          {`${plan.searchCommand}\n${plan.detailCommand}`}
                        </pre>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
              <div
                data-personal-signal-research="media-crawler-local-task-package"
                className="mt-3 rounded-[14px] border border-[var(--accent)]/20 bg-[var(--accent)]/8 p-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">MediaCrawler 授权任务包</p>
                    <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
                      {mediaCrawlerGuide.localTaskPackage.subjectQuery} · 每条内容最多{" "}
                      {mediaCrawlerGuide.localTaskPackage.tasks[0]?.maxCommentsPerItem ?? 10} 条公开评论
                    </p>
                  </div>
                  <span className="w-fit rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                    {mediaCrawlerGuide.localTaskPackage.mode}
                  </span>
                </div>
                <div className="mt-3 grid gap-2">
                  {mediaCrawlerGuide.localTaskPackage.tasks.map((task) => (
                    <article key={`${task.platform}-${task.taskType}`} className="rounded-[12px] border border-[var(--border)] bg-white/80 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          {task.label}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {task.collectionMode}
                        </span>
                      </div>
                      <pre className="mt-2 whitespace-pre-wrap break-all text-xs leading-6 text-[var(--ink-soft)]">
                        {task.command}
                      </pre>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        导入字段：{task.pasteBackFields.join(" / ")}
                      </p>
                      <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">{task.reviewGate}</p>
                    </article>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 text-xs leading-6 text-[var(--ink-soft)] lg:grid-cols-2">
                  <ul className="space-y-1">
                    {mediaCrawlerGuide.localTaskPackage.operatorChecklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <ul className="space-y-1">
                    {mediaCrawlerGuide.localTaskPackage.windowsUtf8Notes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                {mediaCrawlerGuide.safetyNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="space-y-2">
              <FieldLabel>穿透深度</FieldLabel>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  ["standard_public", "标准公开穿透"],
                  ["deep_public", "深度公开穿透"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateForm("researchDepth", value as FormState["researchDepth"])}
                    className={`rounded-[14px] border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                      form.researchDepth === value
                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "border-[var(--border)] bg-white/85 text-[var(--ink-soft)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <TextArea
              label="研究目标"
              value={form.researchObjective}
              onChange={(value) => updateForm("researchObjective", value)}
              placeholder="这次希望识别什么需求或机会？"
              rows={3}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "公开检索中..." : "自动公开检索并生成线索"}
            </button>
            {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          </div>
        </form>
      </section>

      <section
        data-personal-signal-research="human-readable-brief"
        className="panel rounded-[24px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Human brief
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">最终简报</h2>
          </div>
          {currentRun ? (
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                decision {currentRun.humanReadableBrief.decisionLabel}
              </span>
              <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                evidenceQuality {currentRun.humanReadableBrief.evidenceQualityLabel}
              </span>
            </div>
          ) : null}
        </div>

        {currentRun ? (
          <div className="mt-5 grid gap-4">
            <div className="rounded-[18px] border border-[var(--border)] bg-white/85 p-4">
              <p className="text-xs font-semibold text-[var(--ink-soft)]">executiveSummary</p>
              <p className="mt-2 text-base leading-8 text-[var(--ink)]">
                {currentRun.humanReadableBrief.executiveSummary}
              </p>
              <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                {currentRun.humanReadableBrief.sourceCoverageSummary}
              </p>
            </div>

            <div className="grid gap-3 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[18px] border border-[var(--border)] bg-white/85 p-4">
                <p className="text-xs font-semibold text-[var(--ink)]">topTakeaways</p>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink-soft)]">
                  {currentRun.humanReadableBrief.topTakeaways.map((takeaway) => (
                    <li key={takeaway}>{takeaway}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[18px] border border-[var(--border)] bg-white/85 p-4">
                <p className="text-xs font-semibold text-[var(--ink)]">nextBestActions</p>
                <div className="mt-3 grid gap-2">
                  {currentRun.humanReadableBrief.nextBestActions.map((action) => (
                    <article key={action.id} className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          {action.actionType}
                        </span>
                        <span className="text-xs text-[var(--ink-soft)]">{action.sourceIds.join(" / ")}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-6 text-[var(--ink)]">{action.title}</p>
                      <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">{action.rationale}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {currentRun.humanReadableBrief.opportunityCards.length > 0 ? (
              <div className="rounded-[18px] border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-4">
                <p className="text-xs font-semibold text-[var(--ink)]">opportunityCards</p>
                <div className="mt-3 grid gap-3 lg:grid-cols-3">
                  {currentRun.humanReadableBrief.opportunityCards.slice(0, 3).map((card) => (
                    <article key={card.id} className="rounded-[14px] border border-[var(--border)] bg-white/85 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          {card.stage}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {card.opportunityScore}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-semibold leading-6 text-[var(--ink)]">{card.title}</h3>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{card.whyItMatters}</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{card.evidenceSummary}</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink)]">{card.suggestedValidation}</p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-[18px] border border-[var(--border)] bg-white/85 p-4">
                <p className="text-xs font-semibold text-[var(--ink)]">evidenceLimits</p>
                <ul className="mt-2 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                  {currentRun.humanReadableBrief.evidenceLimits.map((limit) => (
                    <li key={limit}>{limit}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[18px] border border-[var(--border)] bg-white/85 p-4">
                <p className="text-xs font-semibold text-[var(--ink)]">safetySummary</p>
                <ul className="mt-2 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                  {currentRun.humanReadableBrief.safetySummary.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState>运行一次公开线索研究后，这里会生成面向人类决策的最终简报。</EmptyState>
          </div>
        )}
      </section>

      <section
        data-personal-signal-research="account-candidates"
        className="panel rounded-[24px] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
              Account candidates
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">账号候选与确认</h2>
          </div>
          <p className="text-sm leading-7 text-[var(--ink-soft)]">
            只有已确认账号和用户给出的公开链接会进入最终需求信号。
          </p>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {currentRun ? (
            <>
              {currentRun.accountCandidates.map((candidate) => (
                <article
                  key={candidate.id}
                  className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                        {candidate.platform}
                      </p>
                      <h3 className="mt-2 break-words text-lg font-semibold">{candidate.handle}</h3>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${candidateTone[candidate.reviewStatus]}`}>
                      {reviewStatusLabels[candidate.reviewStatus]}
                    </span>
                  </div>
                  <p className="mt-3 break-all text-xs leading-6 text-[var(--ink-soft)]">{candidate.url}</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--ink)]">
                    {candidate.matchReasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateCandidateReview(candidate.id, "confirmed")}
                      disabled={reviewingId === candidate.id}
                      className="rounded-[12px] border border-[var(--success)]/30 bg-[var(--success)]/10 px-3 py-2 text-xs font-semibold text-[var(--success)] disabled:opacity-60"
                    >
                      确认
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCandidateReview(candidate.id, "rejected")}
                      disabled={reviewingId === candidate.id}
                      className="rounded-[12px] border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-soft)] disabled:opacity-60"
                    >
                      排除
                    </button>
                  </div>
                </article>
              ))}

              {currentRun.searchTasks.length > 0 ? (
                <div className="rounded-[18px] border border-[var(--signal)]/25 bg-[var(--signal)]/8 p-4 lg:col-span-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                        Public review tasks
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">公开检索任务</h3>
                    </div>
                    <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                      打开检索入口，确认账号或代表内容后，把公开主页/视频/文章链接粘回“公开种子链接”再跑一轮。
                    </p>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {currentRun.searchTasks.map((task) => (
                      <article key={task.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {task.platform}
                          </span>
                          <span className="text-xs text-[var(--ink-soft)]">{task.query}</span>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{task.instructions}</p>
                        <a
                          href={task.searchUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex rounded-[12px] border border-[var(--accent)]/30 bg-white px-3 py-2 text-xs font-semibold text-[var(--accent)]"
                        >
                          打开公开检索
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}

              {currentRun.commentCollectionTasks.length > 0 ? (
                <div className="rounded-[18px] border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-4 lg:col-span-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                        Comment collection
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">评论采集任务</h3>
                    </div>
                    <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                      只采公开可见评论摘录，再按格式粘回“公开评论样本”重新生成线索。
                    </p>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {currentRun.commentCollectionTasks.map((task) => (
                      <article key={task.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {task.platform}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            {task.collectionMode}
                          </span>
                        </div>
                        <h4 className="mt-3 text-sm font-semibold">{task.contextTitle}</h4>
                        <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{task.samplingGoal}</p>
                        <p className="mt-3 rounded-[12px] border border-[var(--border)] bg-white px-3 py-2 text-xs leading-6 text-[var(--ink-soft)]">
                          {task.pasteBackFormat}
                        </p>
                        <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">{task.instructions}</p>
                        <a
                          href={task.openUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex rounded-[12px] border border-[var(--accent)]/30 bg-white px-3 py-2 text-xs font-semibold text-[var(--accent)]"
                        >
                          打开公开页面
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="lg:col-span-3">
              <EmptyState>还没有研究 run。先填写目标与公开种子，再生成账号候选。</EmptyState>
            </div>
          )}
        </div>
      </section>

      <section
        data-personal-signal-research="evidence-signals"
        className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]"
      >
        <div className="panel rounded-[24px] border p-5 sm:p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Evidence
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">证据卡</h2>
          {currentRun && (currentRun.publicSearchDiscovery?.sourceSeeds ?? []).length > 0 ? (
            <div className="mt-5 rounded-[18px] border border-[var(--signal)]/25 bg-white/80 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    Platform seeds
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">自动平台入口</h3>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                  根据目标人、别名和公司主体自动生成。可自动派生的入口会继续进入公开轨迹采集，其余用于人工复核。
                </p>
              </div>
              <div className="mt-4 grid gap-3">
                {currentRun.publicSearchDiscovery?.sourceSeeds.map((seed) => (
                  <article key={seed.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {seed.platform}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {seed.canFeedTrajectory ? "自动轨迹" : "人工复核"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{seed.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{seed.recommendedUse}</p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">搜索词：{seed.query}</p>
                    <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{seed.url}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          {currentRun && currentRun.discoveredSources.length > 0 ? (
            <div className="mt-5 rounded-[18px] border border-[var(--signal)]/25 bg-[var(--signal)]/8 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    Auto discovered
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">自动发现的公开来源</h3>
                </div>
                <p className="text-sm leading-7 text-[var(--ink-soft)]">
                  来自公开搜索结果，系统会优先把中高相关结果转成证据卡。
                </p>
              </div>
              <div className="mt-4 grid gap-3">
                {currentRun.discoveredSources.map((source) => (
                  <article key={source.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {source.platform}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {source.confidence}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{source.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{source.snippet}</p>
                    <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{source.url}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          {currentRun ? (
            <div className="mt-5 rounded-[18px] border border-[var(--accent)]/25 bg-white/80 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                    Coverage
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">自动穿透覆盖</h3>
                </div>
                <span className="w-fit rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                  {currentRun.publicSignalCoverage.status}
                </span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <article className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                  <p className="text-xs font-semibold text-[var(--signal)]">公开轨迹</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {currentRun.publicSignalCoverage.trajectory.sampledItems}/
                    {currentRun.publicSignalCoverage.trajectory.totalAvailableItems}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    {currentRun.publicSignalCoverage.trajectory.sampledSources}/
                    {currentRun.publicSignalCoverage.trajectory.attemptedSources} 个来源采样，覆盖率{" "}
                    {Math.round(currentRun.publicSignalCoverage.trajectory.coverageRatio * 100)}%
                  </p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                  <p className="text-xs font-semibold text-[var(--accent)]">公开评论</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {currentRun.publicSignalCoverage.comments.sampledItems}/
                    {currentRun.publicSignalCoverage.comments.totalAvailableItems}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    {currentRun.publicSignalCoverage.comments.sampledSources}/
                    {currentRun.publicSignalCoverage.comments.attemptedSources} 个来源采样，覆盖率{" "}
                    {Math.round(currentRun.publicSignalCoverage.comments.coverageRatio * 100)}%
                  </p>
                </article>
              </div>
              {currentRun.publicSignalCoverage.manualReviewSourceUrls.length > 0 ? (
                <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                  待人工复核来源：{currentRun.publicSignalCoverage.manualReviewSourceUrls.length} 个
                </p>
              ) : null}
              <ul className="mt-3 space-y-2 text-xs leading-6 text-[var(--ink-soft)]">
                {currentRun.publicSignalCoverage.recommendedNextActions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {currentRun ? (
            <div
              data-personal-signal-research="person-trajectory-graph"
              className="mt-5 rounded-[18px] border border-[var(--accent)]/25 bg-white/85 p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                    Person trajectory graph
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">人物轨迹图</h3>
                </div>
                <span className="w-fit rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                  {currentRun.personTrajectoryGraph.completionStatus}
                </span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--signal)]">候选线索</p>
                  <p className="mt-2 text-2xl font-semibold">{currentRun.personTrajectoryGraph.metrics.totalCandidates}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">账号、平台入口、内容与评论候选</p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--accent)]">自动补全</p>
                  <p className="mt-2 text-2xl font-semibold">{currentRun.personTrajectoryGraph.metrics.autoCompletedItems}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">可直接进入公开证据链</p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">待确认</p>
                  <p className="mt-2 text-2xl font-semibold">{currentRun.personTrajectoryGraph.metrics.needsReviewItems}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">低置信或平台风控来源</p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">平台覆盖</p>
                  <p className="mt-2 text-2xl font-semibold">{currentRun.personTrajectoryGraph.metrics.platformCoverage.length}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                    {currentRun.personTrajectoryGraph.metrics.platformCoverage.join(" / ") || "暂无"}
                  </p>
                </article>
              </div>
              {currentRun.personTrajectoryGraph.subjectAliases.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {currentRun.personTrajectoryGraph.subjectAliases.slice(0, 10).map((alias) => (
                    <span
                      key={alias}
                      className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              ) : null}
              <div
                data-personal-signal-research="trajectory-follow-up-queries"
                className="mt-4 rounded-[16px] border border-[var(--border)] bg-white p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">自动补全查询</h4>
                    <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">
                      系统下一步会用这些公开查询继续补齐账号、公开视频、公开文章和需求线索。
                    </p>
                  </div>
                  <span className="w-fit rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                    {currentRun.personTrajectoryGraph.followUpQueries.length} 条
                  </span>
                </div>
                {currentRun.personTrajectoryGraph.followUpQueries.length > 0 ? (
                  <div className="mt-3 grid gap-2">
                    {currentRun.personTrajectoryGraph.followUpQueries.slice(0, 6).map((query) => (
                      <article key={query.id} className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {query.platform}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            {query.intent}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            {query.priority}
                          </span>
                          {query.requiresManualConfirmation ? (
                            <span className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                              需确认
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 break-all text-xs font-semibold text-[var(--ink)]">{query.query}</p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{query.reason}</p>
                        <p className="mt-2 break-all text-xs text-[var(--ink-soft)]">{query.searchUrl}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                    当前运行还没有生成下一跳查询，补充姓名、主体账号或角色线索后会自动生成。
                  </p>
                )}
              </div>
              {currentRun.personTrajectoryGraph.rankedCandidates.length > 0 ? (
                <div className="mt-4 grid gap-3">
                  {currentRun.personTrajectoryGraph.rankedCandidates.slice(0, 6).map((candidate) => (
                    <article key={candidate.id} className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          #{candidate.rank}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {candidate.platform}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {candidate.candidateType}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {candidate.status}
                        </span>
                      </div>
                      <h4 className="mt-3 text-sm font-semibold">{candidate.label}</h4>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {candidate.reasons.slice(0, 2).join(" / ")}
                      </p>
                      <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{candidate.url}</p>
                    </article>
                  ))}
                </div>
              ) : null}
              {currentRun.personTrajectoryGraph.openGaps.length > 0 ? (
                <ul className="mt-4 space-y-2 text-xs leading-6 text-[var(--ink-soft)]">
                  {currentRun.personTrajectoryGraph.openGaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {currentRun ? (
            <div
              data-personal-signal-research="china-last30days"
              className="mt-5 rounded-[18px] border border-[var(--signal)]/25 bg-white/85 p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    China last 30 days
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">近 30 天人物穿透</h3>
                </div>
                <span className="w-fit rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink-soft)]">
                  {currentRun.chinaLast30Days.plan.primaryWindow.label}
                </span>
              </div>
              <p className="mt-3 text-sm leading-7 text-[var(--ink)]">
                {currentRun.chinaLast30Days.opportunityBrief.primaryWindowSummary}
              </p>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                {currentRun.chinaLast30Days.opportunityBrief.historyContextSummary}
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--signal)]">线索聚类</p>
                  <p className="mt-2 text-2xl font-semibold">{currentRun.chinaLast30Days.clusters.length}</p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">按轨迹、评论和证据卡聚合。</p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--accent)]">自动平台</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {
                      currentRun.chinaLast30Days.plan.platformPlans.filter(
                        (plan) => plan.mode === "automatic_public_read",
                      ).length
                    }
                  </p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">优先读取 no-login 公开轨迹。</p>
                </article>
                <article className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold text-[var(--ink-soft)]">人工确认</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {
                      currentRun.chinaLast30Days.plan.platformPlans.filter(
                        (plan) => plan.requiresManualConfirmation,
                      ).length
                    }
                  </p>
                  <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">抖音/小红书等先确认候选。</p>
                </article>
              </div>
              {currentRun.chinaLast30Days.clusters.length > 0 ? (
                <div className="mt-4 grid gap-3">
                  {currentRun.chinaLast30Days.clusters.map((cluster) => (
                    <article key={cluster.id} className="rounded-[16px] border border-[var(--border)] bg-white p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold">{cluster.title}</h4>
                        <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] text-[var(--ink-soft)]">
                          {cluster.confidence}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{cluster.summary}</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        平台：{cluster.platformMix.join(" / ") || "公开来源"}；证据：{cluster.evidenceIds.length}；
                        轨迹：{cluster.trajectoryItemUrls.length}；评论：{cluster.commentEvidenceIds.length}
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          {currentRun && currentRun.publicTrajectoryFetch.attempts.length > 0 ? (
            <div className="mt-5 rounded-[18px] border border-[var(--signal)]/25 bg-white/80 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    Public trajectory
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">公开轨迹采集</h3>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                  从公开账号/空间采样可见内容轨迹，并把公开视频继续送入评论采样。
                </p>
              </div>
              <div className="mt-4 grid gap-3">
                {currentRun.publicTrajectoryFetch.attempts.map((attempt) => (
                  <article
                    key={`${attempt.platform}-${attempt.sourceUrl}`}
                    className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {attempt.platform}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.status}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.itemCount} items
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.sampledPages}/{attempt.attemptedPages} pages
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {Math.round(attempt.coverageRatio * 100)}% coverage
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{attempt.reason}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                      <span className="font-semibold text-[var(--ink)]">建议下一步：</span>
                      {attempt.recommendedNextAction}
                    </p>
                    <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{attempt.sourceUrl}</p>
                  </article>
                ))}
              </div>
              {currentRun.publicTrajectoryFetch.items.length > 0 ? (
                <div className="mt-4 grid gap-3">
                  {currentRun.publicTrajectoryFetch.items.map((item) => (
                    <article key={item.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          {item.platform}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {item.itemType}
                        </span>
                        {item.publishedAt ? (
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            {item.publishedAt.slice(0, 10)}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{item.summary}</p>
                      <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{item.sourceUrl}</p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          {currentRun && currentRun.publicCommentAutoFetch.attempts.length > 0 ? (
            <div className="mt-5 rounded-[18px] border border-[var(--signal)]/25 bg-white/80 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                    Comment auto-fetch
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">公开评论自动抓取</h3>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                  已采样 {currentRun.publicCommentAutoFetch.totalComments}/
                  {currentRun.publicCommentAutoFetch.totalAvailableComments} 条公开评论，覆盖率{" "}
                  {Math.round(currentRun.publicCommentAutoFetch.coverageRatio * 100)}%。其他来源会进入人工复核。
                </p>
              </div>
              <div className="mt-4 grid gap-3">
                {currentRun.publicCommentAutoFetch.attempts.map((attempt) => (
                  <article
                    key={`${attempt.platform}-${attempt.sourceUrl}`}
                    className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {attempt.platform}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.status}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.commentCount} samples
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {attempt.sampledPages}/{attempt.attemptedPages} pages
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        {Math.round(attempt.coverageRatio * 100)}% coverage
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{attempt.reason}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                      <span className="font-semibold text-[var(--ink)]">建议下一步：</span>
                      {attempt.recommendedNextAction}
                    </p>
                    <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{attempt.sourceUrl}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          {currentRun && currentRun.commentFocusRadar.topThemes.length > 0 ? (
            <div
              data-personal-signal-research="comment-focus-radar"
              className="mt-5 rounded-[18px] border border-[var(--accent)]/30 bg-white/85 p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                    Comment focus
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">重点雷达</h3>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
                  已从 {currentRun.commentFocusRadar.totalComments} 条公开评论中评分{" "}
                  {currentRun.commentFocusRadar.scoredComments} 条，只使用评论文本和安全互动元数据。
                </p>
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {currentRun.commentFocusRadar.topThemes.map((theme) => (
                  <article key={theme.id} className="rounded-[16px] border border-[var(--border)] bg-[var(--bg-soft)] p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {theme.label}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        priorityScore {theme.priorityScore}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                        commercialRelevance {theme.commercialRelevance}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink)]">{theme.summary}</p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      代表评论：{theme.representativeCommentEvidenceIds.join(" / ")}
                    </p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      下一步：{theme.suggestedAction}
                    </p>
                  </article>
                ))}
              </div>
              {currentRun.commentFocusRadar.opportunityPriorities.length > 0 ? (
                <div
                  data-personal-signal-research="comment-opportunity-priorities"
                  className="mt-4 rounded-[16px] border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                        Opportunity priorities
                      </p>
                      <h4 className="mt-2 text-base font-semibold">机会优先级</h4>
                    </div>
                    <p className="max-w-xl text-xs leading-6 text-[var(--ink-soft)]">
                      按评论强度、互动热度和商业相关性排序，只保留需要继续验证的公开需求方向。
                    </p>
                  </div>
                  <div className="mt-3 grid gap-3 lg:grid-cols-3">
                    {currentRun.commentFocusRadar.opportunityPriorities.slice(0, 3).map((opportunity) => (
                      <article key={opportunity.id} className="rounded-[14px] border border-[var(--border)] bg-white/85 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {opportunity.stage}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            opportunityScore {opportunity.opportunityScore}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            {opportunity.commercialRelevance}
                          </span>
                        </div>
                        <h5 className="mt-3 text-sm font-semibold leading-6 text-[var(--ink)]">{opportunity.title}</h5>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{opportunity.whyNow}</p>
                        <ul className="mt-3 space-y-1 text-xs leading-6 text-[var(--ink)]">
                          {opportunity.nextValidationSteps.map((step) => (
                            <li key={step}>nextValidationSteps {step}</li>
                          ))}
                        </ul>
                        <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">{opportunity.expectedPayoff}</p>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
              {currentRun.commentFocusRadar.opportunityValidationTaskPackage.tasks.length > 0 ? (
                <div
                  data-personal-signal-research="comment-opportunity-validation-tasks"
                  className="mt-4 rounded-[16px] border border-[var(--signal)]/25 bg-[var(--signal)]/8 p-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                        Validation tasks
                      </p>
                      <h4 className="mt-2 text-base font-semibold">验证任务包</h4>
                    </div>
                    <p className="max-w-xl text-xs leading-6 text-[var(--ink-soft)]">
                      把高优先级机会拆成下一轮公开采样、人工复核和可售卖资产假设。
                    </p>
                  </div>
                  <div className="mt-3 grid gap-3">
                    {currentRun.commentFocusRadar.opportunityValidationTaskPackage.tasks.slice(0, 3).map((task) => (
                      <article key={task.id} className="rounded-[14px] border border-[var(--border)] bg-white/85 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                            {task.stage}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                            opportunityScore {task.opportunityScore}
                          </span>
                        </div>
                        <h5 className="mt-3 text-sm font-semibold leading-6 text-[var(--ink)]">{task.title}</h5>
                        <div className="mt-3 grid gap-2 md:grid-cols-2">
                          {task.platformCollectionPlan.map((plan) => (
                            <div key={`${task.id}-${plan.platform}`} className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                              <p className="text-xs font-semibold text-[var(--ink)]">
                                platformCollectionPlan {plan.platform} · {plan.collectionMode}
                              </p>
                              <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">{plan.query}</p>
                              <p className="mt-1 text-xs leading-6 text-[var(--ink-soft)]">{plan.instructions}</p>
                            </div>
                          ))}
                        </div>
                        <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                          recommendedKeywords {task.recommendedKeywords.join(" / ")}
                        </p>
                        <div className="mt-3 grid gap-3 lg:grid-cols-3">
                          <div>
                            <p className="text-xs font-semibold text-[var(--ink)]">validationQuestions</p>
                            <ul className="mt-1 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                              {task.validationQuestions.map((question) => (
                                <li key={question}>{question}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[var(--ink)]">sellableAssetHypotheses</p>
                            <ul className="mt-1 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                              {task.sellableAssetHypotheses.map((hypothesis) => (
                                <li key={hypothesis}>{hypothesis}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[var(--ink)]">evidenceGaps</p>
                            <ul className="mt-1 space-y-1 text-xs leading-6 text-[var(--ink-soft)]">
                              {task.evidenceGaps.map((gap) => (
                                <li key={gap}>{gap}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
              {currentRun.commentFocusRadar.topComments.length > 0 ? (
                <div className="mt-4 grid gap-3">
                  {currentRun.commentFocusRadar.topComments.slice(0, 3).map((comment) => (
                    <article key={comment.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                          {comment.platform}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          priorityScore {comment.priorityScore}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                          {comment.likeCount} likes
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-[var(--ink)]">{comment.excerpt}</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                        {comment.reasons.join(" / ")}
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          {currentRun && currentRun.publicCommentEvidences.length > 0 ? (
            <div className="mt-5 rounded-[18px] border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                    Public comments
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">公开评论证据</h3>
                </div>
                <p className="text-sm leading-7 text-[var(--ink-soft)]">
                  只保留公开评论摘录和来源，不记录评论者身份。
                </p>
              </div>
              <div className="mt-4 grid gap-3">
                {currentRun.publicCommentEvidences.map((comment) => (
                  <article key={comment.id} className="rounded-[16px] border border-[var(--border)] bg-white/85 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                        {comment.platform}
                      </span>
                      {comment.signalTypes.map((signalType) => (
                        <span
                          key={`${comment.id}-${signalType}`}
                          className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]"
                        >
                          {signalTypeLabels[signalType]}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{comment.contextTitle}</h3>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{comment.excerpt}</p>
                    <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{comment.sourceUrl}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-5 grid gap-3">
            {currentRun ? (
              currentRun.evidences.map((evidence) => (
                <article
                  key={evidence.id}
                  className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold">
                      {evidence.platform}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]">
                      {evidence.collectionMode}
                    </span>
                    {feedableEvidenceIds.has(evidence.id) ? (
                      <span className="rounded-full border border-[var(--success)]/30 bg-[var(--success)]/10 px-3 py-1 text-xs font-semibold text-[var(--success)]">
                        可用于信号
                      </span>
                    ) : (
                      <span className="rounded-full border border-[var(--signal)]/30 bg-[var(--signal)]/8 px-3 py-1 text-xs font-semibold text-[var(--signal)]">
                        仅复核
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{evidence.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{evidence.capturedText}</p>
                  <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{evidence.sourceUrl}</p>
                </article>
              ))
            ) : (
              <EmptyState>证据卡会按账号确认状态和公开种子链接生成。</EmptyState>
            )}
          </div>
        </div>

        <div className="panel rounded-[24px] border p-5 sm:p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Need signals
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">需求信号</h2>
          <div className="mt-5 grid gap-3">
            {currentRun && currentRun.needSignals.length > 0 ? (
              currentRun.needSignals.map((signal) => (
                <article
                  key={signal.id}
                  className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                >
                  <p className="text-xs font-semibold text-[var(--signal)]">
                    {signalTypeLabels[signal.signalType]} · {signal.confidence}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{signal.summary}</p>
                  <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                    证据：{signal.evidenceIds.join(" / ")}
                  </p>
                </article>
              ))
            ) : (
              <EmptyState>确认账号或提供公开链接后，才会生成可追溯的需求信号。</EmptyState>
            )}
          </div>
          {currentRun && currentRun.commentDemandSignals.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-sm font-semibold">评论需求信号</h3>
              <div className="mt-3 grid gap-3">
                {currentRun.commentDemandSignals.map((signal) => (
                  <article
                    key={signal.id}
                    className="rounded-[18px] border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-4"
                  >
                    <p className="text-xs font-semibold text-[var(--accent)]">
                      {signalTypeLabels[signal.signalType]} · {signal.confidence}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{signal.summary}</p>
                    <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                      评论证据：{signal.commentEvidenceIds.join(" / ")}
                    </p>
                    <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                      来源证据：{signal.evidenceIds.join(" / ")}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section
        data-personal-signal-research="opportunity-safety"
        className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]"
      >
        <div className="panel rounded-[24px] border p-5 sm:p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Opportunity map
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">机会地图</h2>
          {currentRun ? (
            <div className="mt-5 space-y-5">
              <div>
                <h3 className="text-sm font-semibold">结论</h3>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink)]">
                  {currentRun.opportunityMap.topNeeds.map((need) => (
                    <li key={need}>{need}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold">证据结论</h3>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink)]">
                  {currentRun.opportunityMap.evidenceBackedConclusions.map((conclusion) => (
                    <li key={conclusion}>{conclusion}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold">商业机会假设</h3>
                <div className="mt-3 grid gap-3">
                  {currentRun.opportunityMap.commercialOpportunityHypotheses.length > 0 ? (
                    currentRun.opportunityMap.commercialOpportunityHypotheses.map((opportunity) => (
                      <article
                        key={opportunity.id}
                        className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-[var(--ink)]">{opportunity.title}</h4>
                          <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] text-[var(--ink-soft)]">
                            {opportunity.confidence}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-7 text-[var(--ink)]">{opportunity.summary}</p>
                        <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                          目标需求：{opportunity.targetNeed}
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                          下一步：{opportunity.recommendedNextStep}
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">
                          证据：{opportunity.evidenceIds.join(" / ")}
                        </p>
                      </article>
                    ))
                  ) : (
                    <EmptyState>确认账号或补充公开链接后，才会生成商业机会假设。</EmptyState>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold">开放问题</h3>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink-soft)]">
                  {currentRun.opportunityMap.openQuestions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold">内容角度</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {currentRun.opportunityMap.contentAngles.map((angle) => (
                    <span
                      key={angle}
                      className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-[var(--ink-soft)]"
                    >
                      {angle}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState>机会地图会把已证实结论和待确认问题分开呈现。</EmptyState>
            </div>
          )}
        </div>

        <div className="panel rounded-[24px] border p-5 sm:p-6">
          <p className="font-mono-ledger text-xs uppercase tracking-[0.16em] text-[var(--signal)]">
            Safety report
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">采集边界</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {currentRun ? (
              currentRun.safetyReport.entries.map((entry) => (
                <article
                  key={entry.platform}
                  className="rounded-[18px] border border-[var(--border)] bg-white/80 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold">{entry.label}</h3>
                    <span className="rounded-full border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] text-[var(--ink-soft)]">
                      {entry.tier}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">{entry.collectionMode}</p>
                  <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                    输入：{entry.allowedInputs.join(" / ")}
                  </p>
                </article>
              ))
            ) : (
              <div className="md:col-span-2">
                <EmptyState>运行后会展示每个平台的自动读取、人工复核或阻断策略。</EmptyState>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
