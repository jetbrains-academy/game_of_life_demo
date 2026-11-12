import './styles.css';
import { GRID_COLUMNS, GRID_ROWS } from './config';
import { Grid } from './core/grid';
import { patternsFor } from './core/patterns/rulesetLibrary';
import { Simulation } from './core/simulation';
import { attachPainting } from './input/painting';
import { PlacementMode, attachPlacement } from './input/placement';
import { GridRenderer } from './render/gridRenderer';
import { attachControls, queryControls } from './ui/controls';
import { attachPatternPicker } from './ui/patternPicker';

function start(): void {
  const canvas = document.getElementById('grid-canvas');
  const container = document.getElementById('grid-container');
  if (!(canvas instanceof HTMLCanvasElement) || !container) {
    throw new Error('index.html is missing #grid-canvas or #grid-container');
  }

  const simulation = new Simulation(new Grid(GRID_COLUMNS, GRID_ROWS));
  const renderer = new GridRenderer(canvas, simulation.grid);
  const controls = queryControls();
  const placement = new PlacementMode(simulation.grid);

  // Coalesce repeated changes (pointer events, resizes, generations) into one frame.
  // While colors are still easing, keep requesting frames until they settle.
  let frameRequested = false;
  const renderFrame = (now: number): void => {
    frameRequested = false;
    const periodMs = 1000 / Number(controls.speed.value);
    if (renderer.render(simulation.generation, periodMs, now, placement.ghostCells())) requestRender();
  };
  const requestRender = (): void => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(renderFrame);
  };

  // While a pattern is chosen, the canvas stamps it instead of painting cells.
  attachPainting(canvas, simulation.grid, renderer, requestRender, () => !placement.active);
  attachPlacement(canvas, placement, renderer, requestRender);
  const picker = attachPatternPicker(patternsFor(simulation.ruleset), (pattern) => {
    if (pattern) placement.choose(pattern);
    else placement.exit();
    requestRender();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !placement.active) return;
    placement.exit();
    picker.setSelected(null);
    requestRender();
  });
  // Each ruleset has its own patterns. A chosen pattern the new list lacks is dropped.
  attachControls(controls, simulation, requestRender, (ruleset) => {
    const patterns = patternsFor(ruleset);
    picker.setPatterns(patterns);
    placement.retain(patterns);
    picker.setSelected(placement.pattern);
  });
  // Fires once on start and again whenever the container changes size.
  new ResizeObserver(() => {
    renderer.resize();
    requestRender();
  }).observe(container);
}

start();
