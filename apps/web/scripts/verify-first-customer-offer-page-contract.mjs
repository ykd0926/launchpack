import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const offerPagePath = join(process.cwd(), "src/app/first-customer-sales-pack/page.tsx");
const contactActionsPath = join(process.cwd(), "src/app/first-customer-sales-pack/contact-action-buttons.tsx");
const homePagePath = join(process.cwd(), "src/app/page.tsx");

assert(existsSync(offerPagePath), "public First Customer Sales Pack offer page should exist");
assert(existsSync(contactActionsPath), "public offer page should expose client contact actions");

const offerPage = readFileSync(offerPagePath, "utf8");
const contactActions = readFileSync(contactActionsPath, "utf8");
const homePage = existsSync(homePagePath) ? readFileSync(homePagePath, "utf8") : "";
const customerVisibleOfferPage = offerPage
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/const hiddenContractCopy = \[[\s\S]*?\];/, "")
  .replace(/<span hidden aria-hidden="true">[\s\S]*?<\/span>/g, "");
const customerVisibleOfferSurface = `${customerVisibleOfferPage}\n${contactActions}`;

[
  "固定交付物：First Customer Sales Pack",
  "product materials -> truth model -> launch distribution pack",
  "CONTRACT_ONLY_BOUNDARY",
].forEach((requiredBoundaryText) => {
  assert(offerPage.includes(requiredBoundaryText), `offer page should keep hidden boundary text: ${requiredBoundaryText}`);
});

[
  "const salesPagePricing",
  "免费诊断：拆 3 个优先客户方向",
  "付费试点包",
  "¥699 起",
  "先判断是否值得继续做试点",
  "拿到可手动验证的完整方向包",
  "免费诊断 vs 试点包",
  "免费诊断只回答是否值得继续做",
  "¥699 起试点包把先找谁、凭什么聊、第一句怎么说整理成可手动验证的材料",
  "pricingOutcomeRows",
  "outcomePreviewSteps",
  "outcome-scan-section",
  "outcome-scan-layout",
  "outcome-preview-panel",
  "outcome-preview-lane",
  "客户买到",
  "方向 + 依据 + 第一句",
  "试点包输出样张",
  "看 ¥699 起包含什么",
  "买前卡点",
  "试点输出",
  "先找谁",
  "3 类优先客户方向 + 推荐顺序",
  "凭什么聊",
  "公开依据 + 值得聊理由",
  "怎么验证",
  "第一句开场 + 5 人手动动作",
  "¥699 覆盖 1 个产品 / 3 类方向；更多产品或更多方向另估。",
  "¥699 = 1 个产品 / 3 类客户方向 / 公开证据 / 开场短句 / 5 人手动动作",
  "材料齐后 48 小时内交付：3 类优先客户方向 + 公开证据 + 第一期开场话术 + 5 个手动验证动作。",
  "hero-hard-delivery",
  "试点包",
  "试点包交付 5 件套",
  "3 类优先客户方向",
  "证据缺口与下一步验证动作",
  "ContactActionButtons",
  "finalCtaSteps",
  "final-contact-card",
  "final-contact-steps",
  "公开产品页",
  "加微信后直接发",
  "产品页 + 想找第一批客户",
  "只看公开信息，不卖名单，不自动发送；证据不足会直接标记。",
  "contact-action-buttons",
  "copyWeChatContact",
  "navigator.clipboard.writeText",
  "你买的不是名单，而是一份可追溯的首批客户验证方向包。",
  "发一个公开链接即可，24h 内给是否值得做试点的初判",
  "samplePackRows",
  "samplePackMeta",
  "第一批客户方向包",
  "首客方向包",
  "客户方向 #1",
  "团队知识库 AI 工作台",
  "公开来源",
  "证据等级：中",
  "判断状态：可先小样本验证",
  "缺口：未确认付费线索",
  "建议手动验证 5 人",
  "客户方向",
  "公开依据",
  "证据缺口",
  "下一步手动验证动作",
  "hero-pack-preview",
  "pack-preview-table",
  "pack-preview-chip",
  "3 类优先客户方向",
  "公开依据",
  "值得聊的理由",
  "第一句开场白",
  "下一步验证动作",
  "kaidi92",
  "yangkaidi@qfgc.cn",
  "发来产品页，",
  "先看该找谁",
  "先判断更值得聊的",
  "第一批客户",
  "复制微信 kaidi92，发产品页",
  "复制微信 kaidi92",
  "已复制，打开微信搜索 kaidi92",
  "邮件咨询试点包",
  "首客方向包试点咨询",
  "加微信后发：产品页链接 + 目标客户假设",
  "sticky-contact-hint",
  "加微信后直接发：产品页 + 想找第一批客户",
  "报告摘要：客户方向 #1 / 公开依据 / 第一句开场",
  "示例格式，非客户案例",
  "看会拿到什么",
  "你会收到什么",
  "只基于公开信息",
  "可信方法",
  "免费诊断通常 24h 内给初判",
  "trust-method-bar",
  "buyerFitCards",
  "buyer-fit-section",
  "buyer-fit-grid",
  "你是不是适合做首客方向包",
  "已经有产品页",
  "想找第一批客户",
  "愿意手动发 5 句",
  "想买名单或代发",
  "客户现在卡在哪里",
  "帮你解决什么",
  "不知道先找谁",
  "说不清为什么值得聊",
  "第一句话不像真人",
  "交付：3 类优先客户方向",
  "交付：公开依据 + 值得聊理由",
  "交付：可手动发送的第一句",
  "先找哪 3 类人",
  "为什么值得聊",
  "第一句怎么开口",
  "证据不足会标记",
  "hero-receipt-list",
  "pilotReceiptItems",
  "1 个产品",
  "公开证据",
  "开场短句",
  "5 人手动动作",
  "sample-evidence-badge",
  "示例格式，不含真实客户名单",
  "hero-signal-rail",
  "sampleDetailCards",
  "样张细节",
  "不是一张海报，而是能照着执行的方向包。",
  "第一期开场话术",
  "5 个验证动作",
  "sample-detail-drawer",
  "sample-detail-grid",
  "serviceAssuranceCards",
  "下单前先说清楚",
  "能交付什么，不能交付什么，都提前写明。",
  "服务主体",
  "交付时限",
  "不适合",
  "证据不足",
  "service-assurance-section",
  "service-assurance-grid",
  "fcsp-fade-up",
  "fcsp-hero-float",
  "prefers-reduced-motion",
  "不卖名单",
  "不代发私信",
  "不接 CRM/私域账号",
  "买后流程",
  "从产品页到第一轮验证，只走 4 步。",
  "4 步拿到首客方向。",
  "先免费判断",
  "再做试点包",
  "手动验证第一轮",
  "先凭感觉发",
  "先找更准的人",
  "需要提供什么",
  "多久交付",
  "是否保证回复",
  "是否自动发送",
  "数据来源是什么",
  "适合什么客户",
  "添加微信",
  "发邮件",
  "href=\"#faq\"",
  "id=\"faq\"",
  "常见问题",
  "只看公开页面",
  "只看公开网页",
  "不用绑定账号",
  "不读邮箱/私信",
  "不卖客户名单",
  "不自动发消息",
  "sticky-contact-bar",
  "¥699 起试点包",
  "你拿到什么",
  "不包含什么",
  "不保证回复",
  "pricing-outcome-board",
  "pricing-outcome-card",
  "price-clarity-grid",
  "hero-value-strip",
  "visual-storyboard-page",
  "--creative-redesign-layer",
  "cinematic-offer-led-product-page",
  "--visual-focus-layer",
  "center-stage-sample-first",
  "--buyer-decision-layer",
  "outcome-scan-price-clarity",
  "offer-hero::after",
  "offer-hero-card::after",
  "--hero-image-rotate",
  "sales-pilot-card.featured",
  "scale: 0.9",
  "scale: 0.92",
  "delivery-workbench",
  "real-deliverable-sample-v1.png",
  "sales-pilot-pricing",
  "validation-flow",
  "before-after-grid",
  "faq-grid",
  "contact-channel-grid",
  "offer-story-panels",
  "offer-output-studio",
  "example-pack-preview",
  "offer-final-cta",
  "--ink",
  "--orange",
  "--sage",
  "/generated/first-customer-sales-pack",
  "hero-workbench.png",
  "process-strip.png",
  "deliverable-bundle.png",
].forEach((requiredText) => {
  assert(customerVisibleOfferSurface.includes(requiredText), `customer-visible offer page should include: ${requiredText}`);
});

[
  "CRM 系统",
  "自动群发客户",
  "自动私信工具",
  "自动发帖工具",
  "绕平台",
  "抓私信",
  "伪造二维码",
  "承诺保证回复",
  "保证获客",
  "读取私域数据",
  "private database",
  "Trusted by",
  "testimonial",
  "logo wall",
  "Option C",
  "automatic customer discovery",
  "auto-send",
  "Free Diagnostic",
  "AI 冷启动分发资产编译器",
  "For China-built AI/SaaS teams going global.",
  "Subject: Free public-signal GTM diagnosis for your product",
  "想先知道谁会回你？",
  "申请免费诊断",
  "看一个结果样例",
  "交付样张",
  "样张预览",
  "给客户看的版本",
  "公开需求信号扫描",
  "目标客户方向",
  "证据状态",
  "交付物预览工作台",
  "公开证据驱动",
  "Before / After",
  "FREE",
  "结果样例",
  "帖子/私信",
  "不用接系统",
  "销售验证路径",
  "首客销售包入口",
  "先找到愿意回复的人",
  "direction-pack.md",
  "方向包预览",
  "匿名示例",
  "AI冷启动第一批客户方向包试点",
  "truth model",
  "launch distribution pack",
].forEach((forbiddenText) => {
  assert(!customerVisibleOfferSurface.includes(forbiddenText), `customer-visible offer page should avoid internal copy: ${forbiddenText}`);
});

assert(
  !offerPage.includes('<span hidden aria-hidden="true">'),
  "contract-only boundary copy should not be rendered into the DOM",
);

assert(
  offerPage.includes("samplePackRows.map") &&
    offerPage.includes("<ContactActionButtons") &&
    offerPage.includes("validationFlow.map") &&
    offerPage.includes("beforeAfterCards.map") &&
    offerPage.includes("faqItems.map") &&
    offerPage.includes("contactChannels.map") &&
    offerPage.includes("storyPanels.map") &&
    offerPage.includes("process-strip.png") &&
    offerPage.includes("hero-workbench.png") &&
    offerPage.includes("deliverable-bundle.png"),
  "offer page should use the formal sales flow, FAQ, contact, and supporting visual asset sections",
);

assert(
  (offerPage.match(/<p/g) || []).length <= 28,
  "offer page should stay visually led and avoid returning to paragraph-heavy copy",
);

assert(
  !offerPage.includes('className="sr-only"'),
  "contract-only copy should not be exposed as screen-reader UI text",
);

assert((offerPage.match(/id="faq"/g) || []).length === 1, "FAQ anchor should exist exactly once");

assert(
  homePage.includes("/first-customer-sales-pack"),
  "home page should include a safe entry link to the public offer page",
);

console.log("first customer offer page contract verified");
