import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, GRID_ROWS } from '../../config';
import { RULESETS } from '../ruleset';
import { PATTERNS } from './library';
import { PATTERNS_BY_RULESET, patternsFor } from './rulesetLibrary';

describe('ruleset pattern library', () => {
  it('has an entry for every ruleset and no others', () => {
    expect(Object.keys(PATTERNS_BY_RULESET).sort()).toEqual(RULESETS.map((r) => r.id).sort());
  });

  it("uses the M4 presets for Conway's Life", () => {
    expect(patternsFor(RULESETS[0])).toBe(PATTERNS);
  });

  it('has no patterns for Diamoeba and Annealing', () => {
    for (const id of ['diamoeba', 'annealing']) {
      expect(PATTERNS_BY_RULESET[id], id).toEqual([]);
    }
  });

  it('gives every other ruleset at least two patterns', () => {
    for (const id of ['highlife', 'seeds', 'day-and-night', 'replicator', 'maze']) {
      expect(PATTERNS_BY_RULESET[id].length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it('returns an empty list for an unknown ruleset', () => {
    expect(patternsFor({ id: 'nope', name: 'Nope', birth: [], survival: [] })).toEqual([]);
  });

  for (const [rulesetId, patterns] of Object.entries(PATTERNS_BY_RULESET)) {
    describe(rulesetId, () => {
      it('has unique ids and names', () => {
        expect(new Set(patterns.map((p) => p.id)).size).toBe(patterns.length);
        expect(new Set(patterns.map((p) => p.name)).size).toBe(patterns.length);
      });

      it('parses every entry to its declared population and fits the board', () => {
        for (const pattern of patterns) {
          expect(pattern.cells.length, pattern.name).toBe(pattern.population);
          expect(pattern.width, pattern.name).toBeLessThanOrEqual(GRID_COLUMNS);
          expect(pattern.height, pattern.name).toBeLessThanOrEqual(GRID_ROWS);
        }
      });

      it('declares a period for oscillators, spaceships, and guns, and a displacement for spaceships', () => {
        for (const pattern of patterns) {
          if (['oscillator', 'spaceship', 'gun'].includes(pattern.kind)) {
            expect(pattern.period, pattern.name).toBeGreaterThan(0);
          }
          if (pattern.kind === 'spaceship') expect(pattern.displacement, pattern.name).toBeDefined();
        }
      });
    });
  }

  it('shares the Glider and the Lightweight spaceship between Conway and HighLife', () => {
    for (const id of ['glider', 'lwss']) {
      const conway = PATTERNS_BY_RULESET.conway.find((p) => p.id === id);
      expect(conway, id).toBeDefined();
      expect(PATTERNS_BY_RULESET.highlife).toContain(conway);
    }
  });
});
