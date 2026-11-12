# Roadmap

Each phase covers one feature and ends with a "Done when" check. Phases are delivered in order.

## M1: Foundation, grid, drawing, modern visuals

**Description:** Set up the project and the visual shell, render the grid on a canvas, and let the user draw cells by hand.

**Milestones:**

- [ ] Vite + TypeScript project scaffold; `npm run dev` and `npm run build` work.
- [ ] Tailwind CSS set up; app shell uses a dark theme as the only theme (dark background, light text, muted panel borders, glowing cell colors).
- [ ] All UI controls, panels, and the canvas background use dark-theme tokens defined once in the Tailwind config.
- [ ] Canvas grid of configurable size, rendered with the alive/dead state.
- [ ] Mouse drawing: click and drag to toggle cells alive or dead.

**Done when:** the grid renders in the browser, and cells can be drawn by hand.

## M2: Simulation controls and game logic

**Description:** Implement Conway's rules as a pure logic module and add the controls that drive the simulation.

**Milestones:**

- [ ] Pure game-logic module (`step(grid) -> grid`) with Conway's rules, tested in isolation.
- [ ] Controls: start, pause, step one generation, reset/clear, speed slider.
- [ ] Generation counter shown in the UI.

**Done when:** a glider moves correctly across the grid, and all controls work.

## M3: Colors and fading

**Description:** Give cells a life of their own: color changes with age, and births and deaths are animated instead of instant.

**Specification:**

- Age-based color: newborn cells are cyan, shifting through blue toward violet as they age. Color stops changing at a maximum age.
- Fade-out: when a cell dies it does not vanish. It fades over 10 steps from its last age color into the background.
- Fade-in: when a cell is born it fades in over 10 steps from the background to its age color.
- Fading for both alive and dead cells takes 10 steps.
- Color transitions are gradual (interpolated per step), not abrupt.

**Milestones:**

- [ ] Age tracking per cell and age-to-color mapping (cyan → blue → violet).
- [ ] Fade-out for dying cells, starting from the last age color.
- [ ] Fade-in for newborn cells.
- [ ] Gradual interpolation between steps for all color changes.

**Done when:** an oscillator visibly shows aging colors, and dying cells fade over several frames.

## M4: Patterns library

**Description:** Let the user place well-known patterns on the grid.

**Milestones:**

- [ ] Library of preset patterns (e.g. glider, blinker, pulsar, gosper glider gun) stored as data.
- [ ] UI to pick a pattern and place it on the grid at the cursor, with rotation support if practical.

**Done when:** each preset places correctly and runs as expected.
