import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { boardToRows, placeRows } from './testing';

describe('Grid.clone', () => {
  it('copies the cells', () => {
    const grid = new Grid(4, 3);
    placeRows(grid, ['#..#', '....', '.##.'], 0, 0);
    expect(boardToRows(grid.clone())).toEqual(boardToRows(grid));
  });

  it('is independent of the original', () => {
    const grid = new Grid(4, 3);
    const copy = grid.clone();
    copy.setAlive(1, 1, true);
    expect(grid.isAlive(1, 1)).toBe(false);
    grid.setAlive(2, 2, true);
    expect(copy.isAlive(2, 2)).toBe(false);
  });
});

describe('Grid.copyFrom', () => {
  it('overwrites the cells of this grid with the source', () => {
    const target = new Grid(3, 3);
    target.setAlive(0, 0, true);
    const source = new Grid(3, 3);
    source.setAlive(2, 2, true);

    target.copyFrom(source);

    expect(boardToRows(target)).toEqual(boardToRows(source));
  });

  it('throws when the sizes differ', () => {
    const target = new Grid(3, 3);
    expect(() => target.copyFrom(new Grid(4, 3))).toThrow(RangeError);
    expect(() => target.copyFrom(new Grid(3, 4))).toThrow(RangeError);
  });
});
