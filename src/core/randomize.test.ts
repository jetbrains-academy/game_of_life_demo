import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { DEAD_STATE, NEWBORN_AGE } from './lifecycle';
import { randomize } from './randomize';
import { boardToRows, placeRows } from './testing';

/** Returns the given values in order, then throws if asked for more. */
function scripted(values: number[]): () => number {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error('random source exhausted');
    return values[i++];
  };
}

describe('randomize', () => {
  it('changes nothing at density 0', () => {
    const grid = new Grid(4, 3);
    placeRows(grid, ['#...', '....', '..#.'], 0, 0);
    randomize(grid, 0, () => 0);
    expect(boardToRows(grid)).toEqual(['#...', '....', '..#.']);
  });

  it('fills every empty cell at density 1', () => {
    const grid = new Grid(3, 2);
    randomize(grid, 1, () => 0.999);
    expect(boardToRows(grid)).toEqual(['###', '###']);
  });

  it('lights exactly the cells whose roll is below the density', () => {
    const grid = new Grid(4, 1);
    randomize(grid, 0.2, scripted([0.1, 0.5, 0.19, 0.2]));
    expect(boardToRows(grid)).toEqual(['#.#.']);
  });

  it('keeps live cells untouched and draws no random value for them', () => {
    const grid = new Grid(3, 1);
    grid.setState(1, 0, { alive: true, age: 7, fadeOut: 0 });
    randomize(grid, 0.2, scripted([0.5, 0.5]));
    expect(grid.stateAt(1, 0)).toEqual({ alive: true, age: 7, fadeOut: 0 });
    expect(boardToRows(grid)).toEqual(['.#.']);
  });

  it('treats a fading cell as empty: newborn if rolled, unchanged if not', () => {
    const fading = { alive: false, age: 5, fadeOut: 1 };
    const grid = new Grid(2, 1);
    grid.setState(0, 0, fading);
    grid.setState(1, 0, fading);
    randomize(grid, 0.2, scripted([0.1, 0.9]));
    expect(grid.stateAt(0, 0)).toEqual({ alive: true, age: NEWBORN_AGE, fadeOut: 0 });
    expect(grid.stateAt(1, 0)).toEqual(fading);
  });

  it('leaves untouched empty cells in the dead state', () => {
    const grid = new Grid(2, 1);
    randomize(grid, 0.2, () => 0.9);
    expect(grid.stateAt(0, 0)).toEqual(DEAD_STATE);
  });

  it('lights about 20% of a large empty board', () => {
    // Small seeded generator (LCG) so the check is repeatable.
    let seed = 12345;
    const random = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const grid = new Grid(200, 200);
    randomize(grid, 0.2, random);
    let alive = 0;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) if (grid.isAlive(x, y)) alive++;
    }
    expect(alive / (200 * 200)).toBeGreaterThan(0.19);
    expect(alive / (200 * 200)).toBeLessThan(0.21);
  });

  it('throws when the density is outside 0..1', () => {
    const grid = new Grid(3, 3);
    expect(() => randomize(grid, -0.1)).toThrow(RangeError);
    expect(() => randomize(grid, 1.1)).toThrow(RangeError);
    expect(() => randomize(grid, Number.NaN)).toThrow(RangeError);
  });
});
