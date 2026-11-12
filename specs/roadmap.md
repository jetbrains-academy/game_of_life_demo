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
