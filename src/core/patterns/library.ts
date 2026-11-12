import type { Cell } from '../grid';
import type { PatternShape } from './pattern';
import { parseRle } from './rle';

export type PatternKind =
  | 'still life'
  | 'oscillator'
  | 'spaceship'
  | 'gun'
  | 'methuselah'
  | 'puffer'
  | 'replicator'
  | 'grower';
export type SizeClass = 'small' | 'medium' | 'large';

export interface PatternSource {
  id: string;
  name: string;
  kind: PatternKind;
  size: SizeClass;
  /** Live cell count of the pattern as stamped. */
  population: number;
  /** Generations after which the pattern repeats: oscillators, spaceships, guns. */
  period?: number;
  /** Cells the pattern travels per period: spaceships. */
  displacement?: Cell;
  /** The pattern in run-length encoded form. */
  rle: string;
}

/** A library entry, parsed and ready to stamp. */
export interface Pattern extends PatternShape {
  id: string;
  name: string;
  kind: PatternKind;
  size: SizeClass;
  population: number;
  period?: number;
  displacement?: Cell;
}

const SOURCES: readonly PatternSource[] = [
  {
    id: 'block',
    name: 'Block',
    kind: 'still life',
    size: 'small',
    population: 4,
    rle: 'x = 2, y = 2, rule = B3/S23\n2o$2o!',
  },
  {
    id: 'blinker',
    name: 'Blinker',
    kind: 'oscillator',
    size: 'small',
    population: 3,
    period: 2,
    rle: 'x = 3, y = 1, rule = B3/S23\n3o!',
  },
  {
    id: 'beacon',
    name: 'Beacon',
    kind: 'oscillator',
    size: 'small',
    population: 8,
    period: 2,
    rle: 'x = 4, y = 4, rule = B3/S23\n2o$2o$2b2o$2b2o!',
  },
  {
    id: 'toad',
    name: 'Toad',
    kind: 'oscillator',
    size: 'small',
    population: 6,
    period: 2,
    rle: 'x = 4, y = 2, rule = B3/S23\nb3o$3ob!',
  },
  {
    id: 'glider',
    name: 'Glider',
    kind: 'spaceship',
    size: 'small',
    population: 5,
    period: 4,
    displacement: { x: 1, y: 1 },
    rle: 'x = 3, y = 3, rule = B3/S23\nbob$2bo$3o!',
  },
  {
    id: 'r-pentomino',
    name: 'R-pentomino',
    kind: 'methuselah',
    size: 'small',
    population: 5,
    rle: 'x = 3, y = 3, rule = B3/S23\nb2o$2ob$bo!',
  },
  {
    id: 'acorn',
    name: 'Acorn',
    kind: 'methuselah',
    size: 'small',
    population: 7,
    rle: 'x = 7, y = 3, rule = B3/S23\nbo$3bo$2o2b3o!',
  },
  {
    id: 'lwss',
    name: 'Lightweight spaceship',
    kind: 'spaceship',
    size: 'medium',
    population: 9,
    period: 4,
    displacement: { x: -2, y: 0 },
    rle: 'x = 5, y = 4, rule = B3/S23\nbo2bo$o4b$o3bo$4o!',
  },
  {
    id: 'pulsar',
    name: 'Pulsar',
    kind: 'oscillator',
    size: 'medium',
    population: 48,
    period: 3,
    rle: [
      'x = 13, y = 13, rule = B3/S23',
      '2b3o3b3o2b$13b$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2b$$',
      '2b3o3b3o2b$o4bobo4bo$o4bobo4bo$o4bobo4bo$13b$2b3o3b3o!',
    ].join('\n'),
  },
  {
    id: 'pentadecathlon',
    name: 'Pentadecathlon',
    kind: 'oscillator',
    size: 'medium',
    population: 12,
    period: 15,
    rle: 'x = 10, y = 3, rule = B3/S23\n2bo4bo2b$2ob4ob2o$2bo4bo!',
  },
  {
    id: 'gosper-glider-gun',
    name: 'Gosper glider gun',
    kind: 'gun',
    size: 'large',
    population: 36,
    period: 30,
    rle: [
      'x = 36, y = 9, rule = B3/S23',
      '24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$',
      '2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!',
    ].join('\n'),
  },
  {
    id: 'puffer-train',
    name: 'Puffer train',
    kind: 'puffer',
    size: 'medium',
    population: 22,
    // The period is not verified: this entry is checked for growth and direction only.
    rle: [
      'x = 5, y = 18, rule = B3/S23',
      '3bo$4bo$o3bo$b4o4$o$boo$bbo$bbo$bo3$3bo$4bo$o3bo$b4o!',
    ].join('\n'),
  },
];

/** Parses RLE sources into library entries. */
export function buildPatterns(sources: readonly PatternSource[]): readonly Pattern[] {
  return sources.map(({ rle, ...meta }) => ({
    ...meta,
    ...parseRle(rle),
  }));
}

/** Conway's Life presets, parsed once at load time. Other rulesets are in `rulesetLibrary.ts`. */
export const PATTERNS: readonly Pattern[] = buildPatterns(SOURCES);
