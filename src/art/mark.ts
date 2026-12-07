/** The pixel hourglass of the logo, also played by the site's intro. */
export const HOURGLASS = [
  '###########',
  '##.......##',
  '###########',
  '.#.......#.',
  '.#.......#.',
  '.#.#.#.#.#.',
  '.#..#.#..#.',
  '.##..#..##.',
  '..##...##..',
  '...##.##...',
  '...##.##...',
  '..##...##..',
  '.##.....##.',
  '.#...#...#.',
  '.#..#.#..#.',
  '.#.#.#.#.#.',
  '###########',
  '##.......##',
  '###########',
];

function pixelPath(rows: string[], x: number, y: number, cell: number): string {
  return rows
    .flatMap((row, r) =>
      Array.from(row.matchAll(/#+/g), ({ index, 0: run }) => {
        const width = run.length * cell;
        return `M${x + index * cell} ${y + r * cell}h${width}v${cell}h${-width}z`;
      }),
    )
    .join('');
}

const F = 'M353 177H634L605 311H488V424H601V559H488V794L353 819Z';

/** The F and hourglass in currentColor, on a 1000×1000 viewBox. */
export const MARK =
  `<path d="${F}" fill="none" stroke="currentColor" stroke-width="50" stroke-miterlimit="10"/>` +
  `<path d="${pixelPath(HOURGLASS, 531, 606, 13)}" fill="currentColor"/>`;
