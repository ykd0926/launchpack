interface ProductIntroHyperframeProps {
  compositionHtml: string;
}

function buildIntroPreviewDocument(compositionHtml: string) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body {
        margin: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #fff7ec;
      }

      body {
        display: flex;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>
    ${compositionHtml}
  </body>
</html>`;
}

export function ProductIntroHyperframe({ compositionHtml }: ProductIntroHyperframeProps) {
  const previewDocument = buildIntroPreviewDocument(compositionHtml);

  return (
    <section
      data-product-intro-hyperframe="homepage"
      className="mx-auto mt-4 grid max-w-[1120px] gap-3 rounded-[26px] border border-[#f2d5c0] bg-[#fff9f1]/82 p-3 shadow-[0_22px_54px_rgba(184,91,43,0.1)] lg:grid-cols-[236px_1fr] lg:items-center"
    >
      <div className="px-2 py-2 text-left sm:px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          成片预览
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--ink)]">
          先看素材会长什么样
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
          用一段短片展示：产品图、图文封面、短视频和发布确认会如何连成一套。
        </p>
      </div>

      <div className="overflow-hidden rounded-[22px] bg-[#fff3e7]">
        <iframe
          title="冷启动素材工坊产品介绍动效"
          srcDoc={previewDocument}
          sandbox="allow-scripts"
          loading="eager"
          scrolling="no"
          className="aspect-video w-full border-0 bg-transparent"
        />
      </div>
    </section>
  );
}
