# Milestone 3: Colors and fading

Source checklist: [specs/roadmap.md](roadmap.md), section M3.

## Goal

Give cells a life of their own. A cell's color changes with its age, and a dying cell fades out instead of vanishing.

**Done when:** an oscillator visibly shows aging colors, and dying cells fade over several frames.

## Decisions

- **Age colors.** A newborn cell has age 1. Its color moves through blue toward violet over `MAX_AGE = 10` generations, then stops changing. Living cells are always fully opaque.
- **No fade-in.** A newborn cell appears at once, at full opacity, in its age-1 color.
- **Fade-out.** A dying cell fades from its last age color to the background over `FADE_OUT_STEPS = 3` generations, then disappears.
- **Steps are generations.** Fades advance once per generation, so Step and pause stay deterministic and are tested in core.
- **Gradual changes.** Between generations, the displayed color eases toward the new target over the current generation period, so changes look smooth.
- **Hand edits are instant.** Cells drawn or erased by hand change at once. Reset and Clear also update at once, with no fades.
- **Glow.** Each cell's glow uses that cell's own color and alpha.

## Design

### Core (`src/core/`, no DOM or Canvas)

- **`lifecycle.ts` (new):** exports `MAX_AGE`, `FADE_OUT_STEPS`, the `CellState` type `{ alive, age, fadeOut }`, and:
  - `nextState(prev, aliveNext)`: the pure per-cell transition.
    - A survivor's `age` rises up to `MAX_AGE`, and `fadeOut` stays 0.
    - A newborn gets `age = 0` and `fadeOut = 0`.
    - A newly dead cell keeps its `age` as the fade's start color, and sets `fadeOut = 1`.
    - A dead cell with a fade running increments `fadeOut`, and is removed when it reaches `FADE_OUT_STEPS`.
  - `alphaOf(alive, fadeOut)`: `1` for a living cell, `1 - fadeOut / FADE_OUT_STEPS` while fading out, and `0` otherwise.
- **`grid.ts`:** adds typed arrays `ages` and `fadeOut` next to `cells`.
  - `stateAt(x, y)` and `setState(x, y, state)` are used by `rules.ts`.
  - `ageOf(x, y)` and `visibleAlpha(x, y)` are read by the renderer.
  - `setAlive` stays instant. A painted birth is a newborn (`age = NEWBORN_AGE`), and it clears `fadeOut`, so painting never fades.
  - `clear`, `clone`, and `copyFrom` cover all three arrays.
- **`rules.ts`:** `step` keeps the neighbour counting and writes each cell with `nextState`.
- **`simulation.ts`:** no logic change. `advance`, `reset`, and `clear` already go through `copyFrom` and `clear`.

### Render (`src/render/`, reads state and never mutates it)

- **`theme.ts`:** reads the three age stops: `--color-cell-alive` (cyan), `--color-cell-blue`, and `--color-cell-violet`. The `--color-cell-glow` token is removed, because the glow now follows each cell's color.
- **`cellColor.ts` (new, pure, no DOM):**
  - `ageColor(age, stops)` interpolates piecewise linearly across `0 → MAX_AGE`, from cyan through blue to violet.
  - `writeTarget(grid, x, y, stops, out, offset)` writes the cell's RGBA target into a buffer. Its alpha comes from `visibleAlpha`.
- **`gridRenderer.ts`:** keeps `from` and `target` RGBA buffers per cell, and a tween start time and duration.
  - When the generation advances by exactly one, a living or fading cell tweens from its displayed color to its new one over `periodMs`. A cell that appears (birth or rebirth) snaps to full opacity at once.
  - When the generation changes otherwise (Reset, Clear), it snaps every cell.
  - When the generation is unchanged (painting), it snaps only the cells whose target changed.
  - `render(generation, periodMs, now)` draws each cell whose alpha is above 0, and returns `true` while the tween is running.
- **`main.ts`:** `requestRender` becomes a frame loop. It keeps scheduling frames while the renderer reports animation, and it passes `simulation.generation` and `1000 / speed` through a getter.

### Tests (`npm test`)

- **`lifecycle.test.ts`:** survival ages up to `MAX_AGE` and stops; a birth starts at NEWBORN_AGE with full opacity; a death keeps its age and fades out, then is removed after `FADE_OUT_STEPS`; `alphaOf` values.
- **`grid.test.ts`:** `setAlive` is instant and clears lifecycle state; `clone`, `copyFrom`, and `clear` carry all lifecycle arrays.
- **`rules.test.ts`:** a dying cell keeps its age and starts a fade; a survivor ages.
- **`simulation.test.ts`:** `advance` keeps the lifecycle; `reset` restores the snapshot's lifecycle.
- **`cellColor.test.ts`:** `ageColor(0)` is cyan, `ageColor(MAX_AGE)` is violet, and the midpoint is blue; a living cell's target is fully opaque; a dying cell's first target uses its last age color; an empty cell has alpha 0.

## Out of scope

Pattern library (M4), saving and loading, touch-specific UI, and any fade-in.

## Verification

1. `npm test` and `npm run build` pass.
2. `npm run dev`, then in the browser:
   - Draw a blinker and press Start. The middle cell cycles cyan → blue → violet over 10 generations, then stays violet.
   - A cell that dies fades out over 3 steps instead of vanishing.
   - A newborn cell appears at full opacity in its age-1 color, with no fade-in.
   - Drawing a cell shows it at once, in its age-1 color.
   - Pause, then Step: the transition animates over one period.
   - Reset and Clear update at once.
   - At speed 30 the simulation still runs, and frames stop once paused and settled.
3. Tick the M3 checkboxes in `specs/roadmap.md` only after these checks pass.
