import Image from "next/image";
import Link from "next/link";

import { HomeIngestPanel } from "@/components/home-ingest-panel";
import {
  firstSliceProject,
  getExportBundle,
  getProject,
} from "@/lib/first-slice-project";
import { buildPlatformMaterialPreview } from "@/lib/platform-material-preview";

export const dynamic = "force-dynamic";

const distributionRows = [
  { channel: "抖音", status: "准备发布", progress: "0/6" },
  { channel: "小红书", status: "准备发布", progress: "0/6" },
  { channel: "视频号", status: "未开始", progress: "0/6" },
];

const heroProofs = [
  { value: "12 个素材", label: "一次生成" },
  { value: "3 个平台", label: "小红书 / 抖音 / 视频号" },
  { value: "可预览再发布", label: "确认后再发布更安心" },
];

const capabilityRows = [
  { title: "AI 理解产品", text: "自动提炼卖点与用户痛点", accent: "bg-[#fff4e9]" },
  { title: "多平台适配", text: "平台风格、话题、话术自动适配", accent: "bg-[#eef8f3]" },
  { title: "一键生成", text: "图文、视频、脚本一次到位", accent: "bg-[#fff4e9]" },
  { title: "可预览再发布", text: "确认内容满意后再发布", accent: "bg-[#eef8f3]" },
];

const navItems = [
  { label: "Sales Pack", href: "/first-customer-sales-pack" },
  { label: "产品能力", href: "#home-ingest" },
  { label: "案例演示", href: "/projects/bugreplay/video-preview" },
  { label: "平台支持", href: "/projects/bugreplay/assets" },
  { label: "定价方案", href: "#home-pricing" },
  { label: "帮助中心", href: "/projects/bugreplay/sources" },
];

export default function Home() {
  const project = getProject(firstSliceProject.id) ?? firstSliceProject;
  const bundle = getExportBundle(project.id) ?? getExportBundle(firstSliceProject.id);

  if (!bundle) {
    throw new Error("首页缺少可用的平台素材包预览数据。");
  }

  const materialPreview = buildPlatformMaterialPreview(
    project.name,
    bundle.compiledObjects.derivedTruth,
    project.assetOutputs,
    bundle.compiledObjects.avatarExplainerVideo,
    { creativeRouteOverride: project.creativeRouteOverride },
  );
  const primaryGraphic = materialPreview.graphicCards[0];
  const videoPoster = materialPreview.videoPoster;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background)] px-4 py-4 text-[var(--ink)] sm:px-7 lg:px-10">
      <header className="mx-auto flex w-full max-w-[1380px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="brand-mark h-9 w-9 rounded-[13px]">
            <span className="brand-mark-glyph text-base">✦</span>
          </span>
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[20px] font-semibold tracking-[-0.04em]">冷启动素材工坊</span>
            <span className="rounded-full bg-[#eaf6ee] px-2.5 py-1 text-xs font-semibold text-[#248661]">
              AI分发助手
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 text-sm font-semibold text-[var(--ink)] lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="transition-colors hover:text-[var(--accent-strong)]">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href={`/projects/${project.id}/assets`}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#dfcdb8] bg-white/70 px-6 text-sm font-semibold text-[var(--ink)] shadow-[0_10px_24px_rgba(97,68,39,0.06)]"
          >
            登录
          </Link>
          <Link
            href="#home-ingest"
            className="btn-primary home-primary-cta inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold"
          >
            免费试用
          </Link>
        </div>
      </header>

      <main className="mx-auto mt-5 w-full max-w-[1380px] pb-6">
        <section className="relative overflow-hidden rounded-[36px] border border-[#f1d9c5] bg-[linear-gradient(118deg,rgba(255,253,247,0.96)_0%,rgba(255,247,236,0.92)_45%,rgba(255,232,208,0.9)_100%)] px-4 py-5 shadow-[0_30px_90px_rgba(132,89,45,0.11)] sm:px-7 lg:px-10 lg:py-6">
          <div className="pointer-events-none absolute -right-20 top-8 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,105,52,0.18),transparent_66%)]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-[520px] w-[58%] bg-[repeating-linear-gradient(102deg,transparent_0,transparent_28px,rgba(255,111,52,0.08)_29px,transparent_31px)] opacity-70" />
          <Image
            src="/generated/homepage-curved-arrow-orange.svg"
            alt=""
            width={240}
            height={120}
            aria-hidden="true"
            className="pointer-events-none absolute left-[44%] top-[506px] z-20 hidden w-[108px] -translate-x-1/2 -rotate-3 opacity-95 drop-shadow-[0_14px_22px_rgba(255,98,48,0.2)] lg:block"
          />

          <div className="relative grid gap-7 lg:grid-cols-[0.94fr_1.06fr] lg:items-start">
            <div>
              <p className="inline-flex rounded-full border border-[#ffd6bf] bg-white/78 px-4 py-2 text-sm font-semibold text-[var(--accent-strong)] shadow-[0_12px_28px_rgba(255,96,46,0.1)]">
                小红书图文 / 抖音短视频 / 分发确认
              </p>

              <h1 className="hero-title mt-5 max-w-[650px] text-[40px] leading-[1.03] sm:text-[52px] lg:text-[58px]">
                上传产品资料，
                <span className="block">
                  一次生成<span className="text-[var(--accent-strong)]">全平台素材包</span>
                </span>
              </h1>

              <p className="mt-3 max-w-[560px] text-base leading-7 text-[var(--ink-soft)] sm:text-lg">
                图文、短视频、发布确认一起准备好
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {heroProofs.map((proof) => (
                  <div key={proof.value} className="rounded-[18px] border border-[#efdbca] bg-white/72 px-4 py-3 shadow-[0_12px_28px_rgba(97,68,39,0.06)]">
                    <p className="text-lg font-bold text-[var(--ink)]">{proof.value}</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{proof.label}</p>
                  </div>
                ))}
              </div>

              <article
                id="home-ingest"
                data-home-hero-actions="first-screen"
                className="mt-4 scroll-mt-6 rounded-[30px] border border-[#f0d9c5] bg-white/90 p-4 shadow-[0_24px_58px_rgba(97,68,39,0.11)] backdrop-blur-xl sm:p-4"
              >
                <HomeIngestPanel projectId={project.id} pendingDraftCount={project.sourceImportDrafts.length} />
              </article>
            </div>

            <div className="home-material-wall relative grid gap-4 lg:block lg:h-[750px] lg:pt-3">
              <div className="home-material-wall-card rounded-[24px] border border-[#e8d6c6] bg-white p-3 shadow-[0_30px_64px_rgba(97,68,39,0.16)] lg:absolute lg:left-[1%] lg:top-3 lg:w-[31%] lg:-translate-x-1 lg:-translate-y-3 lg:-rotate-[8deg]">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#ff315f] px-2.5 py-1 text-xs font-bold text-white">小红书图文</span>
                  <span className="text-xs font-semibold text-[var(--ink-soft)]">封面已生成</span>
                </div>
                <div className="relative mt-3 overflow-hidden rounded-[18px] bg-[#f4eee6]">
                  <Image
                    src="/generated/product-material-spf-hero-ai.png"
                    alt="小红书素材封面预览"
                    width={520}
                    height={520}
                    className="h-[218px] w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/58 to-transparent p-4 text-white">
                    <p className="text-2xl font-bold leading-tight">{primaryGraphic?.title ?? "清爽高倍防晒"}</p>
                    <p className="mt-1 text-sm text-white/82">{primaryGraphic?.subtitle ?? "通勤和户外都能用"}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-soft)]">
                  <span>喜欢 1.2 万</span>
                  <span>收藏 893</span>
                  <span>评论 346</span>
                </div>
              </div>

              <div className="home-material-wall-card rounded-[30px] border-[8px] border-[#183027] bg-[#183027] shadow-[0_34px_70px_rgba(24,48,39,0.22)] lg:absolute lg:left-[34.5%] lg:top-0 lg:w-[31%] lg:translate-y-1 lg:rotate-[6deg]">
                <div className="relative overflow-hidden rounded-[22px] bg-[#d8e7da]">
                  <Image
                    src="/generated/product-material-texture-detail-ai.png"
                    alt="抖音短视频素材预览"
                    width={420}
                    height={640}
                    className="h-[330px] w-full object-cover"
                  />
                  <div className="absolute left-4 top-4 rounded-full bg-black/62 px-3 py-1.5 text-xs font-bold text-white">
                    抖音短视频
                  </div>
                  <div className="absolute inset-x-4 bottom-5">
                    <p className="text-[26px] font-bold leading-tight text-white drop-shadow">{videoPoster.headline}</p>
                    <p className="mt-2 text-sm font-semibold text-white/82">00:00 / {videoPoster.durationLabel}</p>
                  </div>
                  <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/38 text-2xl text-white">
                    ▶
                  </span>
                </div>
              </div>

              <div className="home-material-wall-card rounded-[24px] border border-[#ead8c8] bg-white p-4 shadow-[0_28px_58px_rgba(97,68,39,0.14)] lg:absolute lg:right-0 lg:top-2 lg:w-[31%] lg:translate-x-3 lg:-translate-y-2 lg:rotate-[8deg]">
                <p className="text-sm font-bold text-[var(--signal)]">对比种草</p>
                <h3 className="mt-2 text-lg font-bold leading-tight">热门防晒大对比，真实测评不踩雷</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-[18px] bg-[#fff7ef] p-3">
                  <div>
                    <p className="text-sm font-bold">我们的防晒</p>
                    {["清爽不油腻", "成膜快", "防水防汗"].map((item) => (
                      <p key={item} className="mt-2 text-xs text-[var(--success)]">✓ {item}</p>
                    ))}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--ink-soft)]">普通防晒</p>
                    {["粘腻厚重", "易搓泥", "泛白明显"].map((item) => (
                      <p key={item} className="mt-2 text-xs text-[var(--ink-soft)]">× {item}</p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="home-material-wall-card rounded-[24px] border border-[#ead8c8] bg-white p-4 shadow-[0_28px_58px_rgba(97,68,39,0.14)] lg:absolute lg:left-[-1%] lg:top-[350px] lg:w-[31%] lg:-translate-x-2 lg:translate-y-2 lg:-rotate-[7deg]">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-[var(--signal)]">文案脚本</p>
                  <span className="text-xs text-[var(--ink-soft)]">已适配口播</span>
                </div>
                <p className="mt-4 rounded-[18px] bg-[#f7f2ed] p-4 text-lg font-bold leading-8">
                  “早八人的通勤刚需，清爽防晒，不闷不粘，出门不花妆。”
                </p>
                <div className="mt-3 space-y-1 text-xs text-[var(--ink-soft)]">
                  <p>场景：通勤上班</p>
                  <p>人群：25-35 岁女性</p>
                  <p>风格：真实分享</p>
                </div>
              </div>

              <div className="home-material-wall-card rounded-[24px] border border-[#ead8c8] bg-white p-4 shadow-[0_28px_58px_rgba(97,68,39,0.14)] lg:absolute lg:left-[34.5%] lg:top-[390px] lg:w-[31%] lg:-translate-y-1 lg:-rotate-[4deg]">
                <p className="text-sm font-bold">FAQ 常见问题</p>
                <div className="mt-2 space-y-1.5 text-sm">
                  {["敏感肌可以用吗？", "会搓泥吗？", "防晒效果怎么样？"].map((item) => (
                    <div key={item} className="rounded-[14px] border border-[#f0e0d0] bg-[#fffaf4] px-3 py-2">
                      <p className="font-semibold">Q {item}</p>
                      <p className="mt-1 text-xs text-[var(--ink-soft)]">A 已根据产品资料生成回答。</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="home-material-wall-card rounded-[24px] border border-[#ead8c8] bg-white p-4 shadow-[0_28px_58px_rgba(97,68,39,0.14)] lg:absolute lg:right-0 lg:top-[330px] lg:w-[31%] lg:translate-x-2 lg:rotate-[5deg]">
                <p className="text-sm font-bold">发布确认</p>
                <div className="mt-4 space-y-3">
                  {distributionRows.map((row) => (
                    <div key={row.channel} className="grid grid-cols-[68px_1fr_50px] items-center gap-2 text-sm">
                      <span className="font-semibold">{row.channel}</span>
                      <span className="h-2 rounded-full bg-[#efe6dc]">
                        <span className="block h-2 w-1/2 rounded-full bg-[var(--success)]" />
                      </span>
                      <span className={row.status === "未开始" ? "text-[var(--ink-soft)]" : "text-[var(--accent-strong)]"}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  href={`/projects/${project.id}/export`}
                  className="btn-primary home-primary-cta mt-4 inline-flex w-full items-center justify-center rounded-[14px] px-4 py-3 text-sm font-semibold"
                >
                  一键发布到平台
                </Link>
              </div>

              <div className="home-material-wall-card rounded-[24px] border border-[#ead8c8] bg-white p-3 shadow-[0_18px_40px_rgba(97,68,39,0.1)] lg:absolute lg:right-0 lg:top-[585px] lg:w-[31%] lg:translate-x-4 lg:-rotate-[5deg]">
                <p className="text-sm font-bold">封面备选</p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[
                    "/generated/product-material-spf-hero-ai.png",
                    "/generated/product-material-handheld-shot-ai.png",
                    "/generated/product-material-texture-detail-ai.png",
                  ].map((src) => (
                    <span key={src} className="relative block h-14 overflow-hidden rounded-[12px] bg-[#f5ede3]">
                      <Image src={src} alt="封面备选缩略图" fill sizes="80px" className="object-cover" />
                    </span>
                  ))}
                  <span className="flex h-14 items-center justify-center rounded-[12px] bg-[#183027] text-sm font-bold text-white">
                    +4
                  </span>
                </div>
              </div>

              <div className="justify-self-center rounded-full border border-[#c9eadf] bg-[#f1fff8] px-5 py-2.5 text-sm font-bold text-[var(--success)] shadow-[0_18px_40px_rgba(31,157,139,0.16)] lg:absolute lg:left-[18%] lg:top-[662px] lg:w-[46%] lg:text-center">
                已生成 12 个素材，覆盖 3 个平台
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 mx-auto mt-4 grid max-w-[1260px] gap-0 overflow-hidden rounded-[20px] border border-[#ead8c4] bg-white/82 shadow-[0_16px_36px_rgba(97,68,39,0.07)] md:grid-cols-4" id="home-pricing">
          {capabilityRows.map((item) => (
            <article key={item.title} className="flex items-center gap-4 border-[#ead8c4] px-6 py-4 md:border-r md:last:border-r-0">
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${item.accent} text-lg font-bold text-[var(--accent-strong)]`}>
                {item.title.slice(0, 1)}
              </span>
              <span>
              <h3 className="text-base font-bold">{item.title}</h3>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{item.text}</p>
              </span>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
