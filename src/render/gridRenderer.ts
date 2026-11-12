import type { Cell, Grid } from '../core/grid';
import { readTheme, type Theme } from './theme';

/** Empty margin around each live cell, as a fraction of the cell size. */
const CELL_INSET_RATIO = 0.15;
/** Glow radius, as a fraction of the cell size. */
const GLOW_RATIO = 0.6;

/**
 * Draws the grid on a canvas. Reads game state and never mutates it.
 */
export class GridRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly grid: Grid;
  private readonly theme: Theme;

  private devicePixelRatio = 1;
  private cssWidth = 0;
  private cssHeight = 0;
  private cellSize = 1;
  private originX = 0;
  private originY = 0;

  constructor(canvas: HTMLCanvasElement, grid: Grid) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is not available');
    this.canvas = canvas;
    this.ctx = ctx;
    this.grid = grid;
    this.theme = readTheme();
  }

  /** Sizes the backing store to the canvas's CSS size and fits the board inside it. */
  resize(): void {
    this.devicePixelRatio = window.devicePixelRatio || 1;
    this.cssWidth = this.canvas.clientWidth;
    this.cssHeight = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.cssWidth * this.devicePixelRatio);
    this.canvas.height = Math.round(this.cssHeight * this.devicePixelRatio);

    // Whole-pixel cells keep grid lines crisp.
    this.cellSize = Math.max(
      1,
      Math.floor(Math.min(this.cssWidth / this.grid.width, this.cssHeight / this.grid.height)),
    );
    this.originX = Math.floor((this.cssWidth - this.cellSize * this.grid.width) / 2);
    this.originY = Math.floor((this.cssHeight - this.cellSize * this.grid.height) / 2);
  }

  render(): void {
    const { ctx, grid, theme, cellSize, originX, originY, devicePixelRatio } = this;
    const boardWidth = cellSize * grid.width;
    const boardHeight = cellSize * grid.height;

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.fillStyle = theme.canvasBackground;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);

    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let column = 0; column <= grid.width; column++) {
      const x = originX + column * cellSize + 0.5;
      ctx.moveTo(x, originY);
      ctx.lineTo(x, originY + boardHeight);
    }
    for (let row = 0; row <= grid.height; row++) {
      const y = originY + row * cellSize + 0.5;
      ctx.moveTo(originX, y);
      ctx.lineTo(originX + boardWidth, y);
    }
    ctx.stroke();

    const inset = cellSize * CELL_INSET_RATIO;
    const size = cellSize - inset * 2;
    ctx.fillStyle = theme.cellAlive;
    ctx.shadowColor = theme.cellGlow;
    // shadowBlur is not affected by the transform, so it is in device pixels.
    ctx.shadowBlur = cellSize * GLOW_RATIO * devicePixelRatio;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        if (!grid.isAlive(x, y)) continue;
        ctx.fillRect(originX + x * cellSize + inset, originY + y * cellSize + inset, size, size);
      }
    }
    ctx.shadowBlur = 0;
  }

  /** Maps a viewport position to the board cell under it. May be outside the board. */
  cellAt(clientX: number, clientY: number): Cell {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left - this.originX;
    const localY = clientY - rect.top - this.originY;
    return {
      x: Math.floor(localX / this.cellSize),
      y: Math.floor(localY / this.cellSize),
    };
  }
}
