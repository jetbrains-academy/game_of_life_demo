import type { PatternShape } from '../core/patterns/pattern';
import type { Rgb } from './cellColor';

/** Empty margin around a thumbnail, in CSS pixels. */
const THUMBNAIL_PADDING = 4;

export interface ThumbnailLayout {
  /** Side length of one cell, in CSS pixels. Fractional, so small patterns still fill the tile. */
  cell: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Scales a pattern to fit a square of `size` CSS pixels. Keeps the aspect ratio,
 * uses the longer side for the fit, and centres the pattern. Pure, so it is testable.
 */
export function thumbnailLayout(width: number, height: number, size: number): ThumbnailLayout {
  const inner = size - THUMBNAIL_PADDING * 2;
  const cell = inner / Math.max(width, height);
  return {
    cell,
    offsetX: (size - width * cell) / 2,
    offsetY: (size - height * cell) / 2,
  };
}

/**
 * Draws a pattern's live cells into a square canvas of `size` CSS pixels. Reads the
 * pattern and never changes game state.
 */
export function drawThumbnail(canvas: HTMLCanvasElement, pattern: PatternShape, size: number, color: Rgb): void {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(size * ratio);
  canvas.height = Math.round(size * ratio);
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const { cell, offsetX, offsetY } = thumbnailLayout(pattern.width, pattern.height, size);
  ctx.fillStyle = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
  for (const live of pattern.cells) {
    ctx.fillRect(offsetX + live.x * cell, offsetY + live.y * cell, cell, cell);
  }
}
