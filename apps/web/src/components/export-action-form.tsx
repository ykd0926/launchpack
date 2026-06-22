"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";
import type { ExportFormat } from "@/lib/first-slice-project";

interface ExportActionFormProps {
  projectId: string;
  allowedFormats: ExportFormat[];
}

interface ExportArtifactPayload {
  fileName: string;
  mimeType: string;
  content: string;
}

const exportFormatLabels: Record<ExportFormat, string> = {
  markdown: "Markdown",
  json: "JSON",
  copy_blocks: "复制块",
};

function downloadArtifact(artifact: ExportArtifactPayload) {
  const blob = new Blob([artifact.content], { type: `${artifact.mimeType}; charset=utf-8` });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = artifact.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function ExportActionForm({ projectId, allowedFormats }: ExportActionFormProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [submittingFormat, setSubmittingFormat] = useState<ExportFormat | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleExport(format: ExportFormat) {
    setSubmittingFormat(format);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/export`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          format,
          note,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        artifact?: ExportArtifactPayload;
      };

      if (!response.ok || !payload.artifact) {
        throw new Error(payload.error || "写入导出记录失败。");
      }

      let copiedToClipboard = false;

      if (format === "copy_blocks") {
        try {
          await writeClientClipboardText(payload.artifact.content);
          copiedToClipboard = true;
        } catch {
          copiedToClipboard = false;
        }
      }

      if (!copiedToClipboard) {
        downloadArtifact(payload.artifact);
      }

      setNote("");
      setSuccessMessage(
        copiedToClipboard
          ? "已记录复制块导出，并把内容写入剪贴板。"
          : `已记录${exportFormatLabels[format]}导出，并生成对应文件。`,
      );
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "写入导出记录失败。");
    } finally {
      setSubmittingFormat(null);
    }
  }

  return (
    <div className="mt-6 rounded-[20px] border border-[var(--border)] bg-white/70 p-5">
      <div className="border-b border-[var(--border)] pb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">导出动作</p>
        <h3 className="mt-2 text-lg font-semibold">记录一次导出并立即拿到文件</h3>
      </div>

      <div className="mt-4">
        <label className="font-mono-ledger text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
          备注
        </label>
        <textarea
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="写下这次导出发往哪里、为什么现在导出，或者需要谁来复核。"
          className="mt-2 w-full rounded-[14px] border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-[16px] border border-[var(--danger)]/20 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="mt-4 rounded-[16px] border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
          {successMessage}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {allowedFormats.map((format) => (
          <button
            key={format}
            type="button"
            onClick={() => handleExport(format)}
            disabled={submittingFormat !== null}
            className="inline-flex items-center justify-center rounded-[14px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submittingFormat === format
              ? `正在导出${exportFormatLabels[format]}...`
              : `记录并导出 ${exportFormatLabels[format]}`}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
        这一步会把导出动作写入独立历史。JSON 和 Markdown 会直接生成文件，复制块优先写入剪贴板，失败时会退回文本下载。
      </p>
    </div>
  );
}
