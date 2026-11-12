export interface Theme {
  canvasBackground: string;
  gridLine: string;
  cellAlive: string;
  cellGlow: string;
}

/** Reads the dark-theme tokens defined in styles.css so the canvas shares them with the UI. */
export function readTheme(): Theme {
  const styles = getComputedStyle(document.documentElement);
  const read = (token: string): string => {
    const value = styles.getPropertyValue(token).trim();
    if (!value) throw new Error(`Theme token ${token} is not defined`);
    return value;
  };
  return {
    canvasBackground: read('--color-canvas'),
    gridLine: read('--color-grid-line'),
    cellAlive: read('--color-cell-alive'),
    cellGlow: read('--color-cell-glow'),
  };
}
