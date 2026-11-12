import './styles.css';
import { GRID_COLUMNS, GRID_ROWS } from './config';
import { Grid } from './core/grid';
import { attachPainting } from './input/painting';
import { GridRenderer } from './render/gridRenderer';

function start(): void {
  const canvas = document.getElementById('grid-canvas');
  const container = document.getElementById('grid-container');
  if (!(canvas instanceof HTMLCanvasElement) || !container) {
    throw new Error('index.html is missing #grid-canvas or #grid-container');
  }

  const grid = new Grid(GRID_COLUMNS, GRID_ROWS);
  const renderer = new GridRenderer(canvas, grid);

  // Coalesce repeated changes (pointer events, resizes) into one frame.
  let frameRequested = false;
  const requestRender = (): void => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      renderer.render();
    });
  };

  attachPainting(canvas, grid, renderer, requestRender);
  // Fires once on start and again whenever the container changes size.
  new ResizeObserver(() => {
    renderer.resize();
    requestRender();
  }).observe(container);
}

start();
