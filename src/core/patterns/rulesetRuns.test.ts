import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, GRID_ROWS } from '../../config';
import { Grid } from '../grid';
import { step } from '../rules';
import { RULESETS, type Ruleset } from '../ruleset';
import type { Pattern } from './library';
import { PATTERNS_BY_RULESET } from './rulesetLibrary';
import { stampPattern } from './stamp';

const SIZE = 100;

function rulesetById(id: string): Ruleset {
  const ruleset = RULESETS.find((candidate) => candidate.id === id);
  if (!ruleset) throw new Error(`No ruleset ${id}`);
  return ruleset;
}

function patternById(rulesetId: string, id: string): Pattern {
  const pattern = PATTERNS_BY_RULESET[rulesetId].find((candidate) => candidate.id === id);
  if (!pattern) throw new Error(`No pattern ${id} for ${rulesetId}`);
  return pattern;
}

/** The pattern's top-left corner on the centred board. */
function origin(pattern: Pattern): { x: number; y: number } {
  return { x: Math.floor((SIZE - pattern.width) / 2), y: Math.floor((SIZE - pattern.height) / 2) };
}

function centred(pattern: Pattern): Grid {
  const grid = new Grid(SIZE, SIZE);
  const { x, y } = origin(pattern);
  stampPattern(grid, pattern, x, y);
  return grid;
}

function advance(grid: Grid, ruleset: Ruleset, generations: number): Grid {
  let current = grid;
  for (let i = 0; i < generations; i++) current = step(current, ruleset);
  return current;
}

function live(grid: Grid): string[] {
  const cells: string[] = [];
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) if (grid.isAlive(x, y)) cells.push(`${x},${y}`);
  }
  return cells.sort();
}

/** The pattern's cells on the centred board, shifted by (dx, dy), as sorted keys. */
function shifted(pattern: Pattern, offsets: readonly (readonly [number, number])[]): string[] {
  const { x: ox, y: oy } = origin(pattern);
  const keys = new Set<string>();
  for (const [dx, dy] of offsets) {
    for (const cell of pattern.cells) keys.add(`${ox + cell.x + dx},${oy + cell.y + dy}`);
  }
  return [...keys].sort();
}

function heightOf(grid: Grid): number {
  const ys = live(grid).map((key) => Number(key.split(',')[1]));
  return Math.max(...ys) - Math.min(...ys) + 1;
}

describe('ruleset patterns run as described under their own rules', () => {
  for (const [rulesetId, patterns] of Object.entries(PATTERNS_BY_RULESET)) {
    const ruleset = rulesetById(rulesetId);

    for (const pattern of patterns.filter((p) => p.kind === 'still life')) {
      it(`${ruleset.name}: ${pattern.name} is unchanged after one generation`, () => {
        const start = centred(pattern);
        expect(live(step(start, ruleset))).toEqual(live(start));
      });
    }

    for (const pattern of patterns.filter((p) => p.kind === 'oscillator')) {
      const period = pattern.period ?? 0;
      it(`${ruleset.name}: ${pattern.name} has period ${period}`, () => {
        const start = centred(pattern);
        expect(live(advance(start, ruleset, period))).toEqual(live(start));
        // No smaller period dividing it returns early, so the period is not just a multiple.
        for (let shorter = 1; shorter < period; shorter++) {
          if (period % shorter === 0) expect(live(advance(start, ruleset, shorter)), `after ${shorter}`).not.toEqual(live(start));
        }
      });
    }

    for (const pattern of patterns.filter((p) => p.kind === 'spaceship')) {
      it(`${ruleset.name}: ${pattern.name} moves by its displacement after ${pattern.period} generations`, () => {
        const { x: dx, y: dy } = pattern.displacement ?? { x: 0, y: 0 };
        const moved = live(advance(centred(pattern), ruleset, pattern.period ?? 0));
        expect(moved).toEqual(shifted(pattern, [[dx, dy]]));
      });
    }
  }

  it('HighLife Replicator makes two copies every 12 generations, moving apart diagonally', () => {
    const highlife = rulesetById('highlife');
    const replicator = patternById('highlife', 'highlife-replicator');
    const start = centred(replicator);
    expect(live(advance(start, highlife, 12))).toEqual(shifted(replicator, [[-2, -2], [2, 2]]));
    expect(live(advance(start, highlife, 24))).toEqual(shifted(replicator, [[-4, -4], [4, 4]]));
  });

  it('Replicator ruleset turns a pattern into 8 copies at distance 2^k after 2^k generations', () => {
    const ruleset = rulesetById('replicator');
    const copiesAt = (pattern: Pattern, t: number): string[] => {
      const offsets: [number, number][] = [];
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) if (dx !== 0 || dy !== 0) offsets.push([dx * t, dy * t]);
      }
      return shifted(pattern, offsets);
    };
    for (const [id, times] of [
      ['replicator-cell', [2, 4, 8, 16]],
      ['replicator-domino', [2, 4, 8, 16]],
      ['replicator-plus', [4, 8, 16]],
    ] as const) {
      const pattern = patternById('replicator', id);
      for (const t of times) {
        expect(live(advance(centred(pattern), ruleset, t)), `${id} at ${t}`).toEqual(copiesAt(pattern, t));
      }
    }
  });

  it('Seeds Domino splits into two 4-cell ships flying apart', () => {
    const seeds = rulesetById('seeds');
    const domino = patternById('seeds', 'seeds-domino');
    const start = centred(domino);
    for (const [generation, height] of [[10, 21], [20, 41]]) {
      const board = advance(start, seeds, generation);
      expect(live(board).length, `population at ${generation}`).toBe(8);
      expect(heightOf(board), `height at ${generation}`).toBe(height);
    }
  });

  it('Maze growers settle into a still maze or keep growing', () => {
    const maze = rulesetById('maze');

    const plus = advance(centred(patternById('maze', 'maze-plus')), maze, 6);
    expect(live(plus).length).toBe(24);
    expect(live(step(plus, maze))).toEqual(live(plus));

    const line = advance(centred(patternById('maze', 'maze-line-of-five')), maze, 22);
    expect(live(line).length).toBe(128);
    expect(live(step(line, maze))).toEqual(live(line));

    let board = centred(patternById('maze', 'maze-r-pentomino'));
    const counts: number[] = [];
    for (let generation = 0; generation <= 40; generation++) {
      if (generation % 10 === 0) counts.push(live(board).length);
      board = step(board, maze);
    }
    expect(counts[4]).toBeGreaterThan(300);
    expect(counts.slice(1)).toEqual([...counts.slice(1)].sort((a, b) => a - b));
  });

  it('every listed pattern stamps on the real board and runs 100 generations under its ruleset', () => {
    for (const [rulesetId, patterns] of Object.entries(PATTERNS_BY_RULESET)) {
      const ruleset = rulesetById(rulesetId);
      for (const pattern of patterns) {
        const grid = new Grid(GRID_COLUMNS, GRID_ROWS);
        stampPattern(grid, pattern, Math.floor(GRID_COLUMNS / 2), Math.floor(GRID_ROWS / 2));
        expect(() => advance(grid, ruleset, 100), `${rulesetId}: ${pattern.name}`).not.toThrow();
      }
    }
  });
});
