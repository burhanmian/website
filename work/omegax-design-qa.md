# OmegaX case study — 25 November 2026

Implemented `omegax.html`, `omegax.css`, and `omegax.js`; linked as the first catalogue item and from the shared studio project presentation.

## Sources and direction

Read the supplied omegaX_wip_full.pdf (42 pages), omegaX_diagram_pack.pdf (9 pages), and Undaunted_f.pdf. Original product captures and diagrams were extracted from the full PDF and encoded as WebP. No synthesized product imagery or invented results. Undaunted informed the dark continuous canvas, image scale, alternating text placement, and chapter pacing. OmegaX keeps its own teal palette and technical content.

Six chapters cover context, interface, architecture, training, held-out results, and outstanding work. The inference detail can expand; every screenshot and diagram can open in a keyboard-accessible image dialog with fit/actual-size controls. Original evaluation capture contains an undefined selection field; its caption explicitly identifies the discrepancy. The transfer smoke run is separated from the frozen-probe baseline results. Source limitations remain visible.

## Playwright audit

Chromium (installed Google Chrome), viewport widths 390, 768, and 1440. All 12 main content images loaded; no document horizontal overflow and no page errors. Desktop and mobile screenshots inspected for hero typography, diagram placement, and results-table readability. Table regions may scroll locally at narrow widths.

Verified image enlargement and actual-size toggle, Escape dismissal, focus restoration, inference expansion, and the portfolio-to-case-study link. Simulated failed catalogue request: retry message appears, story still opens, and retry restores the catalogue after the failed route is removed. Existing 20 motion tests passed; syntax and diff whitespace checks passed.

This audit covers the case study and catalogue integration, not a fresh full audit of 3D character animation. Research results were transcribed, not independently reproduced. No deployment performed.

## Curated revision
User requested Atom Research attribution and only the strongest material. Added “A product of Atom Research” to the hero, footer, metadata and portfolio entry. Reduced six chapters to four and twelve images to three: workspace, research/data, and architecture. Removed repetitive prediction captures, the flawed evaluation screenshot, training internals, detailed matrices, and roadmap. Kept accurately qualified baseline results and a short research-use note. Playwright checked 390px and 1440px: all three images loaded, no overflow or page errors, and image dialog Escape dismissal passed.

## Product ambition revision
Strengthened the product headline and explained the connected data → training → version → evaluation workflow. Added a compact, documented transfer-training milestone (~86.1% accuracy after one epoch), explicitly separate from the baseline models. Added a proposed next phase covering version comparison, additional modalities, and research pilots, with a contact link. No invented training trends, live status, customers, or clinical outcomes. Playwright checks at 390px and 1440px found no page errors or horizontal overflow; desktop proposed-direction screenshot reviewed.

## Graduate research portfolio revision — 26 November 2026
Reframed as an ongoing Atom Research project with a research question, implemented scope, specialist rationale, documented baseline findings, error analysis, and future experiments including a clearly proposed interaction study. Removed the unsupported ~95,000 current-stage count. No individual authorship allocation, dataset provenance, active-run metrics, or user-study outcomes invented. Playwright: 390px and 1440px, images load, no horizontal overflow, no broken chapter anchors, no page errors; desktop research-direction screenshot reviewed.
