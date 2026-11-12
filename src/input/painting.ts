import type { Cell, Grid } from '../core/grid';
import { cellsOnLine } from '../core/line';
import type { GridRenderer } from '../render/gridRenderer';

/**
 * Click-and-drag painting. The cell pressed first decides the stroke: if it was
 * dead, the stroke brings cells to life; if it was alive, the stroke kills them.
 * Every cell the pointer crosses during the stroke takes that value.
 *
 * `canPaint` lets another mode (pattern placement) take over the canvas: while it
 * returns false, presses are ignored.
 */
export function attachPainting(
  canvas: HTMLCanvasElement,
  grid: Grid,
  renderer: GridRenderer,
  onChange: () => void,
  canPaint: () => boolean = () => true,
): void {
  let activePointer: number | null = null;
  let strokeAlive = true;
  let lastCell: Cell | null = null;

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !canPaint()) return;
    const cell = renderer.cellAt(event.clientX, event.clientY);
    if (!grid.inBounds(cell.x, cell.y)) return;

    activePointer = event.pointerId;
    strokeAlive = !grid.isAlive(cell.x, cell.y);
    lastCell = cell;
    // Keep receiving moves even when the pointer leaves the canvas mid-stroke.
    canvas.setPointerCapture(event.pointerId);
    grid.setAlive(cell.x, cell.y, strokeAlive);
    onChange();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer || lastCell === null) return;
    const cell = renderer.cellAt(event.clientX, event.clientY);
    for (const crossed of cellsOnLine(lastCell, cell)) {
      grid.setAlive(crossed.x, crossed.y, strokeAlive);
    }
    lastCell = cell;
    onChange();
  });

  const endStroke = (event: PointerEvent): void => {
    if (event.pointerId !== activePointer) return;
    activePointer = null;
    lastCell = null;
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
}
