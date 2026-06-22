# China Creative Collector Design

## Product Boundary

The collector supports the fixed chain `product materials -> truth model -> launch distribution pack`. It is not a generic crawler, posting bot, or content download tool.

## Goal

Build a China-first creative intelligence collector that helps the compiler stop guessing. The first production slice should turn domestic platform trend evidence into structured pattern signals that can influence copy, visual rhythm, and video timeline generation.

## Source Policy

The initial source registry is deliberately conservative:

1. `douyin-trend-manual-public`: public Douyin/Juliang trend research, keyword lists, creator-observed links, or authorized exports.
2. `xiaohongshu-trend-manual-public`: public Xiaohongshu trend research, public ranking summaries, creator-observed links, or authorized exports.

Every source must declare:

1. `noLoginRequired`
2. `metadataOnly`
3. `noBulkVideoDownload`
4. A compliance note that includes `不绕过平台反爬` and `不下载原视频`

## Stored Objects

The collector stores only structured evidence:

1. Collection source
2. Collection run
3. Candidate case metadata
4. Analysis result
5. Pattern hints

It must not store third-party raw video, raw music, raw voiceover, copied captions, cookies, account data, or private creator data.

## Runtime Behavior

For the MVP, the collector returns deterministic candidate cases from the current product truth model and built-in compliant source metadata. This keeps the product demo stable while leaving adapter seams for future paid APIs, authorized exports, or user-approved reference links.

## UI Acceptance

The assets page must expose a compact evidence panel titled `自动采集国内爆款案例` that explains:

1. Where candidate cases come from.
2. How many candidates are ready.
3. That the current slice is `无登录`, `只采集元数据`, and `不下载原视频`.

## Future Adapter Boundary

Future live adapters can be added behind the same contracts if they satisfy the same guardrails:

1. Official API or authorized export preferred.
2. Public trend pages may be collected as metadata only.
3. User-provided links may be analyzed only when content is publicly accessible or the user has rights to use it.
4. No login bypass, anti-scrape bypass, or bulk media download.
