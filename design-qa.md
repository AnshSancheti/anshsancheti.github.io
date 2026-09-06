# Product Design QA — Index Cabinet rebuild

## Source visual truth

- Selected direction B: `/Users/claude/.openclaw/agents/main/agent/codex-home/generated_images/01a072ed-873d-7152-bd4f-affa580bb7bf/exec-e29390fe-00d0-4d77-a54d-ffe8c1a203e9.png`
- Original: 1487 × 1058 px.
- Normalized desktop comparison: `/tmp/drawer-polish-qa/source-normalized.png`, 1440 × 1024 px.

## Implementation evidence

- Desktop open: `/tmp/drawer-polish-qa/desktop-final.png`, 1440 × 1024 CSS viewport, device scale factor 1.
- Desktop closed: `/tmp/drawer-polish-qa/desktop-closed.png`, 1440 × 1024 CSS viewport, device scale factor 1.
- Mobile open: `/tmp/drawer-polish-qa/mobile-final.png`, 390 × 844 CSS viewport, device scale factor 1.

## Rebuild rationale

The two previous QA passes were invalidated by direct user feedback. The first was vertically inverted and visually schematic. The second matched bounding boxes but still read as a web grid placed behind a photographed drawer front.

This rebuild uses the complete cabinet as one coherent visual system rather than constructing its visible materials with CSS. The open and closed states each include the full physical object: raised record, irregular folder edges, side rails, recessed cavity, front depth, hardware, shadows, paper texture, and shared lighting. Source-matched transparent raster assets provide those non-interface visuals. Live HTML remains responsible for every project label, record field, link, focus state, and interaction.

## Direct comparison

Reference B and the open implementation were inspected together at 1440 × 1024. The implementation follows the reference's object geometry and hierarchy:

- one raised record with the same short tab silhouette and orange edge;
- four compact rows of staggered physical folders;
- coherent occlusion between record, folders, rails, and cabinet face;
- matching cabinet width, front depth, centered metal label frame, and cast shadow;
- restrained cream, ink, and orange palette;
- header, section rule, cabinet, About block, and footer aligned to the same overall composition.

Differences in tab labels, metadata, description length, and project title are intentional: the implementation uses the site's real eleven-project corpus rather than baking the mock's sample text into an image.

## Findings and verification

- P0: none.
- P1: none.
- P2: none after the complete-object rebuild.
- Open state, closed state, and state transition inspected independently.
- Closed-state live project count corrected to remain centered inside the metal label slot.
- Desktop: no horizontal overflow; zero captured Chrome console errors.
- Mobile at 390 px: no horizontal overflow; all eleven project controls remain available.
- Interaction: pointer selection, hover, Arrow/Home/End browsing, Escape close, reopen, and hash deep links retained.
- Accessibility: semantic buttons and links, `aria-expanded`, `aria-controls`, keyboard focus management, and reduced-motion behavior retained.
- Automated tests: 11/11 passing.
- Production build: passing.

## Comparison history

1. Initial prototype proved the interaction but was visually schematic.
2. First Index Cabinet pass was incorrectly marked passed and produced an inverted recording.
3. Second pass improved geometry but remained a hybrid of a flat web stack and a cabinet-front photograph.
4. Current rebuild replaces the entire visible object with source-matched open and closed visual states while retaining live content and controls.

final result: passed
