"use client";

import { useState } from "react";

const weChatId = "kaidi92";
const emailAddress = "yangkaidi@qfgc.cn";
const emailSubject = "首客方向包试点咨询";

type ContactActionButtonsProps = {
  variant?: "hero" | "sticky" | "contact";
};

export function ContactActionButtons({ variant = "hero" }: ContactActionButtonsProps) {
  const [copied, setCopied] = useState(false);
  const mailHref = `mailto:${emailAddress}?subject=${encodeURIComponent(emailSubject)}`;
  const weChatLabel = variant === "sticky" ? "复制微信 kaidi92" : "复制微信 kaidi92，发产品页";
  const emailLabel = variant === "sticky" ? "发邮件" : "邮件咨询试点包";
  const copiedLabel = variant === "sticky" ? "已复制，去微信搜索" : "已复制，打开微信搜索 kaidi92";

  async function copyWeChatContact() {
    try {
      await navigator.clipboard.writeText(weChatId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`contact-action-buttons contact-action-buttons-${variant}${
        variant === "sticky" ? " sticky-contact-bar" : ""
      }`}
    >
      <button
        type="button"
        className="offer-cta-primary"
        onClick={copyWeChatContact}
        aria-label="复制微信 kaidi92，发产品页先诊断"
      >
        {copied ? copiedLabel : weChatLabel}
      </button>
      <a className="offer-cta-secondary" href={mailHref}>
        {emailLabel}
      </a>
      {variant === "sticky" ? (
        <span className="sticky-contact-hint">加微信后发：产品页链接 + 目标客户假设</span>
      ) : null}
    </div>
  );
}
