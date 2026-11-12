import { describe, expect, it } from 'vitest';
import { parseRle } from './rle';

describe('parseRle', () => {
  it('parses a glider with its header', () => {
    const shape = parseRle('x = 3, y = 3, rule = B3/S23\nbob$2bo$3o!');
    expect(shape.width).toBe(3);
    expect(shape.height).toBe(3);
    expect(shape.cells).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ]);
  });

  it('infers the box from the cells when there is no header', () => {
    const shape = parseRle('3o!');
    expect(shape.width).toBe(3);
    expect(shape.height).toBe(1);
    expect(shape.cells).toHaveLength(3);
  });

  it('skips comment lines and whitespace inside the body', () => {
    const shape = parseRle('#N Glider\n#C a comment\nx = 3, y = 3\nbob$\n2bo$\n3o!');
    expect(shape.cells).toHaveLength(5);
  });

  it('reads multi-digit run counts', () => {
    const shape = parseRle('10o!');
    expect(shape.width).toBe(10);
    expect(shape.cells).toHaveLength(10);
  });

  it('reads a row count on the end-of-row marker', () => {
    const shape = parseRle('3o2$3o!');
    expect(shape.height).toBe(3);
    expect(shape.cells.filter((cell) => cell.y === 1)).toHaveLength(0);
    expect(shape.cells.filter((cell) => cell.y === 2)).toHaveLength(3);
  });

  it('throws when the terminator is missing', () => {
    expect(() => parseRle('bob$2bo$3o')).toThrow(/terminator/);
  });

  it('throws on an unknown character', () => {
    expect(() => parseRle('bxo!')).toThrow(/Unexpected character/);
  });

  it('throws on a run count of zero', () => {
    expect(() => parseRle('0o!')).toThrow(/at least 1/);
  });

  it('throws when a run count is cut off at the end', () => {
    expect(() => parseRle('3o3')).toThrow(/middle of a run/);
  });

  it('throws when a live cell lies outside the declared box', () => {
    expect(() => parseRle('x = 2, y = 2\n3o!')).toThrow(/outside the declared/);
  });

  it('throws when there are no live cells', () => {
    expect(() => parseRle('2b!')).toThrow(/no live cells/);
  });
});
