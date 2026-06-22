import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "冷启动素材工坊",
  description:
    "上传产品资料，自动生成小红书图文、抖音讲解视频和分发确认素材。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
