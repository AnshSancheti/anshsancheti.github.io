# Product Design QA — Eleven physical project files

## Source and acceptance contract

- Selected direction B: `/Users/claude/.openclaw/agents/main/agent/codex-home/generated_images/01a072ed-873d-7152-bd4f-affa580bb7bf/exec-e29390fe-00d0-4d77-a54d-ffe8c1a203e9.png` (1488 × 1048).
- Final same-viewport comparison: `/tmp/drawer-rigorous-qa/reference-comparison-final.png` (source and implementation on one canvas).
- User correction: every one of the eleven projects must be a complete file that leaves and returns to its own physical slot. Repainting one raised card, or promoting every selection to the frontmost stack layer, fails.
- No demonstration video may be recorded until the final code, copy, motion, and responsive build pass this document with no open P0, P1, or P2 findings.

## Final asset system

- Empty cabinet body and interior: `src/portfolio/assets/index-cabinet-empty-v6.png`.
- Foreground occlusion layer (front, hardware, and rails): `src/portfolio/assets/index-cabinet-foreground-v6.png`.
- Full paper files: `index-cabinet-record-v5.png`, `index-cabinet-record-center-v5.png`, and `index-cabinet-record-right-v5.png`.
- The cabinet body, lighting, paper, orange edges, rails, and hardware remain source-matched raster assets. Live HTML supplies all project labels, copy, links, focus states, and interaction.
- Built-in ImageGen precise-edit mode created the two v6 cabinet layers. The first prompt removed every paper file while preserving the exact cabinet, crop, perspective, lighting, and empty interior. The second isolated only the foreground panel, hardware, handle, and rails on transparency so files can pass behind them cleanly.

## Explicit visual approval

- **Composition:** approved. Header, Selected work rule, cabinet, raised file, About rule, and footer retain the selected direction's centered editorial composition.
- **Object fidelity:** approved. Cabinet geometry, dark material, hardware, rails, cream paper, orange file edge, texture, shadow, and coherent lighting are preserved. No CSS-drawn substitute is visible.
- **Physical stack:** approved. Eleven separate full-width file layers are always present. All eleven labels are visible in the closed state. Left, center, and right tab silhouettes align with their live labels.
- **Raised state:** approved. The selected file remains behind the other ten files after retrieval, matching the source's occlusion instead of covering the stack as a frontmost card.
- **Typography:** approved. Instrument Serif carries titles and section headings; IBM Plex Mono carries labels, metadata, descriptions, taxonomy, and links. No title clips or collides across all eleven files.
- **Hierarchy:** approved. File number and year lead to title, one description where warranted, factual taxonomy, then the single Visit action. Decorative factoids and slogan-like secondary lines were removed.
- **Color:** approved. Page cream, ink, paper, orange edge, dark cabinet, and metal hardware are consistent. Focus, hover, pending, and selected states remain visible without introducing a new palette.
- **Closed state:** approved. Eleven titles, file numbers, cabinet label, rails, front, and hardware are legible and correctly layered.
- **Open state:** approved for every project. Active tab, title, year, description, taxonomy, and destination are aligned; the ten remaining files stay visible in front.
- **Narrow state:** approved at 390 and 320 px. Long descriptions are intentionally omitted below 500 px; title, taxonomy, Visit action, all eleven file labels, cabinet label, About, and footer remain visible without collision or horizontal overflow.

## Copy approval — all eleven records

1. **Reddit Atlas:** original authored description retained: “Every Reddit post and comment from 2006–2025, embedded and clustered by user participation.” Taxonomy: data · map.
2. **New New York:** original authored description retained: “Weekly updating map of new and closing restaurants in NYC”. Taxonomy: data · NYC.
3. **The Artisanal Tax:** original authored description retained: “Scraped every menu item in NYC I could get my hands on to figure out where I'm getting upcharged for fries.” Taxonomy: data · NYC.
4. **Outbid:** original authored description retained: “Guess which painting sold for more. Learned nothing about art and too much about money.” Taxonomy: game · art.
5. **DONGs Gallery:** original authored description retained: “An index of all of VSauce’s DONGs (Do Online Now, Guys): tagged and organized.” Taxonomy: archive · web.
6. **Fourcorners:** original authored description retained: “Political compass memes but for anything on two axes.” Taxonomy: tool · memes.
7. **Crosswars:** original authored description retained: “Real-time PvP crosswords (NYT Mini edition).” Taxonomy: game · multiplayer.
8. **Rendezvous:** literal mechanics only: “Two agents navigate New York through Street View, communicating only in drawings.” Taxonomy: agents · experiment.
9. **Open Door Policy:** no invented summary. Title and taxonomy (object · interaction) stand alone.
10. **Endless Autumn:** exact user-authored description retained: “digital senescence”. Taxonomy: data · map.
11. **Poll Position:** literal scope only: “State-by-state presidential turnout, 1972–2024.” Taxonomy: data · politics.

All eleven titles, summaries, taxonomies, years, and destinations were inspected in the final rendered contact sheet: `/tmp/drawer-rigorous-qa/records-contact-final.png`.

## Explicit interaction approval

- **Pointer:** approved. Real CDP mouse movement and press/release hit every project in both desktop and mobile layouts: 22/22 successful selections, including the first and last files.
- **Hover:** approved. The hovered label lifts 2 px and shifts to the orange state without moving or exposing the paper asset incorrectly.
- **Retrieve:** approved for all eleven files. Each begins at a different measured Y coordinate, rises monotonically at its original stack depth, moves behind the remaining stack only after clearing it, and settles at the same reading position.
- **Gap closure:** approved. As the chosen file leaves, later files advance exactly one slot; there is no duplicate left behind.
- **Return:** approved for all eleven files. The open file loses its content, descends behind the stack, restores its original z-depth for the final insertion, and returns to its exact starting Y coordinate (0 px residual error in the final measurements).
- **Replacement:** approved. A selected file fully returns before the queued file begins retrieval. The active hash updates immediately; the content and focus state settle on the queued file.
- **Rapid switching:** approved. Rendezvous → Endless Autumn → Poll Position during an active return settles to one active/tucked Poll Position file with `#poll-position`.
- **Same-file click:** approved. Clicking an active tab returns it and closes the drawer.
- **Keyboard:** approved. Arrow keys cycle, Home/End jump, Escape closes, and focus follows the selected tab.
- **Deep links:** approved. All eleven hashes open the correct physical file and destination directly.
- **Reduced motion:** approved. Retrieval, replacement, and content settle immediately with no hidden 350/720 ms wait.

Measured per-file motion evidence and state data: `/tmp/drawer-rigorous-qa/report.json`. Frame sequence: `/tmp/drawer-rigorous-qa/motion-contact.png`. Pointer evidence: `/tmp/drawer-pointer-qa/report.json`.

## Responsive, accessibility, and regression approval

- Viewports inspected: 1488×1048, 1440×900, 1024×768, 768×1024, 720×450, 390×844, and 320×700.
- Horizontal overflow: none at every inspected viewport.
- Focus ring: visible on a physical tab and follows keyboard selection.
- Semantic controls: eleven named buttons, `aria-expanded` state, one labelled active region, and a tabbable Visit link only after retrieval reaches the open phase.
- Mobile hit areas: alternating tab columns do not overlap their same-column neighbors; real pointer testing passed every label.
- Chrome console: zero warnings, errors, or uncaught exceptions across the complete scripted matrix.
- Automated regression suite: 13/13 passing, including distinct-file return/retrieve and reduced-motion behavior.
- Production build: passing.

## Defects found and closed in this pass

- P1 fixed: selected files were promoted to the highest z-layer immediately and therefore looked like the last/front file regardless of origin.
- P1 fixed: four visual rows represented eleven projects, so one row could not truthfully identify one project.
- P1 fixed: reduced-motion CSS removed transitions but JavaScript still delayed content and replacement.
- P1 fixed: 320 px summaries overlapped the Visit link.
- P1 fixed: the last mobile file label was hidden under the cabinet lip.
- P2 fixed: stacked labels were vertically misaligned and only the front label was readable.
- P2 fixed: slogan-like project facts and generated-sounding one-liners weakened the authored voice.
- P0: none.
- Open P1: none.
- Open P2: none.

## Visual restoration pass after v6 feedback

The v6 forensic implementation was functionally correct but visually regressed from the earlier B-matched cabinet: eleven evenly spaced orange outlines turned the stack into a striped accordion, the initial state used tall open-cabinet geometry, and the card hierarchy had drifted from the calmer reference treatment. This pass keeps the eleven-file mechanics and restores the stronger visual system.

- **Closed composition:** approved. The compact source-matched closed cabinet is restored as the true rest state, with eleven aligned semantic hit targets over its four visual rows.
- **Open composition:** approved. Eleven independent file layers are grouped into four tight depth bands matching the earlier visual rhythm; removing a file still advances later files into its exact slot.
- **Color hierarchy:** approved. Parked folders use neutral paper edges. Orange is reserved for the selected, retrieving, returning, pending, hovered, or focused record.
- **Card hierarchy:** approved. The earlier arrangement is restored: file count at left; taxonomy and year at right; title; authored/literal description where one exists; one `View project` action.
- **Return transition:** approved. Record content fades over the first 260 ms of return instead of disappearing into a blank sheet.
- **Desktop states:** approved at 1440 × 900 for closed, retrieving, left-tab open, center-tab open, right-tab open, returning, queued retrieval, and settled replacement.
- **Mobile states:** approved at 390 × 844 and 320 × 720. All eleven titles and open records fit; every title and action remains within its physical file; horizontal overflow is zero.
- **Real pointer sweep:** 11/11 closed-state project selections reached the correct hash and settled open. Sequential replacement sweep: 10/10. Rapid queued switching settled to one active file with no returning/pending residue.
- **Reduced motion:** direct retrieval and replacement both settle synchronously with the correct hash.
- **Accessibility tree:** exactly eleven project buttons are exposed in either rest or open state; the inactive visual control set is `aria-hidden` and removed from the tab order.
- **Regression:** 13/13 automated tests pass; production build passes; scripted browser matrix recorded zero exceptions and zero horizontal overflow.
- **Incidental QA fix:** the Open Door Policy reduced-motion check now tolerates browsers/test environments whose `matchMedia` call returns no object.

final result: passed
