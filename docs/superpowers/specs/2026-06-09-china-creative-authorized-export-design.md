# China Creative Authorized Export Design

## Purpose

Give the creative collector a safe first real-data input: users can paste metadata they have permission to export from domestic trend tools, public ranking summaries, or their own creator research sheets. The system parses that table into candidate cases and pattern hints without logging in to any platform or downloading third-party media.

## Accepted Input

The first slice accepts pasted CSV or tab-separated table text with flexible Chinese or English headers. Supported concepts:

1. Platform: Douyin or Xiaohongshu.
2. Title.
3. URL or public reference.
4. Category.
5. Like/collect/comment/share metrics.
6. Tags or observed patterns.
7. Duration.

Missing optional columns should not block parsing. Missing platform falls back to the current source context or keyword detection.

## Data Boundary

The importer only creates metadata rows and candidate pattern hints. It must communicate:

1. `仅解析用户有权导出的案例元数据`
2. `不会登录平台`
3. `不会下载原视频`
4. `不会复制第三方原文案`

## UI Behavior

The assets page gets a compact panel where users can paste authorized export text and immediately see:

1. Parsed row count.
2. Detected platforms.
3. Top candidate titles.
4. Suggested creative signals.

The pasted data is processed in the browser for this slice. Persistence and scheduled adapters are future work.

## Product Fit

This supports the fixed chain `product materials -> truth model -> launch distribution pack`: imported domestic cases improve pattern selection, but the final output is still a launch distribution pack for the user's product.
