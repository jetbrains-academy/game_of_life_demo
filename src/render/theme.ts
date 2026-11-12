import type { AgeStops, Rgb } from './cellColor';

export interface Theme {
  canvasBackground: string;
  gridLine: string;
  /** Newborn, middle, and oldest cell colors, in that order. */
  ageStops: AgeStops;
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
    ageStops: [
      parseHex(read('--color-cell-alive')),
      parseHex(read('--color-cell-blue')),
      parseHex(read('--color-cell-violet')),
    ],
  };
}

/** Parses a #rrggbb token. Throws on any other format. */
export function parseHex(value: string): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(value);
  if (!match) throw new Error(`Expected a #rrggbb color, got "${value}"`);
  const packed = parseInt(match[1], 16);
  return [(packed >> 16) & 0xff, (packed >> 8) & 0xff, packed & 0xff];
}
