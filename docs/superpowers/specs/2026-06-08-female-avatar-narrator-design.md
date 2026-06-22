# Female Avatar Narrator Design

## Goal

Align the right-bottom explainer character with the current female `marin` narration voice so the preview feels like one coherent short-video creator, not a mismatched voice-over pasted on top.

## Approved Direction

Use a friendly female creator assistant with orange-red brand accents, headset or creator-tool details, and clearly different poses for enter, talk, emphasize, pause, and close.

## Scope

- Replace the current boy/neutral guide avatar references with a female narrator avatar set.
- Prefer a `gpt-image-2` generated raster character pack when the user explicitly requests image-2 quality.
- Keep the existing `avatarMotion` contract and five-pose structure.
- Preserve the product chain: product materials -> truth model -> launch distribution pack.
- Do not introduce a new video schema, voice schema, connector schema, or external posting automation.

## Interaction

The avatar remains anchored bottom-right. The motion classes continue to drive entrance, speaking, emphasis, pause, and close states. UI labels should describe the character as a female creator/narrator when the generated voice is female.

## Image-2 Character Pack

Generate one consistent five-pose character sheet with `gpt-image-2`, using a flat chroma-key background so the local alpha-removal step can export transparent PNGs. Split the sheet into enter, talk, emphasize, pause, and close assets, then wire those PNGs into the existing preview and export surfaces.

## Verification

Run avatar preview/render contracts, avatar explainer contract, lint, and build. Browser-check the video preview page if the in-app browser control is available.
