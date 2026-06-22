import Image from "next/image";
import Link from "next/link";
import { ContactActionButtons } from "./contact-action-buttons";

const assetBase = "/generated/first-customer-sales-pack";

/*
CONTRACT_ONLY_BOUNDARY
固定交付物：First Customer Sales Pack
product materials -> truth model -> launch distribution pack
只使用公开网页
不接入 CRM
不读私人邮箱
不做自动群发
不伪造客户名单
核心结果包括谁更可能回复、为什么值得聊、第一句话怎么开口、验证后怎么扩大。
*/

const salesPagePricing = {
  freeDiagnostic: "免费诊断：拆 3 个优先客户方向",
  pilotLabel: "付费试点包",
  pilotPrice: "¥699 起",
  comparisonTitle: "免费诊断 vs 试点包",
  comparisonLine: "免费诊断只回答是否值得继续做；¥699 起试点包把先找谁、凭什么聊、第一句怎么说整理成可手动验证的材料。",
  pilotScope: "¥699 覆盖 1 个产品 / 3 类方向；更多产品或更多方向另估。",
  pilotScopeShort: "¥699 = 1 个产品 / 3 类客户方向 / 公开证据 / 开场短句 / 5 人手动动作",
  pilotHardDelivery: "材料齐后 48 小时内交付：3 类优先客户方向 + 公开证据 + 第一期开场话术 + 5 个手动验证动作。",
  pilotNote: "适合已经有产品页、想验证第一批中国客户方向的 B2B/SaaS/工具型创业团队。",
  deliverableLine: "试点包交付 5 件套：3 类优先客户方向、公开依据、值得聊的理由、第一句开场、证据缺口与下一步验证动作。",
  freeTurnaround: "免费诊断通常 24h 内给初判",
  contactHint: "发一个公开链接即可，24h 内给是否值得做试点的初判",
  deliverables: [
    "3 类优先客户方向",
    "公开依据",
    "值得聊的理由",
    "第一句开场",
    "证据缺口与下一步验证动作",
  ],
};

const trustMethodItems = [
  "只看公开网页",
  "证据可追溯",
  "证据不足会标记",
  "不卖客户名单",
  "不自动私信/发帖",
  salesPagePricing.freeTurnaround,
];

const proofColumns = [
  ["别再盲发内容", "先看到哪类人更可能回复你"],
  ["别再猜卖点", "知道对方为什么会在意"],
  ["别再写长模板", "拿到一句能手动发的开场"],
];

const customerProblemCards = [
  ["不知道先找谁", "产品页有了，但第一批到底先找哪类人，心里没底。", "交付：3 类优先客户方向"],
  ["说不清为什么值得聊", "卖点写了很多，但对方为什么现在要回你，还不够清楚。", "交付：公开依据 + 值得聊理由"],
  ["第一句话不像真人", "开场白太长、太像群发，发出去后很难判断问题在哪。", "交付：可手动发送的第一句"],
];

const buyerFitCards = [
  ["适合", "已经有产品页", "官网、发布页或 GitHub 能看出产品是什么。"],
  ["适合", "想找第一批客户", "现在最卡的是先找哪 3 类人验证。"],
  ["适合", "愿意手动发 5 句", "先看真实回复，再决定是否扩大。"],
  ["不适合", "想买名单或代发", "这不是名单、CRM、私域账号或代发工具。"],
];

const samplePackRows = [
  {
    label: "客户方向 #1",
    value: "团队知识库 AI 工作台",
    detail: "开发者工具类产品，已上线但第一批团队用户路径不清晰。",
  },
  {
    label: "公开依据",
    value: "官网 / GitHub / 产品发布帖",
    detail: "只引用公开页面能看到的产品状态、功能和启动信号。",
  },
  {
    label: "为什么值得聊",
    value: "已有产品证明，缺第一轮销售路径",
    detail: "对方可能关心谁会回复、第一句话怎么说、验证后如何扩大。",
  },
  {
    label: "第一句开场",
    value: "我看你们产品已经上线，想先帮你拆 3 类更容易回复的用户方向，可以吗？",
    detail: "短句，适合真人手动发，不是群发模板。",
  },
  {
    label: "证据缺口",
    value: "还需确认是否已有付费线索和重点渠道",
    detail: "下一步手动验证动作：先手动发 5 句，看谁真的回，再决定是否扩大到 20 个。",
  },
];

const samplePackMeta = [
  ["公开来源", "官网 / GitHub / 发布帖"],
  ["证据等级：中", "公开信息足够做小样本验证"],
  ["判断状态：可先小样本验证", "不是确认购买意向"],
  ["缺口：未确认付费线索", "需要手动发出后看真实回复"],
  ["建议手动验证 5 人", "先看谁回，再决定是否扩大"],
];

const validationFlow = [
  ["发产品页", "加微信后发公开产品页、官网或产品介绍链接。"],
  ["确认边界", "先确认是否只做公开信息，以及是否值得进入试点包。"],
  ["48h 交付", "材料齐后交付方向、公开证据、开场话术和验证动作。"],
  ["手动验证", "你先发 5 句，看谁真的回，再决定是否扩大。"],
];

const validationContractLabels = ["发产品页", "确认边界", "48h 交付", "手动验证第一轮"];

const beforeAfterCards = [
  ["先凭感觉发", "先写很多内容和开场白，试完才发现没人回，也不知道问题出在找错人还是说错话。"],
  ["先找更准的人", "先把公开页面和你提供的材料整理成可追溯判断，再给出可手动验证的首批客户方向包。"],
];

const faqItems = [
  ["需要提供什么？", "一个公开产品页、官网、发布页、GitHub、飞书文档或你愿意提供的产品材料即可。"],
  ["多久交付？", "免费诊断先给是否值得做和 3 类方向判断；付费试点在材料齐后 1-2 个工作日内确认交付节奏。"],
  ["是否保证回复？", "不保证回复，也不会伪造意向。我们帮你提高第一轮验证的清晰度，但真实回复要看目标对象。"],
  ["是否自动发送？", "不会。我们只帮你准备可手动验证的材料，发送、记录和扩大都由你控制。"],
  ["数据来源是什么？", "只使用公开网页和你提供的材料；没有公开依据的判断会标记信息不足。"],
  ["适合什么客户？", "适合中国 B2B、SaaS、AI 工具、开发者工具和效率工具团队做第一批客户销售验证。"],
];

const contactChannels = [
  ["添加微信", "kaidi92", "更适合先发产品页和试点需求"],
  ["发邮件", "yangkaidi@qfgc.cn", "更适合发送完整材料和公开链接"],
];

const finalCtaSteps = [
  ["发来", "公开产品页", "官网、发布页、GitHub 或产品介绍都可以"],
  ["先拿", "免费诊断", "24h 内先判断 3 个方向是否值得做"],
  ["再定", "¥699 起试点包", "确认范围后再做完整首客方向包"],
];

const priceClarityRows = [
  ["免费诊断", "回答：这个产品是否值得继续做第一轮客户方向验证。"],
  ["¥699 起试点包", "回答：先找哪 3 类人、为什么值得聊、第一句话怎么说。"],
  ["你拿到什么", "方向包、公开依据、开场短句、证据缺口和下一步手动验证动作。"],
  ["不包含什么", "不保证回复、不代发消息、不卖名单、不接 CRM/私域账号。"],
  ["适用范围", salesPagePricing.pilotScope],
];

const pricingOutcomeRows = [
  ["先找谁", "3 类优先客户方向 + 推荐顺序"],
  ["凭什么聊", "公开依据 + 值得聊理由"],
  ["怎么验证", "第一句开场 + 5 人手动动作"],
];

const outcomePreviewSteps = [
  ["01", "客户方向", "3 类优先人群", "推荐先验证顺序"],
  ["02", "公开依据", "可追溯证据", "不足会直接标记"],
  ["03", "第一句", "短到能手动发", "不像群发模板"],
];

const pilotReceiptItems = ["1 个产品", "3 类客户方向", "公开证据", "第一期开场话术", "5 人手动动作"];

const storyPanels = [
  {
    number: "01",
    title: "把产品页发来",
    text: "不用先写长资料，公开页面就能作为起点。",
    visual: ["公开产品页", "产品证据", "启动信号"],
    image: `${assetBase}/process-strip.png`,
    alt: "产品页到客户方向的流程示意",
  },
  {
    number: "02",
    title: "看清购买理由",
    text: "公开信息、我们的判断和还缺什么会分开写。",
    visual: ["谁更可能回", "为什么值得聊", "证据缺口"],
    image: `${assetBase}/hero-workbench.png`,
    alt: "产品页分析结果示意",
  },
  {
    number: "03",
    title: "拿到第一句话",
    text: "不是长模板，而是可以直接手动发出的开场。",
    visual: ["第一句话", "手动验证 5 人", "再扩大 20 个"],
    image: `${assetBase}/deliverable-bundle.png`,
    alt: "可手动发送的第一句样张",
  },
];

const outputCards = [
  ["3 类优先人群", "先把更可能回复的人挑出来"],
  ["每类为什么值得聊", "公开依据 + 购买理由"],
  ["可以手动发的第一句话", "短到不用再改半天"],
  ["验证后怎么扩大", "先发 5 句，再决定下一轮"],
];

const sampleDemandSignals = [
  ["最想解决的事", "不用再凭感觉找人。"],
  ["最有价值的结果", "知道谁更可能回复，以及为什么。"],
  ["最安全的边界", "没有公开证据时，直接标记信息不足。"],
];

const sampleTargets = [
  ["AI 工具独立开发者", "产品已经上线，但还不知道先找哪类用户聊。", "优先验证"],
  ["早期 SaaS 创始人", "需要把产品说成客户愿意回应的一句话。", "次优先"],
];

const sampleFirstLines = [
  "你们产品页已经能说明价值，但首批更可能回复的人还没被单独拎出来。",
  "我先帮你拆 3 个更容易验证的客户方向，可以吗？",
];

const sampleNextSteps = [
  "手动发 5 句",
  "看谁真的回",
  "再扩大 20 个",
];

const sampleDetailCards = [
  ["公开证据", "官网定位、GitHub 活跃度、产品发布帖和已有功能证明会分开列出。"],
  ["为什么值得聊", "把对方可能在意的业务问题写成人能看懂的理由，不写泛泛卖点。"],
  ["第一期开场话术", "每类方向给 1 句短开场，适合真人手动发送，不做群发模板。"],
  ["5 个验证动作", "先发 5 句，记录谁回复、卡在哪里，再决定是否扩大到下一批。"],
];

const serviceAssuranceCards = [
  ["服务主体", "微信 kaidi92 对接；先确认产品页、公开来源和试点范围。"],
  ["交付时限", "材料齐后 48 小时内交付试点包；复杂产品先确认范围。"],
  ["不适合", "想买客户名单、自动群发、自动私信或保证回复的，不适合。"],
  ["证据不足", "公开证据不足会停在诊断建议，不会硬编客户方向。"],
];

const proofPills = [
  "只看公开页面",
  "不用绑定账号",
  "不读邮箱/私信",
  "不卖客户名单",
  "不自动发消息",
];

const heroVisualCards = [
  ["01", "先找谁", "3 类优先人群"],
  ["02", "凭什么聊", "公开依据"],
  ["03", "第一句", "能手动发送"],
  ["04", "证据缺口", "不足会标记"],
];

export const metadata = {
  title: "第一批客户方向包",
  description: "把公开产品页变成更可能回复的客户方向、购买理由和可手动发送的第一句话。",
};

export default function FirstCustomerSalesPackOfferPage() {
  return (
    <main className="visual-storyboard-page min-h-screen overflow-x-hidden">
      <style>{`
        .visual-storyboard-page {
          --ink: #101f28;
          --ink-soft: #65727a;
          --paper: #fff8ec;
          --paper-strong: #fffdf8;
          --line: rgba(16, 31, 40, 0.16);
          --orange: #d94716;
          --orange-soft: #ff7847;
          --sage: #1d7a5b;
          --gold: #f3c58f;
          --buyer-decision-layer: "outcome-scan-price-clarity";
          background:
            radial-gradient(circle at 78% 10%, rgba(217, 71, 22, 0.08), transparent 26rem),
            linear-gradient(180deg, #fffdf8 0%, #fffaf1 58%, #f7efe4 100%);
          color: var(--ink);
          font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", ui-sans-serif, system-ui, sans-serif;
        }

        .visual-storyboard-page * {
          box-sizing: border-box;
          min-width: 0;
        }

        .offer-shell {
          display: flex;
          flex-direction: column;
          width: min(1256px, calc(100vw - 40px));
          margin: 0 auto;
        }

        .offer-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: clamp(1.4rem, 2.2vw, 2.15rem) 0 0.7rem;
        }

        .offer-nav-links {
          display: flex;
          flex-wrap: wrap;
          gap: clamp(1rem, 3vw, 2rem);
          color: var(--ink-soft);
          font-size: 0.9rem;
          font-weight: 900;
        }

        .offer-nav-links a:hover {
          color: var(--orange);
        }

        .offer-hero {
          display: grid;
          grid-template-columns: minmax(0, 34rem) minmax(0, 44rem);
          gap: clamp(1.5rem, 3.2vw, 3rem);
          align-items: center;
          justify-content: start;
          min-height: 670px;
          padding: clamp(0.9rem, 1.8vw, 1.4rem) 0 clamp(2.2rem, 4vw, 3.4rem);
        }

        .offer-hero-compact {
          min-height: min(680px, calc(100vh - 4.5rem));
        }

        .offer-eyebrow {
          color: var(--orange);
          font-size: 0.95rem;
          font-weight: 950;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        .offer-hero-title {
          margin-top: 1.05rem;
          max-width: 48rem;
          font-size: clamp(3.4rem, 5.2vw, 5.65rem);
          font-weight: 950;
          letter-spacing: -0.085em;
          line-height: 1.02;
        }

        .offer-hero-title span {
          display: block;
        }

        .offer-hero-title span:nth-child(2) {
          color: var(--orange);
        }

        .offer-hero-copy {
          margin-top: 1.15rem;
          max-width: 31rem;
          color: var(--ink-soft);
          font-size: clamp(1rem, 1.28vw, 1.12rem);
          font-weight: 850;
          line-height: 1.48;
        }

        .offer-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
          margin-top: 0.25rem;
        }

        .contact-action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
        }

        .contact-action-buttons-sticky {
          display: none;
        }

        .sticky-contact-hint {
          display: none;
        }

        .offer-cta-primary,
        .offer-cta-secondary {
          display: inline-flex;
          min-height: 2.42rem;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 0 1.05rem;
          font-size: 0.98rem;
          font-weight: 950;
          transition:
            transform 180ms ease,
            box-shadow 180ms ease;
        }

        button.offer-cta-primary,
        button.offer-cta-secondary {
          border: 0;
          cursor: pointer;
          font-family: inherit;
        }

        .offer-cta-primary {
          background: var(--orange);
          color: #ffffff;
          box-shadow: 0 18px 42px rgba(217, 71, 22, 0.24);
        }

        .offer-cta-secondary {
          border: 1px solid var(--line);
          background: rgba(255, 255, 255, 0.52);
          color: var(--ink);
        }

        .offer-preview-link {
          display: none;
        }

        .offer-cta-primary:hover,
        .offer-cta-secondary:hover {
          transform: translateY(-2px);
        }

        .offer-hero-card {
          position: relative;
          isolation: isolate;
          align-self: start;
          min-height: clamp(34rem, 44vw, 38rem);
          overflow: visible;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
        }

        .offer-hero-card::before {
          content: "";
          position: absolute;
          inset: 4rem 1rem 1.8rem 0.5rem;
          border-radius: 999px;
          background:
            radial-gradient(circle at 52% 50%, rgba(29, 122, 91, 0.18), transparent 58%),
            radial-gradient(circle at 70% 42%, rgba(217, 71, 22, 0.16), transparent 62%);
          filter: blur(18px);
          z-index: 0;
        }

        .hero-flow-image {
          position: absolute;
          inset: 0;
          z-index: 1;
          width: 100%;
          border-radius: 0;
          box-shadow: none;
        }

        .hero-flow-board {
          display: block;
          background: transparent;
          padding: 0;
        }

        .hero-flow-board-title {
          color: var(--ink);
          font-size: clamp(1.5rem, 2.5vw, 2.2rem);
          font-weight: 950;
          letter-spacing: -0.06em;
          line-height: 1.1;
        }

        .hero-flow-board-subtitle {
          margin-top: 0.45rem;
          color: var(--ink-soft);
          font-size: 0.9rem;
          font-weight: 800;
        }

        .delivery-workbench {
          background: transparent;
        }

        .hero-pack-preview {
          overflow: visible;
        }

        .pack-hero-image {
          position: absolute;
          inset: -0.5rem -2.2rem auto auto;
          z-index: 1;
          width: min(124%, 56rem);
          height: auto;
          border-radius: 2rem;
          filter: drop-shadow(0 34px 76px rgba(16, 31, 40, 0.2));
        }

        .pack-preview-header {
          display: flex;
          align-items: start;
          justify-content: space-between;
          gap: 0.85rem;
          border-bottom: 1px solid rgba(16, 31, 40, 0.1);
          padding-bottom: 0.52rem;
        }

        .pack-floating-title {
          position: absolute;
          top: 1.35rem;
          left: 0.4rem;
          z-index: 2;
          width: min(24rem, 58%);
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.45rem;
          background: rgba(255, 253, 248, 0.78);
          padding: 0.92rem 1rem;
          box-shadow: 0 22px 60px rgba(16, 31, 40, 0.1);
          backdrop-filter: blur(18px);
        }

        .pack-preview-title {
          display: block;
          color: var(--ink);
          font-size: clamp(1.35rem, 2.1vw, 1.85rem);
          font-weight: 950;
          letter-spacing: -0.055em;
          line-height: 1.05;
        }

        .pack-preview-kicker {
          display: block;
          margin-bottom: 0.32rem;
          color: var(--orange);
          font-size: 0.68rem;
          font-weight: 950;
          letter-spacing: 0.14em;
        }

        .pack-preview-subtitle {
          display: block;
          margin-top: 0.28rem;
          color: var(--ink-soft);
          font-size: 0.78rem;
          font-weight: 850;
        }

        .pack-preview-file {
          border-radius: 0.75rem;
          background: var(--ink);
          color: #fff8ec;
          padding: 0.48rem 0.62rem;
          font-size: 0.68rem;
          font-weight: 950;
          white-space: nowrap;
        }

        .pack-floating-title .pack-preview-file {
          display: none;
        }

        .pack-preview-chips,
        .pack-preview-meta,
        .trust-method-bar,
        .hero-deliverable-list,
        .hero-boundary-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 0.42rem;
        }

        .hero-pack-preview .pack-preview-chips {
          position: absolute;
          left: 1rem;
          bottom: 7.4rem;
          z-index: 2;
          width: min(25rem, 56%);
        }

        .pack-preview-chip,
        .pack-preview-meta span,
        .hero-deliverable-list span,
        .hero-boundary-strip span,
        .trust-method-bar span {
          border: 1px solid rgba(16, 31, 40, 0.1);
          border-radius: 0.7rem;
          background: rgba(255, 255, 255, 0.64);
          color: var(--sage);
          padding: 0.42rem 0.55rem;
          font-size: 0.68rem;
          font-weight: 950;
        }

        .trust-method-bar {
          margin-top: 1.05rem;
        }

        .trust-method-bar strong,
        .hero-deliverable-list strong,
        .hero-boundary-strip strong {
          color: var(--ink);
          font-size: 0.78rem;
          font-weight: 950;
          line-height: 2.25;
        }

        .hero-deliverable-list {
          margin-top: 0.92rem;
          border: 1px solid rgba(16, 31, 40, 0.11);
          border-radius: 1.25rem;
          background: rgba(255, 255, 255, 0.68);
          padding: 0.62rem;
          box-shadow: 0 18px 48px rgba(16, 31, 40, 0.06);
        }

        .hero-deliverable-list strong {
          display: inline-flex;
          min-height: 2.05rem;
          align-items: center;
          border-radius: 999px;
          background: var(--ink);
          color: #fff8ec;
          padding: 0 0.82rem;
          line-height: 1;
        }

        .hero-deliverable-list span {
          min-height: 2.05rem;
          display: inline-flex;
          align-items: center;
        }

        .hero-boundary-strip {
          margin-top: 0.65rem;
          border-left: 3px solid var(--orange);
          background: rgba(255, 255, 255, 0.42);
          padding: 0.54rem 0.68rem;
        }

        .hero-boundary-strip p {
          width: 100%;
          margin: 0;
          color: var(--ink);
          font-size: 0.78rem;
          font-weight: 950;
          line-height: 1.45;
        }

        .pack-preview-meta {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.3rem;
        }

        .pack-floating-meta {
          position: absolute;
          right: 2.2rem;
          bottom: 1.3rem;
          z-index: 2;
          width: min(28rem, 64%);
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.4rem;
          background: rgba(255, 253, 248, 0.82);
          padding: 0.62rem;
          box-shadow: 0 20px 62px rgba(16, 31, 40, 0.11);
          backdrop-filter: blur(18px);
        }

        .pack-preview-meta span {
          display: grid;
          gap: 0.12rem;
          color: var(--ink);
          line-height: 1.28;
          padding: 0.32rem 0.4rem;
          font-size: 0.58rem;
        }

        .pack-preview-meta small {
          color: var(--ink-soft);
          font-size: 0.56rem;
          font-weight: 820;
        }

        .pack-preview-table {
          display: grid;
          gap: 0.24rem;
        }

        .hero-pack-preview .pack-contract-table {
          display: none;
        }

        .pack-preview-row {
          display: grid;
          grid-template-columns: 4.75rem minmax(0, 1fr);
          gap: 0.5rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 0.92rem;
          background: rgba(255, 255, 255, 0.68);
          padding: 0.34rem 0.5rem;
        }

        .pack-preview-row mark {
          background: transparent;
          color: var(--orange);
          font-size: 0.66rem;
          font-weight: 950;
          line-height: 1.45;
        }

        .pack-preview-row strong {
          display: block;
          color: var(--ink);
          font-size: 0.72rem;
          font-weight: 950;
          line-height: 1.35;
        }

        .pack-preview-row span {
          display: block;
          margin-top: 0.16rem;
          color: var(--ink-soft);
          font-size: 0.68rem;
          font-weight: 800;
          line-height: 1.35;
        }

        .hero-pack-preview .pack-preview-row span {
          display: none;
        }

        .mobile-pack-peek {
          display: none;
        }

        .workbench-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .workbench-badge {
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.5rem 0.75rem;
          font-size: 0.76rem;
          font-weight: 950;
          white-space: nowrap;
        }

        .workbench-deliverables {
          display: grid;
          gap: 0.62rem;
        }

        .workbench-row {
          display: grid;
          grid-template-columns: 2.3rem minmax(0, 1fr);
          gap: 0.78rem;
          align-items: start;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.25rem;
          background: rgba(255, 255, 255, 0.74);
          padding: 0.78rem;
          box-shadow: 0 14px 34px rgba(16, 31, 40, 0.05);
        }

        .workbench-row mark {
          display: inline-flex;
          width: 2.25rem;
          height: 2.25rem;
          align-items: center;
          justify-content: center;
          border-radius: 0.72rem;
          background: var(--ink);
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 950;
        }

        .workbench-row strong {
          display: block;
          color: var(--ink);
          font-size: 0.98rem;
          font-weight: 950;
          letter-spacing: -0.03em;
        }

        .workbench-row span {
          display: block;
          margin-top: 0.24rem;
          color: var(--ink-soft);
          font-size: 0.8rem;
          font-weight: 800;
          line-height: 1.45;
        }

        .hero-mini-pricing {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 0.75rem;
          align-items: center;
          border-radius: 1.2rem;
          background: var(--ink);
          color: #fff8ec;
          padding: 0.9rem 1rem;
        }

        .hero-mini-pricing span {
          color: rgba(255, 248, 236, 0.72);
          font-size: 0.78rem;
          font-weight: 900;
        }

        .hero-mini-pricing strong {
          color: #ffffff;
          font-size: 1.45rem;
          font-weight: 950;
        }

        .hero-flow-steps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(0.72rem, 1.4vw, 1rem);
          align-items: stretch;
        }

        .hero-step-wrap {
          position: relative;
          min-width: 0;
        }

        .hero-flow-arrow {
          position: absolute;
          top: 50%;
          right: -0.75rem;
          z-index: 2;
          color: var(--orange);
          font-size: 1.25rem;
          font-weight: 950;
          transform: translateY(-50%);
        }

        .hero-step-card {
          min-height: 12.8rem;
          border-radius: 1.5rem;
          background: #ffffff;
          padding: 1.1rem;
          box-shadow: 0 22px 54px rgba(16, 31, 40, 0.08);
        }

        .hero-step-number {
          display: inline-flex;
          width: 2.75rem;
          height: 2.75rem;
          align-items: center;
          justify-content: center;
          border-radius: 0.85rem;
          background: var(--orange);
          color: #ffffff;
          font-size: 0.95rem;
          font-weight: 950;
        }

        .hero-step-wrap:nth-child(2) .hero-step-number {
          background: var(--sage);
        }

        .hero-step-wrap:nth-child(3) .hero-step-number {
          background: var(--ink);
        }

        .hero-step-card strong {
          display: block;
          margin-top: 1.5rem;
          color: var(--ink);
          font-size: 1.25rem;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .hero-step-card span:last-child {
          display: block;
          margin-top: 1.2rem;
          color: var(--ink-soft);
          font-size: 0.78rem;
          font-weight: 850;
          line-height: 1.55;
        }

        .poster-image {
          height: auto;
          width: 100%;
          display: block;
        }

        .poster-main {
          position: absolute;
          right: 6%;
          bottom: 13%;
          z-index: 2;
          width: 68%;
          overflow: hidden;
          border-radius: 2rem;
          box-shadow: 0 24px 70px rgba(16, 31, 40, 0.22);
          transform: rotate(2deg);
          animation: poster-rise 720ms cubic-bezier(.2,.8,.2,1) both;
        }

        .poster-strip {
          position: absolute;
          left: 5%;
          top: 15%;
          z-index: 3;
          width: 54%;
          overflow: hidden;
          border-radius: 1.5rem;
          box-shadow: 0 20px 60px rgba(16, 31, 40, 0.2);
          transform: rotate(-7deg);
          animation: poster-float-a 5.8s ease-in-out infinite;
        }

        .poster-workbench {
          position: absolute;
          left: 13%;
          bottom: 29%;
          z-index: 1;
          width: 62%;
          overflow: hidden;
          border-radius: 1.8rem;
          opacity: 0.88;
          box-shadow: 0 24px 70px rgba(16, 31, 40, 0.12);
          transform: rotate(-1deg);
          animation: poster-float-b 6.4s ease-in-out infinite;
        }

        .poster-proofbar {
          position: absolute;
          right: 6%;
          bottom: 5%;
          left: 6%;
          z-index: 4;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.7rem;
          border-radius: 1.5rem;
          background: rgba(16, 31, 40, 0.92);
          padding: 0.82rem;
          color: #fff8ec;
          box-shadow: 0 18px 50px rgba(16, 31, 40, 0.22);
        }

        .poster-proofbar span {
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.1);
          padding: 0.78rem 0.7rem;
          text-align: center;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .design-proof-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2rem;
          background: rgba(255, 255, 255, 0.6);
          padding: 0.85rem;
          box-shadow: 0 18px 60px rgba(16, 31, 40, 0.06);
        }

        .design-proof-row article {
          display: grid;
          min-height: 7.2rem;
          align-content: center;
          border-right: 1px solid rgba(16, 31, 40, 0.12);
          padding: 0.8rem 1.25rem;
        }

        .design-proof-row article:last-child {
          border-right: 0;
        }

        .design-proof-row h2 {
          font-size: clamp(1.28rem, 1.8vw, 1.7rem);
          font-weight: 950;
          letter-spacing: -0.05em;
          line-height: 1.1;
        }

        .design-proof-row p {
          margin-top: 0.45rem;
          color: var(--ink-soft);
          font-size: 0.9rem;
          font-weight: 850;
          letter-spacing: -0.02em;
        }

        .customer-problem-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.95rem;
          margin: clamp(1.1rem, 2.4vw, 1.8rem) 0 clamp(1.4rem, 3vw, 2.4rem);
        }

        .customer-problem-card {
          position: relative;
          overflow: hidden;
          min-height: 13.2rem;
          border: 1px solid rgba(16, 31, 40, 0.09);
          border-radius: 1.65rem;
          background:
            radial-gradient(circle at 88% 16%, rgba(217, 71, 22, 0.13), transparent 8rem),
            rgba(255, 253, 248, 0.84);
          padding: 1.05rem;
          box-shadow: 0 20px 62px rgba(16, 31, 40, 0.07);
        }

        .customer-problem-card mark {
          display: inline-flex;
          border-radius: 999px;
          background: rgba(16, 31, 40, 0.06);
          color: var(--ink-soft);
          padding: 0.36rem 0.58rem;
          font-size: 0.68rem;
          font-weight: 950;
        }

        .customer-problem-card h3 {
          margin-top: 1.15rem;
          color: var(--ink);
          font-size: clamp(1.35rem, 2vw, 1.9rem);
          font-weight: 950;
          letter-spacing: -0.06em;
          line-height: 1.04;
        }

        .customer-problem-card p {
          margin-top: 0.75rem;
          color: var(--ink-soft);
          font-size: 0.92rem;
          font-weight: 820;
          line-height: 1.52;
          overflow-wrap: anywhere;
          word-break: break-all;
        }

        .customer-problem-card strong {
          position: absolute;
          right: 1rem;
          bottom: 1rem;
          left: 1rem;
          display: block;
          border-radius: 1rem;
          background: var(--ink);
          color: #fff8ec;
          padding: 0.72rem 0.82rem;
          font-size: 0.82rem;
          font-weight: 950;
          overflow-wrap: anywhere;
        }

        .design-option-note {
          border-radius: 999px;
          background: rgba(16, 31, 40, 0.05);
          color: var(--ink-soft);
          margin-bottom: clamp(3rem, 5vw, 4.5rem);
          padding: 0.82rem 1.6rem;
          font-size: 0.92rem;
          font-weight: 850;
          letter-spacing: 0.01em;
        }

        .section-heading {
          max-width: 42rem;
          font-size: clamp(2.4rem, 4.7vw, 5rem);
          font-weight: 950;
          letter-spacing: -0.075em;
          line-height: 1.04;
        }

        .section-kicker {
          margin-bottom: 0.95rem;
          color: var(--orange);
          font-size: 0.8rem;
          font-weight: 950;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .offer-story-panels {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2.35rem;
          background: rgba(255, 253, 248, 0.72);
          padding: 0;
          box-shadow: 0 28px 90px rgba(16, 31, 40, 0.08);
        }

        .story-panel {
          position: relative;
          overflow: hidden;
          min-height: 25rem;
          border: 0;
          border-right: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 0;
          background: rgba(255, 255, 255, 0.42);
          box-shadow: none;
          transition:
            transform 200ms ease,
            box-shadow 200ms ease;
        }

        .story-panel::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          background:
            radial-gradient(circle at 78% 16%, rgba(217, 71, 22, 0.18), transparent 11rem),
            linear-gradient(180deg, rgba(255, 253, 248, 0.72), rgba(255, 253, 248, 0.96));
        }

        .story-panel:last-child {
          border-right: 0;
        }

        .story-panel:hover {
          transform: none;
          box-shadow: inset 0 0 0 1px rgba(217, 71, 22, 0.12);
        }

        .story-panel-image {
          position: absolute;
          inset: 0;
          aspect-ratio: 1.5 / 1;
          height: 100%;
          width: 100%;
          object-fit: cover;
          object-position: center top;
          opacity: 0.09;
          filter: saturate(0.55) contrast(1.04) blur(0.2px);
          transform: scale(1.08);
        }

        .story-panel-visual {
          position: absolute;
          inset: 1.2rem 1.1rem 7rem;
          z-index: 2;
          display: grid;
          align-content: center;
          gap: 0.68rem;
        }

        .story-panel-visual span {
          display: flex;
          min-height: 4.15rem;
          align-items: center;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.18rem;
          background: rgba(255, 253, 248, 0.92);
          color: var(--ink);
          padding: 0.7rem 0.9rem;
          font-size: clamp(1.05rem, 1.35vw, 1.35rem);
          font-weight: 950;
          letter-spacing: -0.055em;
          box-shadow: 0 18px 48px rgba(16, 31, 40, 0.1);
          backdrop-filter: blur(12px);
        }

        .story-panel-visual span:nth-child(2) {
          margin-left: 10%;
          border-color: rgba(217, 71, 22, 0.16);
          color: var(--orange);
        }

        .story-panel-visual span:nth-child(3) {
          margin-left: 20%;
          border-color: rgba(29, 122, 91, 0.18);
          color: var(--sage);
        }

        .story-panel-body {
          position: absolute;
          inset: auto 1rem 1rem;
          z-index: 3;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.25rem;
          background: rgba(255, 253, 248, 0.82);
          padding: 0.85rem;
          box-shadow: 0 18px 45px rgba(16, 31, 40, 0.08);
          backdrop-filter: blur(14px);
        }

        .story-number {
          color: var(--orange);
          font-size: 0.78rem;
          font-weight: 950;
          letter-spacing: 0.14em;
        }

        .story-title {
          margin-top: 0.25rem;
          font-size: 1.18rem;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .story-text {
          display: none;
          margin-top: 0.55rem;
          color: var(--ink-soft);
          font-size: 0.92rem;
          font-weight: 800;
          line-height: 1.65;
        }

        .offer-output-studio {
          display: grid;
          grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
          gap: 0;
          align-items: stretch;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2.55rem;
          background: rgba(255, 253, 248, 0.74);
          box-shadow: 0 30px 95px rgba(16, 31, 40, 0.1);
          margin: clamp(1rem, 3vw, 2rem) 0 clamp(2.5rem, 5vw, 5rem);
        }

        .studio-copy,
        .studio-preview {
          overflow: hidden;
          border-radius: 0;
          box-shadow: none;
        }

        .studio-copy {
          display: flex;
          min-height: 34rem;
          flex-direction: column;
          justify-content: space-between;
          border-right: 1px solid rgba(16, 31, 40, 0.08);
          background:
            radial-gradient(circle at 15% 18%, rgba(217, 71, 22, 0.12), transparent 14rem),
            #f3eadf;
          color: var(--ink);
          padding: clamp(1.7rem, 3vw, 2.7rem);
        }

        .studio-copy > p {
          max-width: 25rem;
          color: var(--ink-soft);
          font-size: 1rem;
          font-weight: 800;
          line-height: 1.75;
        }

        .studio-copy .section-heading {
          color: var(--ink);
          font-size: clamp(2.75rem, 4.45vw, 4.5rem);
        }

        .studio-deliverable-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.72rem;
        }

        .studio-deliverable-list span {
          position: relative;
          display: block;
          min-height: 6.6rem;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.35rem;
          background:
            radial-gradient(circle at 88% 12%, rgba(217, 71, 22, 0.14), transparent 4.8rem),
            rgba(255, 253, 248, 0.62);
          color: var(--ink);
          padding: 2.55rem 1rem 0.9rem;
          font-size: 0.86rem;
          font-weight: 900;
          line-height: 1.38;
        }

        .studio-deliverable-list span::before {
          content: "交付";
          position: absolute;
          top: 0.78rem;
          left: 0.92rem;
          border-radius: 999px;
          background: var(--ink);
          color: #fff8ec;
          padding: 0.32rem 0.52rem;
          font-size: 0.62rem;
          font-weight: 950;
        }

        .studio-preview {
          position: relative;
          border: 0;
          background:
            radial-gradient(circle at 70% 20%, rgba(217, 71, 22, 0.12), transparent 20rem),
            rgba(255, 253, 248, 0.72);
          padding: clamp(1.2rem, 2.5vw, 2rem);
        }

        .example-hero-result {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(11rem, 0.36fr);
          gap: 1rem;
          align-items: stretch;
          min-height: 13rem;
          border-radius: 2rem;
          background:
            radial-gradient(circle at 85% 15%, rgba(217, 71, 22, 0.2), transparent 16rem),
            linear-gradient(135deg, #fff4e7, #fffdf8 58%, #eef3e7);
          padding: clamp(1.2rem, 2.3vw, 1.7rem);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.76);
        }

        .example-hero-result span {
          color: var(--orange);
          font-size: 0.78rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .example-hero-result h3 {
          margin-top: 0.9rem;
          max-width: 26rem;
          color: var(--ink);
          font-size: clamp(2rem, 4.2vw, 3.45rem);
          font-weight: 950;
          letter-spacing: -0.07em;
          line-height: 1.02;
        }

        .example-result-stack {
          display: grid;
          gap: 0.68rem;
          align-content: center;
        }

        .example-result-pill {
          border-radius: 1.05rem;
          background: rgba(255, 253, 248, 0.84);
          padding: 0.72rem 0.82rem;
          color: var(--ink);
          font-size: 0.82rem;
          font-weight: 920;
          box-shadow: 0 14px 34px rgba(16, 31, 40, 0.06);
        }

        .hero-value-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.62rem;
          margin-top: 1.05rem;
        }

        .hero-visual-card {
          position: relative;
          min-height: 6.15rem;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.09);
          border-radius: 1.25rem;
          background:
            radial-gradient(circle at 86% 14%, rgba(217, 71, 22, 0.15), transparent 4.2rem),
            rgba(255, 253, 248, 0.78);
          padding: 0.88rem;
          box-shadow: 0 18px 48px rgba(16, 31, 40, 0.06);
        }

        .hero-visual-card::after {
          content: "";
          position: absolute;
          right: 0.78rem;
          bottom: 0.76rem;
          width: 2.4rem;
          height: 0.32rem;
          border-radius: 999px;
          background: rgba(217, 71, 22, 0.24);
        }

        .hero-visual-card strong {
          display: block;
          color: var(--orange);
          font-size: clamp(1.65rem, 2.8vw, 2.35rem);
          font-weight: 950;
          letter-spacing: -0.08em;
          line-height: 0.9;
        }

        .hero-visual-card span {
          display: block;
          margin-top: 0.42rem;
          color: var(--ink);
          font-size: 0.78rem;
          font-weight: 950;
          line-height: 1.2;
        }

        .hero-visual-card small {
          display: block;
          margin-top: 0.24rem;
          color: var(--ink-soft);
          font-size: 0.66rem;
          font-weight: 820;
          line-height: 1.25;
        }

        .hero-offer-summary {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.72rem;
          margin-top: 1.05rem;
        }

        .hero-offer-summary span {
          display: block;
          color: var(--ink-soft);
          font-size: 0.78rem;
          font-weight: 900;
        }

        .hero-offer-summary strong {
          display: block;
          margin-top: 0.18rem;
          color: var(--ink);
          font-size: 1.08rem;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .hero-offer-summary small {
          display: block;
          margin-top: 0.36rem;
          color: var(--ink-soft);
          font-size: 0.68rem;
          font-weight: 820;
          line-height: 1.28;
        }

        .contact-next-hint {
          display: none;
        }

        .hero-deliverable-list > span:last-child {
          display: none;
        }

        .sales-section {
          padding: clamp(1.7rem, 4vw, 3.8rem) 0;
        }

        .validation-flow {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.6rem;
          margin-top: 1.2rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2.2rem;
          background:
            radial-gradient(circle at 85% 20%, rgba(217, 71, 22, 0.12), transparent 18rem),
            var(--ink);
          padding: 0.7rem;
          box-shadow: 0 28px 90px rgba(16, 31, 40, 0.14);
        }

        .validation-flow-card,
        .before-after-card,
        .sales-pilot-card,
        .faq-card,
        .contact-channel-card {
          border: 1px solid rgba(16, 31, 40, 0.09);
          border-radius: 1.6rem;
          background: rgba(255, 253, 248, 0.74);
          box-shadow: 0 22px 70px rgba(16, 31, 40, 0.07);
        }

        .validation-flow-card {
          position: relative;
          overflow: hidden;
          min-height: 10.5rem;
          border: 0;
          border-radius: 1.55rem;
          background: rgba(255, 253, 248, 0.92);
          padding: 1rem;
          box-shadow: none;
        }

        .validation-flow-card::after {
          content: "";
          position: absolute;
          right: 1rem;
          bottom: 1rem;
          width: 38%;
          height: 0.38rem;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(217, 71, 22, 0.16), rgba(29, 122, 91, 0.26));
        }

        .flow-index {
          display: inline-flex;
          width: 2.3rem;
          height: 2.3rem;
          align-items: center;
          justify-content: center;
          border-radius: 0.82rem;
          background: var(--ink);
          color: #fff8ec;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .validation-flow-card strong {
          display: block;
          margin-top: 0.9rem;
          color: var(--ink);
          font-size: 1.18rem;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .validation-flow-card p {
          margin-top: 0.55rem;
          color: var(--ink-soft);
          font-size: 0.74rem;
          font-weight: 820;
          line-height: 1.42;
          max-width: 16rem;
        }

        .before-after-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2rem;
          background: rgba(255, 253, 248, 0.72);
          box-shadow: 0 24px 80px rgba(16, 31, 40, 0.07);
          margin-top: 1.6rem;
        }

        .before-after-card {
          position: relative;
          overflow: hidden;
          min-height: 14rem;
          border: 0;
          border-radius: 0;
          box-shadow: none;
          padding: clamp(1.3rem, 2vw, 1.8rem);
        }

        .before-after-card:first-child {
          opacity: 0.58;
          filter: grayscale(0.25);
        }

        .before-after-card:first-child::after {
          content: "VS";
          position: absolute;
          right: -1.4rem;
          top: 50%;
          z-index: 2;
          display: inline-flex;
          width: 2.8rem;
          height: 2.8rem;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(217, 71, 22, 0.18);
          border-radius: 999px;
          background: #fffdf8;
          color: var(--orange);
          font-size: 0.78rem;
          font-weight: 950;
          transform: translateY(-50%);
          box-shadow: 0 12px 36px rgba(16, 31, 40, 0.12);
        }

        .comparison-label {
          display: inline-flex;
          border-radius: 999px;
          background: rgba(217, 71, 22, 0.1);
          color: var(--orange);
          padding: 0.46rem 0.68rem;
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.08em;
        }

        .before-after-card.after .comparison-label {
          background: rgba(29, 122, 91, 0.12);
          color: var(--sage);
        }

        .before-after-card strong {
          display: block;
          margin-top: 1.05rem;
          color: var(--ink);
          font-size: clamp(1.6rem, 3vw, 2.4rem);
          font-weight: 950;
          letter-spacing: -0.06em;
          line-height: 1.05;
        }

        .before-after-card p {
          margin-top: 0.95rem;
          color: var(--ink-soft);
          font-size: 0.78rem;
          font-weight: 820;
          line-height: 1.45;
          max-width: 28rem;
        }

        .comparison-meter {
          margin-top: 1rem;
          height: 0.48rem;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(16, 31, 40, 0.1);
        }

        .comparison-meter span {
          display: block;
          width: 34%;
          height: 100%;
          border-radius: inherit;
          background: rgba(217, 71, 22, 0.42);
        }

        .before-after-card.after .comparison-meter span {
          width: 86%;
          background: linear-gradient(90deg, var(--sage), rgba(29, 122, 91, 0.42));
        }

        .before-after-card.after {
          background:
            radial-gradient(circle at 88% 15%, rgba(29, 122, 91, 0.14), transparent 16rem),
            rgba(255, 253, 248, 0.88);
        }

        .sales-pilot-pricing {
          display: grid;
          grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
          gap: 0;
          align-items: stretch;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.1);
          border-radius: 2.35rem;
          background: rgba(255, 253, 248, 0.84);
          box-shadow: 0 30px 90px rgba(16, 31, 40, 0.09);
        }

        .pricing-context {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 1rem;
          align-items: end;
          border-bottom: 1px solid rgba(16, 31, 40, 0.1);
          background:
            radial-gradient(circle at 86% 12%, rgba(217, 71, 22, 0.12), transparent 18rem),
            rgba(255, 248, 236, 0.76);
          padding: clamp(1.25rem, 2.6vw, 2rem);
        }

        .pricing-context span {
          color: var(--orange);
          font-size: 0.78rem;
          font-weight: 950;
          letter-spacing: 0.14em;
        }

        .pricing-context h2 {
          margin-top: 0.45rem;
          color: var(--ink);
          font-size: clamp(2rem, 3.5vw, 3.3rem);
          font-weight: 950;
          letter-spacing: -0.07em;
          line-height: 1.02;
        }

        .pricing-context p {
          max-width: 38rem;
          margin-top: 0.72rem;
          color: var(--ink-soft);
          font-size: 0.96rem;
          font-weight: 850;
          line-height: 1.55;
        }

        .pricing-context > strong {
          display: inline-flex;
          min-width: 10.4rem;
          justify-content: center;
          border-radius: 999px;
          background: var(--orange);
          color: #ffffff;
          padding: 0.82rem 1rem;
          font-size: 0.92rem;
          font-weight: 950;
          box-shadow: 0 18px 48px rgba(217, 71, 22, 0.22);
        }

        .pricing-outcome-board {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.72rem;
          margin-top: 0.35rem;
        }

        .pricing-outcome-card {
          display: grid;
          grid-template-columns: minmax(0, 0.9fr) auto minmax(0, 1.1fr);
          min-height: 6.9rem;
          align-content: center;
          align-items: center;
          column-gap: 0.72rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.25rem;
          background:
            radial-gradient(circle at 90% 12%, rgba(217, 71, 22, 0.12), transparent 6rem),
            rgba(255, 253, 248, 0.82);
          padding: 0.92rem;
          box-shadow: 0 16px 42px rgba(16, 31, 40, 0.06);
        }

        .pricing-outcome-card span:first-child,
        .pricing-outcome-card strong {
          grid-column: 1;
        }

        .pricing-outcome-card i {
          grid-column: 2;
          grid-row: 1 / span 2;
          align-self: center;
        }

        .pricing-outcome-card span:nth-of-type(2),
        .pricing-outcome-card b {
          grid-column: 3;
        }

        .pricing-outcome-card span {
          color: rgba(16, 31, 40, 0.52);
          font-size: 0.64rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .pricing-outcome-card strong,
        .pricing-outcome-card b {
          color: var(--ink);
          font-size: 1rem;
          font-weight: 950;
          letter-spacing: -0.04em;
          line-height: 1.18;
        }

        .pricing-outcome-card i {
          width: fit-content;
          margin: 0.42rem 0;
          border-radius: 999px;
          background: rgba(217, 71, 22, 0.11);
          color: var(--orange);
          padding: 0.16rem 0.48rem;
          font-size: 0.78rem;
          font-style: normal;
          font-weight: 950;
        }

        .pricing-outcome-card b {
          color: var(--sage);
        }

        .sales-pilot-card {
          position: relative;
          overflow: hidden;
          border: 0;
          border-radius: 0;
          box-shadow: none;
          padding: clamp(1.4rem, 2.5vw, 2rem);
        }

        .sales-pilot-card::after {
          content: "";
          position: absolute;
          inset: auto 1.4rem 1.1rem;
          height: 1px;
          background: repeating-linear-gradient(
            90deg,
            rgba(16, 31, 40, 0.18) 0 0.5rem,
            transparent 0.5rem 0.9rem
          );
        }

        .sales-pilot-card.featured {
          background:
            radial-gradient(circle at 82% 12%, rgba(243, 197, 143, 0.26), transparent 16rem),
            var(--ink);
          color: #fff8ec;
        }

        .sales-pilot-card.featured::after {
          background: repeating-linear-gradient(
            90deg,
            rgba(255, 248, 236, 0.28) 0 0.5rem,
            transparent 0.5rem 0.9rem
          );
        }

        .price-label {
          color: var(--orange);
          font-size: 0.82rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .sales-pilot-card.featured .price-label {
          color: var(--gold);
        }

        .price-value {
          margin-top: 0.8rem;
          color: inherit;
          font-size: clamp(2.8rem, 5vw, 4.5rem);
          font-weight: 950;
          letter-spacing: -0.08em;
          line-height: 0.95;
        }

        .sales-pilot-card p {
          max-width: 35rem;
          margin-top: 0.82rem;
          color: var(--ink-soft);
          font-size: 0.82rem;
          font-weight: 820;
          line-height: 1.48;
        }

        .sales-pilot-card.featured p {
          color: rgba(255, 248, 236, 0.76);
        }

        .deliverable-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.58rem;
          margin-top: 1.3rem;
        }

        .deliverable-tags span {
          border-radius: 999px;
          background: rgba(217, 71, 22, 0.1);
          color: var(--orange);
          padding: 0.58rem 0.74rem;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .sales-pilot-card.featured .deliverable-tags span {
          background: rgba(255, 255, 255, 0.11);
          color: #fff8ec;
        }

        .price-clarity-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.52rem;
          margin-top: 1.15rem;
        }

        .price-clarity-grid article {
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.08);
          padding: 0.72rem;
        }

        .price-clarity-grid strong {
          display: block;
          color: var(--gold);
          font-size: 0.74rem;
          font-weight: 950;
          line-height: 1.2;
        }

        .price-clarity-grid span {
          display: block;
          margin-top: 0.35rem;
          color: rgba(255, 248, 236, 0.76);
          font-size: 0.72rem;
          font-weight: 820;
          line-height: 1.38;
        }

        .faq-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.9rem;
          margin-top: 1.6rem;
        }

        .faq-card {
          overflow: hidden;
          padding: 0;
        }

        .faq-card summary {
          display: flex;
          align-items: center;
          gap: 0.78rem;
          cursor: pointer;
          list-style: none;
          padding: 1rem 1.1rem;
        }

        .faq-card summary::-webkit-details-marker {
          display: none;
        }

        .faq-card summary span {
          display: inline-flex;
          width: 2rem;
          height: 2rem;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          border-radius: 0.72rem;
          background: var(--ink);
          color: #fff8ec;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .faq-card summary strong {
          color: var(--ink);
          font-size: 1rem;
          font-weight: 950;
          letter-spacing: -0.04em;
          line-height: 1.35;
        }

        .faq-card p {
          margin: 0;
          padding: 0 1.1rem 1rem 3.88rem;
          color: var(--ink-soft);
          font-size: 0.86rem;
          font-weight: 800;
          line-height: 1.55;
        }

        .service-assurance-section {
          border: 1px solid rgba(16, 31, 40, 0.09);
          border-radius: 2rem;
          background:
            radial-gradient(circle at 100% 0%, rgba(29, 122, 91, 0.1), transparent 18rem),
            rgba(255, 253, 248, 0.72);
          padding: clamp(1.35rem, 3.4vw, 2.4rem);
          box-shadow: 0 24px 80px rgba(16, 31, 40, 0.06);
        }

        .service-assurance-section .section-heading {
          max-width: 46rem;
        }

        .service-assurance-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.78rem;
          margin-top: 1.1rem;
        }

        .service-assurance-grid article {
          display: grid;
          gap: 0.52rem;
          min-height: 9.6rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.25rem;
          background: rgba(255, 255, 255, 0.58);
          padding: 0.92rem;
        }

        .service-assurance-grid strong {
          color: var(--ink);
          font-size: 1rem;
          font-weight: 950;
          letter-spacing: -0.035em;
        }

        .service-assurance-grid span {
          color: var(--ink-soft);
          font-size: 0.82rem;
          font-weight: 830;
          line-height: 1.45;
        }

        .contact-channel-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.9rem;
          margin-top: 1.4rem;
          max-width: 45rem;
        }

        .contact-channel-card {
          display: block;
          padding: 1.1rem;
          color: inherit;
        }

        .offer-final-cta .contact-channel-card {
          border-color: rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.12);
          box-shadow: none;
        }

        .contact-channel-card span {
          display: block;
          color: rgba(255, 255, 255, 0.72);
          font-size: 0.8rem;
          font-weight: 900;
        }

        .contact-channel-card strong {
          display: block;
          margin-top: 0.28rem;
          color: #ffffff;
          font-size: 1.5rem;
          font-weight: 950;
          letter-spacing: -0.05em;
        }

        .contact-channel-card small {
          display: block;
          margin-top: 0.62rem;
          color: rgba(255, 255, 255, 0.72);
          font-size: 0.82rem;
          font-weight: 780;
          line-height: 1.5;
        }

        .studio-preview-image {
          overflow: hidden;
          border-radius: 2rem;
          box-shadow: 0 24px 70px rgba(16, 31, 40, 0.12);
        }

        .result-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.8rem;
          margin-top: 1rem;
        }

        .offer-result-chip {
          border: 1px solid rgba(16, 31, 40, 0.1);
          border-radius: 1.2rem;
          background: rgba(255, 255, 255, 0.72);
          padding: 1rem;
        }

        .offer-result-chip strong {
          display: block;
          font-size: 1rem;
          font-weight: 950;
          letter-spacing: -0.03em;
        }

        .offer-result-chip span {
          display: block;
          margin-top: 0.35rem;
          color: var(--ink-soft);
          font-size: 0.82rem;
          font-weight: 800;
          line-height: 1.5;
        }

        .example-pack-preview {
          display: grid;
          gap: 1rem;
        }

        .example-pack-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.9rem;
          border-radius: 1.45rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          background: rgba(255, 253, 248, 0.78);
          color: var(--ink);
          padding: 1rem 1.1rem;
        }

        .example-pack-header span {
          color: var(--orange);
          font-size: 0.76rem;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .example-pack-header strong {
          font-size: 1.1rem;
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .example-pack-asset {
          max-height: 18rem;
          overflow: hidden;
          border-radius: 1.8rem;
          box-shadow: 0 24px 70px rgba(16, 31, 40, 0.12);
        }

        .example-pack-asset img {
          height: clamp(14rem, 22vw, 18rem);
          width: 100%;
          display: block;
          object-fit: cover;
          object-position: center 45%;
        }

        .example-pack-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
          gap: 0.78rem;
        }

        .example-pack-card.wide {
          grid-column: span 2;
        }

        .example-pack-card {
          border: 1px solid rgba(16, 31, 40, 0.1);
          border-radius: 1.15rem;
          background: rgba(255, 253, 248, 0.82);
          padding: 0.72rem;
          box-shadow: 0 12px 34px rgba(16, 31, 40, 0.05);
        }

        .example-pack-card h3 {
          font-size: 1.2rem;
          font-weight: 950;
          letter-spacing: -0.045em;
        }

        .example-pack-card ul {
          display: grid;
          gap: 0.52rem;
          margin-top: 0.72rem;
        }

        .example-pack-card li {
          display: grid;
          gap: 0.28rem;
          border-radius: 0.9rem;
          background: rgba(16, 31, 40, 0.04);
          padding: 0.62rem 0.72rem;
        }

        .example-pack-card li strong {
          color: var(--orange);
          font-size: 0.78rem;
          font-weight: 950;
          letter-spacing: 0.08em;
        }

        .example-pack-card li span {
          color: var(--ink);
          font-size: 0.72rem;
          font-weight: 830;
          line-height: 1.34;
        }

        .target-status {
          color: var(--sage) !important;
          font-size: 0.78rem !important;
          font-weight: 950 !important;
        }

        .example-first-lines {
          display: grid;
          gap: 0.55rem;
          margin-top: 0.72rem;
        }

        .example-first-lines span {
          display: block;
          border-left: 4px solid var(--orange);
          border-radius: 0.88rem;
          background: rgba(217, 71, 22, 0.07);
          padding: 0.66rem 0.75rem;
          color: var(--ink);
          font-size: 0.84rem;
          font-weight: 880;
          line-height: 1.48;
        }

        .next-step-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
          margin-top: 0.95rem;
        }

        .next-step-strip span {
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.5rem 0.62rem;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .sample-detail-drawer {
          display: grid;
          gap: 0.72rem;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 1.35rem;
          background:
            radial-gradient(circle at 86% 10%, rgba(243, 197, 143, 0.16), transparent 14rem),
            rgba(255, 255, 255, 0.08);
          color: #fff8ec;
          padding: 1rem;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }

        .sample-detail-kicker {
          color: var(--gold);
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.08em;
        }

        .sample-detail-drawer > strong {
          max-width: 26rem;
          font-size: clamp(1.05rem, 1.6vw, 1.35rem);
          font-weight: 950;
          line-height: 1.18;
          letter-spacing: -0.04em;
        }

        .sample-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.55rem;
        }

        .sample-detail-grid article {
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 0.92rem;
          background: rgba(255, 255, 255, 0.07);
          padding: 0.62rem;
        }

        .sample-detail-grid span {
          display: block;
          color: #ffffff;
          font-size: 0.74rem;
          font-weight: 950;
        }

        .sample-detail-grid small {
          display: block;
          margin-top: 0.28rem;
          color: rgba(255, 248, 236, 0.72);
          font-size: 0.66rem;
          font-weight: 820;
          line-height: 1.35;
        }

        .offer-proof-rail {
          display: flex;
          flex-wrap: wrap;
          gap: 0.7rem;
          padding: 0 0 clamp(2.5rem, 5vw, 5rem);
        }

        .offer-proof-rail span {
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.8rem 1rem;
          font-size: 0.9rem;
          font-weight: 950;
        }

        .offer-final-cta {
          margin-bottom: clamp(2rem, 5vw, 4rem);
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 2.7rem;
          background:
            radial-gradient(circle at 82% 30%, rgba(243, 197, 143, 0.18), transparent 18rem),
            linear-gradient(135deg, #08261f, #123b2e 58%, #0f251f);
          color: #ffffff;
          padding: clamp(2rem, 5vw, 4rem);
          box-shadow: 0 30px 90px rgba(16, 31, 40, 0.18);
        }

        .offer-final-cta h2 {
          max-width: 48rem;
          font-size: clamp(2.6rem, 5vw, 5rem);
          font-weight: 950;
          letter-spacing: -0.075em;
          line-height: 1.04;
        }

        .offer-final-cta p {
          margin-top: 1rem;
          max-width: 34rem;
          color: rgba(255, 255, 255, 0.84);
          font-size: 0.96rem;
          font-weight: 850;
          line-height: 1.55;
        }

        .offer-final-cta .contact-action-buttons {
          margin-top: 1.35rem;
        }

        .offer-final-cta .offer-cta-primary {
          background: #ffffff;
          color: var(--orange);
          box-shadow: 0 18px 42px rgba(16, 31, 40, 0.16);
        }

        .offer-final-cta .offer-cta-secondary {
          border-color: rgba(255, 255, 255, 0.32);
          background: rgba(255, 255, 255, 0.12);
          color: #ffffff;
        }

        @keyframes poster-rise {
          from {
            opacity: 0;
            transform: translateY(1.4rem) rotate(0deg) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(2deg) scale(1);
          }
        }

        @keyframes poster-float-a {
          0%, 100% {
            transform: translateY(0) rotate(-7deg);
          }
          50% {
            transform: translateY(-0.75rem) rotate(-5deg);
          }
        }

        @keyframes poster-float-b {
          0%, 100% {
            transform: translateY(0) rotate(-1deg);
          }
          50% {
            transform: translateY(0.6rem) rotate(0.5deg);
          }
        }

        @media (max-width: 980px) {
          .offer-hero,
          .offer-output-studio,
          .sales-pilot-pricing {
            grid-template-columns: 1fr;
          }

          .customer-problem-grid {
            grid-template-columns: 1fr;
          }

          .customer-problem-card {
            min-height: 11.8rem;
          }

          .pricing-context {
            grid-template-columns: 1fr;
            align-items: start;
          }

          .pricing-context > strong {
            width: fit-content;
          }

          .offer-hero-card {
            min-height: 32rem;
          }

          .offer-story-panels {
            grid-template-columns: 1fr;
          }

          .example-pack-grid {
            grid-template-columns: 1fr;
          }

          .example-pack-card.wide {
            grid-column: auto;
          }

          .validation-flow,
          .before-after-grid,
          .faq-grid,
          .service-assurance-grid,
          .contact-channel-grid {
            grid-template-columns: 1fr;
          }

          .contact-action-buttons {
            width: 100%;
          }

          .contact-action-buttons .offer-cta-primary,
          .contact-action-buttons .offer-cta-secondary {
            flex: 1 1 12rem;
          }
        }

        @media (max-width: 640px) {
          .visual-storyboard-page {
            padding-bottom: 4.7rem;
          }

          .offer-shell {
            width: min(100% - 28px, 1180px);
          }

          .offer-nav {
            align-items: flex-start;
            flex-direction: column;
          }

          .offer-hero {
            min-height: auto;
            padding-top: 1.2rem;
            padding-bottom: 3rem;
          }

          .offer-hero-title {
            font-size: clamp(2.45rem, 11.6vw, 3.35rem);
            letter-spacing: -0.08em;
            line-height: 0.98;
          }

          .offer-hero-copy {
            font-size: 0.94rem;
            margin-top: 1.05rem;
          }

          .hero-offer-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.5rem;
          }

          .hero-offer-summary > div {
            padding: 0.62rem;
          }

          .hero-offer-summary strong {
            font-size: 0.88rem;
          }

          .hero-offer-summary small {
            font-size: 0.58rem;
          }

          .hero-deliverable-list {
            margin-top: 0.62rem;
            padding: 0.62rem;
          }

          .hero-deliverable-list span {
            padding: 0.34rem 0.46rem;
            font-size: 0.64rem;
          }

          .hero-boundary-strip {
            display: none;
          }

          .trust-method-bar {
            display: none;
          }

          .offer-cta-row {
            gap: 0.8rem;
            margin-top: 0.36rem;
          }

          .hero-cta-row {
            display: none;
          }

          .hero-value-strip {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 0.34rem;
            margin-top: 0.7rem;
          }

          .hero-visual-card {
            min-height: 4.1rem;
            border-radius: 0.88rem;
            padding: 0.5rem 0.42rem;
          }

          .hero-visual-card strong {
            font-size: 1.1rem;
          }

          .hero-visual-card span {
            margin-top: 0.24rem;
            font-size: 0.56rem;
          }

          .hero-visual-card small {
            display: none;
          }

          .studio-deliverable-list {
            grid-template-columns: 1fr;
          }

          .studio-deliverable-list span {
            min-height: 5.4rem;
          }

          .offer-cta-primary,
          .offer-cta-secondary {
            width: 100%;
          }

          .offer-hero-card {
            min-height: 19.5rem;
            border-radius: 2rem;
            transform: none;
            z-index: 1;
          }

          .mobile-pack-peek {
            display: none;
            gap: 0.24rem;
            margin-top: 0.5rem;
            border: 1px solid rgba(16, 31, 40, 0.1);
            border-radius: 1.05rem;
            background: rgba(255, 253, 248, 0.78);
            padding: 0.62rem 0.68rem;
            box-shadow: 0 14px 40px rgba(16, 31, 40, 0.06);
          }

          .mobile-pack-peek strong {
            color: var(--ink);
            font-size: 0.9rem;
            font-weight: 950;
            line-height: 1.15;
          }

          .mobile-pack-peek span {
            color: var(--ink-soft);
            font-size: 0.68rem;
            font-weight: 820;
            line-height: 1.22;
          }

          .contact-next-hint {
            font-size: 0.72rem;
            line-height: 1.35;
          }

          .offer-nav-links a:nth-child(2),
          .offer-nav-links a:nth-child(3),
          .offer-nav-links a:nth-child(4) {
            display: none;
          }

          .offer-hero-card::before {
            inset: 1.4rem;
            border-radius: 1.5rem;
          }

          .offer-hero::after {
            display: none;
          }

          .offer-hero-card::after {
            inset: 0.8rem 0.1rem 0.8rem;
            border-radius: 1.65rem;
          }

          .hero-flow-image {
            inset: 0.4rem 0 0;
            width: 100%;
            border-radius: 1.5rem;
          }

          .hero-flow-board {
            gap: 0.9rem;
            justify-content: flex-start;
            padding: 0;
          }

          .pack-hero-image {
            inset: 0 -1.2rem auto -1.2rem;
            width: calc(100% + 2.4rem);
            border-radius: 1.35rem;
            transform: none;
          }

          .sample-evidence-badge,
          .hero-signal-rail {
            transform: none;
            scale: 1;
            opacity: 1;
          }

          .pack-floating-title {
            top: 0.5rem;
            left: 0.35rem;
            width: 62%;
            border-radius: 1rem;
            padding: 0.58rem 0.66rem;
          }

          .pack-preview-kicker {
            margin-bottom: 0.2rem;
            font-size: 0.52rem;
          }

          .pack-preview-title {
            font-size: 0.92rem;
          }

          .pack-preview-subtitle {
            display: none;
          }

          .hero-pack-preview .pack-preview-chips {
            display: none;
          }

          .pack-floating-meta {
            right: 0.3rem;
            bottom: 0.2rem;
            width: calc(100% - 0.6rem);
            border-radius: 1rem;
            padding: 0.42rem;
          }

          .pack-preview-meta span {
            padding: 0.25rem 0.3rem;
            font-size: 0.5rem;
          }

          .pack-preview-meta small {
            display: none;
          }

          .hero-flow-board-title {
            font-size: 1.42rem;
          }

          .hero-flow-board-subtitle {
            font-size: 0.78rem;
          }

          .hero-flow-steps {
            grid-template-columns: 1fr;
          }

          .workbench-topline {
            align-items: flex-start;
            flex-direction: column;
          }

          .workbench-row {
            grid-template-columns: 2rem minmax(0, 1fr);
            padding: 0.68rem;
          }

          .hero-mini-pricing {
            grid-template-columns: 1fr;
          }

          .pack-preview-header,
          .pack-preview-row,
          .pricing-outcome-board,
          .price-clarity-grid {
            grid-template-columns: 1fr;
          }

          .contact-action-buttons-sticky {
            position: fixed;
            right: 0.72rem;
            bottom: 0.58rem;
            left: 0.72rem;
            z-index: 60;
            width: auto;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.42rem;
            border: 1px solid rgba(16, 31, 40, 0.12);
            border-radius: 1.05rem;
            background: rgba(255, 253, 248, 0.92);
            padding: 0.38rem;
            box-shadow: 0 18px 50px rgba(16, 31, 40, 0.18);
            backdrop-filter: blur(16px);
          }

          .contact-action-buttons-sticky .offer-cta-primary,
          .contact-action-buttons-sticky .offer-cta-secondary {
            min-height: 2.18rem;
            padding: 0 0.5rem;
            font-size: 0.78rem;
          }

          .contact-action-buttons-sticky .sticky-contact-hint {
            display: block;
            grid-column: 1 / -1;
            order: -1;
            color: var(--ink-soft);
            font-size: 0.66rem;
            font-weight: 900;
            line-height: 1.2;
            text-align: center;
          }

          .offer-preview-link {
            display: none;
          }

          .hero-flow-arrow {
            display: none;
          }

          .hero-step-card {
            min-height: auto;
            padding: 0.82rem;
          }

          .hero-step-card strong {
            margin-top: 0.72rem;
            font-size: 1rem;
          }

          .hero-step-card span:last-child {
            margin-top: 0.45rem;
          }

          .design-proof-row {
            grid-template-columns: 1fr;
            gap: 1.6rem;
            padding: 2.2rem 0 3rem;
          }

          .poster-main {
            right: 3%;
            bottom: 19%;
            width: 78%;
          }

          .poster-strip {
            left: 3%;
            top: 14%;
            width: 62%;
          }

          .poster-workbench {
            left: 9%;
            bottom: 37%;
            width: 70%;
          }

          .poster-proofbar {
            grid-template-columns: 1fr;
            gap: 0.45rem;
            padding: 0.62rem;
          }

          .poster-proofbar span {
            padding: 0.62rem 0.7rem;
          }

          .result-grid {
            grid-template-columns: 1fr;
          }

          .example-pack-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .example-hero-result {
            grid-template-columns: 1fr;
          }

          .example-pack-card {
            border-radius: 1.35rem;
            padding: 1rem;
          }

          .price-value {
            font-size: 2.7rem;
          }
        }

        .design-proof-row p,
        .design-option-note,
        .hero-visual-card small,
        .hero-boundary-strip,
        .trust-method-bar,
        .validation-flow-card p,
        .before-after-card p,
        .sales-pilot-card p,
        .studio-copy > p,
        .studio-deliverable-list small,
        .example-result-stack,
        .example-pack-card li span:not(.target-status),
        .example-first-lines span:nth-child(n + 2) {
          display: none !important;
        }

        .hero-deliverable-list {
          margin-top: 0.68rem;
          padding: 0.52rem;
        }

        .hero-deliverable-list span:nth-of-type(n + 4) {
          display: none !important;
        }

        .design-proof-row {
          margin-top: clamp(1.3rem, 2.8vw, 2.4rem);
          padding: 0.62rem;
        }

        .design-proof-row article {
          min-height: 5.25rem;
        }

        .sales-section {
          padding: clamp(1.25rem, 3vw, 2.9rem) 0;
        }

        .validation-flow-card {
          min-height: 7.6rem;
        }

        .before-after-card {
          min-height: 10rem;
        }

        .studio-deliverable-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.58rem;
        }

        .studio-deliverable-list span {
          display: inline-flex;
          min-height: auto;
          align-items: center;
          border-radius: 999px;
          background: rgba(255, 253, 248, 0.72);
          padding: 0.68rem 0.86rem;
        }

        .studio-deliverable-list span::before {
          content: "";
          position: static;
          width: 0.42rem;
          height: 0.42rem;
          flex: 0 0 auto;
          margin-right: 0.46rem;
          border-radius: 999px;
          background: var(--orange);
          padding: 0;
        }

        .studio-deliverable-list strong {
          font-size: 0.86rem;
          font-weight: 950;
        }

        .example-pack-card li {
          min-height: 3.1rem;
          align-content: center;
        }

        .example-pack-card li strong {
          font-size: 0.82rem;
        }

        .example-first-lines span {
          font-size: 0.76rem;
          line-height: 1.36;
        }

        .hero-pack-preview .pack-floating-title,
        .hero-pack-preview .pack-floating-meta,
        .hero-pack-preview .pack-preview-chips {
          display: none !important;
        }

        .offer-shell {
          width: min(1340px, calc(100vw - 56px));
        }

        .offer-nav {
          padding-top: 1.05rem;
          padding-bottom: 0;
        }

        .offer-nav > a {
          font-size: 0.95rem;
          opacity: 0.92;
        }

        .offer-nav-links {
          gap: clamp(0.9rem, 1.8vw, 1.5rem);
          font-size: 0.78rem;
        }

        .offer-hero {
          position: relative;
          grid-template-columns: minmax(0, 0.76fr) minmax(0, 1.24fr);
          gap: clamp(1.25rem, 2.5vw, 3rem);
          min-height: 585px;
          padding-top: clamp(2.2rem, 3vw, 3.2rem);
          padding-bottom: clamp(1.05rem, 2vw, 2rem);
        }

        .offer-hero::after {
          content: "";
          position: absolute;
          top: 3.2rem;
          right: -5.4rem;
          z-index: 0;
          width: min(58vw, 54rem);
          height: min(42vw, 38rem);
          border-radius: 999px;
          background:
            radial-gradient(ellipse at 54% 48%, rgba(255, 255, 255, 0.92), rgba(255, 232, 198, 0.42) 42%, rgba(29, 122, 91, 0.12) 63%, transparent 76%);
          filter: blur(2px);
          pointer-events: none;
        }

        .offer-hero > div:first-child {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          position: relative;
          z-index: 1;
        }

        .offer-eyebrow {
          display: inline-flex;
          align-items: center;
          width: fit-content;
          border: 1px solid rgba(29, 122, 91, 0.12);
          border-radius: 999px;
          background: rgba(223, 241, 234, 0.74);
          color: var(--sage);
          padding: 0.48rem 0.78rem;
          font-size: 0.88rem;
          letter-spacing: 0;
          text-transform: none;
          box-shadow: 0 14px 34px rgba(16, 31, 40, 0.06);
        }

        .offer-hero-title {
          margin-top: 1.25rem;
          max-width: 31.5rem;
          font-size: clamp(3.9rem, 5.35vw, 6.1rem);
          line-height: 0.97;
        }

        .offer-hero-copy {
          margin-top: 1.05rem;
          max-width: 30rem;
          color: #283941;
          font-size: clamp(1rem, 1.2vw, 1.15rem);
          line-height: 1.52;
        }

        .hero-value-strip,
        .hero-deliverable-list,
        .mobile-pack-peek,
        .hero-boundary-strip,
        .contact-next-hint {
          display: none !important;
        }

        .hero-offer-summary {
          order: 4;
          width: min(29rem, 100%);
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.76rem;
          margin-top: 1.15rem;
        }

        .hero-offer-summary > div {
          border: 1px solid rgba(16, 31, 40, 0.06);
          border-radius: 1.08rem;
          background:
            radial-gradient(circle at 18% 18%, rgba(49, 181, 133, 0.14), transparent 5rem),
            rgba(255, 255, 255, 0.78);
          padding: 0.84rem 0.92rem;
          box-shadow: 0 14px 38px rgba(16, 31, 40, 0.055);
        }

        .hero-offer-summary > div:nth-child(2) {
          background:
            radial-gradient(circle at 18% 18%, rgba(217, 71, 22, 0.14), transparent 5rem),
            rgba(255, 248, 236, 0.9);
        }

        .hero-offer-summary span {
          color: var(--ink);
          font-size: 0.86rem;
        }

        .hero-offer-summary strong {
          margin-top: 0.22rem;
          font-size: clamp(1.08rem, 1.45vw, 1.3rem);
          line-height: 1.08;
        }

        .hero-cta-row {
          order: 5;
          margin-top: 1.65rem;
        }

        .hero-cta-row .offer-cta-primary,
        .hero-cta-row .offer-cta-secondary {
          min-height: 3.25rem;
          padding-inline: 1.55rem;
          border-radius: 0.95rem;
          font-size: 1.02rem;
        }

        .trust-method-bar {
          display: flex !important;
          order: 6;
          width: min(31rem, 100%);
          margin-top: 1.05rem;
          gap: 1.1rem;
          background: transparent;
          border: 0;
          padding: 0;
        }

        .trust-method-bar strong {
          display: none;
        }

        .trust-method-bar span {
          border: 0;
          background: transparent;
          color: #4b6268;
          padding: 0;
          font-size: 0.86rem;
          white-space: nowrap;
        }

        .trust-method-bar span:nth-of-type(4),
        .trust-method-bar span:nth-of-type(5),
        .trust-method-bar span:nth-of-type(6) {
          display: none;
        }

        .offer-hero-card {
          z-index: 2;
          min-height: clamp(33rem, 43vw, 39rem);
          transform: translateX(-0.35rem) scale(1.055);
          transform-origin: 58% 48%;
        }

        .offer-hero-card::before {
          inset: 2.4rem 1.1rem 2.2rem 1.1rem;
          border-radius: 3rem;
          background:
            radial-gradient(ellipse at 54% 42%, rgba(255, 255, 255, 0.78), transparent 52%),
            radial-gradient(ellipse at 58% 62%, rgba(29, 122, 91, 0.22), transparent 65%),
            radial-gradient(ellipse at 40% 48%, rgba(217, 71, 22, 0.14), transparent 58%);
          filter: blur(14px);
        }

        .offer-hero-card::after {
          content: "";
          position: absolute;
          inset: 1.7rem 1.9rem 2.6rem 1.05rem;
          z-index: 0;
          border: 1px solid rgba(255, 255, 255, 0.64);
          border-radius: 2.45rem;
          background:
            radial-gradient(ellipse at 50% 44%, rgba(255, 255, 255, 0.12), transparent 50%),
            radial-gradient(ellipse at 50% 50%, transparent 48%, rgba(16, 31, 40, 0.12) 100%);
          box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.24),
            0 34px 100px rgba(16, 31, 40, 0.2);
          pointer-events: none;
        }

        .pack-hero-image {
          inset: -2.15rem -4.6rem auto auto;
          width: min(133%, 68rem);
          border-radius: 2.35rem;
          --hero-image-rotate: -1.15deg;
          filter:
            saturate(1.06)
            contrast(1.03)
            drop-shadow(0 48px 104px rgba(16, 31, 40, 0.26));
          transform: rotate(var(--hero-image-rotate));
        }

        .offer-output-studio {
          grid-template-columns: minmax(0, 1.28fr) minmax(0, 0.72fr);
          background:
            radial-gradient(circle at 78% 18%, rgba(49, 181, 133, 0.18), transparent 22rem),
            linear-gradient(135deg, #08251f, #0f3a2e 55%, #071d1a);
          color: #fff8ec;
          min-height: clamp(34rem, 45vw, 42rem);
          border-radius: 2.25rem;
          box-shadow: 0 32px 96px rgba(7, 29, 26, 0.18);
        }

        .studio-preview {
          order: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          padding: clamp(1.2rem, 2.2vw, 2rem);
        }

        .studio-copy {
          order: 2;
          justify-content: center;
          min-height: auto;
          border-right: 0;
          border-left: 1px solid rgba(255, 255, 255, 0.12);
          background: transparent;
          color: #fff8ec;
          padding: clamp(2.1rem, 4vw, 4.4rem);
        }

        .studio-copy .section-heading {
          max-width: 25rem;
          color: #fff8ec;
          font-size: clamp(3rem, 4.6vw, 5.15rem);
          line-height: 0.95;
        }

        .studio-copy .section-kicker {
          color: var(--gold);
        }

        .studio-deliverable-list {
          grid-template-columns: 1fr;
          gap: 0.88rem;
          margin-top: 2.2rem;
        }

        .studio-deliverable-list span {
          border-color: rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: #fff8ec;
          padding: 0.76rem 0.9rem;
        }

        .example-pack-asset {
          width: 100%;
          height: clamp(23rem, 34vw, 31rem);
          max-height: none;
          border-radius: 1.75rem;
          background: rgba(255, 253, 248, 0.06);
          box-shadow: 0 32px 90px rgba(0, 0, 0, 0.24);
        }

        .example-pack-asset img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        .example-pack-header,
        .example-hero-result,
        .example-pack-grid {
          display: none !important;
        }

        .offer-nav {
          order: 0;
        }

        .offer-hero {
          order: 1;
        }

        .customer-problem-section {
          order: 2;
        }

        .sales-process-section {
          order: 3;
        }

        .offer-output-studio {
          order: 4;
        }

        .sales-pilot-pricing {
          order: 5;
        }

        .service-assurance-section {
          order: 6;
        }

        #faq {
          order: 7;
        }

        .offer-final-cta {
          order: 8;
        }

        .offer-nav-links a:nth-child(3) {
          display: none;
        }

        .design-proof-row,
        .design-option-note,
        .comparison-contract-section,
        .story-contract-section,
        #boundary {
          display: none !important;
        }

        .sales-pilot-pricing {
          grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.02fr) minmax(0, 0.76fr) minmax(0, 0.94fr);
          margin-top: clamp(1.2rem, 2.5vw, 2.2rem);
        }

        .sales-pilot-card.excluded {
          background:
            radial-gradient(circle at 80% 16%, rgba(29, 122, 91, 0.12), transparent 13rem),
            rgba(255, 253, 248, 0.9);
        }

        .sales-pilot-card.excluded .price-value {
          font-size: clamp(2.2rem, 3.4vw, 3.35rem);
          color: var(--ink);
        }

        .sales-pilot-card.excluded .deliverable-tags span {
          background: rgba(16, 31, 40, 0.06);
          color: var(--ink);
        }

        .sales-report-teaser {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(circle at 40% 20%, rgba(49, 181, 133, 0.16), transparent 10rem),
            linear-gradient(135deg, rgba(255, 253, 248, 0.82), rgba(242, 247, 240, 0.86));
          padding: clamp(1.4rem, 2.2vw, 2.4rem);
        }

        .sales-report-teaser img {
          width: min(110%, 22rem);
          height: auto;
          filter: drop-shadow(0 28px 58px rgba(16, 31, 40, 0.22));
          transform: rotate(-7deg);
        }

        .sales-process-section {
          margin-top: clamp(-4.6rem, -5vw, -3.1rem);
          padding-top: clamp(1.5rem, 3vw, 2.8rem);
        }

        .sales-process-section .section-kicker,
        .sales-process-section .section-heading {
          text-align: center;
          margin-inline: auto;
        }

        .sales-process-section .section-heading {
          max-width: 46rem;
          font-size: clamp(2rem, 3.2vw, 3.7rem);
          letter-spacing: -0.065em;
        }

        .process-heading-mobile {
          display: none;
        }

        .sales-process-section .validation-flow {
          gap: clamp(1rem, 2vw, 1.8rem);
          margin-top: 1.9rem;
          border: 0;
          border-radius: 0;
          background: transparent;
          padding: 0;
          box-shadow: none;
        }

        .sales-process-section .validation-flow-card {
          min-height: 11.5rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.5rem;
          background:
            radial-gradient(circle at 12% 15%, rgba(29, 122, 91, 0.12), transparent 6rem),
            rgba(255, 253, 248, 0.86);
          padding: 1.35rem;
          box-shadow: 0 22px 64px rgba(16, 31, 40, 0.07);
        }

        .sales-process-section .validation-flow-card::after {
          right: -1.9rem;
          top: 50%;
          bottom: auto;
          width: 2.4rem;
          height: 1px;
          background: linear-gradient(90deg, rgba(29, 122, 91, 0.28), rgba(16, 31, 40, 0.04));
          transform: translateY(-50%);
        }

        .sales-process-section .validation-flow-card:last-child::after {
          display: none;
        }

        .sales-process-section .flow-index {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
        }

        .sales-process-section .validation-flow-card strong {
          margin-top: 1.8rem;
          font-size: clamp(1.25rem, 1.8vw, 1.65rem);
        }

        .sales-process-section .validation-flow-card p {
          display: block !important;
          max-width: 15rem;
          font-size: 0.82rem;
        }

        .offer-output-studio {
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
          min-height: clamp(32rem, 42vw, 38rem);
          border-radius: 1.85rem;
        }

        .studio-preview {
          padding: clamp(1rem, 1.8vw, 1.6rem);
        }

        .example-pack-asset {
          height: clamp(24rem, 31vw, 29rem);
          border: 1px solid rgba(255, 255, 255, 0.14);
          background:
            radial-gradient(circle at 58% 46%, rgba(255, 255, 255, 0.08), transparent 18rem),
            rgba(4, 24, 20, 0.58);
        }

        .example-pack-asset img {
          object-fit: contain;
          object-position: center;
          transform: scale(1.04);
        }

        .studio-copy {
          padding: clamp(2.1rem, 3.4vw, 3.9rem);
        }

        .studio-copy .section-heading {
          max-width: 26rem;
          font-size: clamp(2.85rem, 4vw, 4.55rem);
        }

        .studio-deliverable-list {
          gap: 0.72rem;
          margin-top: 1.75rem;
        }

        .studio-deliverable-list span {
          border-radius: 999px;
          padding: 0.62rem 0.82rem;
        }

        .sales-pilot-pricing {
          border-radius: 1.85rem;
        }

        .sales-report-teaser img {
          width: min(124%, 24rem);
          transform: rotate(-8deg) translateX(0.7rem);
        }

        .offer-nav,
        .offer-eyebrow,
        .offer-hero-title,
        .offer-hero-copy,
        .hero-offer-summary,
        .hero-cta-row,
        .trust-method-bar,
        .offer-hero-card,
        .customer-problem-card,
        .validation-flow-card,
        .pricing-outcome-card,
        .sales-pilot-card {
          animation: fcsp-fade-up 760ms cubic-bezier(.16, 1, .3, 1) both;
        }

        .offer-eyebrow {
          animation-delay: 60ms;
        }

        .offer-hero-title {
          animation-delay: 120ms;
        }

        .offer-hero-copy {
          animation-delay: 180ms;
        }

        .hero-offer-summary {
          animation-delay: 240ms;
        }

        .hero-cta-row {
          animation-delay: 300ms;
        }

        .trust-method-bar {
          animation-delay: 360ms;
        }

        .offer-hero-card {
          animation-delay: 180ms;
        }

        .customer-problem-card:nth-child(2),
        .validation-flow-card:nth-child(2),
        .pricing-outcome-card:nth-child(2),
        .sales-pilot-card:nth-child(2) {
          animation-delay: 110ms;
        }

        .customer-problem-card:nth-child(3),
        .validation-flow-card:nth-child(3),
        .pricing-outcome-card:nth-child(3),
        .sales-pilot-card:nth-child(3) {
          animation-delay: 190ms;
        }

        .sales-pilot-card:nth-child(4) {
          animation-delay: 260ms;
        }

        .hero-receipt-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.34rem;
          margin: 0.62rem 0 0;
          padding: 0;
          list-style: none;
        }

        .hero-receipt-list li {
          border: 1px solid rgba(217, 71, 22, 0.16);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.72);
          color: var(--ink);
          padding: 0.28rem 0.42rem;
          font-size: 0.6rem;
          font-weight: 950;
          line-height: 1;
          white-space: nowrap;
        }

        .hero-hard-delivery {
          display: block;
          margin-top: 0.58rem;
          color: var(--orange);
          font-size: 0.68rem;
          font-style: normal;
          font-weight: 950;
          line-height: 1.25;
        }

        .sample-evidence-badge,
        .hero-signal-rail {
          position: absolute;
          z-index: 3;
          border: 1px solid rgba(255, 255, 255, 0.68);
          background: rgba(255, 253, 248, 0.82);
          box-shadow: 0 20px 62px rgba(16, 31, 40, 0.14);
          backdrop-filter: blur(18px);
        }

        .sample-evidence-badge {
          top: 0.72rem;
          right: 0.8rem;
          max-width: min(18rem, 42%);
          overflow: hidden;
          border-radius: 1.1rem;
          padding: 0.62rem 0.74rem;
          opacity: 0.9;
          scale: 0.9;
          transform-origin: top right;
          animation: fcsp-fade-up 760ms cubic-bezier(.16, 1, .3, 1) 360ms both;
        }

        .sample-evidence-badge::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(105deg, transparent 0%, rgba(255, 255, 255, 0.66) 42%, transparent 72%);
          transform: translateX(-120%);
          animation: fcsp-soft-sweep 5.8s ease-in-out infinite;
          pointer-events: none;
        }

        .sample-evidence-badge strong,
        .sample-evidence-badge span {
          position: relative;
          z-index: 1;
          display: block;
        }

        .sample-evidence-badge strong {
          color: var(--ink);
          font-size: 0.82rem;
          font-weight: 950;
          line-height: 1.2;
        }

        .sample-evidence-badge span {
          margin-top: 0.24rem;
          color: var(--ink-soft);
          font-size: 0.66rem;
          font-weight: 850;
          line-height: 1.25;
        }

        .hero-signal-rail {
          left: 2.6rem;
          bottom: 0.68rem;
          display: grid;
          width: min(15.4rem, 38%);
          gap: 0.34rem;
          border-radius: 1.25rem;
          padding: 0.5rem;
          opacity: 0.92;
          scale: 0.92;
          transform-origin: bottom left;
          animation: fcsp-fade-up 760ms cubic-bezier(.16, 1, .3, 1) 430ms both;
        }

        .hero-signal-rail span {
          display: flex;
          align-items: center;
          gap: 0.42rem;
          border-radius: 0.8rem;
          background: rgba(255, 255, 255, 0.64);
          color: var(--ink);
          padding: 0.4rem 0.46rem;
          font-size: 0.7rem;
          font-weight: 950;
          box-shadow: inset 0 0 0 1px rgba(16, 31, 40, 0.05);
        }

        .hero-signal-rail b {
          display: inline-flex;
          width: 1.55rem;
          height: 1.55rem;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          background: var(--ink);
          color: #fff8ec;
          font-size: 0.58rem;
          font-weight: 950;
        }

        .pack-hero-image {
          animation: fcsp-hero-float 7.6s ease-in-out infinite;
          transform-origin: 58% 46%;
        }

        .offer-hero-card::before {
          animation: fcsp-glow-drift 8.8s ease-in-out infinite;
        }

        .offer-cta-primary {
          position: relative;
          overflow: hidden;
        }

        .offer-cta-primary::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(110deg, transparent 0%, rgba(255, 255, 255, 0.35) 44%, transparent 70%);
          transform: translateX(-130%);
          transition: transform 520ms ease;
        }

        .offer-cta-primary:hover::after {
          transform: translateX(130%);
        }

        .hero-visual-card,
        .hero-offer-summary > div,
        .customer-problem-card,
        .validation-flow-card,
        .pricing-outcome-card,
        .sales-pilot-card {
          transition:
            transform 220ms ease,
            box-shadow 220ms ease,
            border-color 220ms ease;
        }

        .hero-visual-card:hover,
        .hero-offer-summary > div:hover,
        .customer-problem-card:hover,
        .validation-flow-card:hover,
        .pricing-outcome-card:hover,
        .sales-pilot-card:hover {
          border-color: rgba(217, 71, 22, 0.22);
          box-shadow: 0 26px 74px rgba(16, 31, 40, 0.12);
          transform: translateY(-4px);
        }

        @keyframes fcsp-fade-up {
          from {
            opacity: 0;
            transform: translateY(1.2rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fcsp-hero-float {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(var(--hero-image-rotate, 0deg));
          }
          50% {
            transform: translate3d(0, -0.58rem, 0) rotate(calc(var(--hero-image-rotate, 0deg) - 0.28deg));
          }
        }

        @keyframes fcsp-glow-drift {
          0%, 100% {
            opacity: 0.88;
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            opacity: 1;
            transform: translate3d(-0.4rem, 0.35rem, 0) scale(1.03);
          }
        }

        @keyframes fcsp-soft-sweep {
          0%, 68% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(120%);
          }
        }

        @media (max-width: 980px) {
          .offer-shell {
            width: min(760px, calc(100vw - 28px));
          }

          .offer-nav {
            padding-top: 0.95rem;
          }

          .offer-hero {
            grid-template-columns: 1fr;
            gap: 1.1rem;
            padding-top: 1.2rem;
          }

          .offer-hero-title {
            max-width: 100%;
            font-size: clamp(2.38rem, 10.6vw, 3.25rem);
            overflow-wrap: anywhere;
            word-break: break-word;
          }

          .offer-hero-copy {
            font-size: 0.96rem;
          }

          .hero-offer-summary {
            width: 100%;
            margin-top: 1rem;
            gap: 0.58rem;
          }

          .hero-offer-summary > div {
            padding: 0.78rem;
          }

          .hero-cta-row {
            width: 100%;
            margin-top: 1rem;
          }

          .hero-cta-row .contact-action-buttons,
          .hero-cta-row .offer-cta-primary,
          .hero-cta-row .offer-cta-secondary {
            width: 100%;
          }

          .trust-method-bar {
            width: 100%;
            gap: 0.58rem;
            margin-top: 1rem;
          }

          .trust-method-bar span {
            font-size: 0.72rem;
            white-space: normal;
          }

          .offer-hero-card {
            min-height: 20rem;
            width: 100%;
            overflow: hidden;
            border-radius: 1.25rem;
            transform: none;
            background:
              radial-gradient(circle at 50% 55%, rgba(243, 197, 143, 0.22), transparent 16rem),
              #fff8ec;
          }

          .offer-hero::after {
            display: none;
          }

          .offer-hero-card::after {
            inset: 0.65rem;
            border-radius: 1.3rem;
          }

          .pack-hero-image {
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: contain;
            object-position: center;
            --hero-image-rotate: 0deg;
            transform: rotate(0deg);
          }

          .hero-signal-rail {
            display: none;
          }

          .sample-evidence-badge {
            top: 0.85rem;
            right: 0.85rem;
            left: 0.85rem;
            max-width: none;
            padding: 0.58rem 0.7rem;
            scale: 1;
            opacity: 1;
          }

          .sample-evidence-badge span {
            display: none;
          }

          .offer-output-studio,
          .sales-pilot-pricing {
            grid-template-columns: 1fr;
          }

          .pricing-outcome-board,
          .price-clarity-grid {
            grid-template-columns: 1fr;
          }

          .sales-process-section {
            margin-top: 0;
          }

          .offer-output-studio {
            min-height: auto;
            border-radius: 1.6rem;
          }

          .studio-copy {
            border-left: 0;
            border-top: 1px solid rgba(255, 255, 255, 0.12);
            padding: 1.35rem;
          }

          .studio-copy .section-heading {
            font-size: clamp(2.2rem, 11vw, 3.3rem);
          }

          .example-pack-asset {
            height: 18rem;
            border-radius: 1.25rem;
          }

          .sales-report-teaser {
            min-height: 14rem;
          }
        }

        @media (max-width: 640px) {
          .offer-shell {
            width: min(720px, calc(100vw - 32px));
          }

          .offer-nav-links {
            gap: 0.7rem;
            font-size: 0.76rem;
          }

          .offer-hero-title {
            font-size: clamp(2.18rem, 9.6vw, 2.8rem);
            line-height: 1.02;
          }

          .hero-offer-summary {
            grid-template-columns: 1fr;
          }

          .sample-detail-grid,
          .service-assurance-grid {
            grid-template-columns: 1fr;
          }

          .hero-hard-delivery {
            font-size: 0.62rem;
          }

          .offer-hero-card {
            min-height: 17.5rem;
          }

          .contact-action-buttons-sticky {
            left: 0.9rem;
            right: 0.9rem;
            gap: 0.42rem;
          }

          .contact-action-buttons-sticky .offer-cta-primary,
          .contact-action-buttons-sticky .offer-cta-secondary {
            padding-inline: 0.42rem;
            font-size: 0.76rem;
          }
        }

        @media (max-width: 760px) {
          .hero-offer-summary {
            grid-template-columns: 1fr;
          }

          .offer-hero-card {
            min-height: 17.5rem;
          }

          .customer-problem-section .section-heading {
            max-width: 100%;
            font-size: clamp(1.38rem, 5.8vw, 1.72rem);
            line-height: 1.12;
            letter-spacing: -0.06em;
            overflow-wrap: anywhere;
            word-break: break-all;
          }

          .customer-problem-card {
            min-height: 12.6rem;
          }

          .studio-copy .section-heading {
            font-size: clamp(1.72rem, 7.6vw, 2.25rem);
            line-height: 1.08;
            overflow-wrap: anywhere;
            word-break: break-all;
          }

          .pricing-context h2 {
            font-size: clamp(1.42rem, 6vw, 1.9rem);
            line-height: 1.14;
            overflow-wrap: anywhere;
            word-break: break-all;
          }

          .pricing-context p,
          .price-clarity-grid span {
            overflow-wrap: anywhere;
            word-break: break-all;
          }

          .sales-process-section .section-heading {
            max-width: 100%;
            font-size: clamp(1.45rem, 6vw, 1.75rem);
            line-height: 1.15;
            overflow-wrap: anywhere;
          }

          .process-heading-desktop {
            display: none;
          }

          .process-heading-mobile {
            display: inline;
          }
        }

        /* Creative Production redesign layer: cinematic offer-led product page. */
        .visual-storyboard-page {
          --creative-redesign-layer: 1;
          --creative-redesign-mode: "cinematic-offer-led-product-page";
          --visual-focus-layer: "center-stage-sample-first";
          background:
            radial-gradient(circle at 76% 7%, rgba(244, 174, 88, 0.18), transparent 24rem),
            radial-gradient(circle at 12% 18%, rgba(29, 122, 91, 0.11), transparent 20rem),
            linear-gradient(180deg, #fffdf7 0%, #f8efe2 58%, #efe2d1 100%);
        }

        .offer-shell {
          width: min(1440px, calc(100vw - 32px));
          padding-bottom: clamp(2rem, 5vw, 4rem);
        }

        .offer-nav {
          position: sticky;
          top: 0.75rem;
          z-index: 30;
          margin-top: 0.35rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 999px;
          background: rgba(255, 253, 248, 0.76);
          padding: 0.72rem 1rem;
          box-shadow: 0 18px 56px rgba(16, 31, 40, 0.08);
          backdrop-filter: blur(18px);
        }

        .offer-hero {
          position: relative;
          grid-template-columns: minmax(17rem, 0.64fr) minmax(0, 1.36fr);
          gap: clamp(1.2rem, 2.3vw, 3rem);
          min-height: min(728px, calc(100vh - 1.5rem));
          margin-top: 0.85rem;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: clamp(2rem, 4vw, 3.6rem);
          background:
            radial-gradient(ellipse at 72% 45%, rgba(255, 246, 229, 0.96), rgba(255, 234, 199, 0.42) 38%, transparent 68%),
            radial-gradient(ellipse at 82% 65%, rgba(29, 122, 91, 0.2), transparent 44%),
            linear-gradient(135deg, rgba(255, 253, 248, 0.96), rgba(253, 242, 225, 0.74));
          padding: clamp(1.4rem, 3vw, 3.2rem);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.7),
            0 34px 120px rgba(16, 31, 40, 0.13);
        }

        .offer-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 0;
          background:
            linear-gradient(115deg, rgba(255, 255, 255, 0.32), transparent 36%),
            radial-gradient(circle at 83% 18%, rgba(255, 255, 255, 0.88), transparent 9rem);
          pointer-events: none;
        }

        .offer-hero::after {
          top: 5.6rem;
          right: clamp(-8rem, -7vw, -4rem);
          width: min(66vw, 62rem);
          height: min(46vw, 43rem);
          border-radius: 999px;
          background:
            radial-gradient(ellipse at 50% 48%, rgba(255, 255, 255, 0.96), rgba(255, 241, 210, 0.58) 34%, rgba(18, 59, 46, 0.13) 62%, transparent 75%);
          filter: blur(0.5px);
        }

        .offer-hero > div:first-child {
          justify-content: center;
          padding: clamp(0.2rem, 1.2vw, 1rem) 0;
        }

        .offer-eyebrow {
          background: rgba(237, 249, 243, 0.86);
          box-shadow: 0 14px 42px rgba(29, 122, 91, 0.1);
        }

        .offer-hero-title {
          max-width: 27.5rem;
          font-size: clamp(3.15rem, 4.95vw, 5.65rem);
          line-height: 0.95;
        }

        .offer-hero-copy {
          max-width: 25.5rem;
          color: #243941;
          font-size: clamp(1rem, 1.15vw, 1.12rem);
        }

        .hero-cta-row {
          order: 3;
          margin-top: 1.15rem;
        }

        .offer-cta-primary {
          min-height: 3.08rem;
          padding-inline: 1.55rem;
          box-shadow: 0 20px 54px rgba(217, 71, 22, 0.26);
        }

        .offer-cta-secondary {
          min-height: 3.08rem;
          padding-inline: 1.35rem;
        }

        .contact-next-hint {
          display: inline-flex !important;
          order: 4;
          width: fit-content;
          max-width: min(27.5rem, 100%);
          align-items: center;
          gap: 0.45rem;
          margin: 0.72rem 0 0;
          border: 1px solid rgba(29, 122, 91, 0.13);
          border-radius: 999px;
          background: rgba(255, 253, 248, 0.78);
          color: #25464d;
          padding: 0.58rem 0.82rem;
          font-size: 0.84rem;
          font-weight: 950;
          box-shadow: 0 16px 42px rgba(16, 31, 40, 0.06);
          backdrop-filter: blur(14px);
        }

        .contact-next-hint::before {
          content: "下一步";
          display: inline-flex;
          align-items: center;
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.24rem 0.48rem;
          font-size: 0.68rem;
          letter-spacing: 0.04em;
        }

        .hero-offer-summary {
          order: 5;
          width: min(27.5rem, 100%);
          gap: 0.72rem;
          margin-top: 0.82rem;
        }

        .hero-offer-summary > div {
          min-height: 7.35rem;
          border-radius: 1.28rem;
          background:
            radial-gradient(circle at 18% 18%, rgba(29, 122, 91, 0.1), transparent 6rem),
            rgba(255, 255, 255, 0.72);
          padding: 0.92rem;
        }

        .hero-hard-delivery,
        .hero-receipt-list {
          display: none;
        }

        .hero-offer-summary > div:nth-child(2) {
          border-color: rgba(217, 71, 22, 0.18);
          background:
            radial-gradient(circle at 88% 10%, rgba(217, 71, 22, 0.16), transparent 5.5rem),
            rgba(255, 255, 255, 0.84);
        }

        .offer-hero-card {
          align-self: center;
          min-height: clamp(37rem, 49vw, 45rem);
          transform: translateX(-0.4rem);
          isolation: isolate;
        }

        .offer-hero-card::before {
          z-index: 0;
          inset: 3.8rem 1.8rem 3.4rem 2.8rem;
          border-radius: 3.4rem;
          background:
            radial-gradient(ellipse at 48% 40%, rgba(255, 255, 255, 0.72), transparent 52%),
            radial-gradient(ellipse at 55% 62%, rgba(29, 122, 91, 0.26), transparent 64%),
            radial-gradient(ellipse at 38% 42%, rgba(217, 71, 22, 0.16), transparent 58%);
          filter: blur(18px);
        }

        .offer-hero-card::after {
          z-index: 1;
          inset: 3.2rem 2.2rem 3.6rem 1.4rem;
          border-radius: 2.8rem;
          background:
            radial-gradient(ellipse at 50% 45%, rgba(255, 255, 255, 0.1), transparent 52%),
            radial-gradient(ellipse at 50% 50%, transparent 48%, rgba(16, 31, 40, 0.11) 100%);
          box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.22),
            0 42px 120px rgba(16, 31, 40, 0.22);
        }

        .hero-flow-image {
          z-index: 3;
        }

        .pack-hero-image {
          inset: 50% auto auto 50%;
          z-index: 2;
          width: min(108%, 64rem);
          height: auto;
          --hero-image-rotate: -0.85deg;
          animation: none !important;
          transform: translate(-50%, -50%) rotate(var(--hero-image-rotate));
          transform-origin: 50% 50%;
          filter:
            saturate(1.08)
            contrast(1.04)
            drop-shadow(0 52px 110px rgba(16, 31, 40, 0.28));
        }

        .sample-evidence-badge {
          top: 4.2rem;
          right: 2.2rem;
          max-width: min(17rem, 35%);
          scale: 0.86;
          opacity: 0.88;
        }

        .hero-signal-rail {
          left: 3rem;
          bottom: 2.2rem;
          width: min(15rem, 34%);
          scale: 0.9;
          opacity: 0.92;
        }

        .customer-problem-section,
        .sales-process-section,
        .offer-output-studio,
        .sales-pilot-pricing,
        .service-assurance-section,
        #faq {
          margin-top: clamp(1.4rem, 3vw, 2.8rem);
        }

        .customer-problem-section {
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 2.4rem;
          background: rgba(255, 253, 248, 0.7);
          padding: clamp(1.4rem, 3vw, 2.5rem);
          box-shadow: 0 24px 88px rgba(16, 31, 40, 0.07);
        }

        .buyer-fit-section {
          display: grid;
          grid-template-columns: minmax(0, 0.56fr) minmax(0, 1.44fr);
          gap: 0.9rem;
          align-items: stretch;
          margin-top: clamp(1rem, 2.4vw, 1.8rem);
        }

        .buyer-fit-heading {
          display: grid;
          align-content: center;
          min-height: 10rem;
          overflow: hidden;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.65rem;
          background:
            radial-gradient(circle at 100% 0%, rgba(217, 71, 22, 0.14), transparent 11rem),
            linear-gradient(135deg, #fffdf8, #fff1de);
          padding: 1.05rem;
          box-shadow: 0 18px 58px rgba(16, 31, 40, 0.06);
        }

        .buyer-fit-heading span {
          width: fit-content;
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.42rem 0.62rem;
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .buyer-fit-heading strong {
          display: block;
          max-width: 18rem;
          margin-top: 0.82rem;
          color: var(--ink);
          font-size: clamp(1.7rem, 2.6vw, 2.65rem);
          font-weight: 950;
          letter-spacing: -0.07em;
          line-height: 1.02;
        }

        .buyer-fit-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.72rem;
        }

        .buyer-fit-card {
          position: relative;
          overflow: hidden;
          min-height: 10rem;
          border: 1px solid rgba(16, 31, 40, 0.08);
          border-radius: 1.55rem;
          background:
            radial-gradient(circle at 90% 12%, rgba(29, 122, 91, 0.12), transparent 7rem),
            rgba(255, 253, 248, 0.82);
          padding: 0.92rem;
          box-shadow: 0 18px 56px rgba(16, 31, 40, 0.06);
        }

        .buyer-fit-card mark {
          display: inline-flex;
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.32rem 0.52rem;
          font-size: 0.68rem;
          font-weight: 950;
        }

        .buyer-fit-card.not-fit {
          background:
            radial-gradient(circle at 92% 12%, rgba(217, 71, 22, 0.12), transparent 7rem),
            rgba(255, 248, 236, 0.86);
        }

        .buyer-fit-card.not-fit mark {
          background: rgba(217, 71, 22, 0.1);
          color: var(--orange);
        }

        .buyer-fit-card strong {
          display: block;
          margin-top: 1.25rem;
          color: var(--ink);
          font-size: clamp(1.1rem, 1.5vw, 1.48rem);
          font-weight: 950;
          letter-spacing: -0.055em;
          line-height: 1.08;
        }

        .buyer-fit-card span {
          display: block;
          margin-top: 0.58rem;
          color: var(--ink-soft);
          font-size: 0.78rem;
          font-weight: 820;
          line-height: 1.42;
        }

        .outcome-scan-section {
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at 74% 18%, rgba(217, 71, 22, 0.14), transparent 18rem),
            radial-gradient(circle at 20% 82%, rgba(29, 122, 91, 0.13), transparent 20rem),
            rgba(255, 253, 248, 0.78);
        }

        .outcome-scan-section::before {
          content: "";
          position: absolute;
          inset: 1rem;
          border: 1px solid rgba(16, 31, 40, 0.06);
          border-radius: 1.95rem;
          pointer-events: none;
        }

        .outcome-scan-header {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 1.2rem;
        }

        .outcome-scan-badge {
          display: grid;
          min-width: min(22rem, 100%);
          gap: 0.35rem;
          border: 1px solid rgba(29, 122, 91, 0.14);
          border-radius: 1.45rem;
          background:
            radial-gradient(circle at 92% 12%, rgba(29, 122, 91, 0.12), transparent 7rem),
            rgba(255, 255, 255, 0.68);
          padding: 0.92rem 1rem;
          box-shadow: 0 20px 56px rgba(16, 31, 40, 0.06);
        }

        .outcome-scan-badge span {
          color: var(--sage);
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.14em;
        }

        .outcome-scan-badge strong {
          color: var(--ink);
          font-size: 1.15rem;
          font-weight: 950;
          letter-spacing: -0.05em;
          line-height: 1.1;
        }

        .outcome-scan-layout {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(0, 0.94fr) minmax(22rem, 0.68fr);
          gap: 1rem;
          align-items: stretch;
          margin-top: 1.25rem;
        }

        .outcome-scan-layout .customer-problem-grid {
          grid-template-columns: 1fr;
          gap: 0.68rem;
          margin: 0;
        }

        .outcome-scan-layout .customer-problem-card {
          min-height: 8.8rem;
          padding-right: 1.2rem;
        }

        .outcome-scan-layout .customer-problem-card h3 {
          margin-top: 0.82rem;
          font-size: clamp(1.26rem, 1.8vw, 1.72rem);
        }

        .outcome-scan-layout .customer-problem-card p {
          max-width: 32rem;
          margin-top: 0.45rem;
          padding-right: 13rem;
        }

        .outcome-scan-layout .customer-problem-card strong {
          top: 50%;
          right: 1rem;
          bottom: auto;
          left: auto;
          width: min(12rem, 36%);
          transform: translateY(-50%);
        }

        .outcome-preview-panel {
          position: relative;
          overflow: hidden;
          border-radius: 1.65rem;
          background:
            radial-gradient(circle at 86% 10%, rgba(243, 197, 143, 0.26), transparent 12rem),
            linear-gradient(135deg, #071d1a, #123a2e 68%, #071d1a);
          color: #fff8ec;
          padding: 1rem;
          box-shadow: 0 28px 86px rgba(16, 31, 40, 0.2);
        }

        .outcome-preview-panel::after {
          content: "";
          position: absolute;
          right: -4rem;
          bottom: -5rem;
          width: 14rem;
          height: 14rem;
          border-radius: 999px;
          background: rgba(243, 197, 143, 0.16);
          filter: blur(6px);
        }

        .outcome-preview-file {
          position: relative;
          z-index: 1;
          border: 1px solid rgba(255, 248, 236, 0.14);
          border-radius: 1.28rem;
          background: rgba(255, 255, 255, 0.08);
          padding: 0.9rem;
        }

        .outcome-preview-file span,
        .outcome-preview-file small {
          display: block;
          color: rgba(255, 248, 236, 0.66);
          font-size: 0.74rem;
          font-weight: 850;
        }

        .outcome-preview-file strong {
          display: block;
          margin-top: 0.35rem;
          color: #ffffff;
          font-size: clamp(1.55rem, 2.8vw, 2.35rem);
          font-weight: 950;
          letter-spacing: -0.08em;
          line-height: 0.96;
        }

        .outcome-preview-file small {
          margin-top: 0.58rem;
        }

        .outcome-preview-lanes {
          position: relative;
          z-index: 1;
          display: grid;
          gap: 0.56rem;
          margin-top: 0.72rem;
        }

        .outcome-preview-lane {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 0.68rem;
          align-items: start;
          border-radius: 1.08rem;
          background: rgba(255, 255, 255, 0.09);
          padding: 0.72rem;
        }

        .outcome-preview-lane mark {
          display: inline-flex;
          width: 2.35rem;
          height: 2.35rem;
          align-items: center;
          justify-content: center;
          border-radius: 0.82rem;
          background: var(--gold);
          color: #123a2e;
          font-size: 0.78rem;
          font-weight: 950;
        }

        .outcome-preview-lane strong,
        .outcome-preview-lane span,
        .outcome-preview-lane small {
          display: block;
        }

        .outcome-preview-lane strong {
          color: #ffffff;
          font-size: 0.96rem;
          font-weight: 950;
        }

        .outcome-preview-lane span {
          margin-top: 0.2rem;
          color: rgba(255, 248, 236, 0.84);
          font-size: 0.84rem;
          font-weight: 900;
        }

        .outcome-preview-lane small {
          margin-top: 0.18rem;
          color: rgba(255, 248, 236, 0.58);
          font-size: 0.72rem;
          font-weight: 800;
        }

        .outcome-preview-cta {
          position: relative;
          z-index: 1;
          display: inline-flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          margin-top: 0.8rem;
          border-radius: 999px;
          background: #fff8ec;
          color: var(--ink);
          padding: 0.82rem 1rem;
          font-size: 0.9rem;
          font-weight: 950;
          box-shadow: 0 18px 46px rgba(0, 0, 0, 0.18);
        }

        .design-proof-row {
          position: relative;
          overflow: hidden;
          border: 0;
          border-radius: 2.45rem;
          background:
            radial-gradient(circle at 82% 20%, rgba(243, 197, 143, 0.24), transparent 18rem),
            linear-gradient(135deg, #071d1a, #123a2e 62%, #071d1a);
          color: #fff8ec;
          padding: 0.9rem;
          box-shadow: 0 28px 90px rgba(16, 31, 40, 0.16);
        }

        .design-proof-row::after {
          content: "";
          position: absolute;
          inset: 0.8rem;
          border: 1px solid rgba(255, 248, 236, 0.12);
          border-radius: 1.9rem;
          pointer-events: none;
        }

        .design-proof-row article {
          position: relative;
          z-index: 1;
          min-height: 6.7rem;
          border-right-color: rgba(255, 248, 236, 0.16);
        }

        .design-proof-row h2 {
          color: #ffffff;
        }

        .design-proof-row p {
          max-width: 18rem;
          color: rgba(255, 248, 236, 0.72);
        }

        .customer-problem-grid {
          gap: 0.8rem;
        }

        .customer-problem-card {
          min-height: 15rem;
          border-radius: 1.5rem;
          background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.86), rgba(255, 248, 236, 0.74));
        }

        .customer-problem-card p {
          max-width: 18rem;
        }

        .customer-problem-card strong {
          display: inline-flex;
          width: fit-content;
          border-radius: 999px;
          background: rgba(29, 122, 91, 0.1);
          color: var(--sage);
          padding: 0.5rem 0.72rem;
        }

        .comparison-contract-section {
          overflow: hidden;
          border-radius: 2.4rem;
          background:
            radial-gradient(circle at 50% 0%, rgba(243, 197, 143, 0.18), transparent 19rem),
            rgba(255, 253, 248, 0.58);
          padding: clamp(1.25rem, 2.8vw, 2.2rem);
        }

        .sales-process-section .validation-flow {
          border-radius: 2.2rem;
          background:
            radial-gradient(circle at 14% 22%, rgba(243, 197, 143, 0.2), transparent 15rem),
            linear-gradient(135deg, #0b2720, #123a2e 56%, #071d1a);
        }

        .offer-output-studio {
          grid-template-columns: minmax(0, 1.36fr) minmax(0, 0.64fr);
          min-height: clamp(36rem, 48vw, 46rem);
          border-radius: 2.8rem;
          background:
            radial-gradient(circle at 24% 30%, rgba(243, 197, 143, 0.16), transparent 18rem),
            radial-gradient(circle at 78% 18%, rgba(49, 181, 133, 0.18), transparent 23rem),
            linear-gradient(135deg, #061b18, #103b2e 58%, #081f1b);
        }

        .example-pack-asset {
          height: clamp(26rem, 36vw, 34rem);
          border-radius: 2rem;
          box-shadow: 0 40px 110px rgba(0, 0, 0, 0.3);
        }

        .example-pack-asset img {
          object-position: center 48%;
        }

        .sample-detail-drawer {
          border-radius: 1.5rem;
          background:
            radial-gradient(circle at 86% 10%, rgba(243, 197, 143, 0.18), transparent 14rem),
            rgba(255, 255, 255, 0.1);
        }

        .sales-pilot-pricing {
          border-radius: 2.6rem;
          background:
            radial-gradient(circle at 76% 18%, rgba(217, 71, 22, 0.11), transparent 18rem),
            rgba(255, 253, 248, 0.82);
        }

        .sales-pilot-card.featured {
          transform: scale(1.03);
          border-color: rgba(217, 71, 22, 0.26);
          box-shadow: 0 30px 92px rgba(217, 71, 22, 0.12);
        }

        .sales-pilot-card:not(.featured) {
          opacity: 0.82;
        }

        .service-assurance-section {
          display: grid;
          grid-template-columns: minmax(0, 0.55fr) minmax(0, 1.45fr);
          gap: 1rem;
          align-items: center;
          border-radius: 2.35rem;
          padding: clamp(1rem, 2vw, 1.4rem);
        }

        .service-assurance-section .section-heading {
          max-width: 21rem;
          font-size: clamp(1.85rem, 2.7vw, 3.05rem);
        }

        .service-assurance-grid {
          margin-top: 0;
        }

        .service-assurance-grid article {
          min-height: 7.2rem;
        }

        .offer-final-cta {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(24rem, 0.72fr);
          gap: clamp(1rem, 3vw, 2.4rem);
          align-items: center;
          border-radius: 2.8rem;
          background:
            radial-gradient(circle at 80% 22%, rgba(243, 197, 143, 0.28), transparent 18rem),
            radial-gradient(circle at 15% 90%, rgba(29, 122, 91, 0.2), transparent 20rem),
            linear-gradient(135deg, #061d19, #123b2e 58%, #071d1a);
        }

        .offer-final-cta::after {
          content: "";
          position: absolute;
          right: clamp(1rem, 3vw, 2.4rem);
          top: clamp(1rem, 3vw, 2.4rem);
          width: min(34vw, 28rem);
          height: min(34vw, 28rem);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          filter: blur(4px);
          pointer-events: none;
        }

        .final-cta-copy,
        .final-contact-card {
          position: relative;
          z-index: 1;
        }

        .final-contact-card {
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 1.8rem;
          background:
            radial-gradient(circle at 88% 12%, rgba(243, 197, 143, 0.18), transparent 12rem),
            rgba(255, 255, 255, 0.1);
          padding: clamp(1rem, 2.2vw, 1.45rem);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.16),
            0 24px 72px rgba(0, 0, 0, 0.18);
          backdrop-filter: blur(16px);
        }

        .final-contact-kicker {
          display: inline-flex;
          border-radius: 999px;
          background: rgba(243, 197, 143, 0.14);
          color: var(--gold);
          padding: 0.42rem 0.62rem;
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .final-contact-card > strong {
          display: block;
          margin-top: 0.9rem;
          color: #ffffff;
          font-size: clamp(1.9rem, 3.4vw, 3.2rem);
          font-weight: 950;
          letter-spacing: -0.075em;
          line-height: 0.98;
        }

        .final-contact-steps {
          display: grid;
          gap: 0.58rem;
          margin-top: 1rem;
        }

        .final-contact-steps article {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 0.68rem;
          align-items: center;
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.1);
          padding: 0.68rem;
        }

        .final-contact-steps mark {
          display: inline-flex;
          width: 2.35rem;
          height: 2.35rem;
          align-items: center;
          justify-content: center;
          border-radius: 0.78rem;
          background: #fff8ec;
          color: var(--orange);
          font-size: 0.74rem;
          font-weight: 950;
        }

        .final-contact-steps b,
        .final-contact-steps small {
          display: block;
        }

        .final-contact-steps b {
          color: #ffffff;
          font-size: 0.96rem;
          font-weight: 950;
        }

        .final-contact-steps small {
          margin-top: 0.18rem;
          color: rgba(255, 248, 236, 0.66);
          font-size: 0.74rem;
          font-weight: 800;
          line-height: 1.35;
        }

        .final-contact-proof {
          margin-top: 0.9rem !important;
          max-width: none !important;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          padding-top: 0.82rem;
          color: rgba(255, 248, 236, 0.72) !important;
          font-size: 0.78rem !important;
          line-height: 1.45 !important;
        }

        .offer-final-cta .contact-channel-grid {
          max-width: 45rem;
        }

        @media (max-width: 980px) {
          .offer-shell {
            width: min(760px, calc(100vw - 20px));
          }

          .offer-nav {
            position: relative;
            top: auto;
            border-radius: 1.3rem;
          }

          .offer-hero {
            grid-template-columns: 1fr;
            min-height: auto;
            padding: 1rem;
            border-radius: 2rem;
          }

          .offer-hero::before {
            opacity: 0.72;
          }

          .offer-hero::after {
            display: none;
          }

          .offer-hero-title {
            max-width: 100%;
            font-size: clamp(2.3rem, 9.8vw, 3.25rem);
          }

          .hero-offer-summary {
            grid-template-columns: 1fr;
          }

          .hero-offer-summary > div {
            min-height: auto;
          }

          .offer-hero-card {
            min-height: 18.5rem;
            transform: none;
            overflow: hidden;
            border-radius: 1.6rem;
          }

          .offer-hero-card::before {
            inset: 1rem;
            border-radius: 1.7rem;
          }

          .offer-hero-card::after {
            inset: 0.75rem;
            border-radius: 1.45rem;
          }

          .pack-hero-image {
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: contain;
            object-position: center;
            transform: none;
          }

          .sample-evidence-badge {
            top: 0.75rem;
            right: 0.75rem;
            left: 0.75rem;
            max-width: none;
            scale: 1;
            opacity: 1;
          }

          .hero-signal-rail {
            display: none;
          }

          .customer-problem-section,
          .sales-process-section,
          .offer-output-studio,
          .sales-pilot-pricing,
          .service-assurance-section,
          #faq {
            margin-top: 1rem;
          }

          .offer-output-studio,
          .sales-pilot-pricing,
          .service-assurance-section,
          .offer-final-cta {
            grid-template-columns: 1fr;
            border-radius: 1.8rem;
          }

          .design-proof-row,
          .buyer-fit-section,
          .buyer-fit-grid,
          .outcome-scan-layout,
          .customer-problem-grid,
          .before-after-grid,
          .validation-flow,
          .service-assurance-grid,
          .pricing-outcome-board,
          .price-clarity-grid {
            grid-template-columns: 1fr;
          }

          .example-pack-asset {
            height: 19rem;
          }

          .buyer-fit-heading,
          .buyer-fit-card {
            min-height: auto;
          }

          .sales-pilot-card.featured {
            transform: none;
          }
        }

        @media (max-width: 640px) {
          .offer-shell {
            width: min(720px, calc(100vw - 16px));
          }

          .offer-nav {
            margin-top: 0.2rem;
            padding: 0.6rem 0.72rem;
          }

          .offer-nav-links {
            gap: 1rem;
            font-size: 0.78rem;
          }

          .offer-hero {
            gap: 0.65rem;
            margin-top: 0.65rem;
            padding: 0.72rem;
            border-radius: 1.45rem;
          }

          .offer-eyebrow {
            width: fit-content;
            padding: 0.42rem 0.58rem;
            font-size: 0.72rem;
            letter-spacing: -0.02em;
            text-transform: none;
          }

          .offer-hero-title {
            max-width: 17.2rem;
            margin-top: 0.54rem;
            font-size: clamp(2.12rem, 12vw, 2.92rem);
            letter-spacing: -0.08em;
          }

          .offer-hero-copy {
            display: -webkit-box;
            max-width: 19.2rem;
            margin-top: 0.62rem;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            font-size: 0.88rem;
            line-height: 1.34;
          }

          .hero-cta-row {
            margin-top: 0.72rem;
          }

          .offer-cta-primary,
          .offer-cta-secondary {
            min-height: 2.72rem;
          }

          .hero-offer-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.48rem;
            margin-top: 0.62rem;
          }

          .hero-offer-summary > div {
            min-height: 5.95rem;
            border-radius: 1rem;
            padding: 0.64rem;
          }

          .hero-offer-summary span {
            font-size: 0.64rem;
          }

          .hero-offer-summary strong {
            font-size: 0.92rem;
            line-height: 1.08;
          }

          .hero-offer-summary small {
            display: -webkit-box;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            font-size: 0.61rem;
            line-height: 1.22;
          }

          .hero-hard-delivery,
          .hero-receipt-list,
          .hero-deliverable-list,
          .hero-boundary-strip,
          .trust-method-bar,
          .contact-next-hint {
            display: none !important;
          }

          .offer-hero-card {
            min-height: 15.6rem;
            margin-top: 0.15rem;
          }

          .sample-evidence-badge {
            padding: 0.56rem 0.64rem;
          }

          .sample-evidence-badge span {
            display: none;
          }

          .pack-floating-title,
          .pack-floating-meta,
          .pack-preview-chips {
            display: none;
          }

          .example-pack-asset {
            height: 17rem;
          }

          .design-proof-row {
            margin-top: 0.85rem;
            border-radius: 1.45rem;
            padding: 0.55rem;
          }

          .design-proof-row article {
            min-height: auto;
            border-right: 0;
            border-bottom: 1px solid rgba(255, 248, 236, 0.14);
            padding: 0.72rem 0.9rem;
          }

          .design-proof-row article:last-child {
            border-bottom: 0;
          }

          .customer-problem-section,
          .comparison-contract-section,
          .sales-pilot-pricing {
            border-radius: 1.55rem;
            padding: 0.9rem;
          }

          .customer-problem-card {
            min-height: auto;
            padding: 0.9rem;
          }

          .outcome-scan-header {
            display: grid;
          }

          .outcome-scan-badge {
            min-width: 0;
            padding: 0.74rem;
          }

          .outcome-scan-layout {
            gap: 0.72rem;
            margin-top: 0.8rem;
          }

          .outcome-scan-layout .customer-problem-card {
            padding-right: 0.9rem;
          }

          .customer-problem-card p {
            display: none;
          }

          .outcome-scan-layout .customer-problem-card strong {
            position: static;
            width: 100%;
            margin-top: 0.78rem;
            transform: none;
          }

          .outcome-preview-panel {
            border-radius: 1.28rem;
            padding: 0.72rem;
          }

          .outcome-preview-file strong {
            font-size: 1.55rem;
          }

          .outcome-preview-lane {
            padding: 0.62rem;
          }

          .pricing-outcome-card {
            grid-template-columns: 1fr;
            min-height: auto;
            row-gap: 0.28rem;
          }

          .pricing-outcome-card span:first-child,
          .pricing-outcome-card strong,
          .pricing-outcome-card i,
          .pricing-outcome-card span:nth-of-type(2),
          .pricing-outcome-card b {
            grid-column: 1;
            grid-row: auto;
          }

          .pricing-context {
            grid-template-columns: 1fr;
          }

          .pricing-context > strong {
            width: 100%;
          }

          .sales-pilot-card {
            padding: 1rem;
          }

          .price-value {
            font-size: clamp(2.25rem, 14vw, 3.25rem);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .offer-nav,
          .offer-eyebrow,
          .offer-hero-title,
          .offer-hero-copy,
          .hero-offer-summary,
          .hero-cta-row,
          .trust-method-bar,
          .offer-hero-card,
          .customer-problem-card,
          .validation-flow-card,
          .pricing-outcome-card,
          .sales-pilot-card,
          .sample-evidence-badge,
          .hero-signal-rail,
          .pack-hero-image,
          .offer-hero-card::before,
          .sample-evidence-badge::after,
          .poster-main,
          .poster-strip,
          .poster-workbench {
            animation: none !important;
          }

          .story-panel,
          .hero-visual-card,
          .hero-offer-summary > div,
          .customer-problem-card,
          .validation-flow-card,
          .pricing-outcome-card,
          .sales-pilot-card,
          .offer-cta-primary,
          .offer-cta-secondary {
            transition: none !important;
          }

          .offer-cta-primary::after {
            display: none;
          }
        }
      `}</style>

      <section className="offer-shell">
        <header className="offer-nav">
          <Link href="/" className="text-base font-black tracking-[-0.03em]">
            首客方向包
          </Link>
          <nav className="offer-nav-links">
            <a href="#preview">能拿到什么</a>
            <a href="#pricing">试点包</a>
            <a href="#story">怎么用</a>
            <a href="#faq">常见问题</a>
            <a href="#contact">联系</a>
          </nav>
        </header>

        <section className="offer-hero offer-hero-compact">
          <div>
            <p className="offer-eyebrow" aria-label="先判断更值得聊的客户方向">
              只看公开信息 · 不卖名单 · 不自动触达
            </p>
            <h1 className="offer-hero-title">
              <span>第一批</span>
              <span>客户方向包</span>
            </h1>
            <p className="offer-hero-copy">
              发来产品页，先看该找谁、凭什么聊、第一句怎么开口。
            </p>
            <div className="hero-value-strip hero-visual-board" aria-label="客户最关心的结果">
              {heroVisualCards.map(([metric, label, note]) => (
                <article className="hero-visual-card" key={label}>
                  <strong>{metric}</strong>
                  <span>{label}</span>
                  <small>{note}</small>
                </article>
              ))}
            </div>
            <div className="offer-cta-row hero-cta-row">
              <ContactActionButtons />
              <a href="#preview" className="offer-cta-secondary offer-preview-link">
                看会拿到什么
              </a>
            </div>
            <div className="hero-offer-summary" aria-label="试点包交付物和价格">
              <div>
                <span>免费诊断</span>
                <strong>拆 3 个优先客户方向</strong>
                <small>先判断是否值得继续做试点</small>
              </div>
              <div>
                <span>{salesPagePricing.pilotLabel}</span>
                <strong>{salesPagePricing.pilotPrice}</strong>
                <small>拿到可手动验证的完整方向包</small>
                <em className="hero-hard-delivery">{salesPagePricing.pilotHardDelivery}</em>
                <ul className="hero-receipt-list" aria-label="付费试点包包含">
                  {pilotReceiptItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="hero-deliverable-list" aria-label="试点包交付 5 件套">
              <strong>试点包交付 5 件套</strong>
              {salesPagePricing.deliverables.map((deliverable) => (
                <span key={deliverable}>{deliverable}</span>
              ))}
              <span>{salesPagePricing.pilotScope}</span>
            </div>
            <div className="mobile-pack-peek" aria-label="移动端方向包核心摘要">
              <strong>报告摘要：客户方向 #1 / 公开依据 / 第一句开场</strong>
              <span>客户方向 #1：团队知识库 AI 工作台</span>
              <span>公开依据：官网 / GitHub / 产品发布帖</span>
              <span>第一句开场：想帮你拆 3 类更容易回复的用户方向。</span>
            </div>
            <p className="contact-next-hint">加微信后直接发：产品页 + 想找第一批客户</p>
            <div className="hero-boundary-strip" aria-label="买的不是名单">
              <strong>你买的不是名单，而是一份可追溯的首批客户验证方向包。</strong>
              <span>不卖名单</span>
              <span>不代发私信</span>
              <span>不接 CRM/私域账号</span>
            </div>
            <div className="trust-method-bar" aria-label="可信方法">
              <strong>可信方法</strong>
              {trustMethodItems.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>

          <div className="offer-hero-card" aria-label="从产品页到首客方向的视觉流程">
            <div className="hero-flow-image hero-flow-board delivery-workbench hero-pack-preview">
              <Image
                src={`${assetBase}/real-deliverable-sample-v1.png`}
                alt="第一批客户方向包 SaaS 指挥台预览"
                width={1600}
                height={1000}
                priority
                className="pack-hero-image"
              />
              <div className="sample-evidence-badge" aria-label="样张说明">
                <strong>示例格式，不含真实客户名单</strong>
                <span>只基于公开信息 · 证据不足会标记</span>
              </div>
              <div className="hero-signal-rail" aria-label="方向包核心输出">
                <span>
                  <b>01</b>
                  先找谁
                </span>
                <span>
                  <b>02</b>
                  凭什么聊
                </span>
                <span>
                  <b>03</b>
                  第一句怎么开口
                </span>
              </div>
              <div className="pack-preview-header pack-floating-title">
                <div>
                  <span className="pack-preview-kicker">你会收到什么</span>
                  <strong className="pack-preview-title">第一批客户方向包</strong>
                  <span className="pack-preview-subtitle">标准交付格式 · 示例格式，非客户案例 · 只基于公开信息</span>
                </div>
                <span className="pack-preview-file">首客方向包</span>
              </div>
              <div className="pack-preview-meta pack-floating-meta" aria-label="方向包报告元数据">
                {samplePackMeta.slice(0, 3).map(([label, value]) => (
                  <span key={label}>
                    {label}
                    <small>{value}</small>
                  </span>
                ))}
              </div>
              <div className="pack-preview-chips" aria-label="方向包标签">
                <span className="pack-preview-chip">客户方向</span>
                <span className="pack-preview-chip">公开依据</span>
                <span className="pack-preview-chip">为什么值得聊</span>
                <span className="pack-preview-chip">第一句开场</span>
                <span className="pack-preview-chip">证据缺口</span>
              </div>
              <div className="pack-preview-table pack-contract-table" aria-label="你会收到的方向包结构">
                {samplePackRows.map((row) => (
                  <article className="pack-preview-row" key={row.label}>
                    <mark>{row.label}</mark>
                    <div>
                      <strong>{row.value}</strong>
                      <span>{row.detail}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="design-proof-row" aria-label="首客方向结果的三个判断">
          {proofColumns.map(([title, caption]) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{caption}</p>
            </article>
          ))}
        </section>

        <p className="design-option-note">
          我们不会代发消息；先把更可能回复的方向找出来，再由你手动验证。
        </p>

        <section className="buyer-fit-section" aria-label="适合什么团队">
          <div className="buyer-fit-heading">
            <span>先判断</span>
            <strong>你是不是适合做首客方向包</strong>
          </div>
          <div className="buyer-fit-grid">
            {buyerFitCards.map(([label, title, text], index) => (
              <article className={`buyer-fit-card ${index === buyerFitCards.length - 1 ? "not-fit" : ""}`} key={title}>
                <mark>{label}</mark>
                <strong>{title}</strong>
                <span>{text}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-section customer-problem-section outcome-scan-section" aria-label="客户现在卡在哪里">
          <div className="outcome-scan-header">
            <div>
              <p className="section-kicker">帮你解决什么</p>
              <h2 className="section-heading">把 3 个卡点变成交付。</h2>
            </div>
            <div className="outcome-scan-badge" aria-label="客户买到什么">
              <span>客户买到</span>
              <strong>方向 + 依据 + 第一句</strong>
            </div>
          </div>
          <div className="outcome-scan-layout">
            <div className="customer-problem-grid">
              {customerProblemCards.map(([title, text, result], index) => (
                <article className="customer-problem-card" key={title}>
                  <mark>{String(index + 1).padStart(2, "0")} / 客户卡点</mark>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <strong>{result}</strong>
                </article>
              ))}
            </div>
            <aside className="outcome-preview-panel" aria-label="试点包输出样张">
              <div className="outcome-preview-file">
                <span>试点包输出</span>
                <strong>首客方向包</strong>
                <small>示例格式，不含真实客户名单；证据不足会标记。</small>
              </div>
              <div className="outcome-preview-lanes">
                {outcomePreviewSteps.map(([number, title, result, note]) => (
                  <article className="outcome-preview-lane" key={title}>
                    <mark>{number}</mark>
                    <div>
                      <strong>{title}</strong>
                      <span>{result}</span>
                      <small>{note}</small>
                    </div>
                  </article>
                ))}
              </div>
              <a href="#pricing" className="outcome-preview-cta">
                看 ¥699 起包含什么
              </a>
            </aside>
          </div>
        </section>

        <section id="story" className="sales-section sales-process-section" aria-label={validationContractLabels.join(" / ")}>
          <p className="section-kicker">买后流程</p>
          <h2 className="section-heading">
            <span className="process-heading-desktop">从产品页到第一轮验证，只走 4 步。</span>
            <span className="process-heading-mobile">4 步拿到首客方向。</span>
          </h2>
          <div className="validation-flow">
            {validationFlow.map(([title, text], index) => (
              <article className="validation-flow-card" key={title}>
                <span className="flow-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{title}</strong>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-section comparison-contract-section">
          <p className="section-kicker">前后对比</p>
          <h2 className="section-heading">不是更多内容，而是更准的第一步。</h2>
          <div className="before-after-grid">
            {beforeAfterCards.map(([title, text], index) => (
              <article className={`before-after-card ${index === 1 ? "after" : ""}`} key={title}>
                <span className="comparison-label">{index === 1 ? "证据驱动" : "盲发"}</span>
                <strong>{title}</strong>
                <div className="comparison-meter" aria-hidden="true">
                  <span />
                </div>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-section sales-pilot-pricing" id="pricing">
          <div className="pricing-context">
            <div>
              <span>{salesPagePricing.comparisonTitle}</span>
              <h2>买的是第一轮验证的清晰度。</h2>
              <p>{salesPagePricing.comparisonLine}</p>
            </div>
            <strong>先免费判断 → 再做试点包 → 手动验证第一轮</strong>
            <div className="pricing-outcome-board" aria-label="试点包解决什么">
              {pricingOutcomeRows.map(([before, after]) => (
                <article className="pricing-outcome-card" key={before}>
                  <span>买前卡点</span>
                  <strong>{before}</strong>
                  <i aria-hidden="true">→</i>
                  <span>试点输出</span>
                  <b>{after}</b>
                </article>
              ))}
            </div>
          </div>
          <article className="sales-pilot-card">
            <span className="price-label">免费</span>
            <h2 className="price-value">免费诊断</h2>
            <p>{salesPagePricing.freeDiagnostic}，先判断你的产品页值不值得继续做第一轮验证。</p>
            <div className="deliverable-tags">
              <span>只看公开页面</span>
              <span>3 个优先方向</span>
              <span>缺什么证据</span>
            </div>
          </article>
          <article className="sales-pilot-card featured">
            <span className="price-label">{salesPagePricing.pilotLabel}</span>
            <h2 className="price-value">{salesPagePricing.pilotPrice}</h2>
            <p>{salesPagePricing.pilotNote}</p>
            <p>{salesPagePricing.deliverableLine}</p>
            <div className="deliverable-tags">
              {salesPagePricing.deliverables.map((deliverable) => (
                <span key={deliverable}>{deliverable}</span>
              ))}
            </div>
            <div className="price-clarity-grid" aria-label="¥699 包含什么">
              {priceClarityRows.map(([label, text]) => (
                <article key={label}>
                  <strong>{label}</strong>
                  <span>{text}</span>
                </article>
              ))}
            </div>
          </article>
          <article className="sales-pilot-card excluded">
            <span className="price-label">不包含</span>
            <h2 className="price-value">不越界</h2>
            <p>不保证回复、不代发消息、不卖名单、不接 CRM/私域账号。</p>
            <div className="deliverable-tags">
              <span>不卖客户名单</span>
              <span>不自动发送</span>
              <span>不接 CRM 工具</span>
            </div>
          </article>
          <article className="sales-report-teaser" aria-label="方向包报告样张">
            <Image
              src={`${assetBase}/deliverable-bundle.png`}
              alt="第一批客户方向包报告样张"
              width={900}
              height={600}
            />
          </article>
        </section>

        <section id="story-contract" className="py-4 story-contract-section">
          <p className="section-kicker">怎么用</p>
          <h2 className="section-heading">把第一批对话，变成可验证的起点。</h2>
          <div className="offer-story-panels">
            {storyPanels.map((panel) => (
              <article key={panel.title} className="story-panel">
                <Image
                  src={panel.image}
                  alt={panel.alt}
                  width={900}
                  height={600}
                  className="story-panel-image"
                />
                <div className="story-panel-visual" aria-hidden="true">
                  {panel.visual.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="story-panel-body">
                  <p className="story-number">{panel.number}</p>
                  <h3 className="story-title">{panel.title}</h3>
                  <p className="story-text">{panel.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="preview" className="offer-output-studio">
          <article className="studio-copy">
            <div>
              <p className="section-kicker">你会拿到的结果</p>
              <h2 className="section-heading">先看方向，不是文案。</h2>
            </div>
            <div className="studio-deliverable-list" aria-label="这份结果包含的判断">
              {outputCards.map(([title, text]) => (
                <span key={title}>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
              ))}
            </div>
          </article>

          <article className="studio-preview example-pack-preview">
            <div className="example-pack-asset">
              <Image
                src={`${assetBase}/real-deliverable-sample-v1.png`}
                alt="第一批客户方向包工作台全套预览"
                width={1600}
                height={1000}
              />
            </div>
            <div className="example-pack-header">
              <span>你最想要的结果</span>
              <strong>谁更可能回复？</strong>
              <span>只给可追溯判断</span>
            </div>

            <div className="example-hero-result">
              <div>
                <span>建议先验证</span>
                <h3>先找更可能回复的 3 类人</h3>
              </div>
              <div className="example-result-stack" aria-label="结果摘要">
                <div className="example-result-pill">每一类都说明为什么值得聊</div>
                <div className="example-result-pill">没有公开证据就标记信息不足</div>
                <div className="example-result-pill">第一句话短到可以直接手动发</div>
              </div>
            </div>

            <div className="example-pack-grid">
              <section className="example-pack-card">
                <h3>客户为什么会在意</h3>
                <ul>
                  {sampleDemandSignals.map(([label, text]) => (
                    <li key={label}>
                      <strong>{label}</strong>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="example-pack-card">
                <h3>先找哪类人</h3>
                <ul>
                  {sampleTargets.map(([title, text, status]) => (
                    <li key={title}>
                      <strong>{title}</strong>
                      <span>{text}</span>
                      <span className="target-status">{status}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="example-pack-card wide">
                <h3>第一句开场白</h3>
                <div className="example-first-lines">
                  {sampleFirstLines.map((line) => (
                    <span key={line}>“{line}”</span>
                  ))}
                </div>
              </section>

              <section className="example-pack-card wide">
                <h3>下一步行动</h3>
                <div className="next-step-strip">
                  {sampleNextSteps.map((step) => (
                    <span key={step}>{step}</span>
                  ))}
                </div>
              </section>
            </div>
            <div className="sample-detail-drawer" aria-label="样张会写到什么颗粒度">
              <span className="sample-detail-kicker">样张细节</span>
              <strong>不是一张海报，而是能照着执行的方向包。</strong>
              <div className="sample-detail-grid">
                {sampleDetailCards.map(([title, text]) => (
                  <article key={title}>
                    <span>{title}</span>
                    <small>{text}</small>
                  </article>
                ))}
              </div>
            </div>
          </article>
        </section>

        <section id="boundary">
          <p className="section-kicker">安全边界</p>
          <h2 className="section-heading">只给可追溯方向，不卖客户名单。</h2>
          <div className="offer-proof-rail">
            {proofPills.map((pill) => (
              <span key={pill}>{pill}</span>
            ))}
          </div>
        </section>

        <section className="sales-section service-assurance-section" aria-label="服务说明和适用边界">
          <span className="section-kicker">下单前先说清楚</span>
          <h2 className="section-heading">能交付什么，不能交付什么，都提前写明。</h2>
          <div className="service-assurance-grid">
            {serviceAssuranceCards.map(([title, text]) => (
              <article key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="sales-section">
          <p className="section-kicker">常见问题</p>
          <h2 className="section-heading">开始前，你可能最关心这些。</h2>
          <div className="faq-grid">
            {faqItems.map(([question, answer]) => (
              <details className="faq-card" key={question}>
                <summary>
                  <span>Q</span>
                  <strong>{question}</strong>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="offer-final-cta">
          <div className="final-cta-copy">
            <p className="section-kicker text-white/80">开始验证</p>
            <h2>把产品页发来，先免费判断第一批客户该从哪 3 类人开始。</h2>
            <p>
              微信 kaidi92，邮箱 yangkaidi@qfgc.cn。发产品页即可，先免费诊断，再决定是否做 ¥699 起试点包。
            </p>
            <ContactActionButtons variant="contact" />
            <div className="contact-channel-grid">
              {contactChannels.map(([label, value, note]) => (
                <a
                  key={label}
                  href={label === "发邮件" ? "mailto:yangkaidi@qfgc.cn?subject=首客方向包试点咨询" : "#contact"}
                  className="contact-channel-card"
                >
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <small>{note}</small>
                </a>
              ))}
            </div>
          </div>
          <aside className="final-contact-card" aria-label="加微信后发送内容">
            <span className="final-contact-kicker">加微信后直接发</span>
            <strong>产品页 + 想找第一批客户</strong>
            <div className="final-contact-steps">
              {finalCtaSteps.map(([label, title, note]) => (
                <article key={title}>
                  <mark>{label}</mark>
                  <div>
                    <b>{title}</b>
                    <small>{note}</small>
                  </div>
                </article>
              ))}
            </div>
            <p className="final-contact-proof">只看公开信息，不卖名单，不自动发送；证据不足会直接标记。</p>
          </aside>
        </section>
      </section>
      <ContactActionButtons variant="sticky" />
    </main>
  );
}
