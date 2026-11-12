import { describe, expect, it } from 'vitest';
import { CONWAY_LIFE, RULESETS, rulesetLabel, rulesetNotation, willBeAlive } from './ruleset';

/** The roadmap's list, written out independently of the data under test. */
const EXPECTED: ReadonlyArray<{ name: string; notation: string }> = [
  { name: "Conway's Life", notation: 'B3/S23' },
  { name: 'HighLife', notation: 'B36/S23' },
  { name: 'Seeds', notation: 'B2/S' },
  { name: 'Day & Night', notation: 'B3678/S34678' },
  { name: 'Diamoeba', notation: 'B35678/S5678' },
  { name: 'Replicator', notation: 'B1357/S1357' },
  { name: 'Annealing', notation: 'B4678/S35678' },
  { name: 'Maze', notation: 'B3/S12345' },
];

describe('RULESETS', () => {
  it('lists the eight predefined rulesets in order, with Conway first', () => {
    expect(RULESETS.map((r) => r.name)).toEqual(EXPECTED.map((e) => e.name));
    expect(RULESETS[0]).toBe(CONWAY_LIFE);
  });

  it('has unique ids and names', () => {
    expect(new Set(RULESETS.map((r) => r.id)).size).toBe(RULESETS.length);
    expect(new Set(RULESETS.map((r) => r.name)).size).toBe(RULESETS.length);
  });

  it.each(RULESETS.map((r) => [r.name, r] as const))(
    '%s has sorted, unique neighbour counts from 0 to 8 and no birth on 0',
    (_name, ruleset) => {
      for (const counts of [ruleset.birth, ruleset.survival]) {
        expect(counts.every((n) => Number.isInteger(n) && n >= 0 && n <= 8)).toBe(true);
        expect([...counts]).toEqual([...new Set(counts)].sort((a, b) => a - b));
      }
      expect(ruleset.birth).not.toContain(0);
    },
  );

  it('writes each notation as the roadmap lists it', () => {
    expect(RULESETS.map(rulesetNotation)).toEqual(EXPECTED.map((e) => e.notation));
  });
});

describe('rulesetLabel', () => {
  it('reads Name (B…/S…)', () => {
    expect(rulesetLabel(CONWAY_LIFE)).toBe("Conway's Life (B3/S23)");
  });

  it('keeps the S when there is no survival, as in Seeds', () => {
    const seeds = RULESETS.find((r) => r.name === 'Seeds');
    expect(seeds && rulesetLabel(seeds)).toBe('Seeds (B2/S)');
  });
});

describe('willBeAlive', () => {
  it('uses the birth counts for a dead cell and the survival counts for a live one', () => {
    // Conway: born on 3 only; survives on 2 and 3.
    expect(willBeAlive(CONWAY_LIFE, false, 3)).toBe(true);
    expect(willBeAlive(CONWAY_LIFE, false, 2)).toBe(false);
    expect(willBeAlive(CONWAY_LIFE, true, 2)).toBe(true);
    expect(willBeAlive(CONWAY_LIFE, true, 4)).toBe(false);
  });
});
