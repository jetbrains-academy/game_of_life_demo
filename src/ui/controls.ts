import { RANDOM_DENSITY, SPEED_DEFAULT, SPEED_MAX, SPEED_MIN } from '../config';
import { CONWAY_LIFE, RULESETS, rulesetLabel, type Ruleset } from '../core/ruleset';
import { randomize } from '../core/randomize';
import type { Simulation } from '../core/simulation';

/** The DOM elements the simulation controls read and update. */
export interface ControlElements {
  toggleRun: HTMLButtonElement;
  step: HTMLButtonElement;
  reset: HTMLButtonElement;
  clear: HTMLButtonElement;
  randomize: HTMLButtonElement;
  speed: HTMLInputElement;
  speedLabel: HTMLElement;
  generation: HTMLElement;
  ruleset: HTMLSelectElement;
}

/** Looks up the simulation controls in index.html. Throws if any are missing. */
export function queryControls(): ControlElements {
  return {
    toggleRun: required('toggle-run', HTMLButtonElement),
    step: required('step', HTMLButtonElement),
    reset: required('reset', HTMLButtonElement),
    clear: required('clear', HTMLButtonElement),
    randomize: required('randomize', HTMLButtonElement),
    speed: required('speed', HTMLInputElement),
    speedLabel: required('speed-label', HTMLElement),
    generation: required('generation', HTMLElement),
    ruleset: required('ruleset', HTMLSelectElement),
  };
}

function required<T extends HTMLElement>(id: string, expected: { new (): T }): T {
  const element = document.getElementById(id);
  if (!(element instanceof expected)) throw new Error(`index.html is missing #${id}`);
  return element;
}

/**
 * Wires the toolbar to the simulation. Owns the run state and the timer, and
 * calls `onChange` after every change so the canvas can redraw. `onRulesetChange`
 * runs when the user picks another ruleset, before the redraw.
 */
export function attachControls(
  elements: ControlElements,
  simulation: Simulation,
  onChange: () => void,
  onRulesetChange?: (ruleset: Ruleset) => void,
): void {
  let running = false;
  let timerId: number | null = null;

  elements.speed.min = String(SPEED_MIN);
  elements.speed.max = String(SPEED_MAX);
  elements.speed.value = String(SPEED_DEFAULT);

  for (const ruleset of RULESETS) {
    elements.ruleset.add(new Option(rulesetLabel(ruleset), ruleset.id));
  }
  elements.ruleset.value = CONWAY_LIFE.id;

  const stopTimer = (): void => {
    if (timerId === null) return;
    window.clearInterval(timerId);
    timerId = null;
  };

  // Restarting on every speed change keeps the timer period in step with the slider.
  const startTimer = (): void => {
    stopTimer();
    const period = 1000 / Number(elements.speed.value);
    timerId = window.setInterval(() => {
      simulation.advance();
      refresh();
    }, period);
  };

  const start = (): void => {
    running = true;
    startTimer();
  };

  const stop = (): void => {
    running = false;
    stopTimer();
  };

  const refresh = (): void => {
    elements.toggleRun.textContent = running ? 'Pause' : 'Start';
    elements.step.disabled = running;
    elements.reset.disabled = simulation.generation === 0;
    elements.generation.textContent = String(simulation.generation);
    elements.speedLabel.textContent = `${elements.speed.value} gen/s`;
    onChange();
  };

  elements.toggleRun.addEventListener('click', () => {
    if (running) stop();
    else start();
    refresh();
  });

  elements.step.addEventListener('click', () => {
    simulation.advance();
    refresh();
  });

  elements.reset.addEventListener('click', () => {
    stop();
    simulation.reset();
    refresh();
  });

  elements.clear.addEventListener('click', () => {
    stop();
    simulation.clear();
    refresh();
  });

  // Adds life on top of the board. Does not pause, and the generation and Reset snapshot are untouched.
  elements.randomize.addEventListener('click', () => {
    randomize(simulation.grid, RANDOM_DENSITY);
    refresh();
  });

  elements.speed.addEventListener('input', () => {
    if (running) startTimer();
    refresh();
  });

  // Only the rules change: the board, the timer, and the generation are left alone.
  elements.ruleset.addEventListener('change', () => {
    const chosen = RULESETS.find((ruleset) => ruleset.id === elements.ruleset.value);
    if (chosen) {
      simulation.ruleset = chosen;
      onRulesetChange?.(chosen);
    }
    refresh();
  });

  refresh();
}
