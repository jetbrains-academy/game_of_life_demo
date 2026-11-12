/** A life-like ruleset: how many live neighbours cause birth or let a cell survive. */
export interface Ruleset {
  id: string;
  name: string;
  /** Neighbour counts (0-8, sorted, unique) at which a dead cell is born. */
  birth: readonly number[];
  /** Neighbour counts (0-8, sorted, unique) at which a live cell survives. */
  survival: readonly number[];
}

export const RULESETS: readonly Ruleset[] = [
  { id: 'conway', name: "Conway's Life", birth: [3], survival: [2, 3] },
  { id: 'highlife', name: 'HighLife', birth: [3, 6], survival: [2, 3] },
  { id: 'seeds', name: 'Seeds', birth: [2], survival: [] },
  { id: 'day-and-night', name: 'Day & Night', birth: [3, 6, 7, 8], survival: [3, 4, 6, 7, 8] },
  { id: 'diamoeba', name: 'Diamoeba', birth: [3, 5, 6, 7, 8], survival: [5, 6, 7, 8] },
  { id: 'replicator', name: 'Replicator', birth: [1, 3, 5, 7], survival: [1, 3, 5, 7] },
  { id: 'annealing', name: 'Annealing', birth: [4, 6, 7, 8], survival: [3, 5, 6, 7, 8] },
  { id: 'maze', name: 'Maze', birth: [3], survival: [1, 2, 3, 4, 5] },
];

/** The ruleset selected on load. */
export const CONWAY_LIFE: Ruleset = RULESETS[0];

/** Birth/survival notation, for example `B3/S23`. */
export function rulesetNotation(ruleset: Ruleset): string {
  return `B${ruleset.birth.join('')}/S${ruleset.survival.join('')}`;
}

/** Dropdown text, for example `Conway's Life (B3/S23)`. */
export function rulesetLabel(ruleset: Ruleset): string {
  return `${ruleset.name} (${rulesetNotation(ruleset)})`;
}

/** Whether a cell is alive next generation: birth rule if it is dead, survival rule if alive. */
export function willBeAlive(ruleset: Ruleset, alive: boolean, neighbours: number): boolean {
  return (alive ? ruleset.survival : ruleset.birth).includes(neighbours);
}
