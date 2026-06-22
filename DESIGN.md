---
version: "alpha"
name: "Launch Compiler Ledger"
description: "An editorial-operations design system for turning scattered product materials into reviewable launch distribution packs."
colors:
  primary: "#13242D"
  secondary: "#5D6B74"
  tertiary: "#E86A33"
  tertiary-container: "#F7B08B"
  neutral: "#F5EEDF"
  surface: "#FFF9F1"
  surface-strong: "#E7DDCE"
  success: "#1E7A5C"
  warning: "#B85D1C"
  danger: "#A33B32"
  on-primary: "#FFFFFF"
  on-tertiary: "#FFFFFF"
  on-danger: "#FFF7F5"
typography:
  display:
    fontFamily: "Space Grotesk"
    fontSize: 3.5rem
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.03em
  h1:
    fontFamily: "IBM Plex Sans"
    fontSize: 2.5rem
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: -0.02em
  h2:
    fontFamily: "IBM Plex Sans"
    fontSize: 1.6rem
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "IBM Plex Sans"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Space Grotesk"
    fontSize: 0.8rem
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: 0.08em
rounded:
  sm: 6px
  md: 14px
  lg: 24px
spacing:
  xs: 6px
  sm: 12px
  md: 20px
  lg: 32px
  xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 14px
  panel-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
    padding: 24px
  review-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-danger}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 12px
---

## Overview

This system should feel like a cross between a newsroom desk, a launch control room, and a product review ledger.

The product is not a playful writing toy. It is a compiler for launch assets, so the interface should balance warmth with operational clarity.

The desired impression is:

- Editorial, not dashboard-generic
- Sharp, not sterile
- High-trust, not hype-heavy
- Structured, not cramped

## Colors

The palette starts from ink, paper, and one assertive action color.

- Primary is the ink color for headings, navigation, and review-critical text.
- Secondary is for metadata, rails, dividers, timestamps, and supportive notes.
- Tertiary is the action color. It should signal compile, publish, export, or confirm.
- Neutral and surface colors keep the workspace warm and human, closer to printed paper than flat white.
- Success, warning, and danger colors should read like review states, not celebratory confetti.

Avoid purple gradients, neon SaaS blues, or dark-mode-first palettes unless a later product decision explicitly changes the design direction.

## Typography

Typography should carry hierarchy without relying on oversized cards or loud illustration.

- Space Grotesk is reserved for labels, system accents, and major hero moments.
- IBM Plex Sans is the working typeface for dense operational reading and long-form review.
- Headlines should be compact and confident.
- Body text must remain highly readable in long review flows.

## Layout

The preferred layout language is broad horizontal framing with strong sectional rhythm.

- Use wide canvases, clear rails, and grouped panels.
- Major screens should feel like worktables with explicit zones: source input, truth model, compiled outputs, and issues.
- Keep spacing generous around headers and transitions.
- Mobile layouts should stack into narrative sections instead of shrinking desktop panels blindly.

## Elevation & Depth

Depth should be subtle.

- Prefer border contrast, paper layering, and shadow restraint over floating glassmorphism.
- Use stronger depth only for overlays, compare states, or export confirmation moments.
- Review warnings may be more saturated, but still grounded.

## Shapes

Shapes should feel deliberate and slightly architectural.

- Default panels use large rounding.
- Action controls use medium rounding.
- Review chips and inline status markers use small rounding.
- Avoid pill-everything styling.

## Components

Key component behaviors:

- Primary buttons should look like decisive production actions.
- Panels should read as paper blocks containing structured evidence.
- Danger and review states should foreground risk without turning the whole page alarmist.
- Tables, diff blocks, and issue cards should feel denser and more editorial than typical SaaS analytics views.

## Do's and Don'ts

Do:

- Make evidence, claims, and issues easy to compare side by side.
- Use typography and spacing to build authority.
- Let the product feel operational and publish-ready.
- Keep room for screenshots, proofs, and source traces.

Don't:

- Turn the product into a generic pastel AI dashboard.
- Hide critical review warnings behind soft low-contrast styling.
- Make every page card-based if a ledger, table, or split-view is more truthful.
- Treat generated images as decoration; they must support launch credibility.---
version: alpha
name: Signal Foundry
description: Editorial command-room visual system for a launch distribution compiler that turns messy product truth into reviewable, publishable asset packs.
colors:
  primary: "#10212B"
  secondary: "#5E6A70"
  tertiary: "#FF6A3D"
  accent: "#0FA3B1"
  neutral: "#F4EFE6"
  surface: "#FFFCF6"
  border: "#D7CFC2"
  success: "#1F8A70"
  warning: "#C46A13"
  on-primary: "#FFFDF8"
  on-tertiary: "#FFF7F1"
  on-accent: "#F3FEFF"
typography:
  h1:
    fontFamily: "Space Grotesk, Noto Sans SC"
    fontSize: 3.4rem
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: -0.04em
  h2:
    fontFamily: "Space Grotesk, Noto Sans SC"
    fontSize: 2.2rem
    fontWeight: 650
    lineHeight: 1.08
    letterSpacing: -0.03em
  body-md:
    fontFamily: "Instrument Sans, Noto Sans SC"
    fontSize: 1rem
    fontWeight: 450
    lineHeight: 1.6
  body-sm:
    fontFamily: "Instrument Sans, Noto Sans SC"
    fontSize: 0.92rem
    fontWeight: 430
    lineHeight: 1.55
  label-caps:
    fontFamily: "IBM Plex Sans Condensed, Noto Sans SC"
    fontSize: 0.78rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.08em
  mono:
    fontFamily: "IBM Plex Mono"
    fontSize: 0.9rem
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 14px
  lg: 24px
spacing:
  xs: 6px
  sm: 12px
  md: 20px
  lg: 32px
  xl: 56px
components:
  app-shell:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 24px
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    padding: 14px
  button-secondary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    padding: 14px
  evidence-chip:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    padding: 10px
  issue-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 20px
---

## Overview

Signal Foundry is not a playful AI toy. It should feel like an editorial control room for launch operators: grounded, evidence-led, a little industrial, and ready for scrutiny.

The interface should suggest that messy product inputs are being processed into structured, publishable objects. Think matte paper, instrument panels, marked-up layouts, and calm but deliberate contrast.

## Colors

- Primary uses deep ink for strategic text, navigation, and anchor surfaces.
- Tertiary is a heat signal, not a decorative accent. Reserve it for calls to action, compile actions, and important status changes.
- Accent is used for evidence, traceability, and supporting annotations.
- Neutral and surface colors should keep the product feeling editorial and tactile rather than glossy SaaS.

## Typography

- Headlines should feel compact, forceful, and contemporary.
- Body text should stay highly readable across Chinese and English product materials.
- Labels should feel like operating tags and metadata, not fashion branding.
- Mono is for provenance, source labels, rule IDs, and export-oriented views.

## Layout

Use strong sectional blocks, visible gutters, and clear scanning lanes. Preferred compositions are split panes, review tables, evidence sidebars, and stacked cards with visible hierarchy.

Spacing should be generous enough for review work, but not soft. This product is about structured judgment.

## Elevation & Depth

Prefer depth from borders, inset panels, paper layering, and subtle shadows. Avoid glassmorphism, neon glow, and generic dark-dashboard tropes.

## Shapes

Corners should be softened, not pill-shaped. The product should look engineered and human-reviewed, not bubbly.

## Components

- Panels are the dominant container for truth model sections, review findings, and export objects.
- Primary buttons should feel urgent and accountable.
- Evidence chips should tag claims, sources, and proof fragments.
- Issue cards should foreground gaps, contradictions, and missing support.

## Do's and Don'ts

- Do make the product feel like a publishing instrument.
- Do keep screens readable when they contain dense structured content.
- Do show evidence and claims as first-class visual objects.
- Do not design it like a generic AI chat shell.
- Do not overuse gradients, mascots, or whimsical illustration.
- Do not make the interface feel like a CRM or social scheduling tool.