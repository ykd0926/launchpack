# Creative Import Signal Output Design

## Goal

Make saved domestic creative import signals visibly affect the final material pack. Users should see that imported cases change the output rhythm, not just the analytics panel.

## Signal Profile

The compiler derives a small profile from `creativeImportSignals`:

1. `hasHookCue`: signals like `前三秒钩子`.
2. `hasLargeMaterialCue`: signals like `大画面素材`.
3. `hasTypingCue`: signals like `打字机字幕`.
4. `hasCollectCue`: signals like `收藏型标题` or `高收藏`.
5. `importedSignalLabel`: a short label shown in support lines and page hints.

## Output Effects

For Douyin video:

1. Hook scene becomes shorter and more direct when hook cues exist.
2. Visual instructions mention large material layout and typing cue only when imported signals justify them.
3. Scene support lines include `导入案例节奏`.

For Xiaohongshu copy:

1. Titles lean toward collectible wording when collect cues exist.
2. Body references that the rhythm came from imported cases without exposing internal analysis labels.

For the assets page:

1. Show that saved signals are applied to video rhythm.
2. Show that saved signals are applied to image-text copy.

## Non-Goals

1. Do not copy third-party captions.
2. Do not expose internal hook formulas as final user-facing copy.
3. Do not alter publish/writeback schema.
