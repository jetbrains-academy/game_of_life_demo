import { Grid } from './grid';
import { step } from './rules';
import { CONWAY_LIFE, type Ruleset } from './ruleset';

/**
 * The board plus its generation count, with the Reset snapshot.
 * The grid instance is kept for the whole session, so anything holding a
 * reference to it (renderer, painting) keeps seeing the current board.
 */
export class Simulation {
  readonly grid: Grid;
  private _generation = 0;
  private snapshot: Grid | null = null;
  /**
   * The rules used by `advance`. A setting like speed, not part of the Reset
   * snapshot: Reset and Clear keep it, and changing it does not touch the board.
   */
  ruleset: Ruleset;

  constructor(grid: Grid, ruleset: Ruleset = CONWAY_LIFE) {
    this.grid = grid;
    this.ruleset = ruleset;
  }

  get generation(): number {
    return this._generation;
  }

  /**
   * Produces the next generation. Leaving generation 0 first saves the board,
   * so Reset can return to where the run began.
   */
  advance(): void {
    if (this._generation === 0) {
      this.snapshot = this.grid.clone();
    }
    this.grid.copyFrom(step(this.grid, this.ruleset));
    this._generation++;
  }

  /** Restores the board from the start of the run and sets the generation back to 0. */
  reset(): void {
    if (this._generation === 0 || this.snapshot === null) return;
    this.grid.copyFrom(this.snapshot);
    this._generation = 0;
  }

  /** Empties the board and sets the generation back to 0. */
  clear(): void {
    this.grid.clear();
    this._generation = 0;
    this.snapshot = null;
  }
}
