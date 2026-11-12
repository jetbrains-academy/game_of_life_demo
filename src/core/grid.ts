import { DEAD_STATE, NEWBORN_AGE, alphaOf, type CellState } from './lifecycle';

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
  private readonly ages: Uint8Array;
  private readonly fadeOut: Uint8Array;

  constructor(width: number, height: number) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new RangeError(`Grid size must be positive integers, got ${width}x${height}`);
    }
    this.width = width;
    this.height = height;
    this.cells = new Uint8Array(width * height);
    this.ages = new Uint8Array(width * height);
    this.fadeOut = new Uint8Array(width * height);
  }

  inBounds(x: number, y: number): boolean {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  isAlive(x: number, y: number): boolean {
    return this.inBounds(x, y) && this.cells[y * this.width + x] === 1;
  }

  /** Generations this cell has been alive. Meaningful while alive or fading out. */
  ageOf(x: number, y: number): number {
    return this.ages[y * this.width + x];
  }

  /** Opacity of the cell: 1 when alive, fading to 0 while it dies, and 0 otherwise. */
  visibleAlpha(x: number, y: number): number {
    return alphaOf(this.isAlive(x, y), this.fadeOut[y * this.width + x]);
  }

  stateAt(x: number, y: number): CellState {
    if (!this.inBounds(x, y)) return DEAD_STATE;
    const index = y * this.width + x;
    return {
      alive: this.cells[index] === 1,
      age: this.ages[index],
      fadeOut: this.fadeOut[index],
    };
  }

  /** Writes a cell's full state. Coordinates outside the board are ignored. */
  setState(x: number, y: number, state: CellState): void {
    if (!this.inBounds(x, y)) return;
    const index = y * this.width + x;
    this.cells[index] = state.alive ? 1 : 0;
    this.ages[index] = state.age;
    this.fadeOut[index] = state.fadeOut;
  }

  /** Sets a cell's state instantly, with no fade. A painted birth is a newborn. Coordinates outside the board are ignored. */
  setAlive(x: number, y: number, alive: boolean): void {
    this.setState(x, y, { alive, age: alive ? NEWBORN_AGE : 0, fadeOut: 0 });
  }

  clear(): void {
    this.cells.fill(0);
    this.ages.fill(0);
    this.fadeOut.fill(0);
  }

  /** Returns an independent copy of this board. */
  clone(): Grid {
    const copy = new Grid(this.width, this.height);
    copy.copyFrom(this);
    return copy;
  }

  /** Overwrites this board with another's cells and lifecycle. Both must have the same size. */
  copyFrom(source: Grid): void {
    if (source.width !== this.width || source.height !== this.height) {
      throw new RangeError(
        `Cannot copy a ${source.width}x${source.height} grid into a ${this.width}x${this.height} grid`,
      );
    }
    this.cells.set(source.cells);
    this.ages.set(source.ages);
    this.fadeOut.set(source.fadeOut);
  }
}
