import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, GRID_ROWS } from '../../config';
import { PATTERNS } from './library';

describe('pattern library', () => {
  it('has unique ids and names', () => {
    const ids = PATTERNS.map((pattern) => pattern.id);
    const names = PATTERNS.map((pattern) => pattern.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('parses every entry to its declared population', () => {
    for (const pattern of PATTERNS) {
      expect(pattern.cells.length, pattern.name).toBe(pattern.population);
    }
  });

  it('fits the board size, so every preset can be stamped', () => {
    for (const pattern of PATTERNS) {
      expect(pattern.width, pattern.name).toBeLessThanOrEqual(GRID_COLUMNS);
      expect(pattern.height, pattern.name).toBeLessThanOrEqual(GRID_ROWS);
    }
  });

  it('gives every oscillator, spaceship, and gun a period', () => {
    for (const pattern of PATTERNS) {
      if (['oscillator', 'spaceship', 'gun'].includes(pattern.kind)) {
        expect(pattern.period, pattern.name).toBeGreaterThan(0);
      }
    }
  });

  it('gives every spaceship a displacement', () => {
    for (const pattern of PATTERNS.filter((p) => p.kind === 'spaceship')) {
      expect(pattern.displacement, pattern.name).toBeDefined();
    }
  });

  it('covers small, medium, and large patterns', () => {
    const sizes = new Set(PATTERNS.map((pattern) => pattern.size));
    expect(sizes).toEqual(new Set(['small', 'medium', 'large']));
  });
});
