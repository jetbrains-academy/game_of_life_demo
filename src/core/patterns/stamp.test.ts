import { describe, expect, it } from 'vitest';
import { Grid, type Cell } from '../grid';
import { NEWBORN_AGE } from '../lifecycle';
import { step } from '../rules';
import { boardToRows } from '../testing';
import { parseRle } from './rle';
import { anchorOrigin, patternCellsAt, stampPattern } from './stamp';

const GLIDER = parseRle('x = 3, y = 3\nbob$2bo$3o!');
const BLOCK = parseRle('x = 2, y = 2\n2o$2o!');
const LWSS = parseRle('x = 5, y = 4\nbo2bo$o4b$o3bo$4o!');

describe('stampPattern', () => {
  it('writes only the live cells of the pattern', () => {
    const grid = new Grid(5, 5);
    stampPattern(grid, GLIDER, 0, 0);
    expect(boardToRows(grid)).toEqual(['.#...', '..#..', '###..', '.....', '.....']);
  });

  it('leaves live cells the pattern does not cover alive', () => {
    const grid = new Grid(5, 5);
    grid.setAlive(4, 4, true);
    stampPattern(grid, GLIDER, 0, 0);
    expect(grid.isAlive(4, 4)).toBe(true);
  });

  it('keeps the age of a cell that was already alive', () => {
    const grid = new Grid(5, 5);
    grid.setState(1, 0, { alive: true, age: 7, fadeOut: 0 });
    stampPattern(grid, GLIDER, 0, 0);
    expect(grid.ageOf(1, 0)).toBe(7);
  });

  it('gives a newly stamped cell the newborn age', () => {
    const grid = new Grid(5, 5);
    stampPattern(grid, BLOCK, 0, 0);
    expect(grid.ageOf(0, 0)).toBe(NEWBORN_AGE);
  });

  it('wraps across the right edge', () => {
    const grid = new Grid(5, 5);
    stampPattern(grid, BLOCK, 4, 1);
    expect(boardToRows(grid)).toEqual(['.....', '#...#', '#...#', '.....', '.....']);
  });

  it('wraps across the bottom-right corner', () => {
    const grid = new Grid(5, 5);
    stampPattern(grid, BLOCK, 4, 4);
    expect(boardToRows(grid)).toEqual(['#...#', '.....', '.....', '.....', '#...#']);
  });

  it('a wrapped stamp evolves the same as an interior stamp, translated', () => {
    const wrapped = new Grid(6, 6);
    stampPattern(wrapped, GLIDER, 5, 5);
    const interior = new Grid(6, 6);
    stampPattern(interior, GLIDER, 1, 1);

    let a = wrapped;
    let b = interior;
    for (let generation = 0; generation < 8; generation++) {
      a = step(a);
      b = step(b);
    }
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 6; x++) {
        expect(a.isAlive((x + 4) % 6, (y + 4) % 6)).toBe(b.isAlive(x, y));
      }
    }
  });

  it('throws when the pattern is larger than the grid', () => {
    const grid = new Grid(3, 3);
    expect(() => stampPattern(grid, LWSS, 0, 0)).toThrow(RangeError);
  });
});

describe('patternCellsAt', () => {
  it('matches the cells a stamp writes, so the ghost shows what will be placed', () => {
    const grid = new Grid(6, 6);
    const predicted = patternCellsAt(grid, GLIDER, 5, 4);
    stampPattern(grid, GLIDER, 5, 4);
    const written = predicted.filter((cell) => grid.isAlive(cell.x, cell.y));
    expect(written).toHaveLength(GLIDER.cells.length);
    expect(sortedKeys(written)).toEqual(sortedKeys(predicted));
  });
});

describe('anchorOrigin', () => {
  it('centres an odd-sized pattern on the cursor', () => {
    expect(anchorOrigin(GLIDER, { x: 10, y: 10 })).toEqual({ x: 9, y: 9 });
  });

  it('centres an even-sized pattern on the cursor, rounding down', () => {
    expect(anchorOrigin(LWSS, { x: 10, y: 10 })).toEqual({ x: 8, y: 8 });
  });
});

function sortedKeys(cells: readonly Cell[]): string[] {
  return cells.map((cell) => `${cell.x},${cell.y}`).sort();
}
