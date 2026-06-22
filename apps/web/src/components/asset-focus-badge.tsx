"use client";

import { useSearchParams } from "next/navigation";

export function AssetFocusBadge({ assetId }: { assetId: string }) {
  const searchParams = useSearchParams();
  const focusedAssetId = searchParams.get("focusAsset");

  if (focusedAssetId !== assetId) {
    return null;
  }

  return (
    <span className="rounded-[10px] bg-[var(--accent)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white">
      当前定位资产
    </span>
  );
}