# Milestone 2: Simulation controls and game logic

Source checklist: [specs/roadmap.md](roadmap.md), section M2.

## Goal

Implement Conway's rules as a pure logic module, and add the controls that drive the simulation: start, pause, step one generation, reset, clear, speed, and a generation counter in the UI.

**Done when:** a glider moves correctly across the grid, and all controls work.

## Decisions

- **Edges wrap around (torus).** The top connects to the bottom, and the left to the right. A glider that leaves one side re-enters from the opposite side.
- **Tests use Vitest.** It is the only new dev dependency and reuses the existing Vite setup.
- **Drawing is always allowed.** Cells can be drawn or erased while the simulation runs. Edits apply to the board used for the next generation.
- **Reset restores the run's starting board.** Clear is a separate control that empties the board.

## Design

### Core (`src/core/`, no DOM or Canvas)

- **`grid.ts`:** add `clone(): Grid` and `copyFrom(source: Grid): void`. `copyFrom` throws a `RangeError` when the sizes differ. The single `Grid` instance is kept, so painting and the renderer keep their references.
- **`rules.ts` (new):** `step(grid: Grid): Grid` returns a new generation. It counts the 8 neighbours with wrap-around. A dead cell with exactly 3 live neighbours is born. A live cell with 2 or 3 survives. Boards narrower or shorter than 3 cells throw a `RangeError`, because on a smaller torus the same cell would be counted more than once.
- **`simulation.ts` (new):** class `Simulation` owns the `grid`, a `generation` counter, and a snapshot.
  - `advance()`: when `generation` is 0, save `snapshot = grid.clone()`. Then `grid.copyFrom(step(grid))` and increment `generation`.
  - `reset()`: when `generation` is 0, do nothing. Otherwise restore the grid from `snapshot` and set `generation` to 0.
  - `clear()`: empty the grid, set `generation` to 0, and drop the snapshot.

### Timer and controls (`src/ui/`, DOM allowed)

- **`controls.ts` (new):** `attachControls(elements, simulation, onChange)` owns the run state and the timer. The timer is a `setInterval` with a period of `1000 / speed`. Changing the speed restarts it.
  - Start/Pause toggles the run.
  - Step is disabled while running.
  - Reset is disabled at generation 0.
  - Clear stops the run.
  - After every change, the generation label and button states update, and `onChange` requests a canvas render.
- **`src/config.ts`:** `SPEED_MIN = 1`, `SPEED_MAX = 30`, `SPEED_DEFAULT = 10`, in generations per second.
- **`index.html`:** a toolbar above the canvas, inside the existing panel. It holds Start/Pause, Step, Reset, Clear, the speed slider with its value label, and the "Generation N" counter. It uses only the existing dark-theme tokens.
- **`src/main.ts`:** creates the `Simulation`, passes `simulation.grid` to the renderer and to painting, and calls `attachControls`.

Unchanged: `src/input/painting.ts` and `src/render/gridRenderer.ts`.

## Tests

Run with `npm test` (`vitest run`).

- **Rules:** a block stays unchanged. A blinker has period 2. A glider after 4 generations equals the original shifted by (+1, +1). Table cases cover death from under- and overcrowding, survival with 2 or 3 neighbours, and birth with exactly 3. On an 8×8 torus, a glider returns to its starting position after 32 generations. Boards smaller than 3 in either dimension throw.
- **Simulation:** `advance` increments the generation. The first advance from 0 takes a snapshot. `reset` restores the snapshot, discards later edits, and sets the generation to 0. `reset` at generation 0 does nothing. `clear` empties the board and sets the generation to 0.
- **Grid:** `clone` is independent of the original. `copyFrom` copies the cells and throws on a size mismatch.

## Out of scope

Keyboard shortcuts, saving and loading boards, age colors and fading (M3), the pattern library (M4), and touch-specific UI.

## Verification

1. `npm test` passes and `npm run build` passes.
2. `npm run dev`, then in the browser:
   - Draw a glider and press Start. It moves diagonally, and the generation counter increases.
   - Pause stops it, and Step advances exactly one generation.
   - The speed slider changes the rate.
   - Drawing works while the simulation runs.
   - Reset returns to the drawn glider with the counter at 0.
   - Clear empties the board.
3. Tick the M2 checkboxes in `specs/roadmap.md` only after the checks above pass.
