# Product Design QA — Per-project retrieval

## Source visual truth

- Selected direction B: `/Users/claude/.openclaw/agents/main/agent/codex-home/generated_images/01a072ed-873d-7152-bd4f-affa580bb7bf/exec-e29390fe-00d0-4d77-a54d-ffe8c1a203e9.png`
- Original: 1487 × 1058 px.
- Normalized desktop reference: `/tmp/drawer-polish-qa/source-normalized.png`, 1440 × 1024 px.

## Implementation evidence

- Direct same-viewport comparison: `/tmp/drawer-polish-qa/source-vs-retrieval.png`.
- Desktop settled state: `/tmp/drawer-polish-qa/desktop-final.png`, 1440 × 1024 CSS viewport, density 1.
- Mobile settled state: `/tmp/drawer-polish-qa/mobile-final.png`, 390 × 844 CSS viewport, density 1.
- Right-tab retrieval sequence: `/tmp/drawer-polish-qa/retrieve-right-000.png`, `retrieve-right-170.png`, `retrieve-right-410.png`, `retrieve-right-760.png`.
- Right-to-center replacement sequence: `/tmp/drawer-polish-qa/switch-center-000.png`, `switch-center-170.png`, `switch-center-410.png`, `switch-center-830.png`.

## Required fidelity surfaces

- Typography: existing condensed display face and monospaced metadata retained.
- Spacing and geometry: section rule, record bounds, cabinet width, folder rows, front depth, About block, and mobile crop remain aligned with direction B.
- Color and material: cream paper, orange record edge, dark cabinet, metal hardware, coherent texture and lighting retained as raster assets rather than CSS approximations.
- Copy: the eleven real project titles, metadata, descriptions, facts, and destinations remain live HTML.
- Interaction: every project must retrieve its own physical file from the row occupied by its tab; changing selection must return the old file before the next file reaches its settled position.

## Asset construction

- The open cabinet and folder stack are isolated from the moving record in `src/portfolio/assets/index-cabinet-stack-open-v4.png`.
- Left-, center-, and right-tab record silhouettes are independent transparent assets: `index-cabinet-record-v5.png`, `index-cabinet-record-center-v5.png`, and `index-cabinet-record-right-v5.png`.
- The existing closed cabinet state remains `index-cabinet-closed-transparent.png`.
- Built-in ImageGen precise-edit mode was used to isolate the blank record, remove that record from the open cabinet, and create center/right tab variants while preserving source geometry, materials, orange edging, texture, and lighting.

## Direct comparison and motion review

The source and settled implementation were combined into one 2880 × 1024 comparison surface. The cabinet, layered folder rows, tab silhouettes, orange edge, record proportions, typography hierarchy, and overall page composition remain visibly consistent with direction B.

The interaction was reviewed frame-by-frame, not only at rest:

1. Open Door Policy begins fully occluded in its third physical row.
2. Its right-tab record rises behind the cabinet and folder stack, then settles at full height.
3. Selecting New New York sends that right-tab record back toward row three.
4. A distinct center-tab record waits briefly, emerges from row one, and settles with New New York's content.
5. The cabinet shell swaps atomically between closed and open assets so moving content never ghosts through the metal front.

## Findings and verification

- P0: none.
- P1 fixed: the previous version reused one permanently raised record and only repainted its text.
- P1 fixed: the first retrieval build crossfaded cabinet shells, briefly exposing moving content through the cabinet front.
- P2: none after frame-by-frame motion review.
- Pointer selection, Arrow/Home/End browsing, Escape close, active-tab re-click, and hash deep links verified.
- Rapid switching settles to one record with the correct active tab and hash.
- Reduced motion reports `animation-name: none` and a settled transform.
- Mobile at 390 px: document width equals viewport width; all eleven project controls remain available.
- Chrome console: zero captured errors.
- Automated tests: 12/12 passing, including a distinct incoming/outgoing record regression test.
- Production build: passing.

## Comparison history

1. Initial prototype proved the navigation but was visually schematic.
2. First Index Cabinet pass was incorrectly marked passed and produced an inverted recording.
3. Second pass matched boxes but remained a hybrid web stack and photographed drawer front.
4. Complete-object rebuild matched the selected direction visually but still reused one raised record.
5. Current build separates the cabinet from the project record and gives each file its own slot, tab silhouette, incoming motion, and outgoing return.

final result: passed
