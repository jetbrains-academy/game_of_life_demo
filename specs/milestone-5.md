# Milestone 5: Selectable rulesets

Source checklist: [specs/roadmap.md](roadmap.md), section M5.

## Context

`step()` in `src/core/rules.ts` hard-codes Conway's B3/S23. M5 turns the rules into data so the user can pick from eight life-like rulesets in a dropdown. Conway's Life stays the default. Switching keeps the grid and the running state, and the new rules apply from the next step. The patterns sidebar is not touched (M6 filters it by ruleset).

**Done when:** each ruleset can be selected from the dropdown, Conway's Life is selected on load, and the same drawn shape evolves differently under different rulesets.

## Decisions

- **Ruleset is data.** `{ id, name, birth, survival }`, with neighbour counts as number arrays (0–8, sorted, unique). No B0 rules, so an empty board stays empty.
- **Eight rulesets**, in this order: Conway's Life B3/S23, HighLife B36/S23, Seeds B2/S, Day & Night B3678/S34678, Diamoeba B35678/S5678, Replicator B1357/S1357, Annealing B4678/S35678, Maze B3/S12345.
- **Label** `Name (B…/S…)`, built by one function from the data, so the notation is never typed twice. Seeds reads `Seeds (B2/S)`.
- **Dropdown in the toolbar**, after the generation counter and before the Speed slider, with a small "Ruleset" label. Native `<select>` styled with the existing dark tokens.
- **The simulation owns the current ruleset.** It is a setting like speed, not part of the Reset snapshot. Reset and Clear keep the selected ruleset.
- **Switching does not pause, clear, or reset.** The handler only assigns the new ruleset and refreshes. The timer is untouched, and the generation counter keeps counting.
- **`step(grid, ruleset = CONWAY_LIFE)`**: the ruleset is a parameter with Conway as the default, so the M2–M4 tests and callers that call `step(grid)` stay unchanged. `Simulation` always passes its own ruleset explicitly.
- **Patterns sidebar unchanged** under every ruleset until M6.

## Design

### Core (`src/core/`, no DOM)

- **`ruleset.ts` (new):**
  - `interface Ruleset { id; name; birth: readonly number[]; survival: readonly number[] }`
  - `RULESETS: readonly Ruleset[]` (the eight above) and `CONWAY_LIFE` (the first entry, the default).
  - `rulesetNotation(r): string` gives `B3/S23`; `rulesetLabel(r): string` gives `Conway's Life (B3/S23)`.
  - `willBeAlive(r, alive, neighbours): boolean` gives birth if dead, survival if alive.
- **`rules.ts`:** `step(grid, ruleset = CONWAY_LIFE)` replaces the hard-coded line `neighbours === 3 || (alive && neighbours === 2)` with `willBeAlive(...)`. Torus wrap, size check, and `nextState` lifecycle stay as they are.
- **`simulation.ts`:** constructor takes `ruleset = CONWAY_LIFE`. Public `ruleset` property (get/set). `advance()` calls `step(this.grid, this.ruleset)`. `reset()` and `clear()` do not touch it.

### UI (`src/ui/`, DOM allowed)

- **`index.html`:** add `<label>` + `<select id="ruleset">` in the toolbar between the generation `<p>` and the Speed label, with an accessible name.
- **`controls.ts`:**
  - Add `ruleset: HTMLSelectElement` to `ControlElements`, looked up in `queryControls()` with the existing `required()` helper.
  - In `attachControls`, fill the options from `RULESETS` (value = `id`, text = `rulesetLabel`), select `CONWAY_LIFE`, and on `change` set `simulation.ruleset` and call `onChange()`.
- **`main.ts`:** no change expected, since `attachControls` already receives the simulation.
- Rendering (`src/render/`) is not touched.

## Tests (`npm test`)

- **`ruleset.test.ts` (new):**
  - exactly eight rulesets, ids and names unique, Conway's Life first and equal to `CONWAY_LIFE`;
  - counts are integers 0–8, sorted, unique, and no ruleset has birth on 0;
  - notation matches an independent literal table written in the test (`B3/S23`, `B36/S23`, `B2/S`, `B3678/S34678`, `B35678/S5678`, `B1357/S1357`, `B4678/S35678`, `B3/S12345`);
  - `rulesetLabel` gives `Name (B…/S…)`, including the empty-survival case.
- **`rules.test.ts` (extend, new `describe`, existing cases untouched):**
  - for every ruleset, alive/dead × 0–8 neighbours against expectations parsed from the literal notation table, not from `RULESETS`;
  - `step(grid)` without a ruleset equals Conway;
  - the same shape evolves differently: a block stays put under Conway and dies under Seeds; a single cell becomes the 8-cell ring under Replicator; a dead cell with 6 neighbours is born under HighLife but not under Conway.
- **`simulation.test.ts` (extend):**
  - default ruleset is Conway;
  - changing `ruleset` mid-run keeps the grid and the generation, and the next `advance()` uses the new rules;
  - Reset and Clear keep the selected ruleset.

## Out of scope

Filtering patterns by ruleset (M6), Randomize (M7), custom B/S input, B0 rules, saving the selection between visits, and any change to colors or fading.

## Verification

1. `npm test` passes, and `npm run build` passes (`tsc --noEmit` also checks the tests).
2. `npm run dev`, then in the browser:
   - the dropdown is in the toolbar, styled in the dark theme, and lists eight options as `Name (B…/S…)`, with Seeds as `Seeds (B2/S)`;
   - Conway's Life is selected on load, and a glider still moves correctly;
   - draw a small shape, run it under each ruleset (use Reset between runs): it evolves differently, and Annealing and Maze behave as their rules say;
   - switch the ruleset while running: the grid stays, the simulation keeps running, and the generation counter does not reset;
   - Reset and Clear leave the dropdown on the chosen ruleset;
   - the patterns sidebar and placement mode behave as before.
3. Tick the M5 checkboxes in `specs/roadmap.md` only after the checks above pass. Do not edit completed milestone specs (M1–M4) or code beyond the minimal changes listed above.

## Critical files

- New: `src/core/ruleset.ts`, `src/core/ruleset.test.ts`, `specs/milestone-5.md`
- Modified: `src/core/rules.ts`, `src/core/simulation.ts`, `src/ui/controls.ts`, `index.html`, `src/core/rules.test.ts`, `src/core/simulation.test.ts`, `specs/roadmap.md` (checkboxes at the end)
- Reused: `nextState` (`src/core/lifecycle.ts`), `required()` helper and `attachControls` (`src/ui/controls.ts`), test helpers in `src/core/testing.ts`
