"use client";

import { useState } from "react";

import { writeClientClipboardText } from "@/lib/client-clipboard";

interface MaterialStudioActionsProps {
  copyText: string;
  publishUrl: string;
}

export function MaterialStudioActions({
  copyText,
  publishUrl,
}: MaterialStudioActionsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  async function copyMaterial() {
    try {
      await writeClientClipboardText(copyText);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={copyMaterial}
        className="inline-flex min-h-16 items-center justify-center rounded-[20px] border border-[var(--border)] bg-white px-5 py-4 text-base font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
      >
        {copyState === "copied"
          ? "已复制图文素材"
          : copyState === "failed"
            ? "复制失败，请手动复制"
            : "复制图文素材"}
      </button>
      <a
        href={publishUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-16 items-center justify-center rounded-[20px] bg-[var(--accent)] px-5 py-4 text-base font-semibold text-white transition-transform hover:-translate-y-0.5"
      >
        打开小红书发布页
      </a>
    </div>
  );
}
