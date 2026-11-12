import type { Cell } from '../grid';
import type { PatternShape } from './pattern';

const HEADER = /^x\s*=\s*(\d+)\s*,\s*y\s*=\s*(\d+)/;

/**
 * Parses a pattern written in run-length encoded (RLE) form, the format used by
 * LifeWiki and Golly. Accepts the optional `x = …, y = …` header, `#` comment
 * lines, run counts, `b` (dead), `o` (alive), `$` (end of row), and `!` (end).
 */
export function parseRle(text: string): PatternShape {
  let declaredWidth: number | null = null;
  let declaredHeight: number | null = null;
  const body: string[] = [];

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    const header = HEADER.exec(line);
    if (header) {
      declaredWidth = Number(header[1]);
      declaredHeight = Number(header[2]);
      continue;
    }
    body.push(line);
  }

  const data = body.join('').replace(/\s+/g, '');
  const cells: Cell[] = [];
  let x = 0;
  let y = 0;
  let maxX = -1;
  let maxY = -1;
  let terminated = false;
  let i = 0;

  while (i < data.length && !terminated) {
    let digits = '';
    while (i < data.length && isDigit(data[i])) digits += data[i++];
    if (i >= data.length) throw new RangeError('RLE ends in the middle of a run');
    const count = digits === '' ? 1 : Number(digits);
    if (count < 1) throw new RangeError('RLE run counts must be at least 1');
    const tag = data[i++];

    switch (tag) {
      case 'b':
        x += count;
        break;
      case 'o':
        for (let k = 0; k < count; k++) cells.push({ x: x + k, y });
        maxX = Math.max(maxX, x + count - 1);
        maxY = Math.max(maxY, y);
        x += count;
        break;
      case '$':
        y += count;
        x = 0;
        break;
      case '!':
        terminated = true;
        break;
      default:
        throw new RangeError(`Unexpected character "${tag}" in RLE`);
    }
  }

  if (!terminated) throw new RangeError('RLE is missing its "!" terminator');
  if (cells.length === 0) throw new RangeError('RLE pattern has no live cells');

  const width = declaredWidth ?? maxX + 1;
  const height = declaredHeight ?? maxY + 1;
  for (const cell of cells) {
    if (cell.x >= width || cell.y >= height) {
      throw new RangeError(`Live cell (${cell.x}, ${cell.y}) lies outside the declared ${width}x${height} box`);
    }
  }
  return { width, height, cells };
}

function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}
