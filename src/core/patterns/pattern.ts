import type { Cell } from '../grid';

/**
 * A pattern's live cells, relative to the top-left corner of its bounding box.
 * Pure data: no DOM or Canvas dependencies.
 */
export interface PatternShape {
  readonly width: number;
  readonly height: number;
  readonly cells: readonly Cell[];
}
