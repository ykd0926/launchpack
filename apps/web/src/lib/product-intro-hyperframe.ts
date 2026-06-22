export interface ProductIntroHyperframeInput {
  projectName: string;
  heroBenefit: string;
  audienceLabel: string;
  hookLine: string;
  materialCount: number;
  heroImageSrc?: string;
  textureImageSrc?: string;
  handheldImageSrc?: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function compactLabel(value: string, fallback: string, maxLength = 16) {
  const firstPhrase =
    value
      .trim()
      .split(/[，。；、,.;:：]/)
      .map((part) => part.trim())
      .find(Boolean) ?? fallback;

  return firstPhrase.length > maxLength ? firstPhrase.slice(0, maxLength) : firstPhrase;
}

export function buildProductIntroHyperframeHtml(input: ProductIntroHyperframeInput) {
  const projectName = compactLabel(input.projectName, "夏日防晒", 18);
  const heroBenefit = compactLabel(input.heroBenefit, "清爽不闷", 14);
  const audienceLabel = compactLabel(input.audienceLabel, "通勤女生", 12);
  const hookLine = compactLabel(input.hookLine, "一支防晒搞定夏天", 18);
  const materialCount = Math.max(input.materialCount, 3);
  const heroImageSrc = escapeHtml(input.heroImageSrc ?? "/generated/product-material-spf-hero-ai.png");
  const textureImageSrc = escapeHtml(input.textureImageSrc ?? "/generated/product-material-texture-detail-ai.png");
  const handheldImageSrc = escapeHtml(input.handheldImageSrc ?? "/generated/product-material-handheld-shot-ai.png");
  const durationSeconds = 18;
  const timelinePayload = JSON.stringify({
    paused: true,
    kind: "product-intro-hyperframe-v2",
    scenes: [
      { id: "scene-upload", start: 0, duration: 4.5, transition: "hero-swipe" },
      { id: "scene-understand", start: 4.5, duration: 4.5, transition: "scan-wipe" },
      { id: "scene-pack", start: 9, duration: 4.5, transition: "phone-pop" },
      { id: "scene-distribute", start: 13.5, duration: 4.5, transition: "receipt-glow" },
    ],
  });

  return `
    <div
      data-composition-id="product-intro-hyperframe"
      data-preview-style="product-intro-hyperframe-v1"
      data-motion-cut="product-led-v2"
      data-start="0"
      data-duration="${durationSeconds}"
      data-track-index="0"
      data-width="1600"
      data-height="900"
    >
      <div class="intro-stage">
        <div class="ambient ambient-one"></div>
        <div class="ambient ambient-two"></div>
        <div class="paper-grain"></div>

        <section class="intro-scene scene-upload">
          <div class="scene-copy">
            <span class="eyebrow">01 产品资料</span>
            <h2>先看到真实产品</h2>
            <p>图片、详情页、用户反馈一起进入素材工坊。</p>
          </div>
          <div class="visual-board">
            <figure class="hero-product-shot">
              <img src="${heroImageSrc}" alt="${escapeHtml(projectName)} 产品主图" />
              <figcaption>${escapeHtml(projectName)}</figcaption>
            </figure>
            <div class="product-photo-strip">
              <img src="${textureImageSrc}" alt="质地细节" />
              <img src="${handheldImageSrc}" alt="手持使用图" />
            </div>
            <span class="floating-proof proof-one">${escapeHtml(heroBenefit)}</span>
            <span class="floating-proof proof-two">${escapeHtml(audienceLabel)}</span>
          </div>
        </section>

        <section class="intro-scene scene-understand">
          <div class="phone-story-preview">
            <div class="phone-top">
              <span></span>
              <strong>好物研究所</strong>
              <button>关注</button>
            </div>
            <div class="phone-cover">
              <img src="${heroImageSrc}" alt="小红书图文封面" />
              <div class="cover-copy">
                <span>夏天也想清爽</span>
                <strong>${escapeHtml(heroBenefit)}</strong>
              </div>
            </div>
            <div class="phone-body">
              <strong>${escapeHtml(projectName)}用下来，最明显的是${escapeHtml(heroBenefit)}</strong>
              <p>通勤、补涂、妆前都能自然带进去。</p>
            </div>
          </div>
          <div class="scene-copy side-copy">
            <span class="eyebrow">02 读懂重点</span>
            <h2>卖点变成用户能懂的话</h2>
            <p>保留证据，去掉空话，只留下能放进内容里的表达。</p>
          </div>
        </section>

        <section class="intro-scene scene-pack">
          <div class="scene-copy">
            <span class="eyebrow">03 素材包</span>
            <h2>图文和视频一起生成</h2>
            <p>每个平台拿到适合自己的封面、开头和承接内容。</p>
          </div>
          <div class="pack-showcase">
            <article class="platform-tile platform-tile-xhs">
              <span>小红书图文</span>
              <strong>${escapeHtml(heroBenefit)}日常实测</strong>
              <img src="${handheldImageSrc}" alt="小红书素材预览" />
            </article>
            <article class="video-storyboard-preview platform-tile platform-tile-douyin">
              <span>抖音短视频</span>
              <strong>${escapeHtml(hookLine)}</strong>
              <div class="video-frame">
                <img src="${heroImageSrc}" alt="抖音视频封面" />
                <i>▶</i>
                <b>00:18</b>
              </div>
            </article>
            <article class="platform-tile compare-card">
              <span>对比内容</span>
              <strong>清爽感 vs 厚重感</strong>
            </article>
            <article class="platform-tile faq-card">
              <span>FAQ 承接</span>
              <strong>补涂、妆前、敏感肌</strong>
            </article>
          </div>
        </section>

        <section class="intro-scene scene-distribute">
          <div class="publish-handoff-preview">
            <span class="ready-dot"></span>
            <h2>${materialCount} 个素材已准备</h2>
            <div class="handoff-list">
              <span>复制图文素材</span>
              <span>打开小红书发布页</span>
              <span>记录发布结果</span>
            </div>
          </div>
          <div class="scene-copy side-copy">
            <span class="eyebrow">04 分发</span>
            <h2>确认后就能发布</h2>
            <p>发布结果会回到工作台，帮助下一轮内容更准。</p>
          </div>
        </section>

        <footer class="playback-rail">
          <button class="replay-control" type="button" aria-label="重播介绍动效">↻ 重播</button>
          <div class="scene-progress" aria-hidden="true">
            <span></span>
          </div>
          <strong>资料</strong>
          <strong>图文</strong>
          <strong>视频</strong>
          <strong>分发</strong>
        </footer>
      </div>

      <style>
        [data-composition-id="product-intro-hyperframe"] {
          --intro-scale: 1;
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          border-radius: 26px;
          background: #fff8ed;
          color: #15110d;
          font-family: "Space Grotesk", "Noto Sans SC", "Microsoft YaHei UI", sans-serif;
          box-shadow: 0 26px 60px rgba(177, 77, 28, 0.14);
        }

        [data-composition-id="product-intro-hyperframe"] * {
          box-sizing: border-box;
        }

        [data-composition-id="product-intro-hyperframe"] .intro-stage {
          position: relative;
          width: 1600px;
          height: 900px;
          overflow: hidden;
          transform: scale(var(--intro-scale));
          transform-origin: top left;
          background:
            radial-gradient(circle at 13% 17%, rgba(255, 100, 51, 0.22), rgba(255, 100, 51, 0) 31%),
            radial-gradient(circle at 84% 18%, rgba(31, 138, 112, 0.18), rgba(31, 138, 112, 0) 30%),
            linear-gradient(132deg, #fffaf2 0%, #fff2e5 48%, #f2eadf 100%);
        }

        [data-composition-id="product-intro-hyperframe"] .ambient {
          position: absolute;
          border-radius: 999px;
          filter: blur(6px);
          opacity: 0.82;
          animation: ambient-drift 18s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .ambient-one {
          left: -90px;
          top: 112px;
          width: 260px;
          height: 260px;
          background: rgba(255, 100, 51, 0.17);
        }

        [data-composition-id="product-intro-hyperframe"] .ambient-two {
          right: -70px;
          bottom: 84px;
          width: 320px;
          height: 320px;
          background: rgba(31, 138, 112, 0.16);
          animation-delay: -7s;
        }

        [data-composition-id="product-intro-hyperframe"] .paper-grain {
          position: absolute;
          inset: 0;
          opacity: 0.2;
          background-image:
            linear-gradient(rgba(21, 17, 13, 0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(21, 17, 13, 0.045) 1px, transparent 1px);
          background-size: 34px 34px;
        }

        [data-composition-id="product-intro-hyperframe"] .intro-scene {
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
          gap: 44px;
          align-items: center;
          padding: 76px 92px 126px;
          opacity: 0;
          transform: translateX(70px) scale(0.985);
          filter: blur(10px);
          animation-duration: 18s;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-upload {
          animation-name: scene-upload-cycle;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-understand {
          animation-name: scene-understand-cycle;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-pack {
          animation-name: scene-pack-cycle;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-distribute {
          animation-name: scene-distribute-cycle;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-copy {
          max-width: 520px;
          z-index: 2;
        }

        [data-composition-id="product-intro-hyperframe"] .side-copy {
          justify-self: end;
        }

        [data-composition-id="product-intro-hyperframe"] .eyebrow {
          display: inline-flex;
          border-radius: 14px;
          background: #15110d;
          color: #fff8ef;
          padding: 12px 16px;
          font-size: 21px;
          font-weight: 900;
          letter-spacing: 0.02em;
        }

        [data-composition-id="product-intro-hyperframe"] h2 {
          margin: 20px 0 0;
          font-size: 66px;
          font-weight: 950;
          letter-spacing: -0.07em;
          line-height: 0.98;
        }

        [data-composition-id="product-intro-hyperframe"] p {
          margin: 18px 0 0;
          max-width: 460px;
          color: rgba(21, 17, 13, 0.68);
          font-size: 27px;
          line-height: 1.38;
        }

        [data-composition-id="product-intro-hyperframe"] img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        [data-composition-id="product-intro-hyperframe"] .visual-board {
          position: relative;
          min-height: 560px;
        }

        [data-composition-id="product-intro-hyperframe"] .hero-product-shot {
          position: absolute;
          inset: 0 88px 0 0;
          overflow: hidden;
          border: 1px solid rgba(151, 104, 68, 0.2);
          border-radius: 42px;
          background: #fff;
          box-shadow: 0 32px 70px rgba(143, 73, 30, 0.18);
          transform: rotate(-2deg);
          animation: hero-shot-float 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .hero-product-shot::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.26) 100%);
        }

        [data-composition-id="product-intro-hyperframe"] .hero-product-shot figcaption {
          position: absolute;
          left: 34px;
          bottom: 28px;
          z-index: 2;
          max-width: 380px;
          color: #fffaf3;
          font-size: 34px;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        [data-composition-id="product-intro-hyperframe"] .product-photo-strip {
          position: absolute;
          right: 0;
          top: 84px;
          z-index: 3;
          display: grid;
          gap: 18px;
          width: 190px;
        }

        [data-composition-id="product-intro-hyperframe"] .product-photo-strip img {
          height: 164px;
          border: 10px solid rgba(255, 250, 242, 0.95);
          border-radius: 26px;
          box-shadow: 0 18px 44px rgba(75, 46, 27, 0.18);
          animation: strip-card-pop 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .product-photo-strip img:nth-child(2) {
          animation-delay: 0.22s;
        }

        [data-composition-id="product-intro-hyperframe"] .floating-proof {
          position: absolute;
          z-index: 4;
          border-radius: 999px;
          background: #ff6433;
          color: #fffaf4;
          padding: 14px 20px;
          font-size: 23px;
          font-weight: 950;
          box-shadow: 0 16px 34px rgba(255, 100, 51, 0.24);
          animation: proof-bounce 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .proof-one {
          left: -18px;
          top: 42px;
        }

        [data-composition-id="product-intro-hyperframe"] .proof-two {
          right: 48px;
          bottom: 54px;
          background: #1f8a70;
          animation-delay: 0.34s;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-story-preview {
          overflow: hidden;
          width: 430px;
          min-height: 650px;
          justify-self: center;
          border: 14px solid #171411;
          border-radius: 54px;
          background: #fffdf8;
          box-shadow: 0 34px 80px rgba(41, 29, 20, 0.22);
          animation: phone-sway 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-top {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 22px 22px 16px;
          font-size: 17px;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-top span {
          width: 42px;
          height: 42px;
          border-radius: 999px;
          background: linear-gradient(135deg, #f6d7bd, #8f5a37);
        }

        [data-composition-id="product-intro-hyperframe"] .phone-top strong {
          flex: 1;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-top button {
          border: 0;
          border-radius: 999px;
          background: #ff4f66;
          color: #fff;
          padding: 8px 16px;
          font-weight: 900;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-cover {
          position: relative;
          height: 360px;
          overflow: hidden;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-cover::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(255, 248, 236, 0.86) 0%, rgba(255, 248, 236, 0.52) 38%, rgba(255, 248, 236, 0) 78%);
        }

        [data-composition-id="product-intro-hyperframe"] .cover-copy {
          position: absolute;
          left: 28px;
          top: 30px;
          z-index: 2;
          max-width: 260px;
        }

        [data-composition-id="product-intro-hyperframe"] .cover-copy span {
          display: inline-flex;
          border-radius: 999px;
          background: #1f8a70;
          color: #fff;
          padding: 8px 12px;
          font-size: 18px;
          font-weight: 950;
        }

        [data-composition-id="product-intro-hyperframe"] .cover-copy strong {
          display: block;
          margin-top: 14px;
          color: #15110d;
          font-size: 52px;
          font-weight: 950;
          letter-spacing: -0.08em;
          line-height: 0.98;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-body {
          padding: 24px 26px 34px;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-body strong {
          font-size: 24px;
          line-height: 1.28;
        }

        [data-composition-id="product-intro-hyperframe"] .phone-body p {
          margin-top: 12px;
          font-size: 19px;
          line-height: 1.45;
        }

        [data-composition-id="product-intro-hyperframe"] .pack-showcase {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
          gap: 20px;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile {
          position: relative;
          overflow: hidden;
          min-height: 218px;
          border: 1px solid rgba(151, 104, 68, 0.18);
          border-radius: 34px;
          background: rgba(255, 255, 255, 0.78);
          box-shadow: 0 24px 54px rgba(143, 73, 30, 0.14);
          padding: 28px;
          animation: tile-pop 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile span {
          position: relative;
          z-index: 2;
          color: #ff6433;
          font-size: 20px;
          font-weight: 950;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile strong {
          position: relative;
          z-index: 2;
          display: block;
          margin-top: 12px;
          max-width: 260px;
          font-size: 35px;
          letter-spacing: -0.05em;
          line-height: 1.08;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile img {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 54%;
          height: 72%;
          border-radius: 26px 0 0 0;
          opacity: 0.92;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile-douyin {
          grid-row: span 2;
          min-height: 456px;
          background: linear-gradient(150deg, #111411 0%, #173c36 58%, #ff7446 100%);
          color: #fffaf2;
          animation-delay: 0.16s;
        }

        [data-composition-id="product-intro-hyperframe"] .platform-tile-douyin span {
          color: #ffb28d;
        }

        [data-composition-id="product-intro-hyperframe"] .video-frame {
          position: absolute;
          left: 42px;
          right: 42px;
          bottom: 34px;
          height: 230px;
          overflow: hidden;
          border: 10px solid rgba(255, 250, 242, 0.9);
          border-radius: 34px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.24);
        }

        [data-composition-id="product-intro-hyperframe"] .video-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        [data-composition-id="product-intro-hyperframe"] .video-frame i {
          position: absolute;
          left: 50%;
          top: 50%;
          display: inline-flex;
          width: 74px;
          height: 74px;
          align-items: center;
          justify-content: center;
          transform: translate(-50%, -50%);
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.46);
          color: #fff;
          font-style: normal;
          font-size: 30px;
          animation: play-pulse 1.6s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .video-frame b {
          position: absolute;
          right: 14px;
          bottom: 12px;
          border-radius: 10px;
          background: rgba(0, 0, 0, 0.56);
          color: #fff;
          padding: 6px 10px;
          font-size: 18px;
        }

        [data-composition-id="product-intro-hyperframe"] .compare-card {
          background: linear-gradient(135deg, #fffdf8, #f1e2d2);
          animation-delay: 0.28s;
        }

        [data-composition-id="product-intro-hyperframe"] .faq-card {
          background: linear-gradient(135deg, #eaf8f2, #fff9ee);
          animation-delay: 0.4s;
        }

        [data-composition-id="product-intro-hyperframe"] .publish-handoff-preview {
          position: relative;
          min-height: 520px;
          border: 1px solid rgba(151, 104, 68, 0.18);
          border-radius: 40px;
          background: rgba(255, 255, 255, 0.78);
          box-shadow: 0 30px 64px rgba(143, 73, 30, 0.14);
          padding: 52px;
          animation: receipt-rise 4.5s ease-in-out infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .ready-dot {
          display: inline-flex;
          width: 76px;
          height: 76px;
          border-radius: 999px;
          background: #1f8a70;
          box-shadow: 0 0 0 18px rgba(31, 138, 112, 0.12);
        }

        [data-composition-id="product-intro-hyperframe"] .publish-handoff-preview h2 {
          max-width: 500px;
          font-size: 70px;
        }

        [data-composition-id="product-intro-hyperframe"] .handoff-list {
          display: grid;
          gap: 16px;
          margin-top: 40px;
        }

        [data-composition-id="product-intro-hyperframe"] .handoff-list span {
          min-height: 68px;
          display: flex;
          align-items: center;
          border-radius: 20px;
          background: #15110d;
          color: #fff8ef;
          padding: 0 24px;
          font-size: 24px;
          font-weight: 950;
        }

        [data-composition-id="product-intro-hyperframe"] .playback-rail {
          position: absolute;
          left: 92px;
          right: 92px;
          bottom: 44px;
          z-index: 20;
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) repeat(4, auto);
          align-items: center;
          gap: 18px;
          border: 1px solid rgba(151, 104, 68, 0.16);
          border-radius: 999px;
          background: rgba(255, 250, 242, 0.78);
          padding: 12px 16px;
          backdrop-filter: blur(14px);
        }

        [data-composition-id="product-intro-hyperframe"] .replay-control {
          border: 0;
          border-radius: 999px;
          background: #ff6433;
          color: #fffaf4;
          padding: 13px 18px;
          font-size: 18px;
          font-weight: 950;
        }

        [data-composition-id="product-intro-hyperframe"] .scene-progress {
          overflow: hidden;
          height: 10px;
          border-radius: 999px;
          background: rgba(21, 17, 13, 0.12);
        }

        [data-composition-id="product-intro-hyperframe"] .scene-progress span {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #ff6433, #1f8a70);
          transform-origin: left;
          animation: progress-fill 18s linear infinite both;
        }

        [data-composition-id="product-intro-hyperframe"] .playback-rail strong {
          color: rgba(21, 17, 13, 0.62);
          font-size: 18px;
        }

        @keyframes scene-upload-cycle {
          0%, 24% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
          27%, 100% { opacity: 0; transform: translateX(-80px) scale(0.985); filter: blur(10px); }
        }

        @keyframes scene-understand-cycle {
          0%, 23% { opacity: 0; transform: translateX(80px) scale(0.985); filter: blur(10px); }
          26%, 49% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
          52%, 100% { opacity: 0; transform: translateX(-80px) scale(0.985); filter: blur(10px); }
        }

        @keyframes scene-pack-cycle {
          0%, 48% { opacity: 0; transform: translateX(80px) scale(0.985); filter: blur(10px); }
          51%, 74% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
          77%, 100% { opacity: 0; transform: translateX(-80px) scale(0.985); filter: blur(10px); }
        }

        @keyframes scene-distribute-cycle {
          0%, 73% { opacity: 0; transform: translateX(80px) scale(0.985); filter: blur(10px); }
          76%, 96% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
          100% { opacity: 0; transform: translateX(0) scale(0.98); filter: blur(8px); }
        }

        @keyframes ambient-drift {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(34px, -22px, 0) scale(1.08); }
        }

        @keyframes hero-shot-float {
          0%, 100% { transform: rotate(-2deg) translate3d(0, 0, 0); }
          50% { transform: rotate(-1deg) translate3d(10px, -16px, 0); }
        }

        @keyframes strip-card-pop {
          0%, 100% { transform: translateX(0) rotate(2deg); }
          50% { transform: translateX(-10px) rotate(-1deg); }
        }

        @keyframes proof-bounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-12px) scale(1.03); }
        }

        @keyframes phone-sway {
          0%, 100% { transform: rotate(-1.6deg) translateY(0); }
          50% { transform: rotate(1.2deg) translateY(-12px); }
        }

        @keyframes tile-pop {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-12px) scale(1.018); }
        }

        @keyframes play-pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.86; }
          50% { transform: translate(-50%, -50%) scale(1.12); opacity: 1; }
        }

        @keyframes receipt-rise {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        @keyframes progress-fill {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          [data-composition-id="product-intro-hyperframe"] * {
            animation-duration: 0.001ms !important;
            animation-iteration-count: 1 !important;
          }

          [data-composition-id="product-intro-hyperframe"] .scene-upload {
            opacity: 1;
            transform: none;
            filter: none;
          }
        }
      </style>

      <script>
        window.__timelines = window.__timelines || {};
        window.__timelines["product-intro-hyperframe"] = ${timelinePayload};

        (() => {
          const root = document.querySelector('[data-composition-id="product-intro-hyperframe"]');
          if (!root) return;

          const syncScale = () => {
            const width = root.getBoundingClientRect().width || 1600;
            root.style.setProperty("--intro-scale", String(width / 1600));
          };

          syncScale();
          new ResizeObserver(syncScale).observe(root);
        })();
      </script>
    </div>
  `;
}
