import type { Pattern, SizeClass } from '../core/patterns/library';
import { drawThumbnail } from '../render/patternThumbnail';
import { readTheme } from '../render/theme';

const SIZE_ORDER: readonly SizeClass[] = ['small', 'medium', 'large'];
const SIZE_LABEL: Record<SizeClass, string> = { small: 'Small', medium: 'Medium', large: 'Large' };
const THUMBNAIL_SIZE = 56;

/**
 * Look of a pattern tile: a bordered card that lights up when selected. Kept as one
 * literal so Tailwind's source scan picks up every class.
 */
const TILE_CLASS =
  'flex min-w-0 flex-col items-center gap-1.5 rounded-md border border-panel-border p-1.5 text-center text-xs leading-tight text-text-muted transition-colors hover:bg-panel-border aria-pressed:border-cell-alive aria-pressed:text-cell-alive';

/** Look of the Draw tool button, the same style as the tiles. */
const DRAW_CLASS =
  'rounded-md border border-panel-border px-3 py-1.5 text-sm text-text-primary transition-colors hover:bg-panel-border aria-pressed:border-cell-alive aria-pressed:text-cell-alive';

export interface PatternPicker {
  /** Highlights the given pattern, or Draw when null. */
  setSelected(pattern: Pattern | null): void;
  /** Replaces the tiles with the given list, or a "No known patterns" note when it is empty. */
  setPatterns(patterns: readonly Pattern[]): void;
}

/**
 * Fills #pattern-library, the sidebar beside the board, with a tile per pattern.
 * Each tile draws its pattern and is grouped under its size heading. Clicking a tile
 * chooses that pattern. The Draw button (#draw-mode) is already in index.html.
 * `onSelect` receives the chosen pattern, or null for Draw. Throws if the markup is missing.
 */
export function attachPatternPicker(
  patterns: readonly Pattern[],
  onSelect: (pattern: Pattern | null) => void,
): PatternPicker {
  const container = document.getElementById('pattern-library');
  const drawButton = document.getElementById('draw-mode');
  if (!container || !(drawButton instanceof HTMLButtonElement)) {
    throw new Error('index.html is missing #pattern-library or #draw-mode');
  }
  drawButton.className = DRAW_CLASS;

  // Keyed by pattern id; the Draw button uses null.
  const buttons = new Map<string | null, HTMLButtonElement>([[null, drawButton]]);
  // Everything built for the current list, so it can be removed when the list changes.
  let built: HTMLElement[] = [];

  const highlight = (id: string | null): void => {
    for (const [key, button] of buttons) {
      button.setAttribute('aria-pressed', String(key === id));
    }
  };

  const choose = (pattern: Pattern | null): void => {
    highlight(pattern?.id ?? null);
    onSelect(pattern);
  };

  drawButton.addEventListener('click', () => choose(null));

  const thumbnailColor = readTheme().ageStops[0];

  const build = (list: readonly Pattern[]): void => {
    if (list.length === 0) {
      const note = document.createElement('p');
      note.className = 'text-xs text-text-muted';
      note.textContent = 'No known patterns';
      container.append(note);
      built.push(note);
      return;
    }

    for (const size of SIZE_ORDER) {
      const group = list.filter((pattern) => pattern.size === size);
      if (group.length === 0) continue;

      const section = document.createElement('section');
      section.className = 'flex flex-col gap-2';

      const heading = document.createElement('h2');
      heading.className = 'text-xs uppercase tracking-wide text-text-muted';
      heading.textContent = SIZE_LABEL[size];

      const tiles = document.createElement('div');
      tiles.className = 'grid grid-cols-2 gap-2';

      for (const pattern of group) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = TILE_CLASS;
        tile.title = `${pattern.name}: ${pattern.kind}, ${pattern.width} x ${pattern.height}`;

        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        drawThumbnail(canvas, pattern, THUMBNAIL_SIZE, thumbnailColor);

        const name = document.createElement('span');
        name.className = 'max-w-full break-words';
        name.textContent = pattern.name;

        tile.append(canvas, name);
        tile.addEventListener('click', () => choose(pattern));
        buttons.set(pattern.id, tile);
        tiles.append(tile);
      }

      section.append(heading, tiles);
      container.append(section);
      built.push(section);
    }
  };

  build(patterns);
  highlight(null);
  return {
    setSelected: (pattern) => highlight(pattern?.id ?? null),
    setPatterns: (list) => {
      for (const element of built) element.remove();
      built = [];
      for (const id of [...buttons.keys()]) if (id !== null) buttons.delete(id);
      build(list);
      highlight(null);
    },
  };
}
