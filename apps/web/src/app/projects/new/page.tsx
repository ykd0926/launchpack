import Link from "next/link";

import { NewProjectForm } from "@/components/new-project-form";
import { ProjectFrame } from "@/components/project-frame";
import { firstSliceProject, formatTruthModelStatus, listProjects } from "@/lib/first-slice-project";

export const dynamic = "force-dynamic";

export default function NewProjectPage() {
  const project = firstSliceProject;
  const projects = listProjects();

  return (
    <ProjectFrame
      projectId={project.id}
      activeStep="sources"
      title="导入"
      description="这个页面现在不再只是说明页，而是项目创建和来源导入的真实入口。表单提交会直接持久化项目，再跳到对应的真相模型页面。"
      sourcesHref="/projects/new"
    >
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">项目录入</p>
            <h2 className="mt-2 text-2xl font-semibold">创建一个真实可落盘的新项目</h2>
          </div>

          <div className="mt-5">
            <NewProjectForm />
          </div>
        </article>

        <article className="panel rounded-[28px] border p-6 sm:p-7">
          <div className="border-b border-[var(--border)] pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">导入清单</p>
            <h2 className="mt-2 text-2xl font-semibold">首条链路需要的输入已经被固定</h2>
          </div>

          <div className="mt-5 space-y-3">
            {[
              "至少一个 website 或 readme 来源",
              "至少一个 founder note 或手工补录 claim",
              "至少一个 screenshot candidate",
              "至少一个 comparison anchor 来源",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[16px] border border-[var(--border)] bg-white/75 px-4 py-3 text-sm text-[var(--ink-soft)]"
              >
                {item}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-[18px] border border-[var(--border)] bg-[var(--paper)] p-4">
            <p className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--accent)]">下一步动作</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
              进入真相模型页面，验证 claim、证据、异议和对比锚点是否已经形成可审核的结构化真相层。
            </p>
            <Link
              href={`/projects/${project.id}/truth-model`}
              className="mt-4 inline-flex rounded-[14px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              继续到真相模型
            </Link>
          </div>
        </article>
      </section>

      <section className="panel rounded-[28px] border p-6 sm:p-7">
        <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">已持久化项目</p>
            <h2 className="mt-2 text-2xl font-semibold">当前已持久化的项目</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
            这里直接读取本地项目仓库，而不是写死在页面里。新建项目提交成功后，会出现在这个列表里，并且可以直接进入对应的真相模型页面。
          </p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {projects.map((persistedProject) => (
            <article
              key={persistedProject.id}
              className="rounded-[20px] border border-[var(--border)] bg-white/80 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                  {persistedProject.id}
                </span>
                <span className="rounded-[10px] bg-[var(--paper-strong)] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                  {formatTruthModelStatus(persistedProject.truthModelStatus)}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">{persistedProject.name}</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{persistedProject.tagline}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {persistedProject.channels.map((channel) => (
                  <span
                    key={`${persistedProject.id}-${channel}`}
                    className="rounded-[10px] bg-[var(--signal)]/12 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--signal)]"
                  >
                    {channel}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={`/projects/${persistedProject.id}/sources`}
                  className="inline-flex rounded-[12px] border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-white"
                >
                  继续导入来源
                </Link>
                <Link
                  href={`/projects/${persistedProject.id}/truth-model`}
                  className="inline-flex rounded-[12px] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  进入真相模型
                </Link>
                <Link
                  href={`/projects/${persistedProject.id}/assets`}
                  className="inline-flex rounded-[12px] border border-[var(--border)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-white"
                >
                  查看平台素材包
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ProjectFrame>
  );
}
