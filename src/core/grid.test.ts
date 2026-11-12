import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { NEWBORN_AGE } from './lifecycle';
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

describe('Grid lifecycle', () => {
  it('setAlive is instant: a painted birth is a newborn and a painted death has no fade', () => {
    const grid = new Grid(3, 3);
    grid.setAlive(1, 1, true);
    expect(grid.ageOf(1, 1)).toBe(NEWBORN_AGE);
    expect(grid.visibleAlpha(1, 1)).toBe(1);

    grid.setAlive(1, 1, false);
    expect(grid.visibleAlpha(1, 1)).toBe(0);
  });

  it('setState writes age and fade, and stateAt reads them back', () => {
    const grid = new Grid(3, 3);
    grid.setState(2, 0, { alive: false, age: 5, fadeOut: 2 });
    expect(grid.stateAt(2, 0)).toEqual({ alive: false, age: 5, fadeOut: 2 });
    expect(grid.visibleAlpha(2, 0)).toBeGreaterThan(0);
  });

  it('clear empties the cells and the lifecycle', () => {
    const grid = new Grid(3, 3);
    grid.setState(0, 0, { alive: true, age: 7, fadeOut: 0 });
    grid.setState(1, 1, { alive: false, age: 4, fadeOut: 1 });
    grid.clear();
    expect(grid.stateAt(0, 0)).toEqual({ alive: false, age: 0, fadeOut: 0 });
    expect(grid.stateAt(1, 1)).toEqual({ alive: false, age: 0, fadeOut: 0 });
  });

  it('clone and copyFrom carry the lifecycle along with the cells', () => {
    const source = new Grid(3, 3);
    source.setState(0, 0, { alive: true, age: 7, fadeOut: 0 });
    source.setState(1, 1, { alive: false, age: 4, fadeOut: 2 });

    expect(source.clone().stateAt(0, 0)).toEqual({ alive: true, age: 7, fadeOut: 0 });
    expect(source.clone().stateAt(1, 1)).toEqual({ alive: false, age: 4, fadeOut: 2 });

    const target = new Grid(3, 3);
    target.copyFrom(source);
    expect(target.stateAt(1, 1)).toEqual({ alive: false, age: 4, fadeOut: 2 });
  });
});
