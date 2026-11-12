# Milestone 6: Ruleset-specific patterns library

Source checklist: [specs/roadmap.md](roadmap.md), section M6.

## Context

M5 added eight selectable rulesets, but the patterns sidebar still shows Conway's 12 presets under every rule. Under Seeds or Day & Night they do not behave as named. M6 gives each ruleset its own pattern list, and the sidebar rebuilds when the ruleset changes.

**Done when:** switching rulesets changes the pattern list, every listed pattern behaves as described when placed, and rulesets without patterns show the message.

## Decisions (from the discussion)

- **Source:** patterns are written by hand and checked by simulation under their own rules. Nothing is copied from websites.
- **Scope:** 2–4 verified patterns per ruleset where they exist.
- **Empty state:** a muted "No known patterns" note replaces the tile list. The Draw button stays.
- **Annealing and Diamoeba have no patterns.** The search turned up only trivial or obscure ones. They are the rulesets that show the empty state.
- **Shared patterns keep one id.** Glider and Lightweight spaceship are the same `Pattern` objects in Conway's and HighLife's lists. If one is chosen when the user switches between those two rulesets, placement mode stays on.
- **Same shape, different ruleset, different entry.** Maze's R-pentomino is its own entry (own id, kind, description) and is not shared with Conway's. Switching Conway to Maze cancels placement.
- **Matching is by `id`.** M4's `PATTERNS` export stays as Conway's list, so M4's tests and code keep working.

## Pattern lists

Every entry was run in a throwaway simulation under its own rule. The numbers below are what the tests assert. All are `small` size.

| Ruleset | Pattern | Kind | Verified behavior |
|---|---|---|---|
| Conway's Life | the existing 12 | — | unchanged |
| HighLife (B36/S23) | Replicator `2b3o$bo2bo$o3bo$o2bob$3o!` (12 cells) | replicator | gen 12 = two copies at (−2,−2) and (+2,+2); gen 24 = two copies at (−4,−4) and (+4,+4) |
| | Glider (shared) | spaceship | period 4, (+1,+1) |
| | Lightweight spaceship (shared) | spaceship | period 4, (−2,0) |
| Seeds (B2/S) | Domino `2o!` (the starter pair) | grower | splits into two 4-cell ships flying apart: population 8 with height 21 at gen 10, height 41 at gen 20 |
| | Diagonal pair `o$bo!` | oscillator | period 2 |
| | Seeds spaceship `o2bo$b2o!` (4 cells) | spaceship | period 1, (0,+1) |
| Day & Night (B3678/S34678) | Block | still life | unchanged after 1 step |
| | S-tetromino `b2o$2ob!` | oscillator | period 2 |
| | Plus `bob$3o$bob!` | oscillator | period 4 |
| | P-pentomino `3o$2o!` | oscillator | period 16 |
| Diamoeba | none | — | "No known patterns" |
| Replicator (B1357/S1357) | Single cell `o!` | replicator | at gen 4, 8, 16: 8 copies at distance equal to the generation |
| | Domino `2o!` | replicator | same, and also at gen 2 |
| | Plus `bob$3o$bob!` | replicator | same at gen 4, 8, 16 (it overlaps itself at gen 2) |
| Annealing | none | — | "No known patterns" |
| Maze (B3/S12345) | Block | still life | unchanged after 1 step |
| | Plus | grower | settles into a still 24-cell maze after gen 6 |
| | Line of five `5o!` | grower | settles at gen 22 into a still 128-cell maze (19×17) |
| | R-pentomino `b2o$2ob$bo!` | grower | never settles: 43, 135, 225, 343 cells at gen 10, 20, 30, 40 |

Each of these patterns is a candidate until its test passes. If a test fails, drop or replace that pattern, because the simulation is the authority. If a replacement cannot be found, the ruleset falls back to "No known patterns".

## Design

### Core (`src/core/patterns/`, no DOM)

- **`library.ts` (small edits to M4 code, required by this milestone):**
  - widen `PatternKind` with `'replicator'` and `'grower'`;
  - export `PatternSource` and a `buildPatterns(sources)` function (the existing `SOURCES.map(...parseRle...)`), and use it for `PATTERNS`;
  - `PATTERNS` stays and means Conway's list. No existing entry changes.
- **`rulesetLibrary.ts` (new):**
  - source tables for HighLife, Seeds, Day & Night, Replicator, and Maze, parsed with `buildPatterns`;
  - `PATTERNS_BY_RULESET: Readonly<Record<string, readonly Pattern[]>>`, keyed by `Ruleset.id`. All eight ids appear, and Diamoeba and Annealing map to `[]`. Conway maps to `PATTERNS`. HighLife's Glider and LWSS are looked up from `PATTERNS`, so they are the same objects;
  - `patternsFor(ruleset: Ruleset): readonly Pattern[]`, which returns `[]` for an unknown id.

### Input (`src/input/placement.ts`, additive)

- `PlacementMode.retain(patterns): boolean`. It exits placement mode when the chosen pattern's id is not in the list and returns whether placement is still active. Pure logic, so it is unit tested.

### UI (`src/ui/`)

- **`patternPicker.ts`:**
  - `attachPatternPicker(patterns, onSelect)` keeps its signature and now returns `{ setSelected, setPatterns }`;
  - `setPatterns(patterns)` removes the old size sections and the empty note (the Draw button is left alone), clears the tile map, and rebuilds the tiles with the existing grouping and tile code. If the list is empty it adds `<p>No known patterns</p>` in the muted text style (`text-xs text-text-muted`);
  - the tile-building loop moves into a function that both the initial build and `setPatterns` call.
- **`controls.ts`:** `attachControls` takes an optional fourth argument `onRulesetChange?(ruleset)`, called in the existing `change` handler before `refresh()`. Behavior is otherwise unchanged: no pause, no clear.
- **`main.ts`:**
  - build the picker with `patternsFor(simulation.ruleset)`;
  - pass a handler to `attachControls` that calls `picker.setPatterns(list)`, then `placement.retain(list)`, then `picker.setSelected(placement.pattern)`, then `requestRender()` so the ghost disappears when placement was cancelled.

Rendering (`src/render/`) is not touched.

## Tests (`npm test`)

- **`rulesetLibrary.test.ts` (new):**
  - every id in `RULESETS` has an entry, and there are no extra keys;
  - Conway's list is `PATTERNS`, and Diamoeba and Annealing are empty;
  - within each list, ids and names are unique, and each entry parses to its declared population;
  - each entry fits the board, and oscillators, spaceships, and guns declare a period and spaceships a displacement (same rules as `library.test.ts`);
  - Glider and LWSS are the same objects in Conway's and HighLife's lists.
- **`rulesetRuns.test.ts` (new):** simulates with `step(grid, ruleset)` on a centred 100×100 board, reusing the helpers from `runs.test.ts` and `testing.ts`.
  - Still lifes are unchanged after 1 step.
  - Oscillators return after `period`, differ at generation 1, and have no smaller dividing period.
  - Spaceships move by their displacement after one period.
  - HighLife Replicator: copies at (±2,±2) at gen 12 and (±4,±4) at gen 24.
  - Replicator ruleset: 8 copies at distance `t` at gen t = 4, 8, 16, and also t = 2 for the single cell and the domino.
  - Seeds Domino: population 8 and heights 21 and 41 at gen 10 and 20.
  - Maze Plus is still from gen 6, Line of five is still from gen 22 with 128 cells, and the Maze R-pentomino keeps growing (population above 300 at gen 40, still rising).
  - Smoke test: every listed pattern stamps on the real board and runs 100 generations under its own ruleset.
- **`placement.test.ts` (extend with new cases only):** `retain` keeps placement for a pattern still in the list, exits for one that is missing or for an empty list, and returns the right boolean.
- M4's `library.test.ts` and `runs.test.ts` stay untouched and must still pass.

There is no DOM test environment in the repo, so `patternPicker.ts` is checked in the browser. The logic with real decisions (`patternsFor`, `retain`) lives in testable modules.

## Out of scope

Rotation or mirroring, importing patterns from sites or files, custom rulesets, saving the selection, and the Randomize button (M7). Also out: patterns for Diamoeba and Annealing, and any change to colors or fading.

## Open items

- M5's checkboxes in `specs/roadmap.md` are still unticked, although M5 is committed (8c06cc4). AGENTS.md says not to touch completed milestones unprompted, so I will leave them and tick only M6's boxes when it is done. Say so if you want M5 ticked.

## Verification

1. `npm test` and `npm run build` pass.
2. `npm run dev`, then in the browser:
   - Conway's Life shows the same 12 patterns as before, grouped under Small, Medium, and Large;
   - each other ruleset shows its own list from the table, and Diamoeba and Annealing show "No known patterns" with Draw still working;
   - each listed pattern placed under its ruleset behaves as in the table (for example the HighLife Replicator doubles, the Seeds Domino splits into two ships, the Maze R-pentomino grows a maze);
   - choosing Glider under Conway's and switching to HighLife keeps the ghost and the highlighted tile;
   - choosing the Block under Conway's and switching to Day & Night, or any pattern and switching to Annealing, cancels placement, highlights Draw, and removes the ghost;
   - switching rulesets still does not pause, clear, or reset the simulation.
3. Tick the M6 checkboxes in `specs/roadmap.md` only after the checks above pass. Do not edit M1–M5 specs.

## Critical files

- New: `src/core/patterns/rulesetLibrary.ts`, `rulesetLibrary.test.ts`, `rulesetRuns.test.ts`, `specs/milestone-6.md`
- Modified: `src/core/patterns/library.ts`, `src/input/placement.ts` (+ `placement.test.ts`), `src/ui/patternPicker.ts`, `src/ui/controls.ts`, `src/main.ts`, `specs/roadmap.md` (M6 checkboxes at the end)
- Reused: `parseRle`, `stampPattern`, `step(grid, ruleset)`, `RULESETS`, and the test helpers in `src/core/testing.ts`
