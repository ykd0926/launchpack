"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type FormState = {
  name: string;
  tagline: string;
  primaryCta: string;
  channels: string;
  audienceName: string;
  coreJob: string;
  painPoints: string;
  objections: string;
  websiteSummary: string;
  readmeSummary: string;
  founderNote: string;
  comparisonName: string;
  comparisonSummary: string;
  screenshotCandidate: string;
  manualClaims: string;
};

const defaultFormState: FormState = {
  name: "",
  tagline: "",
  primaryCta: "免费开始",
  channels: "抖音\n小红书",
  audienceName: "",
  coreJob: "",
  painPoints: "",
  objections: "",
  websiteSummary: "",
  readmeSummary: "",
  founderNote: "",
  comparisonName: "",
  comparisonSummary: "",
  screenshotCandidate: "",
  manualClaims: "",
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
      {children}
    </label>
  );
}

function InputField({
  name,
  value,
  onChange,
  placeholder,
}: {
  name: keyof FormState;
  value: string;
  onChange: (name: keyof FormState, value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      name={name}
      value={value}
      onChange={(event) => onChange(name, event.target.value)}
      placeholder={placeholder}
      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
    />
  );
}

function TextareaField({
  name,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  name: keyof FormState;
  value: string;
  onChange: (name: keyof FormState, value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <textarea
      name={name}
      value={value}
      rows={rows}
      onChange={(event) => onChange(name, event.target.value)}
      placeholder={placeholder}
      className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
    />
  );
}

export function NewProjectForm() {
  const router = useRouter();
  const [formState, setFormState] = useState<FormState>(defaultFormState);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(name: keyof FormState, value: string) {
    setFormState((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as {
        error?: string;
        project?: { id: string };
      };

      if (!response.ok || !payload.project) {
        throw new Error(payload.error || "创建项目失败。");
      }

      router.push(`/projects/${payload.project.id}/truth-model`);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "创建项目失败。",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>项目名称</FieldLabel>
          <InputField
            name="name"
            value={formState.name}
            onChange={updateField}
            placeholder="冷启动分发台账"
          />
        </div>
        <div>
          <FieldLabel>主 CTA</FieldLabel>
          <InputField
            name="primaryCta"
            value={formState.primaryCta}
            onChange={updateField}
            placeholder="免费开始"
          />
        </div>
      </div>

      <div>
        <FieldLabel>一句话定位</FieldLabel>
        <TextareaField
          name="tagline"
          value={formState.tagline}
          onChange={updateField}
          placeholder="把产品零散材料编译成可审核的冷启动分发资产包"
          rows={3}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>目标受众</FieldLabel>
          <InputField
            name="audienceName"
            value={formState.audienceName}
            onChange={updateField}
            placeholder="AI 工具与微型 SaaS 团队"
          />
        </div>
        <div>
          <FieldLabel>核心任务</FieldLabel>
          <InputField
            name="coreJob"
            value={formState.coreJob}
            onChange={updateField}
            placeholder="更快拿到一致、可审核、可导出的首发资产包"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <FieldLabel>分发渠道</FieldLabel>
          <TextareaField
            name="channels"
            value={formState.channels}
            onChange={updateField}
            placeholder={"抖音\n小红书"}
            rows={3}
          />
        </div>
        <div>
          <FieldLabel>手工录入的 claims</FieldLabel>
          <TextareaField
            name="manualClaims"
            value={formState.manualClaims}
            onChange={updateField}
            placeholder={"一次整理，多个渠道可发\n不同输出之间不再互相打架\n发布前先暴露证据缺口"}
            rows={3}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <FieldLabel>痛点</FieldLabel>
          <TextareaField
            name="painPoints"
            value={formState.painPoints}
            onChange={updateField}
            placeholder={"原始材料分散\n多渠道说法不一致\n发布前缺少审核闸门"}
            rows={4}
          />
        </div>
        <div>
          <FieldLabel>异议</FieldLabel>
          <TextareaField
            name="objections"
            value={formState.objections}
            onChange={updateField}
            placeholder={"证据是否够强\n会不会只是又一个 AI 写作器\n导出结果能否直接复用"}
            rows={4}
          />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div>
          <FieldLabel>官网摘要</FieldLabel>
          <TextareaField
            name="websiteSummary"
            value={formState.websiteSummary}
            onChange={updateField}
            placeholder="官网摘要或一段最关键的产品描述"
          />
        </div>
        <div>
          <FieldLabel>README 摘要</FieldLabel>
          <TextareaField
            name="readmeSummary"
            value={formState.readmeSummary}
            onChange={updateField}
            placeholder="README 中最能支撑 claim 的说明"
          />
        </div>
        <div>
          <FieldLabel>创始人备注</FieldLabel>
          <TextareaField
            name="founderNote"
            value={formState.founderNote}
            onChange={updateField}
            placeholder="创始人补充说明、手工补录的上下文或证据"
          />
        </div>
        <div>
          <FieldLabel>截图候选</FieldLabel>
          <TextareaField
            name="screenshotCandidate"
            value={formState.screenshotCandidate}
            onChange={updateField}
            placeholder="可作为 demo 支撑的截图候选说明"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>对比锚点</FieldLabel>
          <InputField
            name="comparisonName"
            value={formState.comparisonName}
            onChange={updateField}
            placeholder="现有手工流程 / 某个替代方案"
          />
        </div>
        <div>
          <FieldLabel>对比摘要</FieldLabel>
          <InputField
            name="comparisonSummary"
            value={formState.comparisonSummary}
            onChange={updateField}
            placeholder="这个对比锚点当前的限制是什么"
          />
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
          {errorMessage}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
          提交后会立即持久化项目，并跳转到对应的真相模型页面。当前生成的是草稿态真相模型，用于后续人工确认和审核闸门。
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "正在创建项目..." : "创建项目"}
        </button>
      </div>
    </form>
  );
}
