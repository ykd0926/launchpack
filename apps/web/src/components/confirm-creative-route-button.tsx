"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ProductCreativeType } from "@/lib/product-creative-router";

const productTypeOptions: { value: ProductCreativeType; label: string }[] = [
  { value: "skincare_beauty", label: "护肤美妆" },
  { value: "software_tool", label: "软件工具" },
  { value: "food_beverage", label: "食品饮料" },
  { value: "fashion_lifestyle", label: "服饰生活方式" },
  { value: "home_lifestyle", label: "家居生活" },
  { value: "knowledge_service", label: "知识服务" },
  { value: "generic_product", label: "通用产品" },
];

interface ConfirmCreativeRouteButtonProps {
  projectId: string;
  productType: ProductCreativeType;
  productTypeLabel: string;
  confirmedProductType: ProductCreativeType | null;
  confirmLabel: string;
  confirmedLabel: string;
}

export function ConfirmCreativeRouteButton({
  projectId,
  productType,
  productTypeLabel,
  confirmedProductType,
  confirmLabel,
  confirmedLabel,
}: ConfirmCreativeRouteButtonProps) {
  const router = useRouter();
  const [selectedProductType, setSelectedProductType] = useState<ProductCreativeType>(
    confirmedProductType ?? productType,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isConfirmed = confirmedProductType === selectedProductType;

  async function confirmRoute() {
    setIsSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/projects/${projectId}/creative-analysis`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productType: selectedProductType,
          source: selectedProductType === productType ? "ai_confirmed" : "manual_override",
          reason:
            selectedProductType === productType
              ? `用户确认 AI 判断：${productTypeLabel}`
              : "用户手动调整产品类型，用于重新生成素材图和视频模板。",
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error || "确认产品类型失败。");
      }

      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "确认产品类型失败。");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-4 rounded-[18px] border border-[#f3d0b8] bg-white/72 p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="creative-route-type">
          选择产品类型
        </label>
        <select
          id="creative-route-type"
          value={selectedProductType}
          onChange={(event) => setSelectedProductType(event.target.value as ProductCreativeType)}
          className="min-h-10 rounded-full border border-[#efd4c2] bg-[#fffaf4] px-3 text-sm font-semibold text-[var(--ink)] outline-none transition focus:border-[var(--accent)]"
        >
          {productTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={confirmRoute}
          disabled={isSaving || isConfirmed}
          className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(255,92,43,0.2)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#d5c7bb] disabled:text-white/80 disabled:shadow-none"
        >
          {isSaving ? "确认中..." : isConfirmed ? confirmedLabel : confirmLabel}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">
        确认后，素材图配方、图文预览和短视频模板都会按这个类型重新匹配。
      </p>
      {error ? <p className="mt-2 text-xs font-semibold text-[#d94327]">{error}</p> : null}
    </div>
  );
}
