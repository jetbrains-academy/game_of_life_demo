import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { NEWBORN_AGE } from './lifecycle';
import { step } from './rules';
import { GLIDER, boardToRows, placeRows } from './testing';

function board(width: number, height: number, rows: string[], originX = 0, originY = 0): Grid {
  const grid = new Grid(width, height);
  placeRows(grid, rows, originX, originY);
  return grid;
}

describe('step', () => {
  it('leaves a block (still life) unchanged', () => {
    const block = board(6, 6, ['##', '##'], 2, 2);
    expect(boardToRows(step(block))).toEqual(boardToRows(block));
  });

  it('turns a blinker into its perpendicular and back, with period 2', () => {
    const horizontal = board(5, 5, ['###'], 1, 2);
    const vertical = board(5, 5, ['#', '#', '#'], 2, 1);

    const once = step(horizontal);
    expect(boardToRows(once)).toEqual(boardToRows(vertical));
    expect(boardToRows(step(once))).toEqual(boardToRows(horizontal));
  });

  it('moves a glider by (+1, +1) every 4 generations', () => {
    const start = board(10, 10, GLIDER, 1, 1);
    const shifted = board(10, 10, GLIDER, 2, 2);

    let current = start;
    for (let i = 0; i < 4; i++) current = step(current);

    expect(boardToRows(current)).toEqual(boardToRows(shifted));
  });

  it('does not modify the input grid', () => {
    const input = board(5, 5, ['###'], 1, 2);
    const before = boardToRows(input);
    step(input);
    expect(boardToRows(input)).toEqual(before);
  });

  // Each row is a centre cell at (2, 2) with n live neighbours placed around it.
  const NEIGHBOURS: Array<[number, number]> = [
    [1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3],
  ];
  const cases: Array<{ alive: boolean; neighbours: number; expected: boolean }> = [];
  for (const alive of [true, false]) {
    for (let neighbours = 0; neighbours <= 8; neighbours++) {
      // Conway's rules: survive on 2 or 3; be born on exactly 3.
      const expected = alive ? neighbours === 2 || neighbours === 3 : neighbours === 3;
      cases.push({ alive, neighbours, expected });
    }
  }

  it.each(cases)(
    'centre alive=$alive with $neighbours neighbours -> alive=$expected',
    ({ alive, neighbours, expected }) => {
      const grid = new Grid(5, 5);
      grid.setAlive(2, 2, alive);
      for (const [x, y] of NEIGHBOURS.slice(0, neighbours)) grid.setAlive(x, y, true);

      expect(step(grid).isAlive(2, 2)).toBe(expected);
    },
  );

  describe('wrap-around (torus)', () => {
    it('counts neighbours across the edges', () => {
      // (0, 0) has live neighbours at (7, 7), (7, 0) and (0, 7), all across the edges.
      const grid = new Grid(8, 8);
      grid.setAlive(7, 7, true);
      grid.setAlive(7, 0, true);
      grid.setAlive(0, 7, true);

      expect(step(grid).isAlive(0, 0)).toBe(true);
    });

    it('returns a glider to its starting position after 4 * width generations', () => {
      const start = board(8, 8, GLIDER, 1, 1);
      let current = start;
      for (let i = 0; i < 32; i++) current = step(current);

      expect(boardToRows(current)).toEqual(boardToRows(start));
    });
  });

  it.each([
    { width: 2, height: 5 },
    { width: 5, height: 2 },
    { width: 1, height: 1 },
  ])('throws for a $width x $height board', ({ width, height }) => {
    expect(() => step(new Grid(width, height))).toThrow(RangeError);
  });
});

describe('step lifecycle', () => {
  it('ages a surviving cell', () => {
    const block = board(4, 4, ['##', '##']);
    const once = step(block);
    expect(once.ageOf(0, 0)).toBe(NEWBORN_AGE + 1);
    expect(step(once).ageOf(0, 0)).toBe(NEWBORN_AGE + 2);
  });

  it('starts a fade-out for a cell that dies, keeping its last age', () => {
    // A lone cell dies of underpopulation, so it is alive at age 0 and then dead.
    const lone = new Grid(5, 5);
    lone.setAlive(2, 2, true);
    const dead = step(lone);

    expect(dead.isAlive(2, 2)).toBe(false);
    expect(dead.stateAt(2, 2)).toEqual({ alive: false, age: NEWBORN_AGE, fadeOut: 1 });
    expect(dead.visibleAlpha(2, 2)).toBeGreaterThan(0);
  });

  it('gives a newborn cell NEWBORN_AGE with full opacity, not a fade-in', () => {
    const blinker = board(5, 5, ['###'], 1, 2);
    const vertical = step(blinker);

    expect(vertical.isAlive(2, 1)).toBe(true);
    expect(vertical.ageOf(2, 1)).toBe(NEWBORN_AGE);
    expect(vertical.visibleAlpha(2, 1)).toBe(1);
  });
});
