import Link from "next/link";
import type { ReactNode } from "react";

import {
  firstSliceProject,
  formatTruthModelStatus,
  getBlockingIssues,
  getProject,
} from "@/lib/first-slice-project";

type ActiveStep = "sources" | "signals" | "truth-model" | "assets" | "sales-pack" | "review" | "export" | "feedback";

interface ProjectFrameProps {
  projectId: string;
  activeStep: ActiveStep;
  title: string;
  description: string;
  children: ReactNode;
  sourcesHref?: string;
}

export function ProjectFrame({
  projectId,
  activeStep,
  title,
  description,
  children,
  sourcesHref,
}: ProjectFrameProps) {
  const project = getProject(projectId) ?? firstSliceProject;
  const blockingIssues = getBlockingIssues(project);

  const navItems = [
    { id: "sources", label: "资料", href: sourcesHref ?? `/projects/${project.id}/sources` },
    { id: "signals", label: "个人线索", href: `/projects/${project.id}/signals` },
    { id: "truth-model", label: "产品分析", href: `/projects/${project.id}/truth-model` },
    { id: "assets", label: "平台素材包", href: `/projects/${project.id}/assets` },
    { id: "sales-pack", label: "销售包", href: `/projects/${project.id}/sales-pack` },
    { id: "review", label: "素材检查", href: `/projects/${project.id}/review` },
    { id: "export", label: "分发确认", href: `/projects/${project.id}/export` },
    { id: "feedback", label: "结果反馈", href: `/projects/${project.id}/feedback` },
  ] as const;

  return (
    <div className="signal-grid min-h-screen px-4 py-6 text-[var(--ink)] sm:px-6 lg:px-10">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="panel rounded-[28px] border px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                <Link href="/" className="rounded-full border border-[var(--border)] bg-white/70 px-3 py-1 transition-colors hover:bg-white">
                  冷启动素材工坊
                </Link>
                <span className="rounded-full border border-[var(--border)] bg-white/70 px-3 py-1">
                  AI分发助手
                </span>
                <span className="rounded-full border border-[var(--border)] bg-white/70 px-3 py-1">
                  {project.name}
                </span>
              </div>

              <div>
                <p className="font-mono-ledger text-xs uppercase tracking-[0.18em] text-[var(--signal)]">
                  {title}
                </p>
                <h1 className="font-display mt-3 text-4xl leading-none tracking-[-0.05em] sm:text-5xl">
                  {project.tagline}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--ink-soft)] sm:text-base">
                  {description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:min-w-[420px]">
              <article className="rounded-[16px] border border-[var(--border)] bg-white/75 p-3 sm:rounded-[18px] sm:p-4">
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                  产品分析
                </p>
                <p className="mt-1 text-xl font-semibold sm:mt-2 sm:text-2xl">{formatTruthModelStatus(project.truthModelStatus)}</p>
                <p className="mt-2 hidden text-sm text-[var(--ink-soft)] sm:block">{project.claims.length} 个卖点已连接 {project.evidences.length} 条资料依据。</p>
              </article>
              <article className="rounded-[16px] border border-[var(--border)] bg-white/75 p-3 sm:rounded-[18px] sm:p-4">
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                  平台素材包
                </p>
                <p className="mt-1 text-xl font-semibold sm:mt-2 sm:text-2xl">{project.assetOutputs.length}</p>
                <p className="mt-2 hidden text-sm text-[var(--ink-soft)] sm:block">图文、视频、对比和问答内容会按同一产品分析生成到素材包内。</p>
              </article>
              <article className="rounded-[16px] border border-[var(--border)] bg-white/75 p-3 sm:rounded-[18px] sm:p-4">
                <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                  发布准备
                </p>
                <p className="mt-1 text-xl font-semibold sm:mt-2 sm:text-2xl">
                  {blockingIssues.length > 0 ? "需确认" : "可发布"}
                </p>
                <p className="mt-2 hidden text-sm text-[var(--ink-soft)] sm:block">
                  {blockingIssues.length > 0
                    ? `发布前还剩 ${blockingIssues.length} 条待处理问题。`
                    : "当前没有影响发布的问题。"}
                </p>
              </article>
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-2">
            {navItems.map((item) => {
              const isActive = item.id === activeStep;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`rounded-[12px] border px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-white/75 text-[var(--ink)] hover:bg-white"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {children}
      </main>
    </div>
  );
}
