# AGENTS.md

Guidance for AI agents working in this repository.

## Technologies

- TypeScript in `strict` mode.
- HTML5 Canvas 2D for rendering the grid.
- Tailwind CSS for styling, with a dark theme as the only theme.
- Vite for the dev server and production builds.

## Project rules

- No `any` without a comment explaining why.
- Game logic (`src/core/`) has no DOM or Canvas dependencies, so it stays testable.
- Rendering (`src/render/`) reads state and draws; it never mutates game state.
- Styling uses Tailwind utility classes and the dark-theme tokens in the Tailwind config; avoid hand-written CSS except for canvas-specific needs.
- Keep dependencies minimal.
- The feature plan and milestone checklist live in `specs/roadmap.md`. Each milestone's detailed plan lives in `specs/milestone-n.md`.

## Development workflow

- Work one milestone at a time, in the order listed in `specs/roadmap.md`.
- Save each milestone's plan as `specs/milestone-n.md`, where `n` is the milestone number in `specs/roadmap.md`.
- Each milestone ends with: `npm run build` passes, the app runs with `npm run dev`, and the milestone's "Done when" check is verified in the browser.
- Update the checkboxes in `specs/roadmap.md` when a milestone is complete.
- Treat implemented milestones as history. While a new milestone is being designed or implemented, do not change code, specs, or docs belonging to earlier completed milestones (`specs/milestone-n.md` for completed `n`, and their code), unless the user explicitly asks for it.
- The user commits changes manually. Do not create branches, commits, or pull requests.
