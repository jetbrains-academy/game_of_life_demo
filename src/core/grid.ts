export interface Cell {
  x: number;
  y: number;
}

/**
 * A rectangular board of cells. Pure game state: no DOM or Canvas dependencies,
 * so it stays testable in isolation.
 */
export class Grid {
  readonly width: number;
  readonly height: number;
  private readonly cells: Uint8Array;

  constructor(width: number, height: number) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new RangeError(`Grid size must be positive integers, got ${width}x${height}`);
    }
    this.width = width;
    this.height = height;
    this.cells = new Uint8Array(width * height);
  }

  inBounds(x: number, y: number): boolean {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  isAlive(x: number, y: number): boolean {
    return this.inBounds(x, y) && this.cells[y * this.width + x] === 1;
  }

  /** Sets a cell's state. Coordinates outside the board are ignored. */
  setAlive(x: number, y: number, alive: boolean): void {
    if (!this.inBounds(x, y)) return;
    this.cells[y * this.width + x] = alive ? 1 : 0;
  }

  clear(): void {
    this.cells.fill(0);
  }
}
