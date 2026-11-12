import type { Cell, Grid } from '../core/grid';
import type { Pattern } from '../core/patterns/library';
import { anchorOrigin, patternCellsAt, stampPattern } from '../core/patterns/stamp';
import type { GridRenderer } from '../render/gridRenderer';

/**
 * Pattern mode. A chosen library pattern follows the cursor as a ghost and is
 * stamped on click. Holds no DOM, so it is testable in isolation.
 */
export class PlacementMode {
  private chosen: Pattern | null = null;
  private hover: Cell | null = null;
  private readonly grid: Grid;

  constructor(grid: Grid) {
    this.grid = grid;
  }

  get pattern(): Pattern | null {
    return this.chosen;
  }

  get active(): boolean {
    return this.chosen !== null;
  }

  choose(pattern: Pattern): void {
    this.chosen = pattern;
  }

  /** Leaves pattern mode and forgets the hovered cell. */
  exit(): void {
    this.chosen = null;
    this.hover = null;
  }

  /**
   * Keeps the chosen pattern only if the list still offers it (matched by id).
   * Otherwise leaves pattern mode. Returns whether pattern mode is still active.
   */
  retain(available: readonly Pattern[]): boolean {
    const chosen = this.chosen;
    if (chosen && !available.some((pattern) => pattern.id === chosen.id)) this.exit();
    return this.active;
  }

  setHover(cell: Cell | null): void {
    this.hover = cell;
  }

  /** The cells the pattern would cover at the hovered position. Empty when nothing is hovered on the board. */
  ghostCells(): Cell[] {
    const pattern = this.chosen;
    const cursor = this.hover;
    if (!pattern || !cursor || !this.grid.inBounds(cursor.x, cursor.y)) return [];
    const origin = anchorOrigin(pattern, cursor);
    return patternCellsAt(this.grid, pattern, origin.x, origin.y);
  }

  /** Stamps the chosen pattern centred on the cell. Returns false when nothing was stamped. */
  stampAt(cell: Cell): boolean {
    const pattern = this.chosen;
    if (!pattern || !this.grid.inBounds(cell.x, cell.y)) return false;
    const origin = anchorOrigin(pattern, cell);
    stampPattern(this.grid, pattern, origin.x, origin.y);
    return true;
  }
}

/** Connects pattern mode to the canvas: hover moves the ghost, a left click stamps. */
export function attachPlacement(
  canvas: HTMLCanvasElement,
  mode: PlacementMode,
  renderer: GridRenderer,
  onChange: () => void,
): void {
  canvas.addEventListener('pointermove', (event) => {
    if (!mode.active) return;
    mode.setHover(renderer.cellAt(event.clientX, event.clientY));
    onChange();
  });

  canvas.addEventListener('pointerleave', () => {
    if (!mode.active) return;
    mode.setHover(null);
    onChange();
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (!mode.active || event.button !== 0) return;
    const cell = renderer.cellAt(event.clientX, event.clientY);
    mode.setHover(cell);
    if (mode.stampAt(cell)) onChange();
  });
}
