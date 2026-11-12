import { describe, expect, it } from 'vitest';
import { thumbnailLayout } from './patternThumbnail';

const SIZE = 40;

describe('thumbnailLayout', () => {
  it('fits the longer side exactly inside the padded square', () => {
    // 4 wide, 2 tall: the width spans the 32 px inner square, so each cell is 8 px.
    const layout = thumbnailLayout(4, 2, SIZE);
    expect(layout.cell).toBe(8);
  });

  it('centres a wide pattern vertically and horizontally', () => {
    const layout = thumbnailLayout(4, 2, SIZE);
    expect(layout.offsetX).toBe(4);
    expect(layout.offsetY).toBe(12);
  });

  it('centres a tall pattern', () => {
    const layout = thumbnailLayout(2, 4, SIZE);
    expect(layout.offsetX).toBe(12);
    expect(layout.offsetY).toBe(4);
  });

  it('keeps the pattern inside the tile for any aspect ratio', () => {
    for (const [width, height] of [[1, 1], [3, 3], [36, 9], [5, 18], [13, 13]]) {
      const { cell, offsetX, offsetY } = thumbnailLayout(width, height, SIZE);
      expect(offsetX).toBeGreaterThanOrEqual(0);
      expect(offsetY).toBeGreaterThanOrEqual(0);
      expect(offsetX + width * cell).toBeLessThanOrEqual(SIZE + 1e-9);
      expect(offsetY + height * cell).toBeLessThanOrEqual(SIZE + 1e-9);
    }
  });
});
