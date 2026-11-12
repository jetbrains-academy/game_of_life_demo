import type { Grid } from './grid';

/**
 * Adds random life to the board: each empty cell becomes alive with probability
 * `density`, and live cells are left untouched. A cell that is still fading out
 * counts as empty, and a newly lit one is a newborn. Mutates the grid in place.
 * `random` returns a number in [0, 1) and is called once per empty cell.
 */
export function randomize(grid: Grid, density: number, random: () => number = Math.random): void {
  if (!(density >= 0 && density <= 1)) {
    throw new RangeError(`Density must be between 0 and 1, got ${density}`);
  }
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (!grid.isAlive(x, y) && random() < density) grid.setAlive(x, y, true);
    }
  }
}
