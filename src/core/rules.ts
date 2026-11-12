import { Grid } from './grid';
import { nextState } from './lifecycle';

/** Smallest board side for which wrap-around neighbours are all distinct cells. */
const MIN_TORUS_SIDE = 3;

/**
 * Advances the board by one generation under Conway's rules. Edges wrap around
 * (torus), so a pattern that leaves one side re-enters from the opposite side.
 * Returns a new grid; the input is not modified.
 */
export function step(grid: Grid): Grid {
  if (grid.width < MIN_TORUS_SIDE || grid.height < MIN_TORUS_SIDE) {
    throw new RangeError(
      `Boards must be at least ${MIN_TORUS_SIDE}x${MIN_TORUS_SIDE} to wrap, got ${grid.width}x${grid.height}`,
    );
  }

  const next = new Grid(grid.width, grid.height);
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const neighbours = countLiveNeighbours(grid, x, y);
      const alive = grid.isAlive(x, y);
      // Birth on exactly 3; survival on 2 or 3; everything else is dead.
      const aliveNext = neighbours === 3 || (alive && neighbours === 2);
      next.setState(x, y, nextState(grid.stateAt(x, y), aliveNext));
    }
  }
  return next;
}

function countLiveNeighbours(grid: Grid, x: number, y: number): number {
  let count = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = (x + dx + grid.width) % grid.width;
      const ny = (y + dy + grid.height) % grid.height;
      if (grid.isAlive(nx, ny)) count++;
    }
  }
  return count;
}
