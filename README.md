# Game of Life

A local, browser-based Game of Life simulator with a dark, glowing visual style. It starts with Conway's rules and lets you switch to other well-known life-like rulesets.

## Features

- Draw alive cells on the grid with the mouse (click and drag).
- Simulation controls: start, pause, step one generation, reset, and speed.
- Age-based colors: newborn cells glow cyan and shift through blue toward violet as they age.
- Smooth fading: dying cells fade out over several steps, and new cells fade in.
- Patterns library: place classic patterns such as the glider, blinker, pulsar, and gosper glider gun.
- Selectable rulesets *(planned, M5)*: pick a life-like ruleset from a dropdown. Conway's Life is the default, and switching keeps the grid and the running simulation.
- Ruleset-specific patterns *(planned, M6)*: the patterns library shows the patterns that belong to the selected ruleset, or "No known patterns" if there are none.
- Randomize *(planned, M7)*: add random live cells on top of the grid, with each empty cell alive at a 20% probability.

## Rulesets

Planned in M5. Each ruleset is written as `B<birth counts>/S<survival counts>`: a dead cell is born when its number of live neighbours is in the B list, and a live cell survives when it is in the S list.

| Ruleset | Rule |
| --- | --- |
| Conway's Life (default) | B3/S23 |
| HighLife | B36/S23 |
| Seeds | B2/S |
| Day & Night | B3678/S34678 |
| Diamoeba | B35678/S5678 |
| Replicator | B1357/S1357 |
| Annealing | B4678/S35678 |
| Maze | B3/S12345 |

## Tech stack

- TypeScript (strict mode)
- HTML5 Canvas 2D for rendering
- Tailwind CSS for styling (dark theme)
- Vite for development and builds

## Getting started

```bash
npm install
npm run dev     # start the local dev server
npm run build   # type-check and produce a production build
```

## Roadmap

The development plan, split into milestones, lives in [specs/roadmap.md](specs/roadmap.md). M1–M4 are done; M5 (rulesets), M6 (ruleset-specific patterns), and M7 (Randomize) are planned.
