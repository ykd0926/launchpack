# China Creative Intelligence DB Design

## Goal

Add a China-first creative intelligence layer so platform materials are compiled from product truth plus proven domestic content patterns, instead of relying on generic guesses.

The first version covers:

- Douyin short video patterns.
- Xiaohongshu graphic note patterns.
- User-provided reference videos or notes.
- Curated seed examples maintained inside the product.

## Product Boundary

This is not a crawler product and not a content spy tool. It supports the fixed chain:

`product materials -> truth model -> launch distribution pack`

The intelligence layer stores reusable pattern analysis, not copied competitor assets.

## Data Policy

The MVP only stores:

- Platform.
- Category.
- Case summary.
- Performance signal labels.
- Copy pattern.
- Visual pattern.
- Video timeline pattern.
- Compliance guards.
- Source metadata and permission notes.

It does not store full third-party videos, raw private comments, personal data, or scraped account histories.

## First-Phase Sources

- Douyin: Douyin Index / 巨量算数, 巨量创意, public hot video links, and user-provided references.
- Xiaohongshu: 蒲公英 / 聚光 / 灵犀, 新红, 千瓜, public hot note links, and user-provided references.
- Video Channels, Bilibili, Kuaishou: reserved for later, not MVP.
- TikTok, Meta, Product Hunt, foreign ad libraries: excluded from this China-first MVP.

## Runtime Flow

1. Product truth is derived from uploaded product materials.
2. The compiler selects a domestic creative pattern by channel, product category, proof style, and usage scene.
3. Platform copy and video scenes inherit hook style, subtitle density, visual direction, timeline beats, and compliance guards.
4. The assets page shows the selected pattern as evidence so the user knows the material is not guessed.

## Acceptance Criteria

- A durable `china-creative-intelligence` module exists.
- It contains Douyin and Xiaohongshu seed cases.
- It exposes a selector that returns copy, visual, video, performance, and compliance guidance.
- The Xiaohongshu and Douyin compilers consume the selector.
- The assets page shows the selected domestic pattern evidence.
- Contract tests fail if the module or wiring is removed.
