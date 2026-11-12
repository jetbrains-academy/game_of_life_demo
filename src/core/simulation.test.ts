import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { NEWBORN_AGE } from './lifecycle';
import { CONWAY_LIFE, RULESETS } from './ruleset';
import { Simulation } from './simulation';
import { GLIDER, boardToRows, placeRows } from './testing';

function simulationWithGlider(): Simulation {
  const grid = new Grid(10, 10);
  placeRows(grid, GLIDER, 1, 1);
  return new Simulation(grid);
}

describe('Simulation', () => {
  it('starts at generation 0', () => {
    expect(new Simulation(new Grid(5, 5)).generation).toBe(0);
  });

  it('advance moves the board forward and counts the generation', () => {
    const sim = simulationWithGlider();
    const before = boardToRows(sim.grid);

    sim.advance();

    expect(sim.generation).toBe(1);
    expect(boardToRows(sim.grid)).not.toEqual(before);
  });

  it('keeps the same grid instance across advances', () => {
    const sim = simulationWithGlider();
    const gridRef = sim.grid;
    sim.advance();
    sim.advance();
    expect(sim.grid).toBe(gridRef);
  });

  describe('reset', () => {
    it('restores the board from the start of the run and sets the generation to 0', () => {
      const sim = simulationWithGlider();
      const starting = boardToRows(sim.grid);

      sim.advance();
      sim.advance();
      sim.advance();
      sim.reset();

      expect(sim.generation).toBe(0);
      expect(boardToRows(sim.grid)).toEqual(starting);
    });

    it('discards edits made during the run', () => {
      const sim = simulationWithGlider();
      const starting = boardToRows(sim.grid);

      sim.advance();
      sim.grid.setAlive(8, 8, true);
      sim.reset();

      expect(boardToRows(sim.grid)).toEqual(starting);
    });

    it('does nothing at generation 0, keeping edits made before the run', () => {
      const sim = new Simulation(new Grid(5, 5));
      sim.grid.setAlive(1, 1, true);

      sim.reset();

      expect(sim.grid.isAlive(1, 1)).toBe(true);
      expect(sim.generation).toBe(0);
    });

    it('takes a new snapshot when the next run begins after a reset', () => {
      const sim = new Simulation(new Grid(5, 5));
      sim.advance();
      sim.reset();
      sim.grid.setAlive(0, 0, true);

      sim.advance();
      sim.grid.setAlive(4, 4, true);
      sim.reset();

      expect(sim.grid.isAlive(0, 0)).toBe(true);
      expect(sim.grid.isAlive(4, 4)).toBe(false);
    });
  });

  describe('clear', () => {
    it('empties the board and sets the generation to 0', () => {
      const sim = simulationWithGlider();
      sim.advance();

      sim.clear();

      expect(sim.generation).toBe(0);
      expect(boardToRows(sim.grid).join('')).not.toMatch(/#/);
    });

    it('leaves no snapshot behind, so a later reset does nothing', () => {
      const sim = simulationWithGlider();
      sim.advance();
      sim.clear();

      sim.reset();

      expect(boardToRows(sim.grid).join('')).not.toMatch(/#/);
    });
  });
});

describe('Simulation lifecycle', () => {
  it('advance keeps ageing the cells that survive', () => {
    const block = new Grid(6, 6);
    placeRows(block, ['##', '##'], 2, 2);
    const sim = new Simulation(block);

    sim.advance();
    sim.advance();

    expect(sim.grid.ageOf(2, 2)).toBe(NEWBORN_AGE + 2);
  });

  it('reset restores the lifecycle from the snapshot', () => {
    const block = new Grid(6, 6);
    placeRows(block, ['##', '##'], 2, 2);
    const sim = new Simulation(block);

    sim.advance();
    sim.advance();
    sim.reset();

    expect(sim.grid.ageOf(2, 2)).toBe(NEWBORN_AGE);
  });
});

describe('Simulation ruleset', () => {
  const seeds = RULESETS.find((r) => r.id === 'seeds') ?? CONWAY_LIFE;

  it('starts with Conway\'s Life', () => {
    expect(new Simulation(new Grid(5, 5)).ruleset).toBe(CONWAY_LIFE);
  });

  it('keeps the board and the generation when the ruleset changes, then applies the new rules', () => {
    const block = new Grid(6, 6);
    placeRows(block, ['##', '##'], 2, 2);
    const sim = new Simulation(block);
    sim.advance();
    const before = boardToRows(sim.grid);

    sim.ruleset = seeds;

    expect(sim.generation).toBe(1);
    expect(boardToRows(sim.grid)).toEqual(before);
    sim.advance();
    expect(sim.grid.isAlive(2, 2)).toBe(false);
    expect(sim.generation).toBe(2);
  });

  it('keeps the chosen ruleset through Reset and Clear', () => {
    const sim = simulationWithGlider();
    sim.ruleset = seeds;
    sim.advance();

    sim.reset();
    expect(sim.ruleset).toBe(seeds);

    sim.clear();
    expect(sim.ruleset).toBe(seeds);
  });
});
