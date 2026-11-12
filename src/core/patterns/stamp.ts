import type { Cell, Grid } from '../grid';
import type { PatternShape } from './pattern';

/**
 * Board coordinates of a pattern's live cells, with its top-left corner at
 * (originX, originY). Coordinates wrap around the edges, the same way step() does.
 */
export function patternCellsAt(
  grid: Grid,
  pattern: PatternShape,
  originX: number,
  originY: number,
): Cell[] {
  assertFits(grid, pattern);
  return pattern.cells.map((cell) => ({
    x: wrap(originX + cell.x, grid.width),
    y: wrap(originY + cell.y, grid.height),
  }));
}

/**
 * Writes a pattern onto the board. Only the pattern's live cells are written;
 * live cells it does not cover stay alive. Cells already alive keep their age.
 */
export function stampPattern(grid: Grid, pattern: PatternShape, originX: number, originY: number): void {
  for (const cell of patternCellsAt(grid, pattern, originX, originY)) {
    if (!grid.isAlive(cell.x, cell.y)) grid.setAlive(cell.x, cell.y, true);
  }
}

/** The top-left origin that centres the pattern's bounding box on the cursor cell. */
export function anchorOrigin(pattern: PatternShape, cursor: Cell): Cell {
  return {
    x: cursor.x - Math.floor(pattern.width / 2),
    y: cursor.y - Math.floor(pattern.height / 2),
  };
}

function assertFits(grid: Grid, pattern: PatternShape): void {
  if (pattern.width > grid.width || pattern.height > grid.height) {
    throw new RangeError(
      `Pattern ${pattern.width}x${pattern.height} does not fit a ${grid.width}x${grid.height} grid`,
    );
  }
}

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}
