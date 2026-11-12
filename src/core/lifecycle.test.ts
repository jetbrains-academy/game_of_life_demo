import { describe, expect, it } from 'vitest';
import { FADE_OUT_STEPS, MAX_AGE, NEWBORN_AGE, alphaOf, nextState, type CellState } from './lifecycle';

const ALIVE_AT = (age: number): CellState => ({ alive: true, age, fadeOut: 0 });
const DEAD: CellState = { alive: false, age: 0, fadeOut: 0 };

describe('nextState', () => {
  it('ages a survivor by one generation', () => {
    expect(nextState(ALIVE_AT(2), true)).toEqual({ alive: true, age: 3, fadeOut: 0 });
  });

  it('stops ageing at MAX_AGE', () => {
    expect(nextState(ALIVE_AT(MAX_AGE), true).age).toBe(MAX_AGE);
  });

  it('starts a newborn at NEWBORN_AGE with no fade', () => {
    expect(nextState(DEAD, true)).toEqual({ alive: true, age: NEWBORN_AGE, fadeOut: 0 });
  });

  it('keeps the last age when a cell dies, and starts its fade-out', () => {
    expect(nextState(ALIVE_AT(4), false)).toEqual({ alive: false, age: 4, fadeOut: 1 });
  });

  it('counts the fade-out up and removes the cell on the last step', () => {
    let state = nextState(ALIVE_AT(4), false);
    const seen: number[] = [state.fadeOut];
    while (state.fadeOut > 0) {
      state = nextState(state, false);
      seen.push(state.fadeOut);
    }
    expect(seen).toEqual([1, 2, 0]);
    expect(seen.length - 1).toBe(FADE_OUT_STEPS - 1);
  });

  it('a cell reborn during its fade-out is alive again as a newborn with no fade', () => {
    const fading: CellState = { alive: false, age: 4, fadeOut: 1 };
    expect(nextState(fading, true)).toEqual({ alive: true, age: NEWBORN_AGE, fadeOut: 0 });
  });
});

describe('alphaOf', () => {
  it('is fully opaque for a living cell', () => {
    expect(alphaOf(true, 0)).toBe(1);
  });

  it('falls over the fade-out and reaches 0 at the last step', () => {
    expect(alphaOf(false, 1)).toBeCloseTo(1 - 1 / FADE_OUT_STEPS);
    expect(alphaOf(false, FADE_OUT_STEPS - 1)).toBeCloseTo(1 / FADE_OUT_STEPS);
  });

  it('is 0 for a dead cell with no fade', () => {
    expect(alphaOf(false, 0)).toBe(0);
  });
});
