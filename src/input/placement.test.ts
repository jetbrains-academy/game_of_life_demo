import { describe, expect, it } from 'vitest';
import { Grid, type Cell } from '../core/grid';
import { PATTERNS, type Pattern } from '../core/patterns/library';
import { PlacementMode } from './placement';

function presetById(id: string): Pattern {
  const pattern = PATTERNS.find((candidate) => candidate.id === id);
  if (!pattern) throw new Error(`No pattern with id ${id}`);
  return pattern;
}

function keysOf(cells: readonly Cell[]): string[] {
  return cells.map((cell) => `${cell.x},${cell.y}`).sort();
}

function liveKeys(grid: Grid): string[] {
  const cells: Cell[] = [];
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (grid.isAlive(x, y)) cells.push({ x, y });
    }
  }
  return keysOf(cells);
}

describe('PlacementMode', () => {
  it('starts with no pattern chosen', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    expect(mode.active).toBe(false);
    expect(mode.pattern).toBeNull();
  });

  it('becomes active when a pattern is chosen', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    const glider = presetById('glider');
    mode.choose(glider);
    expect(mode.active).toBe(true);
    expect(mode.pattern).toBe(glider);
  });

  it('exit clears the pattern and the hovered cell', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.choose(presetById('glider'));
    mode.setHover({ x: 5, y: 5 });
    mode.exit();
    expect(mode.active).toBe(false);
    expect(mode.ghostCells()).toEqual([]);
  });

  it('the ghost is the pattern centred on the hovered cell', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.choose(presetById('glider'));
    mode.setHover({ x: 5, y: 5 });
    // Glider origin is (4, 4), so its cells are (5,4), (6,5), (4,6), (5,6), (6,6).
    expect(keysOf(mode.ghostCells())).toEqual(['4,6', '5,4', '5,6', '6,5', '6,6']);
  });

  it('shows no ghost without a chosen pattern or a hovered cell', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.setHover({ x: 5, y: 5 });
    expect(mode.ghostCells()).toEqual([]);

    mode.choose(presetById('glider'));
    mode.setHover(null);
    expect(mode.ghostCells()).toEqual([]);
  });

  it('shows no ghost when the hovered cell is off the board', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.choose(presetById('glider'));
    mode.setHover({ x: -1, y: 0 });
    expect(mode.ghostCells()).toEqual([]);
  });

  it('stamps exactly the cells the ghost showed, centred on the clicked cell', () => {
    const grid = new Grid(10, 10);
    const mode = new PlacementMode(grid);
    mode.choose(presetById('glider'));
    mode.setHover({ x: 5, y: 5 });
    const previewed = keysOf(mode.ghostCells());

    expect(mode.stampAt({ x: 5, y: 5 })).toBe(true);
    expect(liveKeys(grid)).toEqual(previewed);
  });

  it('stamps with wrap-around when the click is at the corner', () => {
    const grid = new Grid(10, 10);
    const mode = new PlacementMode(grid);
    mode.choose(presetById('glider'));
    // Glider origin is (-1, -1), so its top cell wraps to (0, 9) and its left cell to (9, 1).
    expect(mode.stampAt({ x: 0, y: 0 })).toBe(true);
    expect(grid.isAlive(0, 9)).toBe(true);
    expect(grid.isAlive(9, 1)).toBe(true);
    expect(liveKeys(grid)).toHaveLength(presetById('glider').population);
  });

  it('does nothing when no pattern is chosen', () => {
    const grid = new Grid(10, 10);
    expect(new PlacementMode(grid).stampAt({ x: 5, y: 5 })).toBe(false);
    expect(liveKeys(grid)).toEqual([]);
  });

  it('does nothing when the click is off the board', () => {
    const grid = new Grid(10, 10);
    const mode = new PlacementMode(grid);
    mode.choose(presetById('glider'));
    expect(mode.stampAt({ x: 10, y: 0 })).toBe(false);
    expect(liveKeys(grid)).toEqual([]);
  });
});

describe('PlacementMode.retain', () => {
  it('keeps the chosen pattern when the list still offers it', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    const glider = presetById('glider');
    mode.choose(glider);
    expect(mode.retain([presetById('block'), glider])).toBe(true);
    expect(mode.pattern).toBe(glider);
  });

  it('exits when the chosen pattern is not in the list, and forgets the hover', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.choose(presetById('glider'));
    mode.setHover({ x: 5, y: 5 });
    expect(mode.retain([presetById('block')])).toBe(false);
    expect(mode.active).toBe(false);
    expect(mode.ghostCells()).toEqual([]);
  });

  it('exits for an empty list', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    mode.choose(presetById('glider'));
    expect(mode.retain([])).toBe(false);
    expect(mode.pattern).toBeNull();
  });

  it('does nothing when no pattern is chosen', () => {
    const mode = new PlacementMode(new Grid(10, 10));
    expect(mode.retain([presetById('glider')])).toBe(false);
    expect(mode.active).toBe(false);
  });
});
