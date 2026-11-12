import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, GRID_ROWS } from '../../config';
import { Grid } from '../grid';
import { step } from '../rules';
import { boardToRows } from '../testing';
import { PATTERNS, type Pattern } from './library';
import { stampPattern } from './stamp';

/** A board with the pattern stamped in the middle, well away from the edges. */
function centredBoard(pattern: Pattern, width = 60, height = 60): Grid {
  const grid = new Grid(width, height);
  stampPattern(grid, pattern, Math.floor((width - pattern.width) / 2), Math.floor((height - pattern.height) / 2));
  return grid;
}

function advance(grid: Grid, generations: number): Grid {
  let current = grid;
  for (let i = 0; i < generations; i++) current = step(current);
  return current;
}

function liveCells(grid: Grid): string[] {
  const cells: string[] = [];
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (grid.isAlive(x, y)) cells.push(`${x},${y}`);
    }
  }
  return cells.sort();
}

function population(grid: Grid): number {
  return liveCells(grid).length;
}

function maxX(grid: Grid): number {
  return Math.max(-1, ...liveCells(grid).map((key) => Number(key.split(',')[0])));
}

function byId(id: string): Pattern {
  const pattern = PATTERNS.find((candidate) => candidate.id === id);
  if (!pattern) throw new Error(`No pattern with id ${id}`);
  return pattern;
}

describe('preset patterns run as expected', () => {
  for (const pattern of PATTERNS.filter((p) => p.kind === 'still life')) {
    it(`${pattern.name} is unchanged after one generation`, () => {
      const start = centredBoard(pattern);
      expect(boardToRows(step(start))).toEqual(boardToRows(start));
    });
  }

  for (const pattern of PATTERNS.filter((p) => p.kind === 'oscillator')) {
    it(`${pattern.name} returns to its start after ${pattern.period} generations`, () => {
      const start = centredBoard(pattern);
      expect(liveCells(advance(start, pattern.period ?? 0))).toEqual(liveCells(start));
    });

    it(`${pattern.name} changes between generations, so the period check is not vacuous`, () => {
      if ((pattern.period ?? 0) < 2) return;
      const start = centredBoard(pattern);
      expect(liveCells(advance(start, 1))).not.toEqual(liveCells(start));
    });
  }

  for (const pattern of PATTERNS.filter((p) => p.kind === 'spaceship')) {
    it(`${pattern.name} moves by its displacement after ${pattern.period} generations`, () => {
      const start = centredBoard(pattern);
      const { x: dx, y: dy } = pattern.displacement ?? { x: 0, y: 0 };
      const moved = liveCells(advance(start, pattern.period ?? 0));
      const expected = liveCells(start)
        .map((key) => key.split(',').map(Number))
        .map(([x, y]) => `${(x + dx + 60) % 60},${(y + dy + 60) % 60}`)
        .sort();
      expect(moved).toEqual(expected);
    });
  }

  for (const pattern of PATTERNS.filter((p) => p.kind === 'puffer')) {
    it(`${pattern.name} keeps growing and its head moves right (period not verified)`, () => {
      const grid = new Grid(200, 200);
      stampPattern(grid, pattern, 100, 100);
      const later = advance(grid, 120);
      expect(population(later)).toBeGreaterThan(pattern.population);
      expect(maxX(later)).toBeGreaterThan(maxX(grid));
    });
  }

  it('Gosper glider gun emits one glider every 30 generations', () => {
    // A larger board keeps the gliders clear of the gun and of each other's wake.
    const gun = byId('gosper-glider-gun');
    const grid = new Grid(100, 100);
    stampPattern(grid, gun, 30, 30);

    const counts: number[] = [];
    let current = grid;
    for (let generation = 0; generation <= 90; generation++) {
      if (generation % 30 === 0) counts.push(population(current));
      current = step(current);
    }
    expect(counts).toEqual([gun.population, gun.population + 5, gun.population + 10, gun.population + 15]);
  });

  it('every preset places with its declared population on the real board', () => {
    for (const pattern of PATTERNS) {
      const grid = new Grid(GRID_COLUMNS, GRID_ROWS);
      stampPattern(grid, pattern, 0, 0);
      expect(population(grid), pattern.name).toBe(pattern.population);
    }
  });

  it('every preset runs 100 generations on the real board without throwing', () => {
    for (const pattern of PATTERNS) {
      const grid = new Grid(GRID_COLUMNS, GRID_ROWS);
      stampPattern(grid, pattern, Math.floor(GRID_COLUMNS / 2), Math.floor(GRID_ROWS / 2));
      expect(() => advance(grid, 100), pattern.name).not.toThrow();
    }
  });
});

