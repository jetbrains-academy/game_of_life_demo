# Roadmap

Each phase covers one feature and ends with a "Done when" check. Phases are delivered in order.

## M1: Foundation, grid, drawing, modern visuals

**Description:** Set up the project and the visual shell, render the grid on a canvas, and let the user draw cells by hand.

**Milestones:**

- [x] Vite + TypeScript project scaffold; `npm run dev` and `npm run build` work.
- [x] Tailwind CSS set up; app shell uses a dark theme as the only theme (dark background, light text, muted panel borders, glowing cell colors).
- [x] All UI controls, panels, and the canvas background use dark-theme tokens defined once in the Tailwind config.
- [x] Canvas grid of configurable size, rendered with the alive/dead state.
- [x] Mouse drawing: click and drag to toggle cells alive or dead.

**Done when:** the grid renders in the browser, and cells can be drawn by hand.

## M2: Simulation controls and game logic

**Description:** Implement Conway's rules as a pure logic module and add the controls that drive the simulation.

**Milestones:**

- [x] Pure game-logic module (`step(grid) -> grid`) with Conway's rules, tested in isolation.
- [x] Controls: start, pause, step one generation, reset/clear, speed slider.
- [x] Generation counter shown in the UI.

**Done when:** a glider moves correctly across the grid, and all controls work.

## M3: Colors and fading

**Description:** Give cells a life of their own: color changes with age, and dying cells fade out instead of vanishing.

**Specification:**

- Age-based color: newborn cells start at age 1, just past cyan, shifting through blue toward violet as they age. Color stops changing at a maximum age of 10 generations. Living cells are always fully opaque.
- Fade-out: when a cell dies it does not vanish. It fades over 3 steps from its last age color into the background.
- Color transitions are gradual (interpolated per step), not abrupt.

**Milestones:**

- [x] Age tracking per cell and age-to-color mapping (cyan → blue → violet).
- [x] Fade-out for dying cells, starting from the last age color.
- [x] Gradual interpolation between steps for all color changes.

**Done when:** an oscillator visibly shows aging colors, and dying cells fade over several frames.

## M4: Patterns library

**Description:** Let the user place well-known patterns on the grid.

**Milestones:**

- [x] Library of preset patterns (e.g. glider, blinker, pulsar, gosper glider gun) stored as data.
- [x] UI to pick a pattern and place it on the grid at the cursor, with rotation support if practical.

**Done when:** each preset places correctly and runs as expected.

## M5: Selectable rulesets

**Description:** Let the user switch between well-known life-like rulesets. Conway's Life stays the default. The ruleset is chosen in a dropdown whose options read `Name (B…/S…)`. Switching keeps the current grid and keeps the simulation running, and the new rules apply from the next step.

**Specification:**

- Predefined rulesets: Conway's Life (B3/S23), HighLife (B36/S23), Seeds (B2/S), Day & Night (B3678/S34678), Diamoeba (B35678/S5678), Replicator (B1357/S1357), Annealing (B4678/S35678), Maze (B3/S12345).
- Conway's Life is selected on load.
- Changing the ruleset does not clear the grid and does not pause the simulation.

**Milestones:**

- [ ] Ruleset type (birth/survival neighbour counts) and the predefined list as data, with Conway's Life as the default.
- [ ] Game-logic `step` takes a ruleset instead of hard-coding B3/S23; tests cover each ruleset's birth/survival behaviour.
- [ ] Ruleset dropdown in the UI; changing it applies the new rules on the next step without clearing or pausing.

**Done when:** each ruleset can be selected from the dropdown, Conway's Life is selected on load, and the same drawn shape evolves differently under different rulesets.

## M6: Ruleset-specific patterns library

**Description:** The patterns sidebar shows only patterns that belong to the selected ruleset. Each ruleset has its own list, and the existing 12 patterns become Conway's list. Patterns for other rulesets are written by hand and verified by simulation under their own rules. Candidates include HighLife's replicator and glider, a Seeds starter pair, and small Maze growers. Rulesets with no verified patterns (for example Annealing) show "No known patterns" instead of an empty list.

**Milestones:**

- [ ] Pattern library keyed by ruleset; existing patterns moved under Conway's Life.
- [ ] Interesting patterns added for the other rulesets, each with a test that simulates it under its own rules and checks its period/displacement.
- [ ] Sidebar rebuilds when the ruleset changes, shows a "No known patterns" message when the list is empty, and cancels placement mode if the chosen pattern is not available any more.

**Done when:** switching rulesets changes the pattern list, every listed pattern behaves as described when placed, and rulesets without patterns show the message.

## M7: Randomize

**Description:** Add a Randomize button to help with experiments. It adds random life on top of whatever is already on the grid: each empty cell becomes alive with a probability of 20%, and existing cells are untouched. The probability is a named constant in the config.

**Milestones:**

- [ ] Pure, testable randomize function with an injectable random source; density defined once in `src/config.ts`.
- [ ] Randomize button in the toolbar next to Clear, using the existing button style.

**Done when:** pressing Randomize adds roughly 20% live cells among the empty ones, keeps existing cells, and works under every ruleset.
