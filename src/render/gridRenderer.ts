import type { Cell, Grid } from '../core/grid';
import { CHANNELS, writeTarget } from './cellColor';
import { readTheme, type Theme } from './theme';

/** Empty margin around each live cell, as a fraction of the cell size. */
const CELL_INSET_RATIO = 0.15;
/** Glow radius, as a fraction of the cell size. */
const GLOW_RATIO = 0.6;
/** Opacity of the placement ghost, drawn under the pointer in pattern mode. */
const GHOST_ALPHA = 0.35;

/**
 * Draws the grid on a canvas. Reads game state and never mutates it.
 *
 * Living cells ease between colors over the generation period, so changes look gradual.
 * Newborn cells, edits, and Reset/Clear appear at once at full opacity.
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

  /** Per cell RGBA where the current tween starts, and where it ends. */
  private readonly from: Float32Array;
  private readonly target: Float32Array;
  /** Scratch space for comparing a freshly computed target with the stored one. */
  private readonly scratch: Float32Array;
  private lastGeneration: number | null = null;
  private tweenStart = 0;
  private tweenDuration = 0;

  constructor(canvas: HTMLCanvasElement, grid: Grid) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is not available');
    this.canvas = canvas;
    this.ctx = ctx;
    this.grid = grid;
    this.theme = readTheme();
    const size = grid.width * grid.height * CHANNELS;
    this.from = new Float32Array(size);
    this.target = new Float32Array(size);
    this.scratch = new Float32Array(size);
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

  /**
   * Draws one frame. `generation` and `periodMs` come from the simulation and its
   * speed. `ghost` lists cells to show as a translucent preview on top of the board.
   * Returns true while colors are still easing, so the caller keeps requesting frames.
   */
  render(generation: number, periodMs: number, now: number, ghost: readonly Cell[] = []): boolean {
    this.updateTargets(generation, periodMs, now);
    const t = this.progress(now);

    const { ctx, grid, cellSize, originX, originY, devicePixelRatio } = this;
    const boardWidth = cellSize * grid.width;
    const boardHeight = cellSize * grid.height;

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.fillStyle = this.theme.canvasBackground;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);

    ctx.strokeStyle = this.theme.gridLine;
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
    // shadowBlur is not affected by the transform, so it is in device pixels.
    ctx.shadowBlur = cellSize * GLOW_RATIO * devicePixelRatio;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const offset = (y * grid.width + x) * CHANNELS;
        const alpha = lerp(this.from[offset + 3], this.target[offset + 3], t);
        if (alpha <= 0) continue;
        const color = rgba(
          lerp(this.from[offset], this.target[offset], t),
          lerp(this.from[offset + 1], this.target[offset + 1], t),
          lerp(this.from[offset + 2], this.target[offset + 2], t),
          alpha,
        );
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.fillRect(originX + x * cellSize + inset, originY + y * cellSize + inset, size, size);
      }
    }
    ctx.shadowBlur = 0;

    if (ghost.length > 0) {
      const [red, green, blue] = this.theme.ageStops[0];
      ctx.fillStyle = rgba(red, green, blue, GHOST_ALPHA);
      for (const cell of ghost) {
        ctx.fillRect(originX + cell.x * cellSize + inset, originY + cell.y * cellSize + inset, size, size);
      }
    }

    return t < 1;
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

  /**
   * Starts a tween when the generation advanced by one. Otherwise, snaps the cells
   * whose targets changed, and every cell if the generation jumped (Reset, Clear).
   */
  private updateTargets(generation: number, periodMs: number, now: number): void {
    const previous = this.lastGeneration;
    this.lastGeneration = generation;

    if (previous !== null && generation === previous + 1) {
      // Freeze what is on screen now, so an unfinished tween continues from there.
      const t = this.progress(now);
      this.fillTargets(this.scratch);
      for (let offset = 0; offset < this.target.length; offset += CHANNELS) {
        const shownAlpha = lerp(this.from[offset + 3], this.target[offset + 3], t);
        const nextAlpha = this.scratch[offset + 3];
        if (shownAlpha <= 0 || nextAlpha > shownAlpha) {
          // A cell appearing (birth or rebirth) snaps to its new color at full opacity.
          this.snapCell(offset, this.scratch);
        } else {
          // A living or fading cell eases from what is on screen toward its new color.
          for (let c = 0; c < CHANNELS; c++) {
            this.from[offset + c] = lerp(this.from[offset + c], this.target[offset + c], t);
            this.target[offset + c] = this.scratch[offset + c];
          }
        }
      }
      this.tweenStart = now;
      this.tweenDuration = periodMs;
      return;
    }

    const snapAll = previous === null || generation !== previous;
    this.fillTargets(this.scratch);
    for (let offset = 0; offset < this.target.length; offset += CHANNELS) {
      const changed = [0, 1, 2, 3].some((c) => this.scratch[offset + c] !== this.target[offset + c]);
      if (changed || snapAll) this.snapCell(offset, this.scratch);
    }
  }

  /** Makes a cell show the given color at once, with no tween. */
  private snapCell(offset: number, source: Float32Array): void {
    for (let c = 0; c < CHANNELS; c++) {
      this.target[offset + c] = source[offset + c];
      this.from[offset + c] = source[offset + c];
    }
  }

  private fillTargets(buffer: Float32Array): void {
    const { grid, theme } = this;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        writeTarget(grid, x, y, theme.ageStops, buffer, (y * grid.width + x) * CHANNELS);
      }
    }
  }

  /** How far the current tween has progressed, from 0 to 1. */
  private progress(now: number): number {
    if (this.tweenDuration <= 0) return 1;
    return Math.min(1, Math.max(0, (now - this.tweenStart) / this.tweenDuration));
  }
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function rgba(red: number, green: number, blue: number, alpha: number): string {
  return `rgba(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)}, ${alpha})`;
}
