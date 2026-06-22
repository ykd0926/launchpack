# China Creative Import Persistence Design

## Goal

Turn authorized export parsing from a temporary page preview into project-level evidence that can influence the launch distribution pack.

## Data Model

Add `creativeImports` to `FirstSliceProject`. Each record stores:

1. Source label.
2. Import timestamp.
3. Row count.
4. Platforms.
5. Top creative signals.
6. Candidate cases.
7. Analysis results.
8. Policy summary.

The system must not store the raw pasted table. The stable boundary is `不保存用户粘贴的原始表格文本`; only parsed metadata and pattern hints are stored.

## Runtime Flow

1. User pastes authorized export text in the assets page.
2. The browser parses and previews it.
3. User clicks `保存到项目`.
4. The API validates and calls `saveChinaCreativeAuthorizedExport`.
5. Project is synchronized.
6. `deriveProductTruth` emits `creativeImportSignals` and `creativeImportCaseTitles`.
7. `selectChinaCreativePattern` and the collector consume those signals.
8. Later material previews and exports use the refreshed truth model.

## Non-Goals

1. No platform login.
2. No crawler.
3. No third-party raw video download.
4. No publish/writeback schema change.
