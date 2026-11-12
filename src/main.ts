import './styles.css';
import { GRID_COLUMNS, GRID_ROWS } from './config';
import { Grid } from './core/grid';
import { Simulation } from './core/simulation';
import { attachPainting } from './input/painting';
import { GridRenderer } from './render/gridRenderer';
import { attachControls, queryControls } from './ui/controls';

function start(): void {
  const canvas = document.getElementById('grid-canvas');
  const container = document.getElementById('grid-container');
  if (!(canvas instanceof HTMLCanvasElement) || !container) {
    throw new Error('index.html is missing #grid-canvas or #grid-container');
  }

  const simulation = new Simulation(new Grid(GRID_COLUMNS, GRID_ROWS));
  const renderer = new GridRenderer(canvas, simulation.grid);

  // Coalesce repeated changes (pointer events, resizes, generations) into one frame.
  let frameRequested = false;
  const requestRender = (): void => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      renderer.render();
    });
  };

  attachPainting(canvas, simulation.grid, renderer, requestRender);
  attachControls(queryControls(), simulation, requestRender);
  // Fires once on start and again whenever the container changes size.
  new ResizeObserver(() => {
    renderer.resize();
    requestRender();
  }).observe(container);
}

start();
