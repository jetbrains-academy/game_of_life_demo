import type { Grid } from '../core/grid';
import { MAX_AGE } from '../core/lifecycle';

/** An RGB color, each channel 0–255. */
export type Rgb = readonly [number, number, number];

/** The age colors in order: newborn, middle, oldest. */
export type AgeStops = readonly [Rgb, Rgb, Rgb];

/** Floats per cell in a color buffer: red, green, blue, alpha. */
export const CHANNELS = 4;

/** The color of a cell of the given age, moving through the stops over MAX_AGE generations. */
export function ageColor(age: number, stops: AgeStops): Rgb {
  const t = Math.min(Math.max(age / MAX_AGE, 0), 1);
  if (t <= 0.5) return mix(stops[0], stops[1], t * 2);
  return mix(stops[1], stops[2], (t - 0.5) * 2);
}

/**
 * Writes one cell's color target into a buffer: its age color, with the alpha
 * from the cell's lifecycle. Pure, so it is testable without a DOM.
 */
export function writeTarget(
  grid: Grid,
  x: number,
  y: number,
  stops: AgeStops,
  out: Float32Array,
  offset: number,
): void {
  const [red, green, blue] = ageColor(grid.ageOf(x, y), stops);
  out[offset] = red;
  out[offset + 1] = green;
  out[offset + 2] = blue;
  out[offset + 3] = grid.visibleAlpha(x, y);
}

function mix(from: Rgb, to: Rgb, t: number): Rgb {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ];
}
