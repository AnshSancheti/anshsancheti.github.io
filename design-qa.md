# Product Design QA — Index Cabinet corrective pass

## Source visual truth

- Selected direction B: `/Users/claude/.openclaw/agents/main/agent/codex-home/generated_images/01a072ed-873d-7152-bd4f-affa580bb7bf/exec-e29390fe-00d0-4d77-a54d-ffe8c1a203e9.png`
- Original: 1487 × 1058 px. Normalized comparison: `/tmp/drawer-polish-qa/source-normalized.png`, 1440 × 1024 px.

## Final implementation evidence

- Desktop: `/tmp/drawer-polish-qa/desktop-final.png`, 1440 × 1024 CSS viewport, device scale factor 1.
- Mobile: `/tmp/drawer-polish-qa/mobile-final.png`, 390 × 844 CSS viewport, device scale factor 1.
- Encoded-video orientation proof: `/tmp/index-cabinet-demo-v2-proof.jpg`, extracted from the MP4 at 3 seconds.
- Video: `/tmp/index-cabinet-demo-v2.mp4`, 30.0 seconds, 1440 × 900, H.264.

## Corrective comparison

The earlier QA result was invalidated by direct user feedback: the delivered MP4 was vertically inverted, and the first implementation interpreted the composition too loosely. This pass treats that as a failed gate, not a cosmetic follow-up.

Reference and implementation were reopened side by side at 1440 × 1024. The corrected implementation now matches the reference geometry:

- content column: 960 px;
- cabinet outer width: 754 px;
- active file body: approximately 622 × 285 px;
- active file top: approximately 185 px in the viewport;
- cabinet front: 154 px tall, beginning around 665 px;
- About rule begins around 847 px;
- project files resolve into four compact, fully readable rows.

The material treatment was rebuilt after the geometry match: tapered cabinet sides, recessed cavity, warm layered paper, edge highlights, subtle paper grain, dark textured face, raised metal label frame, fasteners, pull, and cast shadow. The selected file now uses the reference's short left tab, uppercase editorial title, paired rules, compact description, and restrained orange state accent.

The cabinet front is a project-local raster asset derived from the selected reference through the built-in image-generation workflow: `src/portfolio/assets/index-cabinet-front-v2.png`. Live HTML supplies the label text and every interactive folder; the raster is limited to the physical material and hardware that should not be approximated with interface primitives.

The implementation preserves the site's real eleven-project corpus, live links, and dynamic selection states rather than baking the reference text into an image.

## Findings and verification

- P0: none.
- P1: none.
- P2: none after the corrective rebuild.
- P3: the browser-rendered material remains intentionally cleaner than the generated mock's photographic surface noise.
- Desktop production render: no horizontal overflow; zero captured Chrome console errors.
- Mobile at 390 px: all eleven tabs remain available; no horizontal overflow.
- Interaction: pointer selection, hover, Arrow/Home/End browsing, Escape close, reopen, and hash deep links verified.
- Accessibility: semantic buttons and links, `aria-expanded`, `aria-controls`, closed links removed from tab order, keyboard focus follows selection, reduced-motion path retained.
- Automated tests: 11/11 passing.
- Production build: passing.
- Recording: captured from the production build through real Chrome input events. A frame extracted from the encoded MP4 confirms the delivered file is upright.

## Comparison history

1. Initial prototype proved the interaction but was visually schematic.
2. First Index Cabinet pass was incorrectly marked passed: folder density and overall placement improved, but the cabinet remained flat and the video encoder inverted every frame.
3. Corrective pass re-measured the selected mock, rebuilt proportions and record hierarchy, and removed the encoder's vertical transform.
4. Asset correction replaced approximate cabinet-front primitives with a source-matched raster material treatment while preserving live folder controls and label content.
5. Final desktop/mobile comparison and encoded-file extraction found no remaining P0/P1/P2 issues.

final result: passed
