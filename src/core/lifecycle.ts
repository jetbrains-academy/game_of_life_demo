/** Generations until a cell's age color stops changing. */
export const MAX_AGE = 10;
/** Generations a dying cell takes to fade out. */
export const FADE_OUT_STEPS = 3;
/** Age of a cell in the generation it is born. The birth generation counts as age 1. */
export const NEWBORN_AGE = 1;

/**
 * One cell's state across generations. `age` is generations alive, kept after
 * death as the fade's start color. `fadeOut` counts steps since death; 0 means
 * no fade is running.
 */
export interface CellState {
  alive: boolean;
  age: number;
  fadeOut: number;
}

export const DEAD_STATE: CellState = { alive: false, age: 0, fadeOut: 0 };

/** Computes a cell's state in the next generation from its state now. */
export function nextState(prev: CellState, aliveNext: boolean): CellState {
  if (aliveNext) {
    if (prev.alive) return { alive: true, age: Math.min(prev.age + 1, MAX_AGE), fadeOut: 0 };
    return { alive: true, age: NEWBORN_AGE, fadeOut: 0 };
  }
  if (prev.alive) return { alive: false, age: prev.age, fadeOut: 1 };
  if (prev.fadeOut > 0 && prev.fadeOut + 1 < FADE_OUT_STEPS) {
    return { alive: false, age: prev.age, fadeOut: prev.fadeOut + 1 };
  }
  return DEAD_STATE;
}

/** Opacity of a cell: 1 when alive, falling to 0 over the fade-out, and 0 once gone. */
export function alphaOf(alive: boolean, fadeOut: number): number {
  if (alive) return 1;
  if (fadeOut > 0) return 1 - fadeOut / FADE_OUT_STEPS;
  return 0;
}
