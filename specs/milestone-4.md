# Milestone 4: Patterns library

Source checklist: [specs/roadmap.md](roadmap.md), section M4.

## Goal

Ship a library of classic Game of Life patterns, from a glider to a puffer train, and let the user stamp any of them onto the board at the cursor. Rotation and mirroring are deferred.

**Done when:** each preset places correctly and runs as expected.

## Decisions

- **Patterns are RLE data.** Each pattern is stored as a standard RLE string (the format LifeWiki and Golly use), parsed once by a small core parser. No dependencies.
- **Larger board.** The grid grows from 80×50 to 120×70 so the largest patterns fit with room to run.
- **Wrap, not clip.** A stamp that crosses an edge wraps around, matching the torus that `step()` uses.
- **Add only.** A stamp writes the pattern's live cells. Live cells the pattern does not cover stay alive, and cells that are already alive keep their age.
- **Pattern mode with a ghost preview.** Choosing a pattern shows a translucent preview under the cursor. A click stamps it. Draw or Esc returns to painting.
- **Picker is a sidebar to the right of the board.** Every pattern is drawn as a thumbnail in the sidebar, grouped under Small, Medium, and Large headings. Clicking a thumbnail chooses that pattern. Patterns are not listed as text.
- **Stamping is allowed while running.** Same rule as drawing (M2).
- **Anchor at the centre.** The cursor sits on the centre of the pattern's bounding box, `(floor(width / 2), floor(height / 2))`.
- **No transforms.** Patterns are placed in their canonical orientation only.

## Design

### Core (`src/core/patterns/`, no DOM or Canvas)

- **`pattern.ts` (new):** `PatternShape { width, height, cells }`, the parsed form of a pattern. Cells are relative to the top-left corner of the bounding box.
- **`rle.ts` (new):** `parseRle(text): PatternShape`. Reads the optional `x = …, y = …` header, skips `#` comment lines, and handles run counts, `b`, `o`, `$`, and the `!` terminator. Throws a `RangeError` on malformed input, a live cell outside the declared box, or a missing terminator.
- **`library.ts` (new):** `PATTERNS: readonly Pattern[]`. Each entry holds its metadata (`id`, `name`, `kind`, `size`, `population`, and `period` and `displacement` where they apply) and its RLE. `Pattern` extends `PatternShape` with those fields. `kind` is one of still life, oscillator, spaceship, gun, methuselah, or puffer.
- **`stamp.ts` (new):**
  - `patternCellsAt(grid, pattern, originX, originY): Cell[]` returns the wrapped board coordinates of the live cells. The ghost and the stamp both use it, so they always agree.
  - `stampPattern(grid, pattern, originX, originY): void` writes the live cells with `setAlive`, skipping cells that are already alive so their age is kept.
  - `anchorOrigin(pattern, cursor): Cell` returns the top-left origin that centres the pattern on the cursor.
  - Both stamp functions throw a `RangeError` when the pattern is larger than the grid.
  - Wrap uses `((v % n) + n) % n`.

### Input (`src/input/`, DOM allowed)

- **`placement.ts` (new):**
  - `PlacementMode` (no DOM): holds the chosen pattern (or none) and the hovered cell. It has `choose`, `exit`, `setHover`, `ghostCells()`, and `stampAt(cell)`. The grid is passed in when it is created.
  - `attachPlacement(canvas, mode, renderer, onChange)` maps pointer events to the mode. `pointermove` sets the hover, `pointerleave` clears it, and a left `pointerdown` stamps.
- **`painting.ts`:** `attachPainting` takes an extra `canPaint: () => boolean` argument. Painting is skipped while pattern mode is active. This changes an M1 module, which the M2 spec had left unchanged.

### Render (`src/render/`, reads state only)

- **`gridRenderer.ts`:** `render(generation, periodMs, now, ghost = [])` draws the ghost cells after the live cells, translucently, in the newborn cyan (`theme.ageStops[0]` at about 0.35 alpha). The renderer still reads state and never mutates it.

### UI (`src/ui/`, DOM allowed)

- **`patternThumbnail.ts` (new, `src/render/`):** `thumbnailLayout(width, height, size)` is a pure function. It scales a pattern to fit a square, keeping its aspect ratio and centring it. `drawThumbnail(canvas, pattern, size, color)` draws the live cells into a canvas. It reads the pattern and never changes game state.
- **`patternPicker.ts` (new):** `attachPatternPicker(patterns, onSelect)` fills `#pattern-library` with one tile per pattern. Each tile is a button holding a thumbnail and the pattern's name, grouped under a size heading (Small, Medium, Large). The Draw button is in the same sidebar. The selected tile is shown with the `aria-pressed:` variant. `setSelected(pattern | null)` updates the highlight, so Esc can reset it. The container is looked up by id and throws if it is missing.
- **`index.html`:** the board and the sidebar sit side by side in the panel below the toolbar. The board (`#grid-container`) takes the remaining width. The sidebar (`#pattern-library`, an `aside` 256 px wide) scrolls vertically and holds the Draw button. Both are `70vh` tall.
- **`src/config.ts`:** `GRID_COLUMNS = 120`, `GRID_ROWS = 70`.
- **`src/main.ts`:** creates the `PlacementMode`, passes `!mode.active` as `canPaint`, passes the ghost to the renderer, attaches the placement and picker, and handles Esc.

## Library

Sizes and periods are checked by the tests. The RLE strings for all presets except the Puffer train were typed from the standard pattern definitions, not copied from LifeWiki, which was unreachable while this was written. The behavior tests (period, displacement, population) are what confirm each entry. The Puffer train's RLE was pasted by the user. Its population grows and its head moves right, but no period or displacement has been verified, so it is not held to a period test.

| Pattern | Kind | Size | Period / displacement |
|---|---|---|---|
| Block | still life | small | — |
| Blinker | oscillator | small | period 2 |
| Beacon | oscillator | small | period 2 |
| Toad | oscillator | small | period 2 |
| Glider | spaceship | small | period 4, (+1, +1) |
| R-pentomino | methuselah | small | — |
| Acorn | methuselah | small | — |
| LWSS | spaceship | medium | period 4, (+2, 0) |
| Pulsar | oscillator | medium | period 3 |
| Pentadecathlon | oscillator | medium | period 15 |
| Gosper glider gun | gun | large | period 30, emits a glider every 30 generations |
| Puffer train | puffer | medium | period not verified; checked for growth and direction only |

## Tests

Run with `npm test` (`vitest run`).

- **`rle.test.ts`:** parses a block, a glider, and a blinker. Handles headers, comments, and multi-digit run counts. Throws on a missing `!`, an unknown character, a zero run, and a live cell outside the declared box.
- **`library.test.ts`:** every entry parses. Its live-cell count matches `population`. Its box fits `GRID_COLUMNS × GRID_ROWS`. Ids and names are unique. Every oscillator, spaceship, and gun declares a period.
- **`stamp.test.ts`:**
  - writes only the pattern's live cells, and leaves other cells alone;
  - keeps the age of a cell that was already alive;
  - wraps across the right, bottom, and corner edges;
  - a stamp that wraps evolves the same as an interior stamp, translated;
  - `anchorOrigin` centres the pattern on the cursor;
  - throws when the pattern is larger than the grid.
- **`runs.test.ts`:** on a 60×60 board with the pattern centred, and short of the wrap horizon.
  - A still life is unchanged after one step.
  - An oscillator equals its start after `period` generations, and differs at generation 1 when the period is above 1.
  - A spaceship equals its start shifted by its displacement after `period` generations.
  - The Gosper gun's population grows by 5 every 30 generations (one glider each time), after the first 30.
  - The Puffer train keeps growing and its head moves right over 120 generations. No period is asserted, because none has been verified.
  - Smoke test: every pattern stamps on the real board size and steps 100 generations without throwing.
- **`patternThumbnail.test.ts`:** `thumbnailLayout` gives a cell size and offsets that centre the pattern and keep it inside the tile for every aspect ratio tested.
- **`placement.test.ts`:** `PlacementMode` transitions. Choosing a pattern activates the mode, exiting clears it and the hover, and `ghostCells` is empty off-board. `stampAt` writes the pattern and returns false when nothing is chosen or the cell is off-board.

## Out of scope

Rotation and mirroring, pattern import or export, user-defined patterns, selection rectangles, and touch-specific placement (a tap stamps, but there is no hover preview on touch).

## Verification

1. `npm test` passes, and `npm run build` passes (`tsc --noEmit` also type-checks the test files).
2. `npm run dev`, then in the browser:
   - the ghost follows the cursor, and it hides when the pointer leaves the canvas or is off-board;
   - the sidebar shows every pattern as a thumbnail, under Small, Medium, and Large headings, and the board is still fully visible beside it;
   - clicking a thumbnail selects that pattern and highlights its tile, and clicking Draw returns to painting;
   - a click on the board stamps the selected pattern;
   - a blinker, toad, and beacon oscillate; a block stays put;
   - a glider moves diagonally; the LWSS moves sideways;
   - the gun emits a glider every 30 generations (count with Step);
   - stamps across an edge wrap;
   - painting is blocked in pattern mode, and Draw or Esc restores it;
   - a stamp made after generation 0 is discarded by Reset (M2 rule), and one made at generation 0 survives Reset.
3. Tick the M4 checkboxes in `specs/roadmap.md` only after the checks above pass.
