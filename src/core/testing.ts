import { Grid } from './grid';

/** Writes text rows onto a grid at an offset. '#' is a live cell; any other character is dead. */
export function placeRows(grid: Grid, rows: string[], originX: number, originY: number): void {
  rows.forEach((row, dy) => {
    [...row].forEach((char, dx) => {
      grid.setAlive(originX + dx, originY + dy, char === '#');
    });
  });
}

/** Builds a grid just big enough for the rows, with the rows written from the top-left corner. */
export function boardFromRows(rows: string[]): Grid {
  const grid = new Grid(rows[0]?.length ?? 1, rows.length);
  placeRows(grid, rows, 0, 0);
  return grid;
}

/** Reads a grid back as text rows, using the same '#' and '.' convention. */
export function boardToRows(grid: Grid): string[] {
  const rows: string[] = [];
  for (let y = 0; y < grid.height; y++) {
    let row = '';
    for (let x = 0; x < grid.width; x++) {
      row += grid.isAlive(x, y) ? '#' : '.';
    }
    rows.push(row);
  }
  return rows;
}

export const GLIDER = ['.#.', '..#', '###'];
