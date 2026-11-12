import { describe, expect, it } from 'vitest';
import { Grid } from '../core/grid';
import { FADE_OUT_STEPS, MAX_AGE, NEWBORN_AGE } from '../core/lifecycle';
import { CHANNELS, ageColor, writeTarget, type AgeStops } from './cellColor';

const CYAN = [94, 240, 255] as const;
const BLUE = [61, 123, 255] as const;
const VIOLET = [155, 92, 255] as const;
const STOPS: AgeStops = [CYAN, BLUE, VIOLET];

describe('ageColor', () => {
  it('is cyan when newborn', () => {
    expect(ageColor(0, STOPS)).toEqual(CYAN);
  });

  it('passes through blue at the midpoint', () => {
    expect(ageColor(MAX_AGE / 2, STOPS)).toEqual(BLUE);
  });

  it('is violet at MAX_AGE and stays violet beyond it', () => {
    expect(ageColor(MAX_AGE, STOPS)).toEqual(VIOLET);
    expect(ageColor(MAX_AGE + 5, STOPS)).toEqual(VIOLET);
  });

  it('moves gradually between stops', () => {
    const early = ageColor(1, STOPS);
    expect(early[0]).toBeLessThan(CYAN[0]);
    expect(early[0]).toBeGreaterThan(BLUE[0]);
  });
});

describe('writeTarget', () => {
  function targetOf(grid: Grid, x: number, y: number): number[] {
    const out = new Float32Array(CHANNELS);
    writeTarget(grid, x, y, STOPS, out, 0);
    return Array.from(out);
  }

  it('gives a newborn cell its age-1 color at full opacity', () => {
    const grid = new Grid(3, 3);
    grid.setAlive(1, 1, true);
    const [red, green, blue, alpha] = targetOf(grid, 1, 1);
    const expected = ageColor(NEWBORN_AGE, STOPS);
    [red, green, blue].forEach((channel, i) => expect(channel).toBeCloseTo(expected[i], 3));
    expect(alpha).toBe(1);
  });

  it('keeps a dying cell at its last age color while it fades', () => {
    const grid = new Grid(3, 3);
    grid.setState(1, 1, { alive: false, age: MAX_AGE, fadeOut: 1 });
    const [red, green, blue, alpha] = targetOf(grid, 1, 1);
    expect([red, green, blue]).toEqual([...VIOLET]);
    expect(alpha).toBeCloseTo(1 - 1 / FADE_OUT_STEPS);
  });

  it('gives an empty cell zero alpha', () => {
    expect(targetOf(new Grid(3, 3), 1, 1)[3]).toBe(0);
  });
});
