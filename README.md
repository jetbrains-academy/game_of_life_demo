# Game of Life

A local, browser-based implementation of Conway's Game of Life with a dark, glowing visual style.

## Features

- Draw alive cells on the grid with the mouse (click and drag).
- Simulation controls: start, pause, step one generation, reset, and speed.
- Age-based colors: newborn cells glow cyan and shift through blue toward violet as they age.
- Smooth fading: dying cells fade out over several steps, and new cells fade in.
- Patterns library: place classic patterns such as the glider, blinker, pulsar, and gosper glider gun.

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

The development plan, split into milestones, lives in [specs/roadmap.md](specs/roadmap.md).
