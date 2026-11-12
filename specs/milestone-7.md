# Milestone 7: Randomize

Source checklist: [specs/roadmap.md](roadmap.md), section M7.

## Context

Experimenting with rulesets means drawing a starting soup by hand each time. M7 adds a Randomize button that sprinkles random life over the board: every empty cell becomes alive with 20% probability, existing cells are untouched.

**Done when:** pressing Randomize adds roughly 20% live cells among the empty ones, keeps existing cells, and works under every ruleset.

## Decisions (from the discussion)

- **Keeps running:** Randomize does not pause the simulation, like drawing and switching rulesets.
- **Reset:** same as drawing. Randomize before the first step becomes part of the starting board. Randomize mid-run is not saved, so Reset returns to the earlier start. `Simulation` is not changed.
- **Fading cells count as empty:** a cell that is dead but still fading out can be rolled alive as a newborn (age 1, no fade). Fading cells that stay dead keep fading.
- **Existing live cells:** untouched. Age and color are preserved.
- **Density:** `RANDOM_DENSITY = 0.2` in `src/config.ts`, defined once.
- **Ruleset-independent:** Randomize only writes cells, so it works under every ruleset.
- **Placement mode:** unaffected. The ghost stays.

## Design

### Core (`src/core/randomize.ts`, new, no DOM)

```ts
randomize(grid: Grid, density: number, random: () => number = Math.random): void
```

- Walks every cell. If `!grid.isAlive(x, y)` and `random() < density`, calls `grid.setAlive(x, y, true)`.
- Calls `random()` once per empty cell only (live cells consume no draws), so tests can script the sequence.
- Mutates the grid in place, like painting: the grid instance lives for the whole session and the renderer holds a reference.
- Throws `RangeError` if `density` is outside `[0, 1]`.

### Config (`src/config.ts`)

Add `RANDOM_DENSITY = 0.2` with a doc comment ("Chance that an empty cell becomes alive when Randomize is pressed").

### UI

- **`index.html`:** a `#randomize` button right after `#clear`, with the same class string as Clear/Reset/Step.
- **`src/ui/controls.ts`:**
  - add `randomize: HTMLButtonElement` to `ControlElements` and `queryControls()`;
  - click handler: `randomize(simulation.grid, RANDOM_DENSITY)`, then `refresh()`. It does not call `stop()`, and does not touch generation or snapshot.
  - Reset button state is unaffected (it depends only on the generation).

Rendering (`src/render/`) is not touched.

## Tests (`npm test`)

`src/core/randomize.test.ts` (new):
- density 0 changes nothing; density 1 fills every empty cell.
- a scripted random source (e.g. values `0.1, 0.5, 0.19, 0.2`) makes exactly the cells with value `< density` alive (boundary: `0.2` is not alive at density 0.2).
- existing live cells keep their age and stay alive, and consume no random draws.
- a fading cell rolled alive becomes age 1 with `fadeOut` 0; a fading cell not rolled keeps its state.
- statistical check with a seeded LCG on a large empty grid: the live fraction is within a tolerance of 0.2.
- throws `RangeError` for density below 0 or above 1.

No DOM test environment exists, so the button wiring is checked in the browser.

## Out of scope

Seeding or reproducible runs in the UI, a density control, symmetric soups, clearing before randomizing, and any change to Simulation, Reset, colors, or fading.

## Verification

1. `npm test` and `npm run build` pass.
2. `npm run dev`, then in the browser:
   - Randomize sits next to Clear with the same look;
   - on an empty board, about 20% of cells go live (about 1,680 of 8,400);
   - draw a pattern, press Randomize: the pattern cells are still there with their colors, and the rest of the board gets about 20% fill;
   - press it while running: the simulation keeps running and the generation counter does not reset;
   - press it before the first step, then Start and Reset: Reset returns to the soup;
   - repeat under several rulesets, including Seeds, Maze, and Annealing.
3. Tick the M7 checkboxes in `specs/roadmap.md` only after the checks pass. Do not edit M1–M6 specs.

## Critical files

- New: `src/core/randomize.ts`, `src/core/randomize.test.ts`, `specs/milestone-7.md`
- Modified: `src/config.ts`, `index.html`, `src/ui/controls.ts`, `specs/roadmap.md` (M7 checkboxes at the end)
- Reused: `Grid.isAlive` and `Grid.setAlive` (`src/core/grid.ts`), the toolbar button classes in `index.html`, the `refresh()` flow in `attachControls`
