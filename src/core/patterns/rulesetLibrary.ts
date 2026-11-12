import type { Ruleset } from '../ruleset';
import { PATTERNS, buildPatterns, type Pattern, type PatternSource } from './library';

/** A Conway preset reused as is, so the entry keeps one id across rulesets. Throws if the id is unknown. */
function shared(id: string): Pattern {
  const pattern = PATTERNS.find((candidate) => candidate.id === id);
  if (!pattern) throw new Error(`No Conway pattern with id ${id}`);
  return pattern;
}

// Each entry below was checked by simulation under its own rule (see rulesetRuns.test.ts).

const HIGHLIFE: readonly Pattern[] = [
  ...buildPatterns([
    {
      id: 'highlife-replicator',
      name: 'Replicator',
      kind: 'replicator',
      size: 'small',
      population: 12,
      rle: 'x = 5, y = 5, rule = B36/S23\n2b3o$bo2bo$o3bo$o2bob$3o!',
    },
  ]),
  shared('glider'),
  shared('lwss'),
];

const SEEDS_SOURCES: readonly PatternSource[] = [
  {
    id: 'seeds-domino',
    name: 'Domino',
    kind: 'grower',
    size: 'small',
    population: 2,
    rle: 'x = 2, y = 1, rule = B2/S\n2o!',
  },
  {
    id: 'seeds-diagonal-pair',
    name: 'Diagonal pair',
    kind: 'oscillator',
    size: 'small',
    population: 2,
    period: 2,
    rle: 'x = 2, y = 2, rule = B2/S\no$bo!',
  },
  {
    id: 'seeds-spaceship',
    name: 'Seeds spaceship',
    kind: 'spaceship',
    size: 'small',
    population: 4,
    period: 1,
    displacement: { x: 0, y: 1 },
    rle: 'x = 4, y = 2, rule = B2/S\no2bo$b2o!',
  },
];

const DAY_AND_NIGHT_SOURCES: readonly PatternSource[] = [
  {
    id: 'dn-block',
    name: 'Block',
    kind: 'still life',
    size: 'small',
    population: 4,
    rle: 'x = 2, y = 2, rule = B3678/S34678\n2o$2o!',
  },
  {
    id: 'dn-s-tetromino',
    name: 'S-tetromino',
    kind: 'oscillator',
    size: 'small',
    population: 4,
    period: 2,
    rle: 'x = 3, y = 2, rule = B3678/S34678\nb2o$2ob!',
  },
  {
    id: 'dn-plus',
    name: 'Plus',
    kind: 'oscillator',
    size: 'small',
    population: 5,
    period: 4,
    rle: 'x = 3, y = 3, rule = B3678/S34678\nbob$3o$bob!',
  },
  {
    id: 'dn-p-pentomino',
    name: 'P-pentomino',
    kind: 'oscillator',
    size: 'small',
    population: 5,
    period: 16,
    rle: 'x = 3, y = 2, rule = B3678/S34678\n3o$2o!',
  },
];

const REPLICATOR_SOURCES: readonly PatternSource[] = [
  {
    id: 'replicator-cell',
    name: 'Single cell',
    kind: 'replicator',
    size: 'small',
    population: 1,
    rle: 'x = 1, y = 1, rule = B1357/S1357\no!',
  },
  {
    id: 'replicator-domino',
    name: 'Domino',
    kind: 'replicator',
    size: 'small',
    population: 2,
    rle: 'x = 2, y = 1, rule = B1357/S1357\n2o!',
  },
  {
    id: 'replicator-plus',
    name: 'Plus',
    kind: 'replicator',
    size: 'small',
    population: 5,
    rle: 'x = 3, y = 3, rule = B1357/S1357\nbob$3o$bob!',
  },
];

const MAZE_SOURCES: readonly PatternSource[] = [
  {
    id: 'maze-block',
    name: 'Block',
    kind: 'still life',
    size: 'small',
    population: 4,
    rle: 'x = 2, y = 2, rule = B3/S12345\n2o$2o!',
  },
  {
    id: 'maze-plus',
    name: 'Plus',
    kind: 'grower',
    size: 'small',
    population: 5,
    rle: 'x = 3, y = 3, rule = B3/S12345\nbob$3o$bob!',
  },
  {
    id: 'maze-line-of-five',
    name: 'Line of five',
    kind: 'grower',
    size: 'small',
    population: 5,
    rle: 'x = 5, y = 1, rule = B3/S12345\n5o!',
  },
  {
    id: 'maze-r-pentomino',
    name: 'R-pentomino',
    kind: 'grower',
    size: 'small',
    population: 5,
    rle: 'x = 3, y = 3, rule = B3/S12345\nb2o$2ob$bo!',
  },
];

/**
 * Patterns that belong to each ruleset, keyed by `Ruleset.id`. Every ruleset has an
 * entry. An empty list means no verified pattern is known, and the sidebar says so.
 */
export const PATTERNS_BY_RULESET: Readonly<Record<string, readonly Pattern[]>> = {
  conway: PATTERNS,
  highlife: HIGHLIFE,
  seeds: buildPatterns(SEEDS_SOURCES),
  'day-and-night': buildPatterns(DAY_AND_NIGHT_SOURCES),
  diamoeba: [],
  replicator: buildPatterns(REPLICATOR_SOURCES),
  annealing: [],
  maze: buildPatterns(MAZE_SOURCES),
};

/** The patterns to offer under a ruleset. Empty for an unknown ruleset. */
export function patternsFor(ruleset: Ruleset): readonly Pattern[] {
  return PATTERNS_BY_RULESET[ruleset.id] ?? [];
}
